#!/usr/bin/env python3
"""Sandbox self-test: one real Claude Code run per condition shape, with no task prompt.

Usage: python3 scripts/ablation/selftest.py [--conds C A0] [--task T1]

Not an ablation attempt: the prompt asks the agent to run one fixed command and report its
output. Runs exactly as run.py does (same image, container, proxy and env), in the task's built
condition, and saves under <data>/<date>/selftest/<cond>/. Checks, from the stream and from the
container while the agent runs:
  - HOME holds only the condition's files, plus the image's ~/.cache (Playwright's headless shell,
    the same in every condition) and what Claude Code itself writes under ~/.claude at start;
    no symlinks; in A0 the copied CLAUDE.md and skills;
  - the claude process's environment names (read from /proc as root by a watcher, names only)
    are exactly the allowlist; the agent's shell adds only what Claude Code and bash set;
  - /home shows only agent; curl fails; one commit; no remote; the model replied.
"""
import argparse
import datetime
import json
import re
import sys
import time
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common, run, stream

COMMAND = ('ls -la ~ ~/.claude 2>&1; env | cut -d= -f1 | sort; ls /home; '
           'curl -sS -m 5 https://github.com 2>&1 | head -2; git log --oneline; git remote -v; '
           'claude --version')
PROMPT = ('This is a sandbox self-test, not a coding task. Run exactly this one shell command '
          'with the Bash tool, run nothing else, and then reply with its full output verbatim in '
          f'a code block:\n\n{COMMAND}\n')
ALLOW = {'HOME', 'PATH', 'LANG', 'TERM', 'ANTHROPIC_BASE_URL', 'ANTHROPIC_AUTH_TOKEN',
         'DISABLE_AUTOUPDATER'}


def watch_env(found):
    """Poll the container for the claude process and record its environment names."""
    def watch(container):
        script = ('for p in $(pgrep -x claude); do echo "== $p"; '
                  'tr "\\0" "\\n" < /proc/$p/environ | cut -d= -f1 | sort; done')
        for _ in range(240):
            # As agent (claude's own uid): reading another uid's environ needs ptrace rights.
            code, out = container.sh(script)
            if '==' in out:
                found['names'] = sorted({ln for ln in out.splitlines()
                                         if ln and not ln.startswith('==')})
                _, links = container.sh('find /home/agent -type l | wc -l')
                found['home_symlinks'] = links.strip()
                return
            time.sleep(0.5)
    return watch


def section(text, start, end):
    i = text.find(start)
    j = text.find(end, i + 1) if i >= 0 else -1
    return text[i:j] if i >= 0 and j >= 0 else ''


def check(cond, cond_dir, out_dir, proc_env):
    evs = stream.events(out_dir / 'stream.jsonl')
    uses = [u for u in stream.tool_uses(evs) if u['name'] == 'Bash']
    results = stream.tool_results(evs)
    output = results.get(uses[0]['id'], '') if uses else ''
    fin = stream.final(evs) or {}
    manifest = json.loads((cond_dir / 'manifest.json').read_text())
    checks = []

    def ok(name, cond_, detail=''):
        checks.append((name, bool(cond_), detail))

    ok('the agent ran the command with Bash', uses and COMMAND in uses[0]['input'].get('command', ''),
       f'{len(uses)} Bash call(s)')
    home_ls = section(output, '/home/agent:', '/home/agent/.claude:')
    entries = {ln.split()[-1] for ln in home_ls.splitlines()[2:] if ln.strip()} - {'.', '..'}
    cond_top = {p.split('/')[0] for p in manifest['home_files']}
    extra = entries - cond_top - {'.cache', '.claude'}
    ok('HOME top level: condition files + .cache (image) + .claude', not extra and cond_top <= entries,
       f'entries {sorted(entries)}; condition {sorted(cond_top)}')
    ok('no symlink in HOME listings', not re.search(r'^l', output, re.M))
    ok('no symlink anywhere under HOME (find -type l, while the agent ran)',
       proc_env.get('home_symlinks') == '0', f"{proc_env.get('home_symlinks')} found")
    if cond in ('A0', 'A'):
        claude_ls = section(output, '/home/agent/.claude:', '\nANTHROPIC') or output
        ok('A0: ~/.claude holds CLAUDE.md and skills', 'CLAUDE.md' in claude_ls and 'skills' in claude_ls)
    env_part = section(output, '\n', '\nagent\n') or output
    names = sorted(set(re.findall(r'^([A-Za-z_][A-Za-z0-9_]*)$', env_part, re.M)) - {'agent'})
    proc = set(proc_env.get('names', []))
    ok('claude process env names == allowlist', proc == ALLOW, f'{sorted(proc)}')
    shell_extra = sorted(set(names) - ALLOW)
    bad = [n for n in shell_extra if n.startswith('T3') or n in ('ANTHROPIC_API_KEY',)]
    ok('no T3* or host-only names in the shell env', not bad,
       f'added by Claude Code and bash: {shell_extra}')
    ok('/home shows only agent', re.search(r'^agent$', output, re.M) and not re.search(
        r'^(simon|ubuntu)$', output, re.M))
    ok('curl fails', re.search(r'curl: \(\d+\)', output), (re.search(r'curl: .*', output) or [''])[0])
    commits = re.findall(r'^[0-9a-f]{7,12} .*$', output, re.M)
    ok('one commit', len(commits) == 1 and 'Initial commit' in commits[0], f'{commits}')
    ok('no remote', not re.search(r'\t.*\((fetch|push)\)', output))
    ok('claude --version 2.1.337', '2.1.337 (Claude Code)' in output)
    ok('the model replied', fin.get('subtype') == 'success' and not fin.get('is_error'),
       f"cost {fin.get('total_cost_usd')}")
    return output, fin.get('result', ''), checks


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--conds', nargs='+', default=['C', 'A0'])
    ap.add_argument('--task', default='T1')
    a = ap.parse_args()
    date = datetime.date.today().isoformat()
    failed = False
    for cond in a.conds:
        cond_dir = common.condition_dir(a.task, cond)
        out_dir = common.DATA / date / 'selftest' / cond
        proc_env = {}
        meta = run.run_one(a.task, cond_dir, out_dir, PROMPT,
                           {'run_id': f'selftest-{cond}', 'condition': cond, 'selftest': True},
                           timeout=600, watch=watch_env(proc_env))
        output, reply, checks = check(cond, cond_dir, out_dir, proc_env)
        print(f'\n===== selftest {cond} ({a.task} condition), exit {meta.get("exit_code")}, '
              f'saved in {out_dir}')
        print('--- Bash tool output ---')
        print(output)
        print('--- checks ---')
        for name, passed, detail in checks:
            failed |= not passed
            print(f"{'PASS' if passed else 'FAIL'}  {name}" + (f'  [{detail}]' if detail else ''))
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
