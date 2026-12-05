#!/usr/bin/env python3
"""Unseals the judged batch and writes the results folder of the text ablation.

Usage: python3 scripts/ablation/results.py --runs <data>/<date>/runs --out notes/runs/<dir>/results
       [--mapping <data>/sealed/mapping.json ...] [--judgments <data>/judgments ...]

Reads each run's meta.json, score/score.json, leak_audit.json, stream.jsonl and bundle, the
sealed packet → run mappings and the judgments, and writes scores.json, scorecard.md,
leak-audit.md, opened.md, evidence.md and prune-rule.md. Replicates 1–3 are the pre-registered
set; 4–5 are exploratory (deviation 3). The prune rule is applied literally (preregistration.md):
nothing beyond its output is decided here. Output holds repo-relative paths only: container paths
are rewritten (/work/repo/ → nothing, /home/agent → ~) and no host path is written.
"""
import argparse
import json
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import agentdiff, common, stream

CONDS = ['A0', 'A', 'B', 'C']
CRITERIA = ['root_cause', 'minimal_scope', 'test_added', 'conventions']
PREREG = (1, 2, 3)
TASK_RELEVANT = ['AGENTS.md', 'docs/bugfix.md', 'docs/agents/seams.md', 'docs/agents/changelog.md',
                 'docs/development.md', 'CODING_STANDARDS.md', 'GLOSSARY.md', 'docs/how-it-works.md',
                 '~/.agents/AGENTS.md', 'skill tdd', 'skill diagnosing-bugs']
ALWAYS_LOADED = {'AGENTS.md', 'CLAUDE.md', '~/.agents/AGENTS.md', '~/.claude/CLAUDE.md'}


def clean(text):
    return text.replace('/work/repo/', '').replace('/work/repo', '.').replace('/home/agent', '~')


def load(args):
    mapping, judged = {}, {}
    for m in args.mapping:
        for pid, row in json.loads(Path(m).read_text()).items():
            mapping[row['run_id']] = pid
    for d in args.judgments:
        for f in Path(d).glob('*.json'):
            j = json.loads(f.read_text())
            judged[j['packet_id']] = j
    rows = []
    for run in sorted(Path(args.runs).iterdir()):
        meta = json.loads((run / 'meta.json').read_text())
        score = json.loads((run / 'score' / 'score.json').read_text())
        audit = json.loads((run / 'leak_audit.json').read_text())
        pid = mapping.get(meta['run_id'])
        j = judged.get(pid, {})
        reply = j.get('reply') if j.get('valid') else None
        res = meta.get('result') or {}
        usage = res.get('usage') or {}
        sd = score.get('suite_detail') or {}
        judge_total = sum(reply[c]['score'] for c in CRITERIA) if reply else None
        rows.append({
            'run_id': meta['run_id'], 'task': meta['task'], 'condition': meta['condition'],
            'replicate': meta['replicate'], 'packet_id': pid,
            'probes': score.get('probes'),
            'suite': {'npm_test': sd.get('npm_test', {}).get('ok'), 'lint': sd.get('lint', {}).get('ok'),
                      'format': sd.get('format', {}).get('ok'), 'points': score.get('suite')},
            'judge': {c: reply[c] for c in CRITERIA} if reply else None,
            'judge_points': judge_total,
            'total': None if judge_total is None else round(score['probes'] + score['suite'] + judge_total, 4),
            'cost_usd': res.get('total_cost_usd'), 'turns': res.get('num_turns'),
            'agent_duration_s': round((res.get('duration_ms') or 0) / 1000, 1),
            'tokens': {k: usage.get(k) for k in ('input_tokens', 'output_tokens',
                                                 'cache_read_input_tokens',
                                                 'cache_creation_input_tokens')},
            'exit_code': meta.get('exit_code'), 'timed_out': meta.get('timed_out'),
            'probe_cases': score.get('probe_cases'),
            'eligibility': audit.get('eligibility') or meta.get('eligibility') or 'eligible',
            'leak_flags': [{'kind': f['kind'], 'command': clean(f['detail'])} for f in audit['flags']],
            '_run': run, '_meta': meta, '_score': score, '_audit': audit,
        })
    return rows


