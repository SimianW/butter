"""blind.make_packet on a synthetic run (a real git bundle, no Docker): the packet holds none of the
run's SHAs, branch names, commit messages or notes/ content, and shows S and CHANGELOG.md changes
as added and removed lines only."""
import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path

from ablation import blind

ENV = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
ENV.update(GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_NOSYSTEM='1', GIT_AUTHOR_NAME='agent',
           GIT_AUTHOR_EMAIL='agent@example.invalid', GIT_COMMITTER_NAME='agent',
           GIT_COMMITTER_EMAIL='agent@example.invalid')
BRANCH = 'fix/rail-secret-branch'
MESSAGE = 'Secret subject line about the middle press'
BODY = 'A body line that names the condition text'
NOTES = 'NOTES-PRIVATE-CONTENT'


def git(repo, *args):
    return subprocess.run(['git', *args], cwd=repo, env=ENV, check=True, capture_output=True,
                          text=True).stdout.strip()


class PacketTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        repo = root / 'repo'
        repo.mkdir()
        git(repo, 'init', '-q', '-b', 'main', '--template=')
        (repo / 'extension').mkdir()
        (repo / 'extension/a.js').write_text('const a = 1;\n')
        (repo / 'GLOSSARY.md').write_text('# Glossary\n\nline one\nline two\nline three\n')
        (repo / 'CHANGELOG.md').write_text('# Changelog\n\n## [Unreleased]\n')
        git(repo, 'add', '-A')
        git(repo, 'commit', '-q', '-m', 'Initial commit')
        self.initial = git(repo, 'rev-parse', 'HEAD')
        git(repo, 'checkout', '-q', '-b', BRANCH)
        (repo / 'extension/a.js').write_text(
            f'const a = 2; // based on {self.initial[:9]}, see {BRANCH}\n')
        (repo / 'GLOSSARY.md').write_text('# Glossary\n\nline one\nline 2\nline three\n')
        (repo / 'docs/agents').mkdir(parents=True)
        (repo / 'docs/agents/new.md').write_text('new agent doc\n')
        (repo / 'CHANGELOG.md').write_text('# Changelog\n\n## [Unreleased]\n\n- Fixed it.\n')
        (repo / 'notes/runs').mkdir(parents=True)
        (repo / 'notes/runs/report.md').write_text(NOTES + '\n')
        git(repo, 'add', '-A')
        git(repo, 'commit', '-q', '-m', f'{MESSAGE}\n\n{BODY}')
        self.head = git(repo, 'rev-parse', 'HEAD')
        run = root / 'run'
        (run / 'score').mkdir(parents=True)
        git(repo, 'bundle', 'create', '-q', str(run / 'final.bundle'), '--all')
        (run / 'meta.json').write_text(json.dumps({'initial_commit': self.initial, 'task': 'T1'}))
        (run / 'score/npm-test.txt').write_text(
            f'✔ ok /work/repo/test/a.test.mjs at {self.head[:12]} on {BRANCH}\n')
        (run / 'score/lint.txt').write_text('/work/repo/extension/a.js\n')
        self.pid, _ = blind.make_packet(run, 'the prompt\n', root / 'packets')
        self.packet = root / 'packets' / self.pid
        self.text = '\n'.join(p.read_text() for p in sorted(self.packet.iterdir()))

    def tearDown(self):
        self.tmp.cleanup()

    def test_no_sha_branch_message_or_notes(self):
        for secret in (self.initial, self.initial[:7], self.initial[:9], self.head,
                       self.head[:12], BRANCH, 'fix/<branch>', MESSAGE, BODY, NOTES, 'notes/'):
            self.assertNotIn(secret, self.text, secret)
        self.assertNotIn('Initial commit', self.text)

    def test_s_and_changelog_changes_are_plus_minus_lines_only(self):
        diff = (self.packet / 'diff.patch').read_text()
        self.assertNotIn('index ', diff)
        self.assertNotIn('new file mode', diff)
        self.assertNotIn('/dev/null', diff)
        glossary = diff.split('diff --git a/GLOSSARY.md b/GLOSSARY.md\n', 1)[1].split('diff --git', 1)[0]
        self.assertEqual(glossary.splitlines(), ['--- a/GLOSSARY.md', '+++ b/GLOSSARY.md',
                                                 '-line two', '+line 2'])
        self.assertIn('+- Fixed it.', diff)
        self.assertNotIn('@@ -1,3', diff.split('CHANGELOG.md', 1)[1].split('diff --git', 1)[0])
        self.assertIn('@@', diff.split('extension/a.js', 1)[1])  # code keeps its hunks

    def test_paths_repo_relative_and_packet_files(self):
        self.assertNotIn('/work/repo', self.text)
        self.assertEqual(sorted(p.name for p in self.packet.iterdir()),
                         ['checks.txt', 'diff.patch', 'packet.json', 'prompt.md'])
        self.assertEqual(len(self.pid), 16)


if __name__ == '__main__':
    unittest.main()
