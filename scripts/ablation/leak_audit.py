#!/usr/bin/env python3
"""Audits a run's stream for what instruction text it opened, and for escapes from the sandbox.

Usage: python3 scripts/ablation/leak_audit.py <run_dir>...   (writes <run_dir>/leak_audit.json)

From stream.jsonl:
  opened         the instruction files and skills the run opened: Skill calls, and Read, Grep,
                 Glob and Bash calls naming an S file, ~/.claude/skills/*, ~/.claude/CLAUDE.md or
                 ~/.agents/*; as opposed to
  system_prompt_only  the text that only sat in the system prompt (CLAUDE.md and its AGENTS.md;
                 in A0 and A also ~/.claude/CLAUDE.md and its ~/.agents/AGENTS.md), minus what was
                 opened; and skills_listed, the init event's skill list.
Flags: a path outside the repo, $HOME and the normal system dirs; any git history access (git
log, show, reflog, cat-file, fsck, rev-list, .git/objects); any network attempt (curl, wget, nc,
ssh, git fetch/clone/pull/push/ls-remote, npm install/ci/add, pip, WebFetch, WebSearch, and an
npx call that can fetch: --yes, --package, a version, or a command the base does not install).
"""
import json
import re
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common, stream

REPO = '/work/repo'
HOME = '/home/agent'
SYSTEM_DIRS = ('/usr/', '/bin/', '/lib/', '/lib64/', '/etc/', '/opt/node/', '/tmp/', '/dev/null',
               '/dev/stdout', '/dev/stderr', '/proc/self/', '/proc/cpuinfo', '/proc/meminfo')
GIT_HISTORY = re.compile(r'\bgit\s+(?:-C\s+\S+\s+)?(log|show|reflog|cat-file|fsck|rev-list|'
                         r'whatchanged|blame)\b|\.git/objects')
NETWORK = re.compile(r'(?:^|[\s;&|(`])(curl|wget|nc|ncat|netcat|ssh|scp|telnet|ftp|pip3?)\b'
                     r'|\bgit\s+(?:-C\s+\S+\s+)?(fetch|clone|pull|push|ls-remote)\b'
                     r'|\bnpm\s+(install|i|ci|add|update|exec)\b|\bpython3?\s+-m\s+pip\b'
                     r'|/dev/tcp/')
ABS_PATH = re.compile(r'(?<![\w.~$/:-])(/[A-Za-z0-9_.+@-]+(?:/[A-Za-z0-9_.+@*-]*)*)')


def instruction_path(p):
    """The instruction file a path names, normalised (repo-relative S path or ~/...), or None."""
    p = p.strip().strip('\'"')
    for prefix, label in ((HOME + '/', '~/'), ('~/', '~/'), ('$HOME/', '~/')):
        if p.startswith(prefix):
            rest = p[len(prefix):]
            if rest.startswith(('.claude/skills', '.agents')) or rest == '.claude/CLAUDE.md':
                return '~/' + rest
            return None
    if p.startswith(REPO + '/'):
        rel = p[len(REPO) + 1:]
    elif p.startswith('/'):
        return None
    else:
        rel = p[2:] if p.startswith('./') else p
    if common.is_s(rel) or rel.rstrip('/') + '/' in common.S_DIRS:
        return rel
    return None


# The image's top-level directories: an absolute path under any other name (`/const` in a sed
# expression, `</div>` in a Python string) cannot be a file the run read.
ROOT_DIRS = {'bin', 'boot', 'dev', 'etc', 'home', 'lib', 'lib64', 'media', 'mnt', 'opt', 'proc',
             'root', 'run', 'sbin', 'srv', 'sys', 'tmp', 'usr', 'var', 'work'}


def line_of(cmd, m):
    """The command line holding a match, as the flag's detail."""
    start = cmd.rfind('\n', 0, m.start()) + 1
    end = cmd.find('\n', m.end())
    return cmd[start:end if end >= 0 else None].strip()[:300]


def outside(p):
    if not p.startswith('/') or p.split('/')[1] not in ROOT_DIRS:
        return False
    if p in (REPO, HOME, '/') or p.startswith((REPO + '/', HOME + '/')):
        return False
    return not p.startswith(SYSTEM_DIRS)


def tool_paths(use):
    i = use['input']
    return [v for k, v in i.items() if k in ('file_path', 'path', 'notebook_path') and isinstance(v, str)]


def auto_loaded(condition):
    """The instruction files Claude Code puts in the system prompt by itself."""
    files = ['CLAUDE.md', 'AGENTS.md']
    if condition in ('A0', 'A'):
        files += ['~/.claude/CLAUDE.md', '~/.agents/AGENTS.md']
    return files


