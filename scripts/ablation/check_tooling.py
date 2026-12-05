#!/usr/bin/env python3
"""Runs the overlaid `npm run check` on built cells, part by part, in the task's image.

Usage: python3 scripts/ablation/check_tooling.py [--write] [TASK/COND ...]   (default T1/A0 T2/C)

The bases predate the `test` and `check` scripts, so build_condition adds them (the task JSON's
`tooling`). This shows the scripts exist in the cell's package.json and runs `npm run check`
(which stops at its first failing part) and then each of its parts on its own, so a part that
fails at the base is named. --write records the results in the task JSON under
`tooling.check_at_base`. Runs with --network none, as the agent would.
"""
import argparse
import json
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common, image


def parts(check_script):
    return [p.strip() for p in check_script.split('&&')]


def run_cell(task_name, cond):
    d = common.condition_dir(task_name, cond)
    scripts = json.loads((d / 'repo/package.json').read_text())['scripts']
    out = {'cell': f'{task_name}/{cond}', 'scripts': {k: scripts.get(k) for k in ('test', 'check')}}
    with image.Container(task_name) as c:
        c.cp_in(d / 'repo', '/work/repo')
        c.start()
        code, text = c.sh('npm run check 2>&1', timeout=3600)
        out['npm run check'] = {'exit': code, 'tail': text.strip().splitlines()[-6:]}
        out['parts'] = []
        for p in parts(scripts['check']):
            code, text = c.sh(f'{p} 2>&1', timeout=3600)
            out['parts'].append({'cmd': p, 'exit': code, 'tail': text.strip().splitlines()[-4:]})
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('cells', nargs='*', default=['T1/A0', 'T2/C'])
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    for cell in a.cells:
        t, cond = cell.split('/')
        res = run_cell(t, cond)
        print(f"\n== {cell}: package.json scripts")
        for k, v in res['scripts'].items():
            print(f'  "{k}": {json.dumps(v)}')
        print(f"  npm run check -> exit {res['npm run check']['exit']}")
        for ln in res['npm run check']['tail']:
            print(f'    | {ln}')
        for p in res['parts']:
            print(f"  {'PASS' if p['exit'] == 0 else 'FAIL'} exit {p['exit']}: {p['cmd']}")
            for ln in p['tail']:
                print(f'    | {ln}')
        if a.write:
            path = common.TASKS / f'{t}.json'
            data = json.loads(path.read_text())
            data['tooling']['check_at_base'] = {
                'cell': cell, 'exit': res['npm run check']['exit'],
                'parts': {p['cmd']: p['exit'] for p in res['parts']}}
            path.write_text(json.dumps(data, indent=2) + '\n')


if __name__ == '__main__':
    main()
