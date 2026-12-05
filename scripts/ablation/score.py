#!/usr/bin/env python3
"""Scores runs: probes (4 points) and suite (2 points), in the task's image with --network none.

Usage: python3 scripts/ablation/score.py [--checks-ref REF --checks SPEC] <run_dir>...

The fixed scoring tree F(task) is the task's A0 tree (full text, leak-filtered) plus the checks
overlay, built once under <data>/scoring/<task>/F. The agent's diff (base..HEAD from the run's
bundle) without changes to S files and notes/** is applied to F; if it does not apply, probes and
suite are 0, recorded.
  Suite, on F + diff without probe files: `npm test`, `npm run lint`, `npm run format:check`,
  2/3 point each. The test command is F's `npm test` script (the tooling overlay's, read from
  F, so an agent's change to package.json does not change it). Each is judged against a cached
  baseline of F alone. npm test earns its share when no case that passed in the baseline fails
  and every new case passes; a failing case's file is rerun twice and a case that passes on a
  rerun is flaky (recorded, not counted). Lint and format earn theirs when they report nothing
  the baseline did not (lint by file, rule and message).
  A missing JUnit report fails npm test; a baseline-passing case that is missing counts as a
  regression unless its file was renamed or the case retitled in place, and it passes there; a new case must pass (skipped is
  not passing); lint and format also lose their share on an exit the baseline did not have.
  Probes: in a fresh container, F + the patch with the task's probe files and the helpers they
  import (probe.pinned) copied in from their pinned refs; 4 × passed probe cases / probe cases.
The fixed tree is keyed by all its resolved inputs (f_key), the baseline by F and the image digest.
Writes <run_dir>/score/: score.json, the filtered diff, and each command's output for blind.py.
"""
import argparse
import collections
import json
import re
import shutil
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import agentdiff, build_condition, common, image, testrun

SHARE = 2 / 3


def f_key(task_name, args=None, checks_ref=None, checks=None):
    """Everything F is built from, resolved: the repo text, the task's base, tooling overlay, leak
    filter and probe pins, and the checks (ref and spec). F is rebuilt when any of it changes."""
    args = args or argparse.Namespace()
    task = common.load_task(task_name)
    text = common.resolve_source(getattr(args, 'a0_repo_ref', None), common.REPO, common.A0_REPO_REF)
    stamp = {'text': [str(text[0]), text[1]], 'base': common.rev(task['base']),
             'tooling': task.get('tooling', {}).get('package_scripts'),
             'tooling_ref': task.get('tooling', {}).get('ref'),
             'leakfilter': task['leakfilter_data'],
             'checks_ref': common.rev(checks_ref) if checks_ref else None, 'checks': checks}
    return common.sha256(json.dumps(stamp, sort_keys=True).encode())


def scoring_tree(task_name, checks_ref=None, checks=None, args=None):
    """F for a task, cached under <data>/scoring/<task>/F and keyed by f_key. The global text is
    resolved only for a rebuild (F's HOME plays no part in scoring), so scoring never reads
    ~/.agents otherwise."""
    d = common.DATA / 'scoring' / task_name / 'F'
    key = f_key(task_name, args, checks_ref, checks)
    mf = d / 'manifest.json'
    old = json.loads(mf.read_text()) if mf.is_file() else {}
    if old.get('f_key') != key:
        m = build_condition.build(task_name, 'A0', d, common.cell_sources(args or argparse.Namespace())['A0'],
                                  checks_ref=checks_ref, checks=checks)
        m['f_key'] = key
        common.write_json(mf, m)
    return d


def test_command(f_dir):
    return testrun.test_command((f_dir / 'repo' / 'package.json').read_text())


def lint_messages(container):
    container.sh('rm -f /tmp/eslint.json; node_modules/.bin/eslint . -f json -o /tmp/eslint.json')
    _, raw = container.sh('cat /tmp/eslint.json')
    try:
        data = json.loads(raw)
    except ValueError:
        return None
    root = testrun.REPO_DIR + '/'
    return collections.Counter(
        (r['filePath'].replace(root, ''), m.get('ruleId'), m.get('message'))
        for r in data for m in r.get('messages', []))


def format_issues(text):
    return {ln for ln in text.splitlines() if ln.startswith(('[warn]', '[error]'))
            and 'Code style issues' not in ln and 'Run Prettier' not in ln}


def suite(container, test_cmd, out_dir=None):
    """Runs the three suite commands; returns their raw results."""
    t_code, t_out, cases, mode = testrun.npm_test(container, test_cmd)
    l_code, l_out = container.sh('npm run lint 2>&1')
    lint = lint_messages(container)
    f_code, f_out = container.sh('npm run format:check 2>&1')
    if out_dir:
        (out_dir / 'npm-test.txt').write_text(t_out)
        (out_dir / 'lint.txt').write_text(l_out)
        (out_dir / 'format.txt').write_text(f_out)
    return {'test_command': test_cmd, 'test_exit': t_code, 'cases': cases, 'test_mode': mode,
            'lint_exit': l_code,
            'lint': None if lint is None else [list(k) + [n] for k, n in lint.items()],
            'format_exit': f_code, 'format': sorted(format_issues(f_out))}


