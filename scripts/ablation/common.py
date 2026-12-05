"""Shared paths, text sets, task loading and git helpers for the text ablation harness.

The text sets are fixed here: S (every in-scope agent text file), D (the domain subset that
condition B keeps) and the agent-text tests (tests whose only job is to check agent text, present
only where every file they read is present). Everything else in a condition comes from the task's
base. Data (conditions, runs, packets, the sealed mapping) lives outside the repo under
$ABLATION_DATA, default ~/.local/share/text-ablation.
"""
import fnmatch
import hashlib
import io
import json
import os
import re
import subprocess
import tarfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TASKS = HERE / 'tasks'
TEXT = HERE / 'text'
DATA = Path(os.environ.get('ABLATION_DATA') or Path.home() / '.local/share/text-ablation')
AGENTS_REPO = Path.home() / '.agents'

# Default refs. A0 is today's unpruned text; A (the pruned text) defaults to the same refs until
# Phase 2 lands, and build_condition records that in the manifest.
A0_REPO_REF = '3dc4738489cc2688a7509757db02124e01f88b60'
C_AGENTS_PLACEHOLDER = TEXT / 'C-AGENTS.placeholder.md'
CLAUDE_LOADER = b'@AGENTS.md\n'  # 11 bytes: Claude Code loads AGENTS.md through it.

S_FILES = [
    'AGENTS.md', 'CLAUDE.md', 'CODING_STANDARDS.md', 'GLOSSARY.md',
    'docs/bugfix.md', 'docs/development.md', 'docs/history-rail.md', 'docs/how-it-works.md',
    'docs/install.md', 'docs/layout-storage-data.md', 'docs/layout-storage-design.md',
    'docs/runtime-api.md', 'design/palette.md', 'lab/README.md', 'notes/runs/README.md',
    'notes/diagnostics/README.md', 'notes/review.md',
]
S_DIRS = ['docs/agents/']
D_FILES = [
    'GLOSSARY.md', 'CODING_STANDARDS.md', 'design/palette.md', 'docs/how-it-works.md',
    'docs/history-rail.md', 'docs/install.md', 'docs/layout-storage-data.md',
    'docs/layout-storage-design.md', 'docs/runtime-api.md',
]
# Tests whose only job is to check agent text, with the text files each reads. Searched with
# `git grep` over test/ and scripts/ at the bases and at A0_REPO_REF: only this one qualifies (the
# others name a doc in a comment or list paths as data).
AGENT_TEXT_TESTS = {'test/agent-doc-size.test.mjs': ['AGENTS.md', 'docs/development.md']}

CONDITIONS = ['A0', 'A', 'B', 'C']
TASK_NAMES = ['T1', 'T2']

# The orphan commit every condition repo starts from.
GIT_IDENTITY = {'name': 'agent', 'email': 'agent@example.invalid'}
GIT_DATE = '2026-01-01T00:00:00+0000'

# Global text copied into HOME for A0 and A, from a commit of ~/.agents (never machine.md).
GLOBAL_FILES = {'claude/CLAUDE.md': '.claude/CLAUDE.md', 'AGENTS.md': '.agents/AGENTS.md',
                'delegation.md': '.agents/delegation.md'}
# Identical in every condition: Claude Code's own bootstrap, so it skips onboarding.
BOOTSTRAP = {'.claude.json': json.dumps({'hasCompletedOnboarding': True}, indent=2) + '\n'}


def is_s(path):
    """Whether a repo-relative path is in-scope agent text (S)."""
    return path in S_FILES or any(path.startswith(d) for d in S_DIRS)


def is_notes(path):
    return path.startswith('notes/')


def git(*args, cwd=REPO, check=True, binary=False, env=None, input=None):
    out = subprocess.run(['git', *args], cwd=cwd, capture_output=True, check=False, env=env,
                         input=input)
    if check and out.returncode:
        raise RuntimeError(f"git {' '.join(args)} failed: {out.stderr.decode(errors='replace')}")
    return out.stdout if binary else out.stdout.decode()


def rev(ref, repo=REPO):
    return git('rev-parse', '--verify', f'{ref}^{{commit}}', cwd=repo).strip()


def show(ref, path, repo=REPO):
    """A file's bytes at a ref, or None when it is not there."""
    out = subprocess.run(['git', 'show', f'{ref}:{path}'], cwd=repo, capture_output=True)
    return out.stdout if out.returncode == 0 else None


def is_shallow(repo=REPO):
    """True in a shallow clone (CI's checkout), which lacks the pinned commits some tests read."""
    return git('rev-parse', '--is-shallow-repository', cwd=repo).strip() == 'true'


def ls_tree(ref, repo=REPO):
    return [p for p in git('ls-tree', '-r', '--name-only', '-z', ref, cwd=repo).split('\0') if p]


