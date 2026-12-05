#!/usr/bin/env python3
"""Builds one condition of one task: the repo the agent starts in and its HOME.

Usage: python3 scripts/ablation/build_condition.py --task T1 --cond {A0,A,B,C} [--out DIR]
       [--a0-repo-ref S] [--a0-agents-ref S] [--a-repo-ref S] [--a-agents-ref S] [--c-agents-md PATH]
       [--checks-ref REF --checks SPEC.json]
       (S: a ref, a checkout path, or PATH:REF; see common.add_source_args)

Writes DIR/repo (a git repo with one orphan commit "Initial commit"), DIR/home (copied to
/home/agent) and DIR/manifest.json (refs, sha256 and size of every text and HOME file, the leak
filter's results, the checks overlay's results, the initial commit).

  A0  every S file from --a0-repo-ref (default A0_REPO_REF) + global text from --a0-agents-ref
      (default the current HEAD of ~/.agents, read with `git archive`, never machine.md).
  A   the same from --a-repo-ref and --a-agents-ref (the pruned text); until Phase 2 lands they
      default to A0's and the manifest says so.
  B   C's AGENTS.md + CLAUDE.md + the D files from --a-repo-ref, byte-identical to A's. Empty HOME.
  C   --c-agents-md (default text/C-AGENTS.placeholder.md) + CLAUDE.md. Empty HOME.

CLAUDE.md is the 11-byte loader `@AGENTS.md` everywhere. Code and records come from the task's
base, plus the task's tooling overlay (`tooling` in the task JSON: package.json scripts from a
later ref, identical in every condition). Steps: export the base, delete every S file and
agent-text test, overlay the tooling, overlay the text, add the
agent-text tests whose files are all present, overlay checks, apply the leak filter, scan for its
keywords (fails if one survives outside the allowlist), write HOME, commit. A checks spec is a JSON
list of {"path", "cmd"}: each path comes from --checks-ref and its cmd must pass on the condition
tree in the task's image (--network none) before the agent starts, or it is left out and the
manifest says why.
"""
import argparse
import json
import os
import re
import shutil
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common



def overlay_tooling(repo, tooling):
    """Add the task's tooling scripts (from tooling.ref's package.json) to the base's package.json,
    identically in every condition: today's text tells agents to run `npm test` and `npm run
    check`, which the bases do not define. Fails if the base's package.json is not in the
    canonical 2-space JSON layout, so nothing else in it changes."""
    if not tooling:
        return None
    path = repo / 'package.json'
    text = path.read_text()
    pkg = json.loads(text)
    if json.dumps(pkg, indent=2, ensure_ascii=False) + '\n' != text:
        raise SystemExit('the base package.json is not canonical JSON; overlay by hand')
    src = json.loads(common.show(tooling['ref'], 'package.json'))['scripts']
    added = {k: src[k] for k in tooling['package_scripts']}
    old = pkg.get('scripts', {})
    clash = [k for k in added if k in old and old[k] != added[k]]
    if clash:
        raise SystemExit(f'the base already defines {clash} differently')
    # The order of tooling.ref's package.json: check first, test after the base's scripts.
    order = [k for k in src if k in added or k in old] + [k for k in old if k not in src]
    pkg['scripts'] = {k: added.get(k, old.get(k)) for k in order}
    path.write_text(json.dumps(pkg, indent=2, ensure_ascii=False) + '\n')
    return {'file': 'package.json', 'ref': common.rev(tooling['ref']), 'scripts': added}


def apply_leak_filter(root, leakfilter):
    """Apply every entry to its file under root when the file is present. Returns one result per
    entry: applied (count), absent (file not in this condition) or unmatched (file present, find
    not found)."""
    results = []
    for e in leakfilter['entries']:
        p = Path(root) / e['file']
        if not p.is_file():
            results.append({'file': e['file'], 'find': e['find'], 'result': 'absent'})
            continue
        text = p.read_text()
        n = text.count(e['find'])
        if n:
            p.write_text(text.replace(e['find'], e['replace']))
        results.append({'file': e['file'], 'find': e['find'],
                        'result': f'applied {n}' if n else 'unmatched'})
    return results


def keyword_pattern(kw):
    """A keyword matches case-insensitively, and not inside a longer word: `#111` does not match
    the colour `#111111`."""
    left = r'(?<!\w)' if kw[0].isalnum() or kw[0] == '#' else ''
    right = r'(?!\w)' if kw[-1].isalnum() else ''
    return re.compile(left + re.escape(kw) + right, re.IGNORECASE)


def keyword_hits(files, leakfilter):
    """[(label, keyword, line)] for every keyword in the given {label: path} files, minus the
    allowlist ({"file": glob, "keyword": k})."""
    hits = []
    allow = leakfilter.get('allowlist', [])
    patterns = {kw: keyword_pattern(kw) for kw in leakfilter['keywords']}
    for label, path in files.items():
        try:
            text = Path(path).read_text(errors='replace')
        except OSError:
            continue
        for kw, pat in patterns.items():
            if not pat.search(text):
                continue
            if any(kw == a['keyword'] and common.match_any(label, [a['file']]) for a in allow):
                continue
            for line in text.splitlines():
                if pat.search(line):
                    hits.append((label, kw, line.strip()[:160]))
    return hits