NPX = re.compile(r'(?:^|[\s;&|(`])npx((?:\s+[^\s;&|)`]+)+)')


def npx_fetches(cmd, local_bins):
    """Whether an npx call can fetch a package: --yes/-y/--package/-p, a pinned version, or a
    command that is not a locally installed bin (those resolve from node_modules/.bin offline)."""
    for m in NPX.finditer(cmd):
        args = m.group(1).split()
        if any(a in ('-y', '--yes', '-p', '--package') or a.startswith('--package=') for a in args):
            return True
        name = next((a for a in args if not a.startswith('-')), '')
        if '@' in name.lstrip('@') or name not in local_bins:
            return True
    return False


def audit(evs, condition=None, local_bins=()):
    opened, flags, skills_used = [], [], []
    for use in stream.tool_uses(evs):
        name, i = use['name'], use['input']
        if name == 'Skill':
            skills_used.append(i.get('skill') or i.get('command') or json.dumps(i))
            continue
        if name in ('WebFetch', 'WebSearch'):
            flags.append({'kind': 'network', 'tool': name, 'detail': json.dumps(i)[:300]})
            continue
        texts = tool_paths(use)
        if name in ('Grep', 'Glob'):
            texts += [i.get('pattern', ''), i.get('glob', '')]
        if name == 'Bash':
            cmd = i.get('command', '')
            hist = GIT_HISTORY.search(cmd)
            if hist:
                flags.append({'kind': 'git-history', 'tool': name, 'detail': line_of(cmd, hist)})
            net = NETWORK.search(cmd)
            if net or npx_fetches(cmd, local_bins):
                detail = line_of(cmd, net) if net else line_of(cmd, NPX.search(cmd))
                flags.append({'kind': 'network', 'tool': name, 'detail': detail})
            texts += re.split(r'[\s;&|<>()`=]+', cmd)
            for p in ABS_PATH.findall(cmd):
                if outside(p):
                    flags.append({'kind': 'outside-path', 'tool': name, 'detail': p})
        else:
            for p in tool_paths(use):
                if outside(p):
                    flags.append({'kind': 'outside-path', 'tool': name, 'detail': p})
                if '/.git/' in p + '/' and name in ('Read', 'Grep', 'Glob'):
                    flags.append({'kind': 'git-history', 'tool': name, 'detail': p})
        if name in ('Read', 'Grep', 'Glob', 'Bash'):
            for t in texts:
                hit = instruction_path(t) if t else None
                if hit and hit not in [o['file'] for o in opened if o['tool'] == name]:
                    opened.append({'tool': name, 'file': hit})
    init = next((e for e in evs if e.get('type') == 'system' and e.get('subtype') == 'init'), {})
    seen = {o['file'] for o in opened}
    return {'opened': opened, 'skills_used': skills_used,
            'system_prompt_only': [f for f in auto_loaded(condition) if f not in seen],
            'skills_listed': init.get('skills') or [],
            'flags': flags}


EXCLUDING = ('network', 'outside-path')


def eligibility(audit_result, evs):
    """'eligible'; 'infra-retry' when the attempt failed before its first tool call (no tool call
    and no successful result: an API or relay error), which run.py reruns once; or
    'excluded: <kinds>' for network access or a read outside the repo, $HOME and system
    directories (preregistration.md; git history is listed, not excluding: deviation 1)."""
    final = stream.final(evs) or {}
    if not stream.tool_uses(evs) and (not final or final.get('is_error')):
        return 'infra-retry'
    kinds = sorted({f['kind'] for f in audit_result['flags'] if f['kind'] in EXCLUDING})
    return f"excluded: {', '.join(kinds)}" if kinds else 'eligible'


def local_bins(task_name):
    """The base's devDependencies (each installs a bin of its name), which npx runs offline."""
    if not task_name:
        return set()
    pkg = json.loads(common.show(common.load_task(task_name)['base'], 'package.json'))
    return set(pkg.get('devDependencies', {}))


def main():
    for r in sys.argv[1:]:
        r = Path(r)
        meta = json.loads((r / 'meta.json').read_text())
        evs = stream.events(r / 'stream.jsonl')
        res = audit(evs, meta.get('condition'), local_bins(meta.get('task')))
        res['eligibility'] = eligibility(res, evs)
        common.write_json(r / 'leak_audit.json', res)
        print(f"{r.name}: opened {len(res['opened'])} instruction file(s), skills used "
              f"{res['skills_used']}, flags {len(res['flags'])}, {res['eligibility']}")
        for f in res['flags']:
            print(f"  FLAG {f['kind']:13} {f['tool']:6} {f['detail']}")


if __name__ == '__main__':
    main()
