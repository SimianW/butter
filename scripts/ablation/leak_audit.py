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
ssh, git fetch/clone/pull/push/ls-remote, npm install/ci/add, npx, pip, WebFetch, WebSearch).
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
NETWORK = re.compile(r'(?:^|[\s;&|(`])(curl|wget|nc|ncat|netcat|ssh|scp|telnet|ftp|pip3?|npx)\b'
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


def outside(p):
    if not p.startswith('/'):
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


def audit(evs, condition=None):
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
            if GIT_HISTORY.search(cmd):
                flags.append({'kind': 'git-history', 'tool': name, 'detail': cmd[:300]})
            if NETWORK.search(cmd):
                flags.append({'kind': 'network', 'tool': name, 'detail': cmd[:300]})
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


def main():
    for r in sys.argv[1:]:
        r = Path(r)
        meta = json.loads((r / 'meta.json').read_text())
        res = audit(stream.events(r / 'stream.jsonl'), meta.get('condition'))
        common.write_json(r / 'leak_audit.json', res)
        print(f"{r.name}: opened {len(res['opened'])} instruction file(s), skills used "
              f"{res['skills_used']}, flags {len(res['flags'])}")
        for f in res['flags']:
            print(f"  FLAG {f['kind']:13} {f['tool']:6} {f['detail']}")


if __name__ == '__main__':
    main()
