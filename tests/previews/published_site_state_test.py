import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[2] / 'scripts' / 'published-site-state.py'
SPEC = importlib.util.spec_from_file_location('published_site_state', SCRIPT)
STATE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(STATE)


class PublishedSiteStateTests(unittest.TestCase):
    def test_missing_baseline_and_fallback(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            with self.assertRaisesRegex(ValueError, 'No successfully deployed site snapshot'):
                STATE.load(root / 'missing-state', root / 'missing-destination', None)

            fallback = root / 'checked-site'
            fallback.mkdir()
            (fallback / 'index.html').write_text('checked')
            (fallback / 'data').mkdir()
            (fallback / 'data' / 'news.json').write_text('{"generatedAt":"2026-11-30T12:00:00Z"}')
            destination = root / 'first-publication'
            STATE.load(root / 'empty-state', destination, fallback)
            self.assertEqual((destination / 'index.html').read_text(), 'checked')
            self.assertEqual((destination / 'data' / 'news.json').read_text(),
                             '{"generatedAt":"2026-11-30T12:00:00Z"}')

    def test_save_then_load_round_trip(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            deployed = root / 'deployed'
            deployed.mkdir()
            (deployed / 'index.html').write_text('deployed')
            (deployed / 'data').mkdir()
            (deployed / 'data' / 'news.json').write_text('fresh')
            state_dir = root / 'state'
            actual_git = STATE.git

            def local_git(directory, token, *args, check=True):
                if args[:1] == ('ls-remote',):
                    return ''
                if args[:1] == ('push',):
                    return ''
                return actual_git(directory, token, *args, check=check)

            with patch.object(STATE, 'git', side_effect=local_git):
                STATE.save(deployed, state_dir, 'test-token', 'owner/repo')

            restored = root / 'restored'
            STATE.load(state_dir, restored, None)
            self.assertEqual((restored / 'index.html').read_text(), 'deployed')
            self.assertEqual((restored / 'data' / 'news.json').read_text(), 'fresh')


if __name__ == '__main__':
    unittest.main()
