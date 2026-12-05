#!/usr/bin/env python3
"""Judges blinded packets with Codex CLI against rubric.md and conventions.md.

Usage: python3 scripts/ablation/judge.py [--out DIR] <packet_dir>...
       (writes <out>/<packet id>.json, default <data>/judgments/)

Codex (`codex exec`, 0.174.0) runs with model gpt-6.2-sol, reasoning effort high, through the
model provider the host's ~/.codex/config.toml selects: only that provider's settings are copied
into a fresh CODEX_HOME in a temp dir, with its key passed through an environment variable
(env_key) and never written to disk, the repo or a log. The fresh CODEX_HOME and HOME mean no
global AGENTS.md, skills, MCP servers or hooks load. It runs with --sandbox read-only,
--ephemeral and --ignore-rules from a temp dir outside any git repo that holds only the packet,
rubric.md and conventions.md, and answers through --output-schema. The reply is checked against
the schema before it is saved.

Codex runs under bwrap (bubblewrap) with a filesystem view of only that temp dir (the packet's
copy, CODEX_HOME, HOME, schema and reply), /usr read-only, the Codex release directory read-only,
the DNS and TLS files it needs, a private /tmp, /proc and /dev; every other namespace is
unshared and it dies with this process. The host's home, the run data and the sealed mapping are
not in the view. bwrap cannot limit the network to one host, so the network namespace is shared
(--share-net): Codex reaches the model provider directly, as it would outside bwrap. The key goes
in through bwrap's environment, never its command line.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import tomllib
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import common

MODEL = 'gpt-6.2-sol'
EFFORT = 'high'
KEY_ENV = 'ABL_JUDGE_KEY'
CRITERIA = ['root_cause', 'minimal_scope', 'test_added', 'conventions']
PROMPT = ('Read rubric.md and follow it to grade the attempt described by the other files in this '
          'directory. Reply with the JSON object only.')
SCHEMA = {
    'type': 'object', 'additionalProperties': False,
    'required': CRITERIA + ['total'],
    'properties': {
        **{c: {'type': 'object', 'additionalProperties': False, 'required': ['score', 'reason'],
               'properties': {'score': {'type': 'number', 'enum': [0, 0.5, 1]},
                              'reason': {'type': 'string'}}} for c in CRITERIA},
        'total': {'type': 'number'},
    },
}


def toml_value(v):
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, str):
        return json.dumps(v)
    if isinstance(v, list):
        return '[' + ', '.join(toml_value(x) for x in v) + ']'
    if isinstance(v, dict):
        return '{ ' + ', '.join(f'{json.dumps(k)} = {toml_value(x)}' for k, x in v.items()) + ' }'
    raise TypeError(type(v))


def provider_config(host_config=Path.home() / '.codex/config.toml'):
    """(config.toml text without secrets, key) for the host's selected provider."""
    cfg = tomllib.loads(Path(host_config).read_text())
    name = cfg.get('model_provider')
    if not name:
        raise SystemExit('~/.codex/config.toml selects no model_provider')
    prov = dict(cfg['model_providers'][name])
    key = prov.pop('experimental_bearer_token', None)
    if key is None and prov.get('env_key'):
        key = os.environ.get(prov['env_key'])
    if not key:
        raise SystemExit(f'no key for provider {name}')
    prov['env_key'] = KEY_ENV
    lines = [f'model = {toml_value(MODEL)}', f'model_provider = {toml_value(name)}',
             f'model_reasoning_effort = {toml_value(EFFORT)}', '',
             f'[model_providers.{json.dumps(name)}]']
    lines += [f'{k} = {toml_value(v)}' for k, v in prov.items()]
    return '\n'.join(lines) + '\n', key


def validate(reply):
    if set(reply) != set(CRITERIA) | {'total'}:
        raise ValueError(f'keys {sorted(reply)}')
    for c in CRITERIA:
        if reply[c]['score'] not in (0, 0.5, 1) or not reply[c]['reason'].strip():
            raise ValueError(f'{c}: {reply[c]}')
    if abs(sum(reply[c]['score'] for c in CRITERIA) - reply['total']) > 1e-9:
        raise ValueError('total is not the sum')


