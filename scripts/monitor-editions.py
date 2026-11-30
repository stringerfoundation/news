"""Check published feed assets and manage a single production incident issue."""
from datetime import datetime, timezone, timedelta
import json
import os
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

BASE_URL = 'https://stringerjournalism.org/news-assets/'
EDITION_PATHS = ('data/news.json', *(edition + '/headlines.json' for edition in
                  ('br', 'pt', 'fr', 'es', 'ar', 'zh', 'ru', 'nl', 'de', 'sw')))
ISSUE_TITLE = 'Production feed editions stopped updating'
ISSUE_LABEL = 'production-monitor'
STATE_FILE = Path(os.environ.get('MONITOR_STATE_FILE', 'monitor-state/state.json'))
API = 'https://api.github.com'
MAX_AGE = timedelta(hours=2)
FUTURE_TOLERANCE = timedelta(minutes=5)


def parse_time(value):
    if not isinstance(value, str):
        raise ValueError('missing timestamp')
    try:
        parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError as error:
        raise ValueError('invalid timestamp') from error
    if parsed.tzinfo is None:
        raise ValueError('timestamp has no timezone')
    return parsed.astimezone(timezone.utc)


def decode_asset(body, now):
    """Return a structurally verified timestamp, even when it is too old to be fresh."""
    try:
        payload = json.loads(body)
    except (TypeError, json.JSONDecodeError) as error:
        raise ValueError('invalid JSON') from error
    if not isinstance(payload, dict) or not isinstance(payload.get('sources'), dict):
        raise ValueError('missing source map')
    generated = parse_time(payload.get('generatedAt'))
    if generated > now + FUTURE_TOLERANCE:
        raise ValueError('generatedAt is in the future')
    sources = payload['sources']
    successful = [entry for entry in sources.values() if isinstance(entry, dict)
                  and entry.get('status') == 'success'
                  and isinstance(entry.get('stories'), list) and entry['stories']]
    # The English snapshot has a simpler sources schema and edition assets have per-source status.
    # Both must prove a successful, nonempty fetch before their generatedAt is trusted.
    if not successful:
        raise ValueError('no nonempty successful source')
    if now - generated > MAX_AGE:
        return generated, 'generatedAt is stale'
    return generated, None


def inspect_asset(path, body, now):
    """Return a fresh generatedAt only when JSON has a nonempty successful source."""
    generated, failure = decode_asset(body, now)
    if failure:
        raise ValueError(failure)
    return generated


def observe(fetch, now):
    stamps = {}
    failures = []
    for path in EDITION_PATHS:
        try:
            status, body = fetch(BASE_URL + path)
            if status != 200:
                raise ValueError(f'HTTP {status}')
            stamp, failure = decode_asset(body, now)
            stamps[path] = stamp
            if failure:
                failures.append(f'{path}: {failure}')
        except Exception as error:
            failures.append(f'{path}: {error}')
    return stamps, failures


def transition(state, stamps, failures, hour_key):
    """Track independent hourly misses per asset and reject timestamp regressions."""
    state = state if isinstance(state, dict) else {}
    previous = state.get('assets') if isinstance(state.get('assets'), dict) else {}
    previous_misses = state.get('missed_by_asset') if isinstance(state.get('missed_by_asset'), dict) else {}
    failure_by_path = {message.split(':', 1)[0]: message for message in failures}
    result_failures = dict(failure_by_path)
    next_misses = dict(previous_misses)
    updated = dict(previous)
    same_cycle = state.get('last_check_hour') == hour_key
    incident_assets = []
    for path in EDITION_PATHS:
        current = stamps.get(path)
        old_value = previous.get(path)
        failure = failure_by_path.get(path)
        iso = (current.astimezone(timezone.utc).isoformat().replace('+00:00', 'Z')
               if current is not None else None)
        if not failure and old_value and iso:
            previous_stamp = parse_time(old_value)
            if current < previous_stamp:
                failure = f'{path}: generatedAt regressed from {old_value} to {iso}'
                result_failures[path] = failure
                iso = None
            elif current == previous_stamp:
                failure = f'{path}: generatedAt did not advance from {old_value}'
                result_failures[path] = failure
                iso = None
        if failure:
            if not same_cycle:
                next_misses[path] = int(previous_misses.get(path, 0)) + 1
            # Remember a structurally valid timestamp on the first stale observation so
            # incident reports identify the last generated publication timestamp.
            if iso and not old_value:
                updated[path] = iso
        else:
            next_misses[path] = 0
            if iso:
                updated[path] = iso
        if int(next_misses.get(path, 0)) >= 2:
            incident_assets.append(path)
    return {'missed_checks': max((int(value) for value in next_misses.values()), default=0),
            'missed_by_asset': next_misses, 'assets': updated,
            'last_check_hour': hour_key, 'incident_assets': incident_assets,
            'incident': bool(incident_assets), 'failures': list(result_failures.values())}


