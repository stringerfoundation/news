import importlib.util
from datetime import datetime, timezone, timedelta
import json
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch

MODULE = Path(__file__).parents[2] / 'scripts' / 'verify-deployed-feeds.py'
spec = importlib.util.spec_from_file_location('deployed_feed_verifier', MODULE)
verifier = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verifier)


class DeployedFeedVerifierTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.root = Path(self.directory.name)
        self.expected = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
        self.timestamp = self.expected.isoformat().replace('+00:00', 'Z')
        for path in verifier.EDITION_PATHS:
            target = self.root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(json.dumps({'generatedAt': self.timestamp}))

    def tearDown(self):
        self.directory.cleanup()

    def test_verifies_all_assets_beneath_a_root_path(self):
        seen = []
        def fetch(url, _timeout):
            seen.append(url)
            return 200, json.dumps({'generatedAt': self.timestamp}).encode(), None
        result = verifier.verify_deployment(self.root, 'https://example.org/news-assets/',
                                            timeout_seconds=2, fetch=fetch, sleep_fn=lambda _delay: None)
        self.assertEqual(set(result), set(verifier.EDITION_PATHS))
        self.assertEqual(len(seen), len(verifier.EDITION_PATHS))
        self.assertTrue(all('/news-assets/' in url and 'verify=' in url for url in seen))

    def test_retries_html_cache_lag_until_expected_timestamp_is_public(self):
        calls = {}
        lock = threading.Lock()
        def fetch(url, _timeout):
            path = next(path for path in verifier.EDITION_PATHS if '/' + path + '?' in url)
            with lock:
                calls[path] = calls.get(path, 0) + 1
                attempt = calls[path]
            if attempt == 1:
                return 200, b'<html>Old cached page</html>', None
            return 200, json.dumps({'generatedAt': self.timestamp}).encode(), None
        verifier.verify_deployment(self.root, 'https://example.org/', timeout_seconds=2,
                                   fetch=fetch, sleep_fn=lambda _delay: None)
        self.assertTrue(all(count == 2 for count in calls.values()))

    def test_newer_timestamps_require_explicit_allow_newer(self):
        newer = (self.expected + timedelta(seconds=1)).isoformat().replace('+00:00', 'Z')
        fetch = lambda _url, _timeout: (200, json.dumps({'generatedAt': newer}).encode(), None)
        with self.assertRaises(RuntimeError):
            verifier.verify_deployment(self.root, 'https://example.org/', timeout_seconds=1,
                                       fetch=fetch, sleep_fn=lambda _delay: None)
        result = verifier.verify_deployment(self.root, 'https://example.org/', allow_newer=True,
                                            timeout_seconds=1, fetch=fetch,
                                            sleep_fn=lambda _delay: None)
        self.assertEqual(len(result), len(verifier.EDITION_PATHS))

    def test_live_kv_uses_edition_schedule_only_after_validating_stories(self):
        now = datetime.now(timezone.utc)
        path = 'zh/headlines.json'
        stories = [{'title': 'Fixture'}]
        def verify(hours, origin='kv', live=True, asset=path):
            body = json.dumps({'generatedAt': (now - timedelta(hours=hours)).isoformat(),
                               'sources': {'fixture': {'status': 'success', 'stories': stories}}}).encode()
            with patch.object(verifier.time, 'monotonic', side_effect=[0, 0, 3, 3]):
                return verifier.verify_one(asset, 'https://example.org/' + asset, now, 2, True, 1,
                                           lambda *_: (200, body, origin), self.fail, 'test', live)
        self.assertEqual(verify(5)[0], path)
        self.assertEqual(verify(1, asset='data/news.json')[0], 'data/news.json')
        for args, reason in [
            ((5, None), 'does not match'),
            ((5, 'kv', False), 'does not match'),
            ((9,), 'stale'),
            ((-1,), 'future'),
            ((5, 'kv', True, 'data/news.json'), 'stale'),
        ]:
            with self.subTest(args=args), self.assertRaisesRegex(TimeoutError, reason):
                verify(*args)
        stories.clear()
        with self.assertRaisesRegex(TimeoutError, 'no nonempty successful source'):
            verify(1)

    def test_timeout_reports_the_asset_that_never_converged(self):
        fetch = lambda _url, _timeout: (503, b'<html>Unavailable</html>', None)
        with self.assertRaisesRegex(RuntimeError, 'data/news.json'):
            verifier.verify_deployment(self.root, 'https://example.org/', timeout_seconds=1,
                                       fetch=fetch, sleep_fn=lambda _delay: None)


if __name__ == '__main__':
    unittest.main()