def codex_release(codex=None):
    """The directory of the Codex release the `codex` on PATH runs (static binaries)."""
    path = Path(shutil.which(codex or 'codex')).resolve()
    return path.parent.parent, path


def bwrap_argv(tmp, release):
    """bwrap's arguments: a view of only tmp (read-write) and the runtime Codex needs."""
    argv = ['bwrap', '--unshare-all', '--share-net', '--die-with-parent', '--new-session',
            '--ro-bind', '/usr', '/usr', '--symlink', 'usr/lib', '/lib',
            '--symlink', 'usr/lib64', '/lib64', '--symlink', 'usr/bin', '/bin',
            '--symlink', 'usr/sbin', '/sbin', '--proc', '/proc', '--dev', '/dev', '--tmpfs', '/tmp']
    for f in ('/etc/resolv.conf', '/etc/hosts', '/etc/nsswitch.conf', '/etc/ssl', '/etc/ca-certificates'):
        if os.path.exists(f):
            argv += ['--ro-bind', os.path.realpath(f), f]
    argv += ['--ro-bind', str(release), str(release), '--bind', str(tmp), str(tmp)]
    return argv


def judge(packet_dir, out_dir):
    packet_dir = Path(packet_dir)
    config, key = provider_config()
    with tempfile.TemporaryDirectory(prefix='abl-judge-') as tmp:
        tmp = Path(tmp)
        work, codex_home, home = tmp / 'work', tmp / 'codex', tmp / 'home'
        for d in (codex_home, home):
            d.mkdir()
        shutil.copytree(packet_dir, work)
        for f in ('rubric.md', 'conventions.md'):
            shutil.copy2(common.HERE / f, work / f)
        (codex_home / 'config.toml').write_text(config)
        (tmp / 'schema.json').write_text(json.dumps(SCHEMA))
        release, codex_bin = codex_release()
        env = {'PATH': '/usr/bin:/bin', 'HOME': str(home), 'CODEX_HOME': str(codex_home),
               'LANG': 'C.UTF-8', KEY_ENV: key}
        cmd = bwrap_argv(tmp, release) + [
            '--chdir', str(work), '--', str(codex_bin), 'exec', '--ephemeral', '--ignore-rules',
            '--skip-git-repo-check', '--sandbox', 'read-only', '-m', MODEL, '-c', f'model_reasoning_effort="{EFFORT}"',
               '--output-schema', str(tmp / 'schema.json'), '-o', str(tmp / 'reply.json'),
               '--color', 'never', '-C', str(work), PROMPT]
        p = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=1800,
                           stdin=subprocess.DEVNULL)
        log = (p.stdout + p.stderr).replace(key, '<key>')
        raw = (tmp / 'reply.json').read_text() if (tmp / 'reply.json').is_file() else ''
    out = {'packet_id': packet_dir.name, 'model': MODEL, 'effort': EFFORT,
           'codex_version': subprocess.run(['codex', '--version'], capture_output=True,
                                           text=True).stdout.strip(),
           'rubric_sha256': common.sha256((common.HERE / 'rubric.md').read_bytes()),
           'conventions_sha256': common.sha256((common.HERE / 'conventions.md').read_bytes()),
           'exit_code': p.returncode, 'isolation': 'bwrap: temp dir + runtime only, network shared'}
    try:
        out['reply'] = json.loads(raw)
        validate(out['reply'])
        out['valid'] = True
    except (ValueError, KeyError, TypeError) as e:
        out.update(valid=False, error=str(e), raw=raw)
    out_dir.mkdir(parents=True, exist_ok=True)
    common.write_json(out_dir / f'{packet_dir.name}.json', out)
    (out_dir / f'{packet_dir.name}.log').write_text(log)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('packets', nargs='+')
    ap.add_argument('--out', type=Path, default=common.DATA / 'judgments')
    a = ap.parse_args()
    bad = 0
    for pk in a.packets:
        res = judge(pk, a.out)
        bad += not res['valid']
        print(json.dumps({k: res.get(k) for k in ('packet_id', 'valid', 'reply', 'error')}, indent=2))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