def baseline_key(f_dir, task_name):
    """The baseline depends on F and on the image it runs in."""
    return common.sha256((f_dir / 'manifest.json').read_bytes() + (image.digest(task_name) or '').encode())


def baseline(task_name, f_dir):
    path = f_dir.parent / 'baseline.json'
    key = baseline_key(f_dir, task_name)
    if path.is_file():
        data = json.loads(path.read_text())
        if data.get('key') == key:
            return data
    with image.Container(task_name) as c:
        c.cp_in(f_dir / 'repo', '/work/repo')
        c.start()
        data = suite(c, test_command(f_dir))
    if data['test_mode'] == 'junit-missing':
        raise SystemExit(f'{task_name}: the baseline wrote no test report')
    data.update(key=key, image_digest=image.digest(task_name))
    common.write_json(path, data)
    return data


def rerun_in(container):
    """A rerun function for judge_tests: each failing case's file twice; returns the cases that
    passed on a rerun."""
    def rerun(failing):
        flaky = set()
        by_file = collections.defaultdict(set)
        for case in failing:
            by_file[case.split(' :: ', 1)[0]].add(case)
        for f, cs in by_file.items():
            for _ in range(2):
                _, _, again = testrun.node_test(container, [f])
                flaky |= {c for c in cs if (again or {}).get(c) == 'pass'}
        return flaky
    return rerun


TEST_TITLE = re.compile(r"""^\s*(?:test|it)\(\s*(['"`])(.+?)\1\s*,""")


def case_renames(diff_text):
    """{old case id: new case id} for test titles the diff changed in place: within a hunk of a
    test file, removed `test('…'` lines paired in order with added ones (a case kept and retitled,
    as when an attempt extends an existing test and says so in its name)."""
    out, path, removed, added = {}, None, [], []

    def flush():
        for old, new in zip(removed, added):
            out[f'{path} :: {old}'] = f'{path} :: {new}'
        removed.clear()
        added.clear()
    for ln in diff_text.splitlines():
        m = re.match(r'^diff --git a/(\S+) b/(\S+)$', ln)
        if m or ln.startswith('@@'):
            flush()
            if m:
                path = m.group(2)
            continue
        t = TEST_TITLE.match(ln[1:]) if ln[:1] in '+-' and not ln.startswith(('+++', '---')) else None
        if t:
            (removed if ln[0] == '-' else added).append(t.group(2))
    flush()
    return out


def judge_tests(base, run, renames, rerun, retitled=None):
    """npm test's share: no report is a failure; every case that passed in the baseline still
    passes (a missing one counts unless its file was renamed, or the case was retitled in place
    (case_renames), and it passes under the new name); every new case passes (skipped is not
    passing); a failure that passes on a rerun is flaky, not counted."""
    retitled = retitled or {}
    if run['test_mode'] == 'junit-missing':
        return False, {'mode': 'no test report (crashed run)', 'exit': run['test_exit']}
    if run['cases'] is None or base['cases'] is None:
        return run['test_exit'] == 0, {'mode': 'exit code only', 'exit': run['test_exit']}
    cases, before = run['cases'], base['cases']
    passed_before = {k for k, v in before.items() if v == 'pass'}
    new = set(cases) - set(before)
    not_passing = sorted(k for k, v in cases.items() if v != 'pass' and (k in passed_before or k in new))
    missing, moved = [], []
    for k in sorted(passed_before - set(cases)):
        f, name = k.split(' :: ', 1)
        if f in renames and cases.get(f'{renames[f]} :: {name}') == 'pass':
            moved.append(k)
        elif k in retitled and cases.get(retitled[k]) == 'pass':
            moved.append(k)
        else:
            missing.append(k)
    failing = [k for k in not_passing if cases[k] == 'fail']
    flaky = rerun(failing) if failing else set()
    regressions = sorted((set(not_passing) - flaky) | set(missing))
    return not regressions, {'new_cases': sorted(new), 'failing': failing, 'flaky': sorted(flaky),
                             'skipped': [k for k in not_passing if cases[k] == 'skip'],
                             'missing': missing, 'moved_by_rename': moved,
                             'regressions': regressions}


def lint_problems(base, run):
    """What makes lint lose its share: no ESLint JSON, a message the baseline did not have, or an
    `npm run lint` exit the baseline did not have (a missing script, a crash)."""
    if run['lint'] is None:
        return ['eslint produced no JSON (crashed)']
    before = collections.Counter({tuple(x[:3]): x[3] for x in base['lint'] or []})
    after = collections.Counter({tuple(x[:3]): x[3] for x in run['lint']})
    out = [list(k) for k in (after - before)]
    if not out and run['lint_exit'] != 0 and run['lint_exit'] != base['lint_exit']:
        out.append(f"npm run lint exited {run['lint_exit']} with no new message")
    return out


