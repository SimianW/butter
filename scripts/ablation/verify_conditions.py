#!/usr/bin/env python3
"""Checks the built conditions of every task against the design, and prints the text bytes per cell.

Usage: python3 scripts/ablation/verify_conditions.py [--rebuild] [--a-repo-ref S] [--a-agents-ref S]
       [--c-agents-md PATH] [--a0-repo-ref S] [--a0-agents-ref S]
       (cells under $ABLATION_DATA/conditions; S: a ref, a checkout path, or PATH:REF)

With source arguments, cells whose manifest does not match them are rebuilt first (all of them
with --rebuild), and each cell's manifest must record the requested sources.

Per task: the code (every file that is neither S text nor an agent-text test) is byte-identical in
all four conditions; C ⊂ B ⊂ A (C holds only AGENTS.md and CLAUDE.md, C's AGENTS.md lines are a
verbatim subset of A's AGENTS.md, B's AGENTS.md and CLAUDE.md are C's, B's other files are D files
byte-identical to A's); CLAUDE.md is the 11-byte loader everywhere; B and C's HOME holds only the
bootstrap, identical in all four; no HOME file is a symlink; the tooling overlay (package.json,
part of the code) is the same in all four; and each manifest.json lists the
sha256 and size of every text and HOME file, matching the files. Exits 1 on any failure.
"""
import argparse
import json
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import build_condition, common


def digests(root, paths):
    return {p: common.sha256((root / p).read_bytes()) for p in paths}


def check_task(root, task):
    errors = []
    cells = {}
    for cond in common.CONDITIONS:
        d = root / task / cond
        if not (d / 'manifest.json').is_file():
            errors.append(f'{task} {cond}: not built')
            continue
        repo, home = d / 'repo', d / 'home'
        files = common.files_under(repo)
        cells[cond] = {
            'manifest': json.loads((d / 'manifest.json').read_text()), 'repo': repo, 'home': home,
            'text': [p for p in files if common.is_s(p)],
            'code': [p for p in files if not common.is_s(p) and p not in common.AGENT_TEXT_TESTS],
            'home_files': common.files_under(home, skip=()),
        }
    if errors:
        return errors, cells

    ref = digests(cells['A0']['repo'], cells['A0']['code'])
    for cond, c in cells.items():
        got = digests(c['repo'], c['code'])
        if got != ref:
            diff = sorted(set(got.items()) ^ set(ref.items()))
            errors.append(f'{task} {cond}: code differs from A0 in {[p for p, _ in diff][:5]}')
        if (c['repo'] / 'CLAUDE.md').read_bytes() != common.CLAUDE_LOADER:
            errors.append(f'{task} {cond}: CLAUDE.md is not the loader')
        m = c['manifest']
        for kind, root_dir, paths in (('text_files', c['repo'], c['text']),
                                      ('home_files', c['home'], c['home_files'])):
            if sorted(m[kind]) != sorted(paths):
                errors.append(f'{task} {cond}: manifest {kind} do not list the files present')
            for p in paths:
                data = (root_dir / p).read_bytes()
                if m[kind].get(p) != {'sha256': common.sha256(data), 'size': len(data)}:
                    errors.append(f'{task} {cond}: manifest entry for {p} does not match')
        for p in c['home_files']:
            if (c['home'] / p).is_symlink():
                errors.append(f'{task} {cond}: HOME file {p} is a symlink')
        for t in m['agent_text_tests']:
            if not all((c['repo'] / r).is_file() for r in common.AGENT_TEXT_TESTS[t]):
                errors.append(f'{task} {cond}: {t} present without the text it reads')

    A, B, C = cells['A'], cells['B'], cells['C']
    if sorted(C['text']) != ['AGENTS.md', 'CLAUDE.md']:
        errors.append(f'{task} C: text files {C["text"]}, want AGENTS.md and CLAUDE.md')
    a_lines = set((A['repo'] / 'AGENTS.md').read_text().splitlines())
    extra = [ln for ln in (C['repo'] / 'AGENTS.md').read_text().splitlines() if ln not in a_lines]
    if extra:
        errors.append(f"{task} C: AGENTS.md lines not in A's AGENTS.md: {extra[:3]}")
    for p in ('AGENTS.md', 'CLAUDE.md'):
        if (B['repo'] / p).read_bytes() != (C['repo'] / p).read_bytes():
            errors.append(f"{task} B: {p} is not C's")
    for p in B['text']:
        if p in ('AGENTS.md', 'CLAUDE.md'):
            continue
        if p not in common.D_FILES:
            errors.append(f'{task} B: {p} is not a D file')
        elif not (A['repo'] / p).is_file() or (A['repo'] / p).read_bytes() != (B['repo'] / p).read_bytes():
            errors.append(f"{task} B: {p} is not byte-identical to A's")
    if set(B['text']) - set(A['text']):
        errors.append(f'{task} B: files not in A: {sorted(set(B["text"]) - set(A["text"]))}')
    boot = sorted(common.BOOTSTRAP)
    for cond in ('B', 'C'):
        if cells[cond]['home_files'] != boot:
            errors.append(f'{task} {cond}: HOME holds {cells[cond]["home_files"]}, want {boot}')
    for cond, c in cells.items():
        for p in boot:
            if (c['home'] / p).read_bytes() != (C['home'] / p).read_bytes():
                errors.append(f'{task} {cond}: bootstrap {p} differs')
    return errors, cells


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--rebuild', action='store_true', help='rebuild every cell first')
    common.add_source_args(ap)
    a = ap.parse_args()
    root = common.DATA / 'conditions'
    sources = common.cell_sources(a)
    build_condition.build_all(common.TASK_NAMES, sources, rebuild=a.rebuild)
    errors = []
    print(f"{'cell':8} {'repo text B':>12} {'files':>6} {'HOME text B':>12} {'files':>6} "
          f"{'total B':>10}  code files  commit")
    for task in common.TASK_NAMES:
        errs, cells = check_task(root, task)
        errors += errs
        for cond, c in cells.items():
            if c['manifest'].get('sources') != common.source_stamp(sources[cond]):
                errors.append(f'{task} {cond}: built from other sources than requested')
            if c['manifest'].get('tooling_overlay') != cells['A0']['manifest'].get('tooling_overlay'):
                errors.append(f'{task} {cond}: tooling overlay differs from A0')
        for cond, c in cells.items():
            m = c['manifest']
            n_home = len(c['home_files']) - len(common.BOOTSTRAP)
            print(f"{task} {cond:5} {m['text_bytes']:>12} {len(c['text']):>6} "
                  f"{m['home_text_bytes']:>12} {n_home:>6} "
                  f"{m['text_bytes'] + m['home_text_bytes']:>10}  {len(c['code']):>10}  "
                  f"{m['initial_commit'][:12]}")
    for e in errors:
        print('FAIL', e)
    print('verify_conditions:', 'FAIL' if errors else 'PASS')
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