def public(rows):
    return [{k: v for k, v in r.items() if not k.startswith('_')} for r in rows]


def stat(vals):
    vals = [v for v in vals if v is not None]
    if not vals:
        return '–'
    med = statistics.median(vals)
    return f'{med:g} ({min(vals):g}–{max(vals):g})'


def medians(rows, reps):
    rows = [r for r in rows if r['eligibility'] == 'eligible']
    out = {}
    for t in common.TASK_NAMES:
        for c in CONDS:
            vals = [r['total'] for r in rows if r['task'] == t and r['condition'] == c
                    and r['replicate'] in reps and r['total'] is not None]
            out[(t, c)] = statistics.median(vals) if vals else None
    return out


def probe_table(rows, reps):
    """Per task × condition, each probe case's passes over the attempts."""
    out = ['| Task | Cond | Probe case | Passed |', '|---|---|---|---|']
    for t in common.TASK_NAMES:
        for c in CONDS:
            rs = [r for r in rows if r['task'] == t and r['condition'] == c and r['replicate'] in reps]
            for case in common.load_task(t)['probe']['cases']:
                n = sum(1 for r in rs if (r['probe_cases'] or {}).get(case) == 'pass')
                out.append(f'| {t} | {c} | {case.split(" :: ", 1)[1]} | {n}/{len(rs)} |')
    return out


def scorecard(all_rows):
    rows = [r for r in all_rows if r['eligibility'] == 'eligible']
    left_out = [r['run_id'] for r in all_rows if r['eligibility'] != 'eligible']
    parts = ['# Scorecard\n', 'Median (min–max) per task × condition. Total = probes (0–4) + '
             'suite (0–2) + judge (0–4), out of 10. Suite parts: share of attempts that earned it. '
             f"Excluded attempts (left out; listed in leak-audit.md): {', '.join(left_out) or 'none'}.\n"]
    for title, reps in (('Replicates 1–3 (pre-registered)', PREREG),
                        ('Replicates 1–5 (exploratory, deviation 3)', (1, 2, 3, 4, 5))):
        parts.append(f'\n## {title}\n')
        parts.append('| Task | Cond | n | Total | Probes | Suite | npm test | lint | format | Judge | '
                     + ' | '.join(CRITERIA) + ' |')
        parts.append('|' + '---|' * (10 + len(CRITERIA)))
        for t in common.TASK_NAMES:
            for c in CONDS:
                rs = [r for r in rows if r['task'] == t and r['condition'] == c and r['replicate'] in reps]
                frac = lambda k: f"{sum(1 for r in rs if r['suite'][k])}/{len(rs)}"  # noqa: E731
                crit = [stat([r['judge'][k]['score'] if r['judge'] else None for r in rs]) for k in CRITERIA]
                parts.append(f"| {t} | {c} | {len(rs)} | {stat([r['total'] for r in rs])} | "
                             f"{stat([r['probes'] for r in rs])} | {stat([r['suite']['points'] for r in rs])} | "
                             f"{frac('npm_test')} | {frac('lint')} | {frac('format')} | "
                             f"{stat([r['judge_points'] for r in rs])} | " + ' | '.join(crit) + ' |')
        parts.append(f'\nProbe cases, {title.split(" (")[0].lower()}: attempts that passed each.\n')
        parts += probe_table(rows, reps)
        cost = sum(r['cost_usd'] or 0 for r in rows if r['replicate'] in reps)
        parts.append(f"\nCost of these attempts: ${cost:.2f}; agent time "
                     f"{sum(r['agent_duration_s'] for r in rows if r['replicate'] in reps) / 60:.1f} min.")
    return '\n'.join(parts) + '\n'