def archive(ref, dest, paths=(), repo=REPO, deref=True):
    """Extract a ref's tree (or some paths of it) into dest. With deref, a symlink in the tree
    is replaced by a copy of what it points to inside the same tree."""
    data = git('archive', '--format=tar', ref, '--', *paths, cwd=repo, binary=True)
    dest = Path(dest)
    dest.mkdir(parents=True, exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        members = tar.getmembers()
        links = {m.name: m.linkname for m in members if m.issym()}
        tar.extractall(dest, members=[m for m in members if not m.issym()], filter='data')
    for name, target in links.items():
        if not deref:
            (dest / name).symlink_to(target)
            continue
        resolved = os.path.normpath(os.path.join(os.path.dirname(name), target))
        blob = show(ref, resolved, repo)
        if blob is None:
            raise RuntimeError(f'symlink {name} -> {target} leaves the tree; not copied')
        (dest / name).write_bytes(blob)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def files_under(root, skip=('.git', 'node_modules')):
    """Repo-relative POSIX paths of every regular file under root, sorted."""
    root = Path(root)
    out = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in skip)
        for f in filenames:
            p = Path(dirpath, f)
            if p.is_file() and not p.is_symlink():
                out.append(p.relative_to(root).as_posix())
    return sorted(out)


def load_task(name):
    task = json.loads((TASKS / f'{name}.json').read_text())
    task['prompt_text'] = (TASKS / task['prompt']).read_text()
    task['leakfilter_data'] = json.loads((TASKS / task['leakfilter']).read_text())
    return task


def match_any(path, globs):
    return any(fnmatch.fnmatchcase(path, g) for g in globs)


def condition_dir(task, cond):
    return DATA / 'conditions' / task / cond


def write_json(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, sort_keys=True) + '\n')


def resolve_source(spec, default_repo, default_ref='HEAD'):
    """Where a condition's text comes from: (repo path, commit sha). spec is a ref in default_repo,
    a checkout path (its HEAD), or PATH:REF (a ref in that checkout); None means default_ref."""
    repo, ref = Path(default_repo), default_ref
    if spec:
        head, sep, tail = spec.partition(':')
        if sep and Path(head).expanduser().is_dir():
            repo, ref = Path(head).expanduser(), tail
        elif Path(spec).expanduser().is_dir():
            repo, ref = Path(spec).expanduser(), 'HEAD'
        else:
            ref = spec
    repo = repo.resolve()
    return repo, rev(ref, repo=repo)


def add_source_args(ap):
    """The text sources of the four conditions, shared by build_condition, run.py and
    verify_conditions.py. A and B default to A0's sources until Phase 2's pruned text exists."""
    g = ap.add_argument_group('text sources (a ref, a checkout path, or PATH:REF)')
    g.add_argument('--a0-repo-ref', help=f'butter text for A0 (default {A0_REPO_REF[:7]})')
    g.add_argument('--a0-agents-ref', help='global text for A0 (default ~/.agents HEAD)')
    g.add_argument('--a-repo-ref', help="butter text for A and B's D files (default A0's)")
    g.add_argument('--a-agents-ref', help="global text for A (default A0's); e.g. ~/Dev/agents:phase2")
    g.add_argument('--c-agents-md', help="C's (and B's) AGENTS.md (default the placeholder)")


def cell_sources(args):
    """{cond: {'text': (repo, sha), 'agents': (repo, sha) or None, 'c_agents': Path or None}}."""
    a0_text = resolve_source(getattr(args, 'a0_repo_ref', None), REPO, A0_REPO_REF)
    a0_agents = resolve_source(getattr(args, 'a0_agents_ref', None), AGENTS_REPO)
    a_text = resolve_source(args.a_repo_ref, REPO) if getattr(args, 'a_repo_ref', None) else a0_text
    a_agents = (resolve_source(args.a_agents_ref, AGENTS_REPO)
                if getattr(args, 'a_agents_ref', None) else a0_agents)
    c_md = Path(getattr(args, 'c_agents_md', None) or C_AGENTS_PLACEHOLDER).expanduser().resolve()
    return {'A0': {'text': a0_text, 'agents': a0_agents, 'c_agents': None},
            'A': {'text': a_text, 'agents': a_agents, 'c_agents': None,
                  'same_as_a0': a_text == a0_text and a_agents == a0_agents},
            'B': {'text': a_text, 'agents': None, 'c_agents': c_md},
            'C': {'text': a_text, 'agents': None, 'c_agents': c_md}}


def source_stamp(src):
    """What a manifest records of a cell's sources, to tell whether a built cell matches."""
    return {'text_repo': str(src['text'][0]), 'text_ref': src['text'][1],
            'agents_repo': str(src['agents'][0]) if src['agents'] else None,
            'agents_ref': src['agents'][1] if src['agents'] else None,
            'c_agents_sha256': sha256(src['c_agents'].read_bytes()) if src['c_agents'] else None}


IMPORT = re.compile(r"""(?:import|from)\s*['"](\.{1,2}/[^'"]+)['"]|import\([^)]*['"](\.{1,2}/[^'"]+)['"]""")


def probe_pins(files, ref_of=None):
    """{path: ref} of the local modules the probe files import, transitively (test/helpers/* and
    harness lists such as lab/harness/rail-scripts.mjs), each from the ref its importer came from;
    extension/** (the code under test) and the probe files themselves are left out."""
    pins, todo = {}, [(p, r) for p, r in files.items()]
    while todo:
        path, ref = todo.pop()
        text = (show(ref, path) or b'').decode(errors='replace')
        for m in IMPORT.finditer(text):
            dep = os.path.normpath(os.path.join(os.path.dirname(path), m.group(1) or m.group(2)))
            if dep.startswith('extension/') or dep in files or dep in pins:
                continue
            if show(ref, dep) is None:
                continue
            pins[dep] = ref
            todo.append((dep, ref))
    return dict(sorted(pins.items()))
