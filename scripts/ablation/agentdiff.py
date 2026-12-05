"""The agent's change as a diff: from the run's final bundle, base (the condition's initial commit)
to HEAD, read on the host in a scratch repo (fetching a bundle runs nothing from it).

`scored_diff` drops changes to S files and notes/** (what score.py applies to the fixed scoring
tree); `full_diff` keeps everything (what blind.py rewrites into the packet).
"""
import os
import subprocess
import tempfile
from pathlib import Path

from ablation import common

ENV = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
ENV.update({'GIT_CONFIG_GLOBAL': '/dev/null', 'GIT_CONFIG_NOSYSTEM': '1'})


def _git(repo, *args, binary=False, check=True):
    return common.git(*args, cwd=repo, env=ENV, binary=binary, check=check)


class RunRepo:
    """A scratch repo holding the run's bundle; use as a context manager."""

    def __init__(self, run_dir, initial_commit):
        self.tmp = tempfile.TemporaryDirectory(prefix='abl-diff-')
        self.repo = Path(self.tmp.name)
        _git(self.repo, 'init', '-q', '--template=')
        bundle = Path(run_dir) / 'final.bundle'
        if not bundle.is_file():
            raise RuntimeError('no final.bundle')
        heads = dict(reversed(ln.split(' ', 1)) for ln in
                     _git(self.repo, 'bundle', 'list-heads', str(bundle)).splitlines() if ' ' in ln)
        _git(self.repo, 'fetch', '-q', str(bundle), '+refs/*:refs/remotes/run/*')
        # The bundle's HEAD is the agent's checked-out commit; FETCH_HEAD's first line need not be.
        self.head = heads.get('HEAD') or heads.get('refs/heads/main')
        if not self.head:
            raise RuntimeError('the bundle has no HEAD')
        _git(self.repo, 'update-ref', 'refs/remotes/run/HEAD', self.head)
        self.base = initial_commit
        if subprocess.run(['git', 'cat-file', '-e', f'{initial_commit}^{{commit}}'],
                          cwd=self.repo, env=ENV, capture_output=True).returncode != 0:
            raise RuntimeError(f'the base {initial_commit[:12]} is not in the bundle')

    def diff(self, exclude=(), extra=()):
        spec = ['.', *[f':(exclude,glob){g}' for g in exclude]]
        return _git(self.repo, 'diff', '--binary', '--no-renames', '--full-index', *extra,
                    self.base, self.head, '--', *spec, binary=True)

    def changed(self):
        out = _git(self.repo, 'diff', '--name-only', '--no-renames', self.base, self.head)
        return [p for p in out.splitlines() if p]

    def renames(self):
        """{old path: new path} for files the change renamed."""
        out = _git(self.repo, 'diff', '--name-status', '-M', self.base, self.head)
        return {p[1]: p[2] for p in (ln.split('\t') for ln in out.splitlines()) if p[0].startswith('R')}

    def commits(self):
        """[(sha, full message)] of every commit reachable from any fetched ref."""
        out = _git(self.repo, 'log', '--all', '--format=%H%x00%B%x01')
        return [tuple(x.strip('\n').split('\0', 1)) for x in out.split('\x01') if x.strip()]

    def refs(self):
        out = _git(self.repo, 'for-each-ref', '--format=%(refname)')
        return [r.split('refs/remotes/run/', 1)[-1] for r in out.splitlines()]

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.tmp.cleanup()


def scored_excludes(changed, extra=()):
    """Glob excludes for scoring: every changed S file, notes/**, and any extra globs."""
    return sorted({p for p in changed if common.is_s(p)}) + ['notes/**', *extra]