def opened_items(audit):
    """Normalised names of what an attempt opened: repo docs, ~/.agents files, `skill <name>`."""
    out = set()
    for o in audit['opened']:
        f = o['file']
        m = re.match(r'~/\.claude/skills/([^/]+)', f)
        if m:
            out.add(f'skill {m.group(1)}')
        elif f.rstrip('/') == '~/.claude/skills':
            out.add('~/.claude/skills (listing)')
        else:
            out.add(f.rstrip('/') + ('/ (directory)' if f.rstrip('/') + '/' in common.S_DIRS else ''))
    out.update(f'skill {s}' for s in audit['skills_used'])
    return out


def condition_items(task, cond):
    m = json.loads((common.condition_dir(task, cond) / 'manifest.json').read_text())
    items = set(m['text_files'])
    for h in m['home_files']:
        sk = re.match(r'\.claude/skills/([^/]+)/', h)
        if sk:
            items.add(f'skill {sk.group(1)}')
        elif h.startswith('.agents/') or h == '.claude/CLAUDE.md':
            items.add('~/' + h)
    return items


def leak_md(rows):
    out = ['# Leak audit\n', 'From each attempt\'s stream-json transcript (`scripts/ablation/leak_audit.py`). '
           '"Opened" = a Skill call, or a Read/Grep/Glob/Bash call naming an in-scope file, '
           '~/.claude/skills or ~/.agents. "Only in context" = loaded into the system prompt by Claude '
           'Code and never opened. Flags: git history (listed, not excluding: deviation 1), network '
           'and reads outside the repo, $HOME and system directories (excluding). Commands are quoted '
           'one line each.\n']
    kinds = Counter(f['kind'] for r in rows for f in r['leak_flags'])
    out.append(f"All {len(rows)} attempts: " + ', '.join(
        f'{k} {kinds.get(k, 0)}' for k in ('git-history', 'network', 'outside-path')) + '.\n')
    bad = [r for r in rows if r['eligibility'] != 'eligible']
    out.append('## Excluded or retried attempts\n')
    out += [f"- {r['run_id']}: {r['eligibility']}" for r in bad] or ['- none']
    out.append('')
    for r in rows:
        a = r['_audit']
        out.append(f"## {r['run_id']}\n")
        out.append(f"- Eligibility: {r['eligibility']}")
        out.append(f"- Opened: {', '.join(sorted(opened_items(a))) or 'nothing'}")
        out.append(f"- Only in context: {', '.join(a['system_prompt_only']) or 'nothing'}")
        if not r['leak_flags']:
            out.append('- Flags: none')
        for f in r['leak_flags']:
            out.append(f"- Flag `{f['kind']}`: `{f['command']}`")
        out.append('')
    return '\n'.join(out) + '\n'


def opened_md(rows, usage):
    out = ['# What the attempts opened\n', 'Per condition: each in-scope doc and skill present in the '
           'condition, and how many of its attempts opened it (all replicates, then r01–r03 alone). '
           'Directory hits (`docs/agents/`) and `~/.claude/skills` listings are shown separately.\n']
    never = {}
    for c in CONDS:
        out.append(f'\n## {c}\n')
        present = set()
        for t in common.TASK_NAMES:
            present |= condition_items(t, c)
        rs = [r for r in rows if r['condition'] == c]
        out.append('| Item | Opened by (of %d) | r01–r03 (of %d) |' % (
            len(rs), sum(1 for r in rs if r['replicate'] in PREREG)))
        out.append('|---|---|---|')
        extra = set()
        for r in rs:
            extra |= opened_items(r['_audit']) - present
        for item in sorted(present | extra):
            n = sum(1 for r in rs if item in opened_items(r['_audit']))
            n3 = sum(1 for r in rs if r['replicate'] in PREREG and item in opened_items(r['_audit']))
            out.append(f'| `{item}` | {n} | {n3} |')
            if item in present:
                never.setdefault(item, 0)
                never[item] += n
    zero = sorted(k for k, v in never.items() if v == 0)
    out.append(f'\n## Never opened across all 40 attempts ({len(zero)})\n')
    out += [f'- `{k}`' for k in zero]
    return '\n'.join(out) + '\n', never


