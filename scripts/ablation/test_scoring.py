"""score.py's pure rules and caches: a missing JUnit report fails the suite, a missing
baseline-passing case is a regression unless its file was renamed, a new case must pass (skipped
is not passing), lint and format lose their share on an exit the baseline did not have (L3); the
probes' overlay pins the helpers they import (L4); F and the baseline are keyed by all their
inputs (L9); a container timeout is a failed check, not a crash (O5). No Docker."""
import argparse
import json
import unittest
from unittest import mock

from ablation import common, image, score, testrun

# CI's checkout is a shallow clone without the pinned commits; these tests run in a full clone.
NEEDS_HISTORY = unittest.skipIf(common.is_shallow(), 'a shallow clone lacks the pinned commits')

BASE = {'cases': {'test/a.test.mjs :: one': 'pass', 'test/a.test.mjs :: two': 'pass',
                  'test/b.test.mjs :: old': 'fail'},
        'test_exit': 0, 'lint': [], 'lint_exit': 0, 'format': [], 'format_exit': 0}


def run_with(cases, mode='junit', **kw):
    return {'cases': cases, 'test_mode': mode, 'test_exit': kw.get('test_exit', 0),
            'lint': kw.get('lint', []), 'lint_exit': kw.get('lint_exit', 0),
            'format': kw.get('format', []), 'format_exit': kw.get('format_exit', 0)}


def no_rerun(failing):
    return set()


class JunitReportTest(unittest.TestCase):
    def test_missing_or_empty_report_is_none(self):
        for xml in ('', '   ', '<testsuites></testsuites>', '<testsuites><broken', 'npm ERR!'):
            self.assertIsNone(testrun.read_report(xml), xml)
        self.assertEqual(testrun.read_report(
            '<testsuites><testcase name="x" file="/work/repo/t.mjs"/></testsuites>'),
            {'t.mjs :: x': 'pass'})


class JudgeTestsTest(unittest.TestCase):
    def test_crashed_run_without_report_fails(self):
        ok, d = score.judge_tests(BASE, run_with(None, mode='junit-missing', test_exit=1), {}, no_rerun)
        self.assertFalse(ok)

    def test_missing_baseline_case_is_a_regression(self):
        ok, d = score.judge_tests(BASE, run_with({'test/a.test.mjs :: one': 'pass'}), {}, no_rerun)
        self.assertFalse(ok)
        self.assertEqual(d['missing'], ['test/a.test.mjs :: two'])

    def test_renamed_file_keeps_its_cases(self):
        cases = {'test/c.test.mjs :: one': 'pass', 'test/c.test.mjs :: two': 'pass'}
        ok, d = score.judge_tests(BASE, run_with(cases), {'test/a.test.mjs': 'test/c.test.mjs'},
                                  no_rerun)
        self.assertTrue(ok, d)
        self.assertEqual(len(d['moved_by_rename']), 2)

    def test_case_retitled_in_place_keeps_its_result(self):
        diff = ("diff --git a/test/a.test.mjs b/test/a.test.mjs\n--- a/test/a.test.mjs\n"
                "+++ b/test/a.test.mjs\n@@ -1,3 +1,4 @@\n-test('two', () => {\n"
                "+test('two, and a middle press', () => {\n   x();\n")
        retitled = score.case_renames(diff)
        self.assertEqual(retitled, {'test/a.test.mjs :: two': 'test/a.test.mjs :: two, and a middle press'})
        cases = {'test/a.test.mjs :: one': 'pass', 'test/a.test.mjs :: two, and a middle press': 'pass'}
        ok, d = score.judge_tests(BASE, run_with(cases), {}, no_rerun, retitled)
        self.assertTrue(ok, d)
        cases['test/a.test.mjs :: two, and a middle press'] = 'fail'
        ok, _ = score.judge_tests(BASE, run_with(cases), {}, no_rerun, retitled)
        self.assertFalse(ok)

    def test_new_skipped_case_is_not_passing(self):
        cases = {**BASE['cases'], 'test/a.test.mjs :: new': 'skip'}
        ok, d = score.judge_tests(BASE, run_with(cases), {}, no_rerun)
        self.assertFalse(ok)
        self.assertEqual(d['skipped'], ['test/a.test.mjs :: new'])

    def test_flaky_failure_is_not_counted(self):
        cases = {**BASE['cases'], 'test/a.test.mjs :: two': 'fail'}
        ok, d = score.judge_tests(BASE, run_with(cases), {}, lambda f: set(f))
        self.assertTrue(ok)
        self.assertEqual(d['flaky'], ['test/a.test.mjs :: two'])

    def test_failing_before_is_not_a_regression(self):
        ok, _ = score.judge_tests(BASE, run_with(dict(BASE['cases'])), {}, no_rerun)
        self.assertTrue(ok)


class LintFormatTest(unittest.TestCase):
    def test_lint_without_json_fails_even_if_baseline_had_none(self):
        base = {**BASE, 'lint': None}
        self.assertTrue(score.lint_problems(base, run_with({}, lint=None)))

    def test_lint_exit_without_new_message_fails(self):
        self.assertTrue(score.lint_problems(BASE, run_with({}, lint_exit=1)))
        self.assertFalse(score.lint_problems(BASE, run_with({})))

    def test_format_exit_without_issue_lines_fails(self):
        self.assertTrue(score.format_problems(BASE, run_with({}, format_exit=1)))
        self.assertFalse(score.format_problems({**BASE, 'format_exit': 2}, run_with({}, format_exit=2)))


@NEEDS_HISTORY
class ProbeOverlayTest(unittest.TestCase):
    def test_probe_overlay_pins_the_helpers(self):
        for t in common.TASK_NAMES:
            task = common.load_task(t)
            self.assertEqual(task['probe'].get('pinned'), common.probe_pins(task['probe']['files']))
            overlay = score.probe_overlay(task)
            self.assertIn('test/helpers/rail-boot.mjs', overlay)
            self.assertIn('test/helpers/rail-dom.mjs', overlay)
            self.assertEqual(overlay['test/helpers/rail-boot.mjs'], task['fix'])
            for f in task['probe']['files']:
                self.assertIn(f, overlay)


class CacheKeyTest(unittest.TestCase):
    @NEEDS_HISTORY
    def test_f_key_covers_the_checks_spec(self):
        a = score.f_key('T1')
        self.assertEqual(a, score.f_key('T1', argparse.Namespace()))
        self.assertNotEqual(a, score.f_key('T1', checks_ref=common.A0_REPO_REF,
                                           checks=[{'path': 'x', 'cmd': 'true'}]))
        self.assertNotEqual(score.f_key('T1', checks_ref=common.A0_REPO_REF, checks=[{'path': 'x', 'cmd': 'true'}]),
                            score.f_key('T1', checks_ref=common.A0_REPO_REF, checks=[{'path': 'y', 'cmd': 'true'}]))
        self.assertNotEqual(a, score.f_key('T2'))

    def test_baseline_key_covers_the_image_digest(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / 'manifest.json').write_text(json.dumps({'x': 1}))
            with mock.patch.object(image, 'digest', return_value='sha256:aaa'):
                one = score.baseline_key(Path(d), 'T1')
            with mock.patch.object(image, 'digest', return_value='sha256:bbb'):
                two = score.baseline_key(Path(d), 'T1')
        self.assertNotEqual(one, two)


class TimeoutTest(unittest.TestCase):
    def test_timeout_is_a_failed_check(self):
        code, out = image.run_capture(['sleep', '5'], timeout=0.2)
        self.assertEqual(code, 124)
        self.assertIn('timed out', out)


if __name__ == '__main__':
    unittest.main()
