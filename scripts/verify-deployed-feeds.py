"""Wait for deployed feed assets to serve timestamps matching a local site tree."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import argparse
import importlib.util
import json
from pathlib import Path
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urljoin, urlsplit, urlunsplit, parse_qsl, urlencode
from urllib.request import Request, urlopen
from uuid import uuid4


def load_monitor():
    monitor_path = Path(__file__).with_name('monitor-editions.py')
    spec = importlib.util.spec_from_file_location('edition_monitor', monitor_path)
    monitor = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(monitor)
    return monitor


monitor = load_monitor()
EDITION_PATHS = monitor.EDITION_PATHS
USER_AGENT = 'Mozilla/5.0 (compatible; StringerFeedDeployVerifier/1.0; +https://stringerjournalism.org)'


def parse_timestamp(value, context):
    if not isinstance(value, str):
        raise ValueError(f'{context} has no generatedAt timestamp')
    try:
        parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError as error:
        raise ValueError(f'{context} has invalid generatedAt: {value!r}') from error
    if parsed.tzinfo is None:
        raise ValueError(f'{context} generatedAt has no timezone')
    return parsed.astimezone(timezone.utc)


def expected_timestamps(directory):
    root = Path(directory)
    expected = {}
    for path in EDITION_PATHS:
        local_path = root / path
        try:
            payload = json.loads(local_path.read_text(encoding='utf-8'))
        except (OSError, json.JSONDecodeError) as error:
            raise ValueError(f'Cannot read expected feed asset {local_path}: {error}') from error
        if not isinstance(payload, dict):
            raise ValueError(f'Expected JSON object in {local_path}')
        expected[path] = parse_timestamp(payload.get('generatedAt'), str(local_path))
    return expected


def add_cache_buster(url, nonce, attempt):
    parsed = urlsplit(url)
    query = parse_qsl(parsed.query, keep_blank_values=True)
    query.append(('verify', f'{nonce}-{attempt}'))
    return urlunsplit((parsed.scheme, parsed.netloc, parsed.path, urlencode(query), parsed.fragment))


def fetch_asset(url, request_timeout):
    request = Request(url, headers={'User-Agent': USER_AGENT, 'Accept': 'application/json',
                                    'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
    try:
        with urlopen(request, timeout=request_timeout) as response:
            return response.status, response.read(), response.headers.get('x-news-feed-origin')
    except HTTPError as error:
        return error.code, error.read(), None


def verify_one(path, url, expected, deadline, allow_newer, request_timeout, fetch, sleep_fn, nonce, live):
    attempt = 0
    last_error = 'no response'
    while time.monotonic() < deadline:
        attempt += 1
        try:
            timeout = min(request_timeout, max(0.1, deadline - time.monotonic()))
            status, body, origin = fetch(add_cache_buster(url, nonce, attempt), timeout)
            if status != 200:
                last_error = f'HTTP {status}'
            else:
                try:
                    if live:
                        actual = monitor.inspect_asset(path, body, datetime.now(timezone.utc))
                        # KV refreshes independently. A Pages fallback must still match the deployment.
                        if origin == 'kv':
                            return path, actual
                    else:
                        payload = json.loads(body)
                        actual = parse_timestamp(payload.get('generatedAt') if isinstance(payload, dict) else None,
                                                 f'public {path}')
                    if actual == expected or (allow_newer and actual > expected):
                        return path, actual
                    last_error = f'generatedAt {actual.isoformat()} does not match expected {expected.isoformat()}'
                except (ValueError, json.JSONDecodeError) as error:
                    last_error = str(error)
        except (URLError, TimeoutError, OSError) as error:
            last_error = f'network error: {error}'
        remaining = deadline - time.monotonic()
        if remaining > 0:
            sleep_fn(min(5, remaining))
    raise TimeoutError(f'{path} was not verified before timeout: {last_error}')


def verify_deployment(directory, root_url, *, allow_newer=False, timeout_seconds=180,
                      request_timeout=8, fetch=fetch_asset, sleep_fn=time.sleep, live=False):
    parsed = urlsplit(root_url)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc:
        raise ValueError('ROOT_URL must be an absolute HTTP(S) URL')
    root = root_url.rstrip('/') + '/'
    expected = expected_timestamps(directory)
    deadline = time.monotonic() + timeout_seconds
    nonce = uuid4().hex
    failures = []
    verified = {}
    with ThreadPoolExecutor(max_workers=min(12, len(EDITION_PATHS))) as pool:
        future_paths = {
            pool.submit(verify_one, path,
                        urljoin(root, quote(path, safe='/')),
                        stamp, deadline, allow_newer, request_timeout, fetch, sleep_fn, nonce, live): path
            for path, stamp in expected.items()
        }
        for future in as_completed(future_paths):
            path = future_paths[future]
            try:
                _, stamp = future.result()
                verified[path] = stamp
            except Exception as error:
                failures.append(str(error))
    if failures:
        raise RuntimeError('\n'.join(failures))
    return verified


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='local deployed site directory')
    parser.add_argument('root_url', help='public root URL; may include a path prefix')
    parser.add_argument('--live', action='store_true',
                        help='require production freshness and successful stories; KV follows its own schedule')
    parser.add_argument('--allow-newer', action='store_true',
                        help='accept a public generatedAt later than the local expected timestamp')
    parser.add_argument('--timeout-seconds', type=int, default=180,
                        help='maximum time to wait for deployment propagation (default: 180)')
    args = parser.parse_args()
    if args.timeout_seconds < 1:
        parser.error('--timeout-seconds must be positive')
    try:
        verified = verify_deployment(args.directory, args.root_url,
                                     allow_newer=args.allow_newer, live=args.live,
                                     timeout_seconds=args.timeout_seconds)
    except Exception as error:
        print(f'Deployed feed verification failed: {error}', file=sys.stderr)
        return 1
    print(f'Verified {len(verified)} deployed feed assets at {args.root_url}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