def request_github(repository, token, method, endpoint, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    request = Request(API + '/repos/' + repository + '/' + endpoint, data=data, method=method,
                      headers={'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json',
                               'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Stringer-production-monitor',
                               **({'Content-Type': 'application/json'} if data else {})})
    with urlopen(request, timeout=20) as response:
        body = response.read()
        return json.loads(body) if body else None


def sync_issue(repository, token, result):
    issues = request_github(repository, token, 'GET', 'issues?state=all&per_page=100&labels=' + ISSUE_LABEL)
    matches = [issue for issue in issues if issue.get('title') == ISSUE_TITLE and 'pull_request' not in issue]
    opened = next((issue for issue in matches if issue['state'] == 'open'), None)
    if result['incident'] or (opened and result['failures']):
        paths = result.get('incident_assets') or [failure.split(':', 1)[0] for failure in result['failures']]
        summary = ('The hourly production monitor found assets that missed two consecutive updates.'
                   if result['incident'] else
                   'The hourly production monitor found an ongoing feed problem and is retaining this issue until the public assets recover.')
        body = (summary + '\n\n'
                + '\n'.join(f'- {path}: last verified generatedAt {result["assets"].get(path, "not yet observed")}'
                             for path in paths)
                + '\n\nCurrent check details:\n'
                + '\n'.join('- ' + failure for failure in result['failures'])
                + '\n\nThe monitor will update this issue while any asset remains stale and close it after a fresh cycle.')
        target = opened or (max(matches, key=lambda issue: issue['number']) if matches else None)
        if target:
            request_github(repository, token, 'PATCH', f"issues/{target['number']}",
                           {'body': body, **({'state': 'open'} if target['state'] != 'open' else {})})
        else:
            request_github(repository, token, 'POST', 'issues', {'title': ISSUE_TITLE, 'body': body,
                            'labels': [ISSUE_LABEL]})
    elif opened and not result['failures']:
        request_github(repository, token, 'PATCH', f"issues/{opened['number']}",
                       {'state': 'closed', 'state_reason': 'completed',
                        'body': opened['body'] + '\n\nResolved: a fresh update was observed across all published feed assets.'})


def main():
    now = datetime.now(timezone.utc)
    def fetch(url):
        req = Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; StringerProductionMonitor/1.0; +https://news.stringerjournalism.org)',
                                   'Accept': 'application/json', 'Cache-Control': 'no-cache'})
        try:
            with urlopen(req, timeout=20) as response:
                return response.status, response.read().decode('utf-8', errors='replace')
        except HTTPError as error:
            return error.code, ''
    stamps, failures = observe(fetch, now)
    try:
        old_state = json.loads(STATE_FILE.read_text())
    except (FileNotFoundError, json.JSONDecodeError):
        old_state = {}
    hour_key = now.strftime('%Y-%m-%dT%H:00Z')
    result = transition(old_state, stamps, failures, hour_key)
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(result, indent=2) + '\n')
    sync_issue(os.environ['GITHUB_REPOSITORY'], os.environ['GH_TOKEN'], result)
    print(json.dumps(result, indent=2))
    if result['failures']:
        raise SystemExit('Production feed assets are not current: ' + '; '.join(result['failures']))


if __name__ == '__main__':
    main()
