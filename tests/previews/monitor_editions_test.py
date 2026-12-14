import importlib.util
from datetime import datetime, timezone, timedelta
from pathlib import Path
import json
import unittest
from unittest.mock import patch

MODULE = Path(__file__).parents[2] / 'scripts' / 'monitor-editions.py'
spec = importlib.util.spec_from_file_location('monitor_editions', MODULE)
monitor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(monitor)


class EditionMonitorTest(unittest.TestCase):
    def payload(self, generated='2026-11-30T11:59:00.000Z', stories=None):
        if stories is None:
            stories = [{'title': 'Current'}]
        return json.dumps({'generatedAt': generated, 'sources': {'source-a': {
            'status': 'success', 'lastSuccessAt': generated, 'stories': stories}}})

    def test_checks_every_live_feed_asset_and_accepts_only_fresh_nonempty_success(self):
        now = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
        seen = []
        body = self.payload()
        stamps, failures = monitor.observe(lambda url: (seen.append(url) or (200, body)), now)
        self.assertEqual(len(seen), 11)
        self.assertEqual(set(stamps), set(monitor.EDITION_PATHS))
        self.assertEqual(failures, [])
        for invalid in (self.payload(stories=[]), self.payload(generated='2026-11-30T03:00:00Z'),
                        self.payload(generated='2026-11-30T12:10:00Z')):
            with self.assertRaises(ValueError):
                monitor.inspect_asset('br/headlines.json', invalid, now)
        older = self.payload(generated='2026-11-30T05:30:00Z')
        monitor.inspect_asset('br/headlines.json', older, now)
        with self.assertRaises(ValueError):
            monitor.inspect_asset('data/news.json', older, now)

    def test_two_missed_hourly_updates_raise_incident_and_fresh_timestamps_recover(self):
        stamp = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
        stamps = {path: stamp for path in monitor.EDITION_PATHS}
        state = monitor.transition({}, stamps, [], '2026-11-30T12:00Z')
        self.assertEqual(state['missed_checks'], 0)
        unchanged = monitor.transition(state, stamps, [], '2026-11-30T13:00Z')
        self.assertEqual(unchanged['missed_checks'], 0)
        expired = ['data/news.json: generatedAt is stale']
        missed = monitor.transition(unchanged, stamps, expired, '2026-11-30T15:00Z')
        self.assertEqual(missed['missed_checks'], 1)
        self.assertFalse(missed['incident'])
        incident = monitor.transition(missed, stamps, expired, '2026-11-30T16:00Z')
        self.assertEqual(incident['missed_checks'], 2)
        self.assertTrue(incident['incident'])
        recovered = monitor.transition(incident, {path: stamp + timedelta(hours=1) for path in stamps}, [],
                                       '2026-11-30T17:00Z')
        self.assertEqual(recovered['missed_checks'], 0)
        self.assertFalse(recovered['incident'])

    def test_missing_asset_counts_as_a_miss_and_retains_each_verified_timestamp(self):
        stamp = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
        stamps = {path: stamp for path in monitor.EDITION_PATHS}
        state = monitor.transition({}, stamps, [], '2026-11-30T12:00Z')
        missing = dict(stamps)
        del missing['sw/headlines.json']
        missed = monitor.transition(state, missing, ['sw/headlines.json: HTTP 503'], '2026-11-30T13:00Z')
        self.assertEqual(missed['missed_checks'], 1)
        self.assertEqual(missed['assets'], state['assets'])

    def test_same_hour_reruns_do_not_double_count_and_regressing_stamps_miss(self):
        stamp = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
        stamps = {path: stamp for path in monitor.EDITION_PATHS}
        state = monitor.transition({}, stamps, [], '2026-11-30T12:00Z')
        expired = ['data/news.json: generatedAt is stale']
        missed = monitor.transition(state, stamps, expired, '2026-11-30T13:00Z')
        repeated = monitor.transition(missed, stamps, expired, '2026-11-30T13:00Z')
        self.assertEqual(repeated['missed_by_asset']['data/news.json'], 1)
        older = {path: stamp - timedelta(minutes=1) for path in stamps}
        regressed = monitor.transition(missed, older, [], '2026-11-30T14:00Z')
        self.assertTrue(all('regressed' in failure for failure in regressed['failures']))
        self.assertTrue(all(regressed['assets'][path] == state['assets'][path] for path in stamps))

    def test_stale_publication_timestamp_is_retained_as_incident_evidence(self):
        stale = datetime(2026, 11, 29, 20, 52, tzinfo=timezone.utc)
        stamps = {path: stale for path in monitor.EDITION_PATHS}
        first = monitor.transition({}, stamps,
                                   [path + ': generatedAt is stale' for path in monitor.EDITION_PATHS],
                                   '2026-11-30T12:00Z')
        second = monitor.transition(first, stamps,
                                    [path + ': generatedAt is stale' for path in monitor.EDITION_PATHS],
                                    '2026-11-30T13:00Z')
        self.assertEqual(second['assets']['br/headlines.json'], '2026-11-29T20:52:00Z')
        self.assertIn('br/headlines.json', second['incident_assets'])

    def test_open_issue_is_not_closed_while_a_path_is_still_failing(self):
        requests = []
        opened = {'number': 7, 'title': monitor.ISSUE_TITLE, 'state': 'open', 'body': 'outage'}
        def api(_repo, _token, method, endpoint, payload=None):
            requests.append((method, endpoint, payload))
            return [opened] if method == 'GET' else None
        partial = {'incident': False, 'incident_assets': [], 'failures': ['sw/headlines.json: HTTP 503'],
                   'assets': {'sw/headlines.json': '2026-11-30T10:00:00Z'}}
        with patch.object(monitor, 'request_github', side_effect=api):
            monitor.sync_issue('stringerfoundation/news', 'token', partial)
        self.assertEqual(requests[-1][0:2], ('PATCH', 'issues/7'))
        self.assertNotEqual(requests[-1][2].get('state'), 'closed')
        self.assertIn('2026-11-30T10:00:00Z', requests[-1][2]['body'])

    def test_incident_creation_reuses_existing_issue_and_recovery_closes_it(self):
        incident = {'incident': True, 'incident_assets': ['sw/headlines.json'],
                    'assets': {'sw/headlines.json': '2026-11-30T11:00:00Z'},
                    'failures': ['sw/headlines.json: HTTP 503']}
        requests = []
        def api(_repo, _token, method, endpoint, payload=None):
            requests.append((method, endpoint, payload))
            return [] if method == 'GET' else None
        with patch.object(monitor, 'request_github', side_effect=api):
            monitor.sync_issue('stringerfoundation/news', 'token', incident)
        self.assertEqual(sum(method == 'POST' for method, _, _ in requests), 1)

        requests.clear()
        opened = {'number': 42, 'title': monitor.ISSUE_TITLE, 'state': 'open', 'body': 'incident'}
        def existing_api(_repo, _token, method, endpoint, payload=None):
            requests.append((method, endpoint, payload))
            return [opened] if method == 'GET' else None
        with patch.object(monitor, 'request_github', side_effect=existing_api):
            monitor.sync_issue('stringerfoundation/news', 'token', incident)
            monitor.sync_issue('stringerfoundation/news', 'token', {'incident': False, 'failures': [], 'assets': {}})
        self.assertEqual(sum(method == 'POST' for method, _, _ in requests), 0)
        self.assertEqual(requests[-1][2]['state'], 'closed')


if __name__ == '__main__':
    unittest.main()