def format_problems(base, run):
    """New Prettier issues, or an `npm run format:check` exit the baseline did not have."""
    out = sorted(set(run['format']) - set(base['format']))
    if not out and run['format_exit'] != 0 and run['format_exit'] != base['format_exit']:
        out.append(f"npm run format:check exited {run['format_exit']} with no issue listed")
    return out


def probe_overlay(task):
    """{path: ref} copied over the tree before the probes run: the probe files and the helpers
    they import (probe.pinned), so an attempt's edits to either cannot change the probe."""
    return {**task['probe'].get('pinned', {}), **task['probe']['files']}


def fresh(task_name, f_dir, patch_file):
    """A new container holding F with the patch applied; returns (container, apply error)."""
    c = image.Container(task_name)
    c.cp_in(f_dir / 'repo', '/work/repo')
    c.cp_in(patch_file, '/tmp/agent.diff')
    c.start()
    if patch_file.read_bytes().strip():
        code, out = c.sh('git apply --binary /tmp/agent.diff 2>&1')
        if code:
            return c, out.strip()[:2000]
    return c, None


def run_probes(task, f_dir, out_dir):
    """The probes in a fresh container: F + the patch + the pinned probe files and helpers."""
    c, err = fresh(task['task'], f_dir, out_dir / 'scored.diff')
    with c:
        if err:
            return None, err
        for path, ref in probe_overlay(task).items():
            src = out_dir / 'probe' / path
            src.parent.mkdir(parents=True, exist_ok=True)
            src.write_bytes(common.show(ref, path))
            c.cp_in(src, f'/work/repo/{path}')
        _, p_out, cases = testrun.node_test(c, list(task['probe']['files']))
    shutil.rmtree(out_dir / 'probe')
    (out_dir / 'probes.txt').write_text(p_out)
    return cases or {}, None


def score_run(run_dir, f_dir, task):
    run_dir = Path(run_dir)
    meta = json.loads((run_dir / 'meta.json').read_text())
    out_dir = run_dir / 'score'
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir()
    res = {'run_id': meta.get('run_id'), 'task': task['task'], 'probes': 0.0, 'suite': 0.0,
           'F_manifest_sha256': common.sha256((f_dir / 'manifest.json').read_bytes()),
           'image_digest': image.digest(task['task'])}
    try:
        with agentdiff.RunRepo(run_dir, meta['initial_commit']) as rr:
            changed = rr.changed()
            renames = rr.renames()
            excludes = agentdiff.scored_excludes(changed, meta.get('score_exclude', []))
            patch = rr.diff(exclude=excludes)
    except RuntimeError as e:
        res['error'] = str(e)
        common.write_json(out_dir / 'score.json', res)
        return res
    (out_dir / 'scored.diff').write_bytes(patch)
    res['changed_files'] = changed
    res['dropped'] = [p for p in changed if common.is_s(p) or common.is_notes(p)]
    base = baseline(task['task'], f_dir)
    c, err = fresh(task['task'], f_dir, out_dir / 'scored.diff')
    with c:
        if err:
            res['apply'] = f'failed: {err}'
            common.write_json(out_dir / 'score.json', res)
            return res
        res['apply'] = 'ok' if patch.strip() else 'empty diff'
        run = suite(c, test_command(f_dir), out_dir)
        tests_ok, tests = judge_tests(base, run, renames, rerun_in(c),
                                      case_renames(patch.decode(errors='replace')))
    lint_new = lint_problems(base, run)
    fmt_new = format_problems(base, run)
    res['suite_detail'] = {'npm_test': {'ok': tests_ok, **tests},
                           'lint': {'ok': not lint_new, 'new': lint_new},
                           'format': {'ok': not fmt_new, 'new': fmt_new}}
    res['suite'] = round(SHARE * (tests_ok + (not lint_new) + (not fmt_new)), 4)
    cases, _ = run_probes(task, f_dir, out_dir)
    want = task['probe']['cases']
    res['probe_cases'] = {k: (cases or {}).get(k, 'missing') for k in want}
    res['probes'] = round(4 * sum(v == 'pass' for v in res['probe_cases'].values()) / len(want), 4)
    res['total'] = round(res['probes'] + res['suite'], 4)
    common.write_json(out_dir / 'score.json', res)
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('runs', nargs='+')
    ap.add_argument('--checks-ref')
    ap.add_argument('--checks')
    common.add_source_args(ap)
    a = ap.parse_args()
    checks = json.loads(Path(a.checks).read_text()) if a.checks else None
    for r in a.runs:
        meta = json.loads((Path(r) / 'meta.json').read_text())
        task = common.load_task(meta['task'])
        image.ensure(meta['task'])
        f_dir = scoring_tree(meta['task'], a.checks_ref, checks, a)
        res = score_run(r, f_dir, task)
        print(json.dumps({k: res.get(k) for k in ('run_id', 'apply', 'probes', 'suite', 'total',
                                                   'probe_cases', 'suite_detail', 'error')},
                         indent=2))


if __name__ == '__main__':
    main()
