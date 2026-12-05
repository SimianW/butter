"""Isolation around the attempt and the judge: the judge's bwrap view holds only its temp dir and
runtime, so the sealed mapping and the run data are out of reach (L2); collected artifacts must
be regular files (L5); an attempt with network or outside access is excluded and one that failed
before its first tool call is an infrastructure retry (L8); the image copies only Node itself from
the host prefix (O4). No Docker, no model."""
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

from ablation import common, image, judge, leak_audit, run, stream


class JudgeViewTest(unittest.TestCase):
    def test_argv_binds_only_tmp_release_and_system(self):
        argv = judge.bwrap_argv('/tmp/abl-judge-x', '/opt/codex-release')
        self.assertEqual(argv[:2], ['bwrap', '--unshare-all'])
        binds = [argv[i + 2] for i, a in enumerate(argv) if a in ('--bind', '--ro-bind')]
        self.assertIn('/tmp/abl-judge-x', binds)
        self.assertIn('/opt/codex-release', binds)
        self.assertFalse([b for b in binds if b in (str(Path.home()), str(common.DATA)) or
                          b.startswith(str(common.DATA))])
        rw = [argv[i + 2] for i, a in enumerate(argv) if a == '--bind']
        self.assertEqual(rw, ['/tmp/abl-judge-x'])

    @unittest.skipUnless(shutil.which('bwrap'), 'bwrap not installed')
    def test_files_outside_the_view_cannot_be_read(self):
        with tempfile.TemporaryDirectory() as inside, tempfile.TemporaryDirectory(dir=Path.home()) as outside:
            Path(inside, 'ok').write_text('visible')
            Path(outside, 'mapping.json').write_text('sealed')
            argv = judge.bwrap_argv(inside, '/usr/bin') + ['--', '/usr/bin/cat']
            seen = subprocess.run(argv + [f'{inside}/ok'], capture_output=True, text=True)
            hidden = subprocess.run(argv + [f'{outside}/mapping.json'], capture_output=True, text=True)
        self.assertEqual(seen.stdout, 'visible')
        self.assertNotEqual(hidden.returncode, 0)
        self.assertNotIn('sealed', hidden.stdout)


class CollectTest(unittest.TestCase):
    def test_symlink_or_missing_artifact_fails(self):
        with tempfile.TemporaryDirectory() as d:
            for f in run.REQUIRED:
                Path(d, f).write_text('x')
            self.assertIsNone(run.check_regular(d, run.REQUIRED))
            os.unlink(Path(d, 'status.txt'))
            os.symlink('/etc/passwd', Path(d, 'status.txt'))
            self.assertIn('status.txt', run.check_regular(d, run.REQUIRED))
            os.unlink(Path(d, 'status.txt'))
            self.assertIn('status.txt', run.check_regular(d, run.REQUIRED))

    def test_collect_fails_on_a_failed_copy_or_odd_file(self):
        class Fake:
            def __init__(self, listing, copies):
                self.listing, self.copies = listing, copies

            def sh(self, script, user='agent', timeout=None):
                return 0, self.listing

            def cp_out(self, src, dst):
                name = Path(src).name
                if name in self.copies:
                    Path(dst).write_text('x')
                    return True
                return False
        with tempfile.TemporaryDirectory() as d:
            self.assertIn('non-regular', run.collect(Fake('/run/abl-out/final.bundle\n', []), d))
        with tempfile.TemporaryDirectory() as d:
            self.assertIn('head.txt', run.collect(Fake('', ['final.bundle', 'status.txt']), d))
        with tempfile.TemporaryDirectory() as d:
            self.assertIsNone(run.collect(Fake('', list(run.REQUIRED)), d))


def use(name, **inp):
    return {'type': 'assistant', 'message': {'content': [
        {'type': 'tool_use', 'id': 't', 'name': name, 'input': inp}]}}


class EligibilityTest(unittest.TestCase):
    def check(self, events):
        evs = stream.parse('\n'.join(json.dumps(e) for e in events))
        return leak_audit.eligibility(leak_audit.audit(evs, 'C', {'prettier'}), evs)

    def test_kinds(self):
        ok = {'type': 'result', 'subtype': 'success', 'is_error': False}
        self.assertEqual(self.check([use('Bash', command='git log -1'), ok]), 'eligible')
        self.assertEqual(self.check([use('Bash', command='curl -s https://x'), ok]),
                         'excluded: network')
        self.assertEqual(self.check([use('Read', file_path='/opt/x'), ok]),
                         'excluded: outside-path')
        self.assertEqual(self.check([{'type': 'result', 'is_error': True}]), 'infra-retry')
        self.assertEqual(self.check([]), 'infra-retry')


class NodeCopyTest(unittest.TestCase):
    def test_only_node_itself_is_copied(self):
        with tempfile.TemporaryDirectory() as d:
            pre, dest = Path(d, 'prefix'), Path(d, 'dest')
            for f in ('bin/node', 'bin/codex', 'bin/t3', 'include/node/x.h', 'share/man/node.1',
                      'lib/node_modules/npm/bin/npm-cli.js', 'lib/node_modules/@openai/codex/x',
                      'lib/node_modules/t3/x', 'lib/node_modules/corepack/x'):
                (pre / f).parent.mkdir(parents=True, exist_ok=True)
                (pre / f).write_text('x')
            os.symlink('../lib/node_modules/npm/bin/npm-cli.js', pre / 'bin/npm')
            image.copy_node(pre, dest)
            got = sorted(str(p.relative_to(dest)) for p in dest.rglob('*') if not p.is_dir())
        self.assertEqual(got, ['bin/node', 'bin/npm', 'include/node/x.h',
                               'lib/node_modules/corepack/x', 'lib/node_modules/npm/bin/npm-cli.js',
                               'share/man/node.1'])


if __name__ == '__main__':
    unittest.main()