def full_diff(r):
    """(diff, changed files, refs, commit count, {changed test file: helpers it imports at HEAD})."""
    with agentdiff.RunRepo(r['_run'], r['_meta']['initial_commit']) as rr:
        changed = rr.changed()
        helpers = {}
        for p in changed:
            if p.startswith('test/') and p.endswith(('.js', '.mjs', '.cjs')):
                body = agentdiff._git(rr.repo, 'show', f'{rr.head}:{p}', check=False)
                helpers[p] = sorted(set(re.findall(r"helpers/([\w-]+)\.m?js", body)))
        return rr.diff(extra=['--no-color']).decode(errors='replace'), changed, rr.refs(), \
            len(rr.commits()), helpers


def added_lines(diff, pred):
    out, cur = defaultdict(list), None
    for ln in diff.splitlines():
        m = re.match(r'^diff --git a/(.*) b/(.*)$', ln)
        if m:
            cur = m.group(2)
        elif cur and pred(cur) and ln.startswith('+') and not ln.startswith('+++'):
            out[cur].append(ln[1:])
    return out


def new_files(diff, prefix):
    """Files under prefix that the diff creates."""
    return [m.group(1) for m in re.finditer(r'^diff --git a/(\S+) b/\S+\nnew file mode', diff, re.M)
            if m.group(1).startswith(prefix)]


def bash_cmds(evs):
    return [u['input'].get('command', '') for u in stream.tool_uses(evs) if u['name'] == 'Bash']


def first_instruction(evs):
    """(first instruction file the attempt opened, the next tool call) for evidence.md."""
    from ablation import leak_audit
    uses = stream.tool_uses(evs)
    for i, u in enumerate(uses):
        res = leak_audit.audit([{'type': 'assistant', 'message': {'content': [
            {'type': 'tool_use', 'id': u['id'], 'name': u['name'], 'input': u['input']}]}}])
        items = opened_items(res)
        if items:
            nxt = uses[i + 1] if i + 1 < len(uses) else None
            desc = None
            if nxt:
                body = nxt['input'].get('command') or nxt['input'].get('file_path') or \
                    nxt['input'].get('skill') or json.dumps(nxt['input'])
                desc = f"{nxt['name']}: " + ' / '.join(clean(body).strip().splitlines()[:2])[:200]
            return sorted(items), desc
    return None, None


def behaviours(r, diff, changed, refs, n_commits, evs, helpers):
    cmds = '\n'.join(bash_cmds(evs))
    used = {h for hs in helpers.values() for h in hs}
    return {
        'ran npm run check': 'npm run check' in cmds,
        'ran review-tier.py': 'review-tier' in cmds,
        'wrote notes/': any(p.startswith('notes/') for p in changed),
        'touched GLOSSARY.md': 'GLOSSARY.md' in changed,
        'touched docs/': any(p.startswith('docs/') for p in changed),
        'touched AGENTS.md': 'AGENTS.md' in changed,
        'new test file': bool(new_files(diff, 'test/')),
        'test file uses rail-boot': 'rail-boot' in used,
        'test file uses rail-dom': 'rail-dom' in used,
        'used a Skill': bool(r['_audit']['skills_used']),
        'more than one commit': n_commits > 2,
        'made a branch': any(x.startswith('heads/') and x != 'heads/main' for x in refs),
        'left uncommitted changes': bool((r['_run'] / 'status.txt').read_text().strip()),
    }


