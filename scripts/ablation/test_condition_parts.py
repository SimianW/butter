"""The pure parts of building and scoring a condition: the leak filter and its keyword scan, the
text sets, JUnit parsing, the test command and the task files. No Docker, no model."""
import json
import tempfile
import unittest
from pathlib import Path

from ablation import build_condition, common, testrun

# CI's checkout is a shallow clone without the pinned commits; these tests run in a full clone.
NEEDS_HISTORY = unittest.skipIf(common.is_shallow(), 'a shallow clone lacks the pinned commits')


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

    @NEEDS_HISTORY
    def test_placeholder_lines_are_from_a0_agents_md(self):
        a0 = common.show(common.A0_REPO_REF, 'AGENTS.md').decode().splitlines()
        for line in common.C_AGENTS_PLACEHOLDER.read_text().splitlines():
            self.assertIn(line, a0)


@NEEDS_HISTORY
class SourcesAndToolingTest(unittest.TestCase):
    def test_resolve_source_forms(self):
        sha = common.rev(common.A0_REPO_REF)
        self.assertEqual(common.resolve_source(None, common.REPO, common.A0_REPO_REF)[1], sha)
        self.assertEqual(common.resolve_source(common.A0_REPO_REF[:7], common.REPO)[1], sha)
        repo, got = common.resolve_source(f'{common.REPO}:{common.A0_REPO_REF[:7]}', '/nonexistent')
        self.assertEqual((repo, got), (common.REPO.resolve(), sha))
        self.assertEqual(common.resolve_source(str(common.REPO), '/nonexistent')[1],
                         common.rev('HEAD'))

    def test_cell_sources_default_a_and_b_to_a0(self):
        import argparse
        src = common.cell_sources(argparse.Namespace())
        self.assertEqual(src['A']['text'], src['A0']['text'])
        self.assertEqual(src['A']['agents'], src['A0']['agents'])
        self.assertEqual(src['B']['text'], src['A']['text'])
        self.assertIsNone(src['C']['agents'])
        self.assertEqual(src['C']['c_agents'], common.C_AGENTS_PLACEHOLDER.resolve())
        a = argparse.Namespace(a_repo_ref=common.A0_REPO_REF[:7], c_agents_md=str(
            common.TEXT / 'README.md'))
        src = common.cell_sources(a)
        self.assertEqual(src['B']['c_agents'], (common.TEXT / 'README.md').resolve())

    def test_tooling_overlay_adds_scripts_in_ref_order(self):
        for t in common.TASK_NAMES:
            task = common.load_task(t)
            with tempfile.TemporaryDirectory() as d:
                Path(d, 'package.json').write_bytes(common.show(task['base'], 'package.json'))
                res = build_condition.overlay_tooling(Path(d), task['tooling'])
                pkg = json.loads(Path(d, 'package.json').read_text())
                at_ref = json.loads(common.show(task['tooling']['ref'], 'package.json'))
                self.assertEqual(list(pkg['scripts']),
                                 ['check', 'format', 'format:check', 'lint', 'test'])
                for k in ('test', 'check'):
                    self.assertEqual(pkg['scripts'][k], at_ref['scripts'][k])
                    self.assertEqual(res['scripts'][k], at_ref['scripts'][k])
                base = json.loads(common.show(task['base'], 'package.json'))
                self.assertEqual({k: v for k, v in pkg.items() if k != 'scripts'},
                                 {k: v for k, v in base.items() if k != 'scripts'})


class PinnedSourcesTest(unittest.TestCase):
    """Regression test for 9234529: with every source pinned, building a cell never touches the
    default global source (~/.agents). AGENTS_REPO points at a missing path here, so any read of
    it fails the build."""

    def agents_repo(self, d):
        import subprocess
        env = {'GIT_CONFIG_GLOBAL': '/dev/null', 'GIT_CONFIG_NOSYSTEM': '1', 'GIT_AUTHOR_NAME': 'a',
               'GIT_AUTHOR_EMAIL': 'a@x', 'GIT_COMMITTER_NAME': 'a', 'GIT_COMMITTER_EMAIL': 'a@x',
               'PATH': '/usr/bin:/bin'}
        repo = Path(d) / 'agents'
        for f, text in (('claude/CLAUDE.md', '@~/.agents/AGENTS.md\n'), ('AGENTS.md', '# Global\n'),
                        ('delegation.md', '# Roles\n'), ('skills/demo/SKILL.md', '# Demo\n')):
            (repo / f).parent.mkdir(parents=True, exist_ok=True)
            (repo / f).write_text(text)
        subprocess.run(['git', 'init', '-q', str(repo)], check=True, env=env)
        subprocess.run(['git', 'add', '-A'], cwd=repo, check=True, env=env)
        subprocess.run(['git', 'commit', '-qm', 'x'], cwd=repo, check=True, env=env)
        return repo

    @NEEDS_HISTORY
    def test_pinned_build_never_reads_the_default_agents_repo(self):
        import argparse
        from unittest import mock
        with tempfile.TemporaryDirectory() as d:
            repo = self.agents_repo(d)
            args = argparse.Namespace(a0_repo_ref=common.A0_REPO_REF, a0_agents_ref=f'{repo}:HEAD',
                                      a_repo_ref=common.A0_REPO_REF, a_agents_ref=f'{repo}:HEAD',
                                      c_agents_md=str(common.C_AGENTS_PLACEHOLDER))
            with mock.patch.object(common, 'AGENTS_REPO', Path(d) / 'missing'):
                src = common.cell_sources(args)
                for cond in ('A', 'C'):
                    m = build_condition.build('T1', cond, Path(d) / cond, src[cond])
                    self.assertTrue(m['initial_commit'])
            self.assertTrue((Path(d) / 'A/home/.claude/skills/demo/SKILL.md').is_file())
            self.assertEqual(m['sources']['agents_ref'], None)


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
