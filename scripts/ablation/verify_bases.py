#!/usr/bin/env python3
"""Checks each task's probes: every probe case fails on the base tree and passes on the fix tree.

Usage: python3 scripts/ablation/verify_bases.py [--write] [T1 T2]

For each task, the probe files (task JSON `probe.files`, each from its ref) are copied over the
base tree and over the fix tree, and run with node --test in the task's image (--network none).
It prints one row per case of the probe files. The probe set (`probe.cases`, the scored cases) is
the cases that fail at the base and pass at the fix; --write records the cases that do so, and the
helpers the probe files import (`probe.pinned`, copied over both trees here and over F when
scoring), into the task JSON. Exits 1 when a recorded probe case does not fail at the base and
pass at the fix, or when the set is empty.
"""
import argparse
import json
import sys
import tempfile
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common, image, testrun


def probe_tree(ref, task, dest):
    common.archive(ref, dest)
    overlay = {**common.probe_pins(task['probe']['files']), **task['probe']['files']}
    for path, pref in overlay.items():
        (Path(dest) / path).parent.mkdir(parents=True, exist_ok=True)
        (Path(dest) / path).write_bytes(common.show(pref, path))


def run_probes(task_name, task, ref):
    with tempfile.TemporaryDirectory() as tmp:
        probe_tree(ref, task, tmp)
        with image.Container(task_name) as c:
            c.cp_in(tmp, '/work/repo')
            c.start()
            _, _, cases = testrun.node_test(c, list(task['probe']['files']))
    return cases or {}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('tasks', nargs='*', default=common.TASK_NAMES)
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    ok = True
    for name in a.tasks:
        task = common.load_task(name)
        image.ensure(name)
        base = run_probes(name, task, task['base'])
        fix = run_probes(name, task, task['fix'])
        derived = sorted(k for k in fix if base.get(k) == 'fail' and fix[k] == 'pass')
        recorded = task['probe']['cases']
        if a.write:
            path = common.TASKS / f'{name}.json'
            data = json.loads(path.read_text())
            data['probe']['cases'] = derived
            data['probe']['pinned'] = common.probe_pins(task['probe']['files'])
            path.write_text(json.dumps(data, indent=2) + '\n')
            recorded = derived
        print(f"\n{name} (issue #{task['issue']}): base {task['base'][:7]}, fix {task['fix'][:7]}")
        print(f"  {'base':5} {'fix':5} {'probe':6} case")
        for k in sorted(set(base) | set(fix)):
            mark = 'yes' if k in recorded else '-'
            print(f"  {base.get(k, '?').upper():5} {fix.get(k, '?').upper():5} {mark:6} {k}")
        bad = [k for k in recorded if base.get(k) != 'fail' or fix.get(k) != 'pass']
        if not recorded or bad:
            ok = False
            print(f'  FAIL: probe set empty or not FAIL at base / PASS at fix: {bad}')
        else:
            print(f'  OK: all {len(recorded)} probe cases FAIL at base and PASS at fix')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