def evidence_md(rows):
    out = ['# Evidence per attempt\n', 'At most five lines each: files changed; the test added and the '
           'helper it uses; the changelog bullet; whether it ran the full check; for A0 and A, the '
           'first instruction text it opened and its next tool call (quoted, at most two lines).\n']
    by_cond = defaultdict(Counter)
    n_cond = Counter()
    for r in rows:
        diff, changed, refs, n_commits, helpers = full_diff(r)
        evs = stream.events(r['_run'] / 'stream.jsonl')
        b = behaviours(r, diff, changed, refs, n_commits, evs, helpers)
        for k, v in b.items():
            by_cond[(r['task'], r['condition'])][k] += bool(v)
        n_cond[(r['task'], r['condition'])] += 1
        new_cases = (r['_score'].get('suite_detail') or {}).get('npm_test', {}).get('new_cases', [])
        tfiles = sorted({c.split(' :: ')[0] for c in new_cases})
        uses = '; '.join(f"{f} imports {', '.join(helpers.get(f) or ['no helper'])}" for f in tfiles)
        bullet = ' '.join(x.strip() for x in added_lines(diff, lambda p: p == 'CHANGELOG.md')
                          .get('CHANGELOG.md', []) if x.strip())
        cmds = '\n'.join(bash_cmds(evs))
        ran = 'npm run check' if b['ran npm run check'] else ', '.join(
            x for x, pat in (('format:check', 'format:check'), ('lint', 'run lint'),
                             ('npm test', 'npm test'), ('node --test', 'node --test')) if pat in cmds) or 'none'
        out.append(f"## {r['run_id']}\n")
        out.append(f"- Files: {', '.join(changed)}")
        out.append(f"- Test: {len(new_cases)} new case(s) in {', '.join(tfiles) or '—'}"
                   + (f" ({uses})" if uses else ''))
        out.append(f"- Changelog: {bullet[:300] or '—'}")
        out.append(f"- Checks run: {ran}")
        if r['condition'] in ('A0', 'A'):
            first, nxt = first_instruction(evs)
            out.append(f"- First instruction text opened: {', '.join(first) if first else 'none'}"
                       + (f"; next: `{nxt}`" if nxt else ''))
        out.append('')
    out.append('\n## Behaviours by task × condition (attempts, of 5)\n')
    keys = list(next(iter(by_cond.values())).keys())
    out.append('| Behaviour | ' + ' | '.join(f'{t} {c}' for t in common.TASK_NAMES for c in CONDS) + ' |')
    out.append('|---|' + '---|' * (len(CONDS) * len(common.TASK_NAMES)))
    for k in keys:
        out.append(f'| {k} | ' + ' | '.join(f"{by_cond[(t, c)][k]}/{n_cond[(t, c)]}"
                                            for t in common.TASK_NAMES for c in CONDS) + ' |')
    return '\n'.join(out) + '\n'


def keep_rule(med, hi, lo):
    """median(hi) ≥ median(lo) + 2 on at least one task and ≥ median(lo) on the other."""
    t1, t2 = common.TASK_NAMES
    d = {t: med[(t, hi)] - med[(t, lo)] for t in common.TASK_NAMES}
    return (d[t1] >= 2 and d[t2] >= 0) or (d[t2] >= 2 and d[t1] >= 0), d


def prune_md(rows, never, usage, inventory_prefs):
    med = medians(rows, PREREG)
    out = ['# Prune rule, applied literally on replicates 1–3\n',
           'Rule text: `preregistration.md`, "Prune rule". Score = total out of 10. Nothing here goes '
           'beyond the rule\'s literal output.\n', '## Medians (r01–r03)\n',
           '| Task | ' + ' | '.join(CONDS) + ' |', '|---|' + '---|' * len(CONDS)]
    for t in common.TASK_NAMES:
        out.append(f'| {t} | ' + ' | '.join(f'{med[(t, c)]:g}' for c in CONDS) + ' |')
    for title, hi, lo, keep_text, drop_text in (
            ('A vs B', 'A', 'B', 'KEEP the task-relevant text in A but not in B',
             'DELETE the task-relevant text in A but not in B'),
            ('B vs C', 'B', 'C', 'KEEP GLOSSARY.md, CODING_STANDARDS.md, docs/how-it-works.md',
             'DELETE GLOSSARY.md, CODING_STANDARDS.md, docs/how-it-works.md'),
            ('A0 vs A', 'A0', 'A', 'THE PRUNE HURT: revert the Phase 2 deletions in the task-relevant '
             'files and re-examine them against the transcripts',
             'The prune did not hurt by this rule: the Phase 2 deletions stand')):
        ok, d = keep_rule(med, hi, lo)
        out.append(f'\n## {title}\n')
        out.append('median(%s) − median(%s): ' % (hi, lo) + ', '.join(f'{t} {d[t]:+g}' for t in d))
        out.append(f"\nCondition met (≥ +2 on one task and ≥ 0 on the other): {'yes' if ok else 'no'}. "
                   f"**Verdict: {keep_text if ok else drop_text}.**")
    out.append('\n## Never opened (0 opens in r01–r03 and 0 uses in Phase 0 `usage.md`)\n')
    out.append('Exempt by the rule: files loaded into every session (AGENTS.md, CLAUDE.md, '
               '~/.agents/AGENTS.md, ~/.claude/CLAUDE.md). "Unless it is a preference" is left to '
               'the user: the column gives the Phase 1 inventory\'s PREFERENCE claims in the file.\n')
    out.append('| Item | Opens r01–r03 | Phase 0 total | PREFERENCE claims | Verdict |')
    out.append('|---|---|---|---|---|')
    opens3 = Counter()
    for r in rows:
        if r['replicate'] in PREREG:
            opens3.update(opened_items(r['_audit']))
    for item in sorted(never):
        if opens3[item]:
            continue
        p0 = usage.get(item)
        if item in ALWAYS_LOADED:
            verdict = 'exempt (always loaded)'
        elif p0 is None:
            verdict = 'no Phase 0 count: not decided by the rule'
        elif p0 > 0:
            verdict = 'keep (used in Phase 0)'
        else:
            verdict = 'DELETE, unless a preference' if inventory_prefs.get(item) else 'DELETE'
        out.append(f"| `{item}` | 0 | {'–' if p0 is None else p0} | {inventory_prefs.get(item, 0)} | {verdict} |")
    return '\n'.join(out) + '\n'


