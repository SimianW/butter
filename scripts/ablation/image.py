#!/usr/bin/env python3
"""Builds the per-task Docker image (butter-ablation:<task>) and runs containers from it.

Usage: python3 scripts/ablation/image.py [T1 T2 ...]   (builds the images, prints their digests)

The build context, assembled under $ABLATION_DATA/images/<task>/: the host's Node (the `node` on
PATH, v24.17.0), Claude Code 2.1.337 (the ELF under ~/.local/share/claude/versions/, pinned), the
Playwright headless shell revision the base's playwright-core names, the base's package.json and
package-lock.json, and docker/abl-agent and docker/abl-post. Container is the small wrapper every
other module uses: create (always --network none), copy in, exec, copy out, remove.
"""
import json
import os
import shutil
import subprocess
import sys
import uuid
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common

CLAUDE_VERSION = '2.1.337'
CLAUDE_BIN = Path.home() / '.local/share/claude/versions' / CLAUDE_VERSION
PW_CACHE = Path.home() / '.cache/ms-playwright'
# Per-run limits: the host has 12 cores and 15 GB; three runs in parallel by default.
CPUS = os.environ.get('ABLATION_CPUS', '4')
MEMORY = os.environ.get('ABLATION_MEMORY', '4g')


def tag(task):
    return f'butter-ablation:{task}'


def node_home():
    node = Path(shutil.which('node')).resolve()
    return node.parent.parent


NODE_PARTS = ['bin/node', 'bin/npm', 'bin/npx', 'bin/corepack', 'include', 'share',
              'lib/node_modules/npm', 'lib/node_modules/corepack']


def copy_node(prefix, dest):
    """Copy only Node itself (node, npm, npx, corepack, headers, man pages) from the host prefix,
    not the other CLIs installed into it (other agents' global packages). Symlinks are kept, so
    bin/npm still points into lib/node_modules/npm."""
    prefix, dest = Path(prefix), Path(dest)
    for part in NODE_PARTS:
        src = prefix / part
        if not (src.exists() or src.is_symlink()):
            continue
        (dest / part).parent.mkdir(parents=True, exist_ok=True)
        if src.is_dir() and not src.is_symlink():
            shutil.copytree(src, dest / part, symlinks=True)
        else:
            shutil.copy2(src, dest / part, follow_symlinks=False)


def headless_revision(lock_json):
    """The chromium-headless-shell revision of the playwright-core the base installs: read from
    the host copy of the same version (browsers.json ships in the package)."""
    lock = json.loads(lock_json)
    version = lock['packages']['node_modules/playwright-core']['version']
    browsers = json.loads((common.REPO / 'node_modules/playwright-core/browsers.json').read_text())
    here = json.loads((common.REPO / 'node_modules/playwright-core/package.json').read_text())
    if here['version'] != version:
        raise SystemExit(f'host playwright-core {here["version"]} != base {version}')
    return next(b['revision'] for b in browsers['browsers'] if b['name'] == 'chromium-headless-shell')


def build(task_name, quiet=False):
    task = common.load_task(task_name)
    base = task['base']
    ctx = common.DATA / 'images' / task_name
    if ctx.exists():
        shutil.rmtree(ctx)
    ctx.mkdir(parents=True)
    lock = common.show(base, 'package-lock.json')
    (ctx / 'package-lock.json').write_bytes(lock)
    (ctx / 'package.json').write_bytes(common.show(base, 'package.json'))
    rev = headless_revision(lock)
    shell = f'chromium_headless_shell-{rev}'
    shutil.copytree(PW_CACHE / shell, ctx / 'ms-playwright' / shell, symlinks=False)
    copy_node(node_home(), ctx / 'node')
    if not CLAUDE_BIN.is_file():
        raise SystemExit(f'missing {CLAUDE_BIN}')
    shutil.copy2(CLAUDE_BIN, ctx / 'claude')
    for f in ('Dockerfile', 'abl-agent', 'abl-post'):
        shutil.copy2(common.HERE / 'docker' / f, ctx / f)
    cmd = ['docker', 'build', '--build-arg', f'UID={os.getuid()}', '-t', tag(task_name), str(ctx)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL if quiet else None)
    shutil.rmtree(ctx)
    return digest(task_name)


def digest(task_name):
    out = subprocess.run(['docker', 'image', 'inspect', '-f', '{{.Id}}', tag(task_name)],
                         capture_output=True, text=True)
    return out.stdout.strip() if out.returncode == 0 else None


def ensure(task_name):
    return digest(task_name) or build(task_name)


def run_capture(argv, timeout=None):
    """(exit code, combined output) of argv; (124, output so far + a note) on a timeout."""
    try:
        p = subprocess.run(argv, capture_output=True, timeout=timeout)
    except subprocess.TimeoutExpired as e:
        out = (e.stdout or b'') + (e.stderr or b'')
        return 124, out.decode(errors='replace') + f'\n[timed out after {timeout} s]'
    return p.returncode, (p.stdout + p.stderr).decode(errors='replace')


class Container:
    """One container from a task's image, always --network none, removed by close()."""

    def __init__(self, task_name, cmd=('sleep', 'infinity'), mounts=(), cpus=CPUS, memory=MEMORY):
        self.name = f'abl-{task_name}-{uuid.uuid4().hex[:10]}'
        args = ['docker', 'create', '--name', self.name, '--network', 'none', '--cpus', str(cpus),
                '--memory', memory, '--memory-swap', memory, '--pids-limit', '4096',
                '--hostname', 'sandbox']
        for src, dst in mounts:
            args += ['-v', f'{src}:{dst}']
        subprocess.run([*args, tag(task_name), *cmd], check=True, capture_output=True)

    def cp_in(self, src, dst):
        """Copy a directory's contents (or a file) in, keeping owners (`docker cp -a`)."""
        src = Path(src)
        source = f'{src}/.' if src.is_dir() else str(src)
        subprocess.run(['docker', 'cp', '-a', source, f'{self.name}:{dst}'], check=True,
                       capture_output=True)

    def cp_out(self, src, dst):
        out = subprocess.run(['docker', 'cp', f'{self.name}:{src}', str(dst)], capture_output=True)
        return out.returncode == 0

    def start(self):
        subprocess.run(['docker', 'start', self.name], check=True, capture_output=True)

    def exec(self, cmd, user='agent', workdir='/work/repo', env_file=None, timeout=None,
             stdout=None, stderr=None):
        args = ['docker', 'exec', '-u', user, '-w', workdir]
        if env_file:
            args += ['--env-file', str(env_file)]
        try:
            p = subprocess.run([*args, self.name, *cmd], timeout=timeout, stdout=stdout,
                               stderr=stderr, stdin=subprocess.DEVNULL,
                               **({} if stdout else {'capture_output': True}))
        except subprocess.TimeoutExpired:
            return None
        return p

    def sh(self, script, timeout=None, user='agent'):
        """Run a bash script; returns (exit code, combined output). A timeout is exit 124 with
        the output so far, recorded like any failed check rather than raised."""
        return run_capture(['docker', 'exec', '-u', user, '-w', '/work/repo', self.name,
                            'bash', '-c', script], timeout)

    def close(self):
        subprocess.run(['docker', 'rm', '-f', self.name], capture_output=True)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()


def main():
    for t in sys.argv[1:] or common.TASK_NAMES:
        print(t, build(t))


if __name__ == '__main__':
    main()
