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
  Probes: the task's probe files copied in (overwriting same-named files) and run; 4 × passed
  probe cases / probe cases.
Writes <run_dir>/score/: score.json, the filtered diff, and each command's output for blind.py.
"""
import argparse
import collections
import json
import shutil
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import agentdiff, build_condition, common, image, testrun

SHARE = 2 / 3


def scoring_tree(task_name, checks_ref=None, checks=None, args=None):
    """F for a task: built from A0's sources in args (default A0_REPO_REF), and rebuilt only when
    its repo text, the checks or the tooling overlay changed. The global text is resolved only for
    a rebuild (F's HOME plays no part in scoring), so scoring never reads ~/.agents otherwise."""
    d = common.DATA / 'scoring' / task_name / 'F'
    args = args or argparse.Namespace()
    text = common.resolve_source(getattr(args, 'a0_repo_ref', None), common.REPO, common.A0_REPO_REF)
    mf = d / 'manifest.json'
    old = json.loads(mf.read_text()) if mf.is_file() else {}
    if old.get('text_ref') != text[1] or old.get('checks_ref') != checks_ref \
            or old.get('tooling_overlay') is None and common.load_task(task_name).get('tooling'):
        build_condition.build(task_name, 'A0', d, common.cell_sources(args)['A0'],
                              checks_ref=checks_ref, checks=checks)
    return d


def test_command(f_dir):
    return testrun.test_command((f_dir / 'repo' / 'package.json').read_text())


def lint_messages(container):
    code, _ = container.sh('node_modules/.bin/eslint . -f json -o /tmp/eslint.json')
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
    t_code, t_out, cases = testrun.npm_test(container, test_cmd)
    l_code, l_out = container.sh('npm run lint 2>&1')
    lint = lint_messages(container)
    f_code, f_out = container.sh('npm run format:check 2>&1')
    if out_dir:
        (out_dir / 'npm-test.txt').write_text(t_out)
        (out_dir / 'lint.txt').write_text(l_out)
        (out_dir / 'format.txt').write_text(f_out)
    return {'test_command': test_cmd, 'test_exit': t_code, 'cases': cases, 'lint_exit': l_code,
            'lint': None if lint is None else [list(k) + [n] for k, n in lint.items()],
            'format_exit': f_code, 'format': sorted(format_issues(f_out))}


def baseline(task_name, f_dir):
    path = f_dir.parent / 'baseline.json'
    stamp = common.sha256((f_dir / 'manifest.json').read_bytes())
    if path.is_file():
        data = json.loads(path.read_text())
        if data.get('F_manifest_sha256') == stamp:
            return data
    with image.Container(task_name) as c:
        c.cp_in(f_dir / 'repo', '/work/repo')
        c.start()
        data = suite(c, test_command(f_dir))
    data['F_manifest_sha256'] = stamp
    common.write_json(path, data)
    return data


def rerun_flaky(container, failing):
    """Rerun each failing case's file twice; returns the cases that passed on a rerun."""
    flaky = set()
    by_file = collections.defaultdict(set)
    for case in failing:
        by_file[case.split(' :: ', 1)[0]].add(case)
    for f, cs in by_file.items():
        for _ in range(2):
            _, _, again = testrun.node_test(container, [f])
            flaky |= {c for c in cs if again.get(c) == 'pass'}
    return flaky


def judge_tests(container, base, run):
    if run['cases'] is None or base['cases'] is None:
        ok = run['test_exit'] == 0
        return ok, {'mode': 'exit code only', 'exit': run['test_exit']}
    passed_before = {k for k, v in base['cases'].items() if v == 'pass'}
    new = set(run['cases']) - set(base['cases'])
    failing = sorted(k for k, v in run['cases'].items()
                     if v == 'fail' and (k in passed_before or k in new))
    missing = sorted(passed_before - set(run['cases']))
    flaky = rerun_flaky(container, failing) if failing else set()
    regressions = sorted(set(failing) - flaky)
    ok = not regressions
    return ok, {'new_cases': sorted(new), 'failing': failing, 'flaky': sorted(flaky),
                'regressions': regressions, 'missing_from_run': missing}


def new_lint(base, run):
    if run['lint'] is None:
        return ['eslint produced no JSON (crashed)'] if base['lint'] is not None else []
    before = collections.Counter({tuple(x[:3]): x[3] for x in base['lint'] or []})
    after = collections.Counter({tuple(x[:3]): x[3] for x in run['lint']})
    return [list(k) for k in (after - before)]


def score_run(run_dir, f_dir, task):
    run_dir = Path(run_dir)
    meta = json.loads((run_dir / 'meta.json').read_text())
    out_dir = run_dir / 'score'
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir()
    res = {'run_id': meta.get('run_id'), 'task': task['task'], 'probes': 0.0, 'suite': 0.0,
           'F_manifest_sha256': common.sha256((f_dir / 'manifest.json').read_bytes())}
    try:
        with agentdiff.RunRepo(run_dir, meta['initial_commit']) as rr:
            changed = rr.changed()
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
    with image.Container(task['task']) as c:
        c.cp_in(f_dir / 'repo', '/work/repo')
        c.cp_in(out_dir / 'scored.diff', '/tmp/agent.diff')
        c.start()
        if patch.strip():
            code, out = c.sh('git apply --binary /tmp/agent.diff 2>&1')
            if code:
                res['apply'] = f'failed: {out.strip()[:2000]}'
                common.write_json(out_dir / 'score.json', res)
                return res
        res['apply'] = 'ok' if patch.strip() else 'empty diff'
        run = suite(c, test_command(f_dir), out_dir)
        tests_ok, tests = judge_tests(c, base, run)
        lint_new = new_lint(base, run)
        fmt_new = sorted(set(run['format']) - set(base['format']))
        res['suite_detail'] = {'npm_test': {'ok': tests_ok, **tests},
                               'lint': {'ok': not lint_new, 'new': lint_new},
                               'format': {'ok': not fmt_new, 'new': fmt_new}}
        res['suite'] = round(SHARE * (tests_ok + (not lint_new) + (not fmt_new)), 4)
        for path, ref in task['probe']['files'].items():
            src = out_dir / 'probe' / path
            src.parent.mkdir(parents=True, exist_ok=True)
            src.write_bytes(common.show(ref, path))
            c.cp_in(src, f'/work/repo/{path}')
        _, p_out, cases = testrun.node_test(c, list(task['probe']['files']))
        (out_dir / 'probes.txt').write_text(p_out)
        shutil.rmtree(out_dir / 'probe')
        want = task['probe']['cases']
        passed = [k for k in want if cases.get(k) == 'pass']
        res['probe_cases'] = {k: cases.get(k, 'missing') for k in want}
        res['probes'] = round(4 * len(passed) / len(want), 4)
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