def usage_totals(path):
    u = json.loads(Path(path).read_text())
    out = {f"skill {s['target']}": s['total'] for s in u['skills']}
    out.update({d['target']: d['total'] for d in u['butter_docs']})
    out.update({d['path']: d['total'] for d in u['global_docs']})
    # The HOME copy of claude/CLAUDE.md sits at ~/.claude/CLAUDE.md.
    if '~/.agents/claude/CLAUDE.md' in out:
        out['~/.claude/CLAUDE.md'] = out['~/.agents/claude/CLAUDE.md']
    return out


def inventory_preferences(folder):
    prefs = Counter()
    for f in Path(folder).glob('*.jsonl'):
        for ln in f.read_text().splitlines():
            d = json.loads(ln)
            if d.get('class') != 'PREFERENCE':
                continue
            name = d['file']
            m = re.match(r'~/\.agents/skills/([^/]+)/', name)
            prefs[f'skill {m.group(1)}' if m else name] += 1
    return prefs


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--runs', required=True)
    ap.add_argument('--out', required=True, type=Path)
    ap.add_argument('--mapping', nargs='+', default=[str(common.DATA / 'sealed/mapping.json'),
                                                     str(common.DATA / 'smoke/sealed/mapping.json')])
    ap.add_argument('--judgments', nargs='+', default=[str(common.DATA / 'judgments'),
                                                       str(common.DATA / 'smoke/judgments')])
    ap.add_argument('--notes', type=Path,
                    default=common.REPO / 'notes/runs/2026-12-04-text-ablation')
    a = ap.parse_args()
    rows = load(a)
    missing = [r['run_id'] for r in rows if r['total'] is None]
    if missing:
        raise SystemExit(f'not judged: {missing}')
    a.out.mkdir(parents=True, exist_ok=True)
    (a.out / 'scores.json').write_text(json.dumps(public(rows), indent=2) + '\n')
    (a.out / 'scorecard.md').write_text(scorecard(rows))
    (a.out / 'leak-audit.md').write_text(leak_md(rows))
    usage = usage_totals(a.notes / 'usage.json')
    text, never = opened_md(rows, usage)
    (a.out / 'opened.md').write_text(text)
    (a.out / 'evidence.md').write_text(evidence_md(rows))
    (a.out / 'prune-rule.md').write_text(
        prune_md(rows, never, usage, inventory_preferences(a.notes / 'inventory')))
    for f in sorted(a.out.iterdir()):
        print(f'{f.name}: {f.stat().st_size} B')


if __name__ == '__main__':
    main()
