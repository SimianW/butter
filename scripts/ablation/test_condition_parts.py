"""The pure parts of building and scoring a condition: the leak filter and its keyword scan, the
text sets, JUnit parsing, the test command and the task files. No Docker, no model."""
import json
import tempfile
import unittest
from pathlib import Path

from ablation import build_condition, common, testrun


class LeakFilterTest(unittest.TestCase):
    def test_apply_reports_applied_absent_unmatched(self):
        with tempfile.TemporaryDirectory() as d:
            Path(d, 'GLOSSARY.md').write_text('scrollbar, a middle-button press, scroll keys)\n')
            Path(d, 'other.md').write_text('nothing here\n')
            lf = {'entries': [
                {'file': 'GLOSSARY.md', 'find': ', a middle-button press', 'replace': ''},
                {'file': 'missing.md', 'find': 'x', 'replace': ''},
                {'file': 'other.md', 'find': 'absent text', 'replace': ''}]}
            res = [r['result'] for r in build_condition.apply_leak_filter(d, lf)]
            self.assertEqual(res, ['applied 1', 'absent', 'unmatched'])
            self.assertEqual(Path(d, 'GLOSSARY.md').read_text(), 'scrollbar, scroll keys)\n')

    def test_keywords_word_bounded_and_allowlisted(self):
        with tempfile.TemporaryDirectory() as d:
            Path(d, 'a.md').write_text('colour #111111 and #1112\nMiddle-Button press\n')
            Path(d, 'b.md').write_text('see #111 here\n')
            lf = {'keywords': ['#111', 'middle-button'],
                  'allowlist': [{'file': 'b.md', 'keyword': '#111'}]}
            hits = build_condition.keyword_hits({'a.md': Path(d, 'a.md'), 'b.md': Path(d, 'b.md')}, lf)
            self.assertEqual([(h[0], h[1]) for h in hits], [('a.md', 'middle-button')])

    def test_task_leak_filters_are_well_formed(self):
        for t in common.TASK_NAMES:
            task = common.load_task(t)
            lf = task['leakfilter_data']
            self.assertTrue(lf['keywords'])
            for e in lf['entries']:
                self.assertTrue(common.is_s(e['file']), e['file'])
                self.assertNotEqual(e['find'], e['replace'])
            self.assertTrue(task['probe']['cases'], f'{t}: run verify_bases.py --write')


class TextSetsTest(unittest.TestCase):
    def test_d_is_a_subset_of_s_and_loader_is_11_bytes(self):
        self.assertTrue(all(common.is_s(p) for p in common.D_FILES))
        self.assertTrue(common.is_s('docs/agents/workflow.md'))
        self.assertFalse(common.is_s('docs/REPORT.md'))
        self.assertFalse(common.is_s('notes/runs/2026-11-13-x/report.md'))
        self.assertEqual(len(common.CLAUDE_LOADER), 11)

    def test_placeholder_lines_are_from_a0_agents_md(self):
        a0 = common.show(common.A0_REPO_REF, 'AGENTS.md').decode().splitlines()
        for line in common.C_AGENTS_PLACEHOLDER.read_text().splitlines():
            self.assertIn(line, a0)


class JunitTest(unittest.TestCase):
    XML = '''<?xml version="1.0" encoding="utf-8"?>
<testsuites>
  <testcase name="plain" file="/work/repo/test/a.test.mjs"/>
  <testsuite name="group">
    <testcase name="inner" file="/work/repo/test/a.test.mjs"><failure message="x"/></testcase>
    <testcase name="later" file="/work/repo/test/a.test.mjs"><skipped/></testcase>
  </testsuite>
</testsuites>'''

    def test_parse(self):
        self.assertEqual(testrun.parse_junit(self.XML), {
            'test/a.test.mjs :: plain': 'pass',
            'test/a.test.mjs :: group > inner': 'fail',
            'test/a.test.mjs :: group > later': 'skip'})
        self.assertEqual(testrun.parse_junit(''), {})

    def test_command_falls_back_to_ci(self):
        self.assertEqual(testrun.test_command(json.dumps({'scripts': {'lint': 'eslint .'}})),
                         'node --test')
        self.assertEqual(testrun.test_command(json.dumps({'scripts': {'test': 'node --test x'}})),
                         'node --test x')


if __name__ == '__main__':
    unittest.main()