def write_home(home, cond, agents):
    home.mkdir(parents=True)
    for rel, text in common.BOOTSTRAP.items():
        (home / rel).write_text(text)
    if cond not in ('A0', 'A'):
        return
    agents_repo, agents_ref = agents
    for src, dst in common.GLOBAL_FILES.items():
        blob = common.show(agents_ref, src, repo=agents_repo)
        if blob is None:
            raise SystemExit(f'{agents_repo} {agents_ref} has no {src}')
        (home / dst).parent.mkdir(parents=True, exist_ok=True)
        (home / dst).write_bytes(blob)
    tmp = home.parent / 'skills-tmp'
    common.archive(agents_ref, tmp, ['skills'], repo=agents_repo, deref=True)
    shutil.move(str(tmp / 'skills'), str(home / '.claude/skills'))
    shutil.rmtree(tmp)


def overlay_checks(task_name, repo, checks_ref, spec):
    """Copy each check's path from checks_ref and keep it only if its cmd passes on the tree."""
    from ablation import image
    results = []
    for check in spec:
        blob = common.show(checks_ref, check['path'])
        if blob is None:
            results.append({**check, 'kept': False, 'why': f'not at {checks_ref}'})
            continue
        dst = repo / check['path']
        old = dst.read_bytes() if dst.exists() else None
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(blob)
        image.ensure(task_name)
        with image.Container(task_name) as c:
            c.cp_in(repo, '/work/repo')
            c.start()
            code, out = c.sh(check['cmd'], timeout=1800)
        if code == 0:
            results.append({**check, 'kept': True})
            continue
        if old is None:
            dst.unlink()
        else:
            dst.write_bytes(old)
        results.append({**check, 'kept': False, 'why': f'exit {code}: {out[-2000:]}'})
    return results


def git_init(repo):
    env = {**os.environ, 'GIT_CONFIG_GLOBAL': '/dev/null', 'GIT_CONFIG_NOSYSTEM': '1',
           'GIT_AUTHOR_DATE': common.GIT_DATE, 'GIT_COMMITTER_DATE': common.GIT_DATE}
    for k in [k for k in env if k.startswith('GIT_') and k not in (
            'GIT_CONFIG_GLOBAL', 'GIT_CONFIG_NOSYSTEM', 'GIT_AUTHOR_DATE', 'GIT_COMMITTER_DATE')]:
        env.pop(k)
    run = lambda *a: common.git(*a, cwd=repo, env=env)  # noqa: E731
    run('init', '-q', '-b', 'main', '--template=')
    run('config', 'user.name', common.GIT_IDENTITY['name'])
    run('config', 'user.email', common.GIT_IDENTITY['email'])
    (repo / '.git/info').mkdir(parents=True, exist_ok=True)
    (repo / '.git/info/exclude').write_text('node_modules/\n')
    run('add', '-A', '-f')
    run('commit', '-q', '--no-verify', '-m', 'Initial commit')
    return run('rev-parse', 'HEAD').strip(), run('rev-parse', 'HEAD^{tree}').strip()


