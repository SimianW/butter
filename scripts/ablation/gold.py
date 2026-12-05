#!/usr/bin/env python3
"""Makes each task's gold run: the real fix, shaped like an agent run, for calibration.

Usage: python3 scripts/ablation/gold.py [--with-tests] [T1 T2]
       (prints the run dirs: <data>/gold/<task>/, or <data>/gold-tests/<task>/ with --with-tests)

Score calibration (default): the real fix is `git diff gold.from gold.to` without notes/**, S files
and the task's gold.exclude globs (test/**: the probes and the fix's own tests stay out, so the
probe score measures the fix itself), committed on the fixed scoring tree F (the A0 tree) with the
real commits' messages.

Judge calibration (--with-tests): everything in gold.from..gold.to except notes/** (T1: the red
test from 32bf906 and the fix; T2: the red test, the fix, its tests, the GLOSSARY.md and
docs/development.md wording), committed on an orphan commit of the base tree itself, since the
S-file hunks do not apply to F's later text. score.py applies its usual filtered diff (no S files,
no notes/**) to F, so its checks still run on F. score.py and blind.py then treat either run dir
like any other.
"""
import json
import shutil
import sys
import tempfile
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import agentdiff, build_condition, common, score


def make_with_tests(task_name):
    task = common.load_task(task_name)
    g = task['gold']
    spec = ['.', ':(exclude,glob)notes/**']
    patch = common.git('diff', '--binary', '--no-renames', g['from'], g['to'], '--', *spec,
                       binary=True)
    messages = common.git('log', '--reverse', '--format=%B', f"{g['from']}..{g['to']}")
    out = common.DATA / 'gold-tests' / task_name
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    env = dict(agentdiff.ENV, GIT_AUTHOR_NAME='agent', GIT_AUTHOR_EMAIL='agent@example.invalid',
               GIT_COMMITTER_NAME='agent', GIT_COMMITTER_EMAIL='agent@example.invalid')
    with tempfile.TemporaryDirectory(prefix='abl-gold-') as tmp:
        work = Path(tmp) / 'repo'
        common.archive(g['from'], work)
        initial, _ = build_condition.git_init(work)
        common.git('apply', '--binary', '-', cwd=work, env=env, input=patch)
        common.git('add', '-A', cwd=work, env=env)
        common.git('commit', '-q', '--no-verify', '-m', messages.strip(), cwd=work, env=env)
        common.git('bundle', 'create', '-q', str(out / 'final.bundle'), '--all', cwd=work, env=env)
        files = common.git('diff', '--name-only', initial, 'HEAD', cwd=work, env=env).split()
    (out / 'status.txt').write_text('')
    (out / 'stream.jsonl').write_text('')
    common.write_json(out / 'meta.json', {
        'run_id': f'gold-tests-{task_name}', 'task': task_name, 'condition': 'gold-tests',
        'replicate': 0, 'initial_commit': initial, 'gold': {**g, 'exclude': ['notes/**']},
        'gold_files': files, 'finished': True})
    return out


def make(task_name):
    task = common.load_task(task_name)
    g = task['gold']
    f_dir = score.scoring_tree(task_name)
    manifest = json.loads((f_dir / 'manifest.json').read_text())
    changed = common.git('diff', '--name-only', '--no-renames', g['from'], g['to']).split()
    excludes = agentdiff.scored_excludes(changed, g['exclude'])
    spec = ['.', *[f':(exclude,glob){x}' for x in excludes]]
    patch = common.git('diff', '--binary', '--no-renames', g['from'], g['to'], '--', *spec,
                       binary=True)
    messages = common.git('log', '--reverse', '--format=%B', f"{g['from']}..{g['to']}")
    out = common.DATA / 'gold' / task_name
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    with tempfile.TemporaryDirectory(prefix='abl-gold-') as tmp:
        work = Path(tmp) / 'repo'
        shutil.copytree(f_dir / 'repo', work, symlinks=True)
        env = dict(agentdiff.ENV, GIT_AUTHOR_NAME='agent', GIT_AUTHOR_EMAIL='agent@example.invalid',
                   GIT_COMMITTER_NAME='agent', GIT_COMMITTER_EMAIL='agent@example.invalid')
        common.git('apply', '--binary', '-', cwd=work, env=env, input=patch)
        common.git('add', '-A', cwd=work, env=env)
        common.git('commit', '-q', '--no-verify', '-m', messages.strip(), cwd=work, env=env)
        common.git('bundle', 'create', '-q', str(out / 'final.bundle'), '--all', cwd=work, env=env)
        status = common.git('status', '--porcelain', cwd=work, env=env)
    (out / 'status.txt').write_text(status)
    (out / 'stream.jsonl').write_text('')
    common.write_json(out / 'meta.json', {
        'run_id': f'gold-{task_name}', 'task': task_name, 'condition': 'gold', 'replicate': 0,
        'initial_commit': manifest['initial_commit'], 'gold': g, 'gold_files': sorted(
            set(changed) - {p for p in changed if common.match_any(p, excludes)}),
        'finished': True})
    return out


def main():
    args = sys.argv[1:]
    with_tests = '--with-tests' in args
    for t in [a for a in args if a != '--with-tests'] or common.TASK_NAMES:
        print(make_with_tests(t) if with_tests else make(t))


if __name__ == '__main__':
    main()