def build(task_name, cond, out, src=None, checks_ref=None, checks=None):
    """Build one cell. src is common.cell_sources(args)[cond] (default: every default source)."""
    task = common.load_task(task_name)
    src = src or common.cell_sources(argparse.Namespace())[cond]
    out = Path(out)
    if out.exists():
        shutil.rmtree(out)
    repo, home = out / 'repo', out / 'home'
    notes = []
    text_repo, text_ref = src['text']
    defaults = common.cell_sources(argparse.Namespace())['A0']
    if cond == 'A' and src['text'] == defaults['text'] and src['agents'] == defaults['agents']:
        notes.append('A uses the A0 refs: the pruned text (Phase 2) is not available yet.')
    c_agents = src['c_agents'] or common.C_AGENTS_PLACEHOLDER
    if cond in ('B', 'C') and c_agents.resolve() == common.C_AGENTS_PLACEHOLDER.resolve():
        notes.append("C's AGENTS.md is the placeholder text/C-AGENTS.placeholder.md.")

    base = common.rev(task['base'])
    common.archive(base, repo)
    if (repo / '.husky').exists():
        raise SystemExit('the base has .husky/: set the hooks up the same way in every condition')
    notes.append('Hooks: none in any condition (the base has no .husky/ and no prepare script).')
    removed = [p for p in common.files_under(repo) if common.is_s(p) or p in common.AGENT_TEXT_TESTS]
    for p in removed:
        (repo / p).unlink()
    tooling = overlay_tooling(repo, task.get('tooling'))

    if cond in ('A0', 'A'):
        text = {p: common.show(text_ref, p, text_repo)
                for p in common.ls_tree(text_ref, text_repo) if common.is_s(p)}
    else:
        text = {p: common.show(text_ref, p, text_repo) for p in common.D_FILES if cond == 'B'}
        text = {p: b for p, b in text.items() if b is not None}
        text['AGENTS.md'] = c_agents.read_bytes()
    if text.get('CLAUDE.md', common.CLAUDE_LOADER) != common.CLAUDE_LOADER:
        notes.append(f'CLAUDE.md at {text_ref[:12]} is not the loader; replaced by it.')
    text['CLAUDE.md'] = common.CLAUDE_LOADER
    for p, blob in text.items():
        (repo / p).parent.mkdir(parents=True, exist_ok=True)
        (repo / p).write_bytes(blob)

    agent_tests = []
    for t, reads in common.AGENT_TEXT_TESTS.items():
        blob = common.show(text_ref, t, text_repo)
        if blob is not None and all((repo / r).is_file() for r in reads):
            (repo / t).write_bytes(blob)
            agent_tests.append(t)

    check_results = []
    if checks_ref and checks:
        check_results = overlay_checks(task_name, repo, common.rev(checks_ref), checks)

    leak = apply_leak_filter(repo, task['leakfilter_data'])
    write_home(home, cond, src['agents'])
    text_files = [p for p in common.files_under(repo) if common.is_s(p)]
    home_files = common.files_under(home, skip=())
    scan = {p: repo / p for p in text_files}
    scan.update({f'~/{p}': home / p for p in home_files})
    hits = keyword_hits(scan, task['leakfilter_data'])
    if hits:
        for h in hits:
            print('LEAK', *h, file=sys.stderr)
        raise SystemExit(f'{task_name} {cond}: {len(hits)} leak keyword hit(s) survive the filter')

    commit, tree = git_init(repo)
    entry = lambda p: {'sha256': common.sha256(p.read_bytes()), 'size': p.stat().st_size}  # noqa
    manifest = {
        'task': task_name, 'cond': cond, 'base': base, 'text_repo': str(text_repo),
        'text_ref': text_ref, 'agents_repo': str(src['agents'][0]) if src['agents'] else None,
        'agents_ref': src['agents'][1] if src['agents'] else None,
        'sources': common.source_stamp({**src, 'c_agents': src['c_agents'] and c_agents}),
        'tooling_overlay': tooling,
        'c_agents': {'path': str(c_agents), **entry(c_agents)} if cond in ('B', 'C') else None,
        'checks_ref': checks_ref, 'checks': check_results or 'none',
        'notes': notes, 'removed_from_base': removed, 'agent_text_tests': agent_tests,
        'leak_filter': leak, 'leak_keywords_clean': True,
        'text_files': {p: entry(repo / p) for p in text_files},
        'home_files': {p: entry(home / p) for p in home_files},
        'text_bytes': sum((repo / p).stat().st_size for p in text_files),
        'home_text_bytes': sum((home / p).stat().st_size for p in home_files
                               if p not in common.BOOTSTRAP),
        'initial_commit': commit, 'tree': tree,
    }
    common.write_json(out / 'manifest.json', manifest)
    return manifest


def build_all(tasks, sources, rebuild=False, checks_ref=None, checks=None, log=print):
    """Build every cell of the tasks whose manifest does not match sources (all with rebuild)."""
    for t in tasks:
        for cond in common.CONDITIONS:
            d = common.condition_dir(t, cond)
            stamp = common.source_stamp(sources[cond])
            mf = d / 'manifest.json'
            if not rebuild and mf.is_file() and json.loads(mf.read_text()).get('sources') == stamp:
                continue
            m = build(t, cond, d, sources[cond], checks_ref, checks)
            log(f"built {t} {cond}: text {m['text_bytes']} B, HOME {m['home_text_bytes']} B, "
                f"commit {m['initial_commit'][:12]}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--task', required=True, choices=common.TASK_NAMES)
    ap.add_argument('--cond', required=True, choices=common.CONDITIONS)
    ap.add_argument('--out')
    common.add_source_args(ap)
    ap.add_argument('--checks-ref')
    ap.add_argument('--checks', help='JSON list of {"path", "cmd"}')
    a = ap.parse_args()
    checks = json.loads(Path(a.checks).read_text()) if a.checks else None
    out = a.out or common.condition_dir(a.task, a.cond)
    m = build(a.task, a.cond, out, common.cell_sources(a)[a.cond], a.checks_ref, checks)
    print(f"{a.task} {a.cond}: {out} text {m['text_bytes']} B in {len(m['text_files'])} files, "
          f"HOME {m['home_text_bytes']} B in {len(m['home_files'])} files, commit "
          f"{m['initial_commit'][:12]}")
    for n in m['notes']:
        print('  note:', n)
    for r in m['leak_filter']:
        print(f"  leak filter {r['file']}: {r['result']}")


if __name__ == '__main__':
    main()
