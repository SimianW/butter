#!/usr/bin/env python3
"""Runs the ablation: the task × condition × replicate matrix of Claude Code attempts.

How to rerun the eval, from the repo root (data goes to ${ABLATION_DATA:-~/.local/share/text-ablation}):

  1. python3 scripts/ablation/image.py                  # the per-task images (needs network once)
  2. python3 scripts/ablation/verify_bases.py           # every probe case FAILs at base, PASSes at fix
  3. python3 scripts/ablation/verify_conditions.py --rebuild [SOURCES]   # builds all 8 cells
     SOURCES, the same for steps 3 and 5 (a ref, a checkout path, or PATH:REF):
       --a-repo-ref REF                      A's butter text (and B's D files), e.g. a Phase 2 branch
       --a-agents-ref ~/Dev/agents:BRANCH    A's global text, from a SimianW/agents checkout
       --c-agents-md PATH                    C's (and B's) minimal AGENTS.md
     (and --a0-repo-ref / --a0-agents-ref to move A0 off 3dc4738 / ~/.agents HEAD)
  4. python3 scripts/ablation/selftest.py               # sandbox check, no task prompt
  5. Commit the pre-registration, then: python3 scripts/ablation/run.py --reps N [--only T1/C]
     [SOURCES]  (cells not matching SOURCES are rebuilt first; resumable: a run whose meta.json
     says finished is skipped, whatever its date directory)
  6. python3 scripts/ablation/score.py <run_dir>...; python3 scripts/ablation/leak_audit.py <run_dir>...
  7. python3 scripts/ablation/blind.py <run_dir>...     # commit the printed mapping sha256
  8. python3 scripts/ablation/judge.py <packet_dir>...; then unseal <data>/sealed/mapping.json

Each run: a container from the task's image with --network none, the condition's repo at
/work/repo and its HOME at /home/agent, a per-run unix socket as the only route to the model API
(proxy.py), and Claude Code started by abl-agent from an allowlisted environment, its secrets in a
0600 env file outside the repo that is deleted after the run. Saved under <data>/<date>/runs/<id>/:
stream.jsonl, stderr, meta.json, final.bundle, status.txt.
"""
import argparse
import concurrent.futures
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import agentdiff, build_condition, common, image, leak_audit, proxy, stream

MODEL = 'claude-opus-5-5'
TIMEOUT = 3600
SOCAT = ['socat', f'TCP-LISTEN:{proxy.INNER_PORT},bind=127.0.0.1,reuseaddr,fork',
         'UNIX-CONNECT:/run/abl/api.sock']


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')


def result_event(stream_path):
    """Cost, tokens and outcome from the stream's last `result` event."""
    res = None
    try:
        for line in Path(stream_path).read_text(errors='replace').splitlines():
            try:
                ev = json.loads(line)
            except ValueError:
                continue
            if isinstance(ev, dict) and ev.get('type') == 'result':
                res = ev
    except OSError:
        return None
    if res is None:
        return None
    keep = ('subtype', 'is_error', 'num_turns', 'duration_ms', 'duration_api_ms',
            'total_cost_usd', 'usage', 'modelUsage')
    return {k: res.get(k) for k in keep if k in res}


def write_env_file(path):
    """abl-agent's environment file: the inner base URL and a dummy credential. The real one stays
    on the host, in the relay (proxy.py)."""
    lines = [f'ABL_BASE_URL={proxy.inner_base_url()}']
    lines += [f'{k}={v}' for k, v in proxy.container_env().items()]
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w') as f:
        f.write('\n'.join(lines) + '\n')


def secret_values():
    return [os.environ[k].encode() for k in ('ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_API_KEY')
            if os.environ.get(k)]


def redact(*paths):
    """Replace the secrets' values in saved output (defence in depth: the container never gets
    them)."""
    for p in paths:
        data = Path(p).read_bytes()
        for v in secret_values():
            data = data.replace(v, b'<redacted>')
        Path(p).write_bytes(data)


def bundle_has_secret(bundle, secrets):
    """Whether any commit's files or message in the bundle holds one of the secret values. The
    values go to git through a 0600 file, never on a command line, and are never printed."""
    if not secrets:
        return False
    with tempfile.TemporaryDirectory(prefix='abl-scan-') as tmp:
        repo = Path(tmp) / 'r'
        env = agentdiff.ENV
        common.git('init', '-q', '--template=', str(repo), env=env)
        common.git('fetch', '-q', str(bundle), '+refs/*:refs/scan/*', cwd=repo, env=env)
        pats = Path(tmp) / 'p'
        fd = os.open(pats, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'wb') as f:
            f.write(b'\n'.join(secrets) + b'\n')
        for rev in common.git('rev-list', '--all', cwd=repo, env=env).split():
            hit = subprocess.run(['git', 'grep', '-q', '-I', '-F', '-f', str(pats), rev],
                                 cwd=repo, env=env, capture_output=True)
            if hit.returncode == 0:
                return True
        msgs = common.git('log', '--all', '--format=%B', cwd=repo, env=env, binary=True)
        return any(v in msgs for v in secrets)


REQUIRED = ('final.bundle', 'status.txt', 'head.txt')
OPTIONAL = ('post-stderr.txt',)


def collect(container, out_dir):
    """Copy abl-post's files out of /run/abl-out (a directory the attempt could not write: /run is
    root's, and it is made after every agent process is killed). Returns an error or None: a
    required file missing or failing to copy, or any collected path that is not a regular file."""
    code, listing = container.sh('find /run/abl-out -mindepth 1 -maxdepth 1 ! -type f', user='root')
    if code or listing.strip():
        return f'abl-out holds a non-regular file: {listing.strip()[:200]}'
    for f in REQUIRED + OPTIONAL:
        ok = container.cp_out(f'/run/abl-out/{f}', Path(out_dir) / f)
        if not ok and f in REQUIRED:
            return f'copy of {f} failed'
    return check_regular(out_dir, REQUIRED)


def check_regular(out_dir, names):
    """An error naming the first of names under out_dir that is missing or not a regular file."""
    for f in names:
        p = Path(out_dir) / f
        if p.is_symlink() or not p.is_file():
            return f'{f} is missing or not a regular file'
    return None


def run_one(task_name, cond_dir, out_dir, prompt, meta_extra, model=MODEL, timeout=TIMEOUT,
            watch=None):
    """One attempt in a fresh container. Returns meta (also written to out_dir/meta.json).
    watch(container), if given, runs in a thread while the agent runs (selftest.py uses it)."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((Path(cond_dir) / 'manifest.json').read_text())
    digest = image.ensure(task_name)
    tmp = Path(tempfile.mkdtemp(prefix='abl-'))
    sock_dir = tmp / 'sock'
    sock_dir.mkdir(mode=0o700)
    env_file = tmp / 'env'
    relay = None
    container = None
    meta = {**meta_extra, 'task': task_name, 'image': image.tag(task_name), 'image_digest': digest,
            'claude_version': image.CLAUDE_VERSION, 'model': model, 'timeout_s': timeout,
            'condition_manifest_sha256': common.sha256((Path(cond_dir) / 'manifest.json').read_bytes()),
            'refs': {k: manifest.get(k) for k in ('base', 'text_ref', 'agents_ref', 'c_agents',
                                                   'checks_ref', 'checks')},
            'condition_notes': manifest.get('notes'), 'initial_commit': manifest['initial_commit']}
    try:
        write_env_file(env_file)
        relay = proxy.Relay(sock_dir / 'api.sock')
        container = image.Container(task_name, cmd=SOCAT, mounts=[(sock_dir, '/run/abl')])
        container.cp_in(Path(cond_dir) / 'repo', '/work/repo')
        container.cp_in(Path(cond_dir) / 'home', '/home/agent')
        container.start()
        time.sleep(1)  # socat listening
        if watch:
            threading.Thread(target=watch, args=(container,), daemon=True).start()
        meta['start'] = now()
        with open(out_dir / 'stream.jsonl', 'wb') as so, open(out_dir / 'stderr', 'wb') as se:
            p = container.exec(['abl-agent', str(timeout), model, prompt], env_file=env_file,
                               timeout=timeout + 180, stdout=so, stderr=se)
        meta['end'] = now()
        env_file.unlink()
        redact(out_dir / 'stream.jsonl', out_dir / 'stderr')
        code = None if p is None else p.returncode
        meta['exit_code'] = code
        meta['timed_out'] = p is None or code in (124, 137)
        meta['relay_denied'] = list(relay.denied)
        # No agent process may outlive the attempt and touch what is collected.
        container.exec(['pkill', '-KILL', '-u', 'agent'], user='root', timeout=60)
        container.exec(['sh', '-c', 'rm -rf /run/abl-out && install -d -o agent -m 0700 /run/abl-out'],
                       user='root', timeout=60)
        container.exec(['abl-post', '/run/abl-out'], timeout=600)
        error = collect(container, out_dir)
        if not error and bundle_has_secret(out_dir / 'final.bundle', secret_values()):
            error = 'a secret value is in the bundle'
        meta['result'] = result_event(out_dir / 'stream.jsonl')
        evs = stream.events(out_dir / 'stream.jsonl')
        audit = leak_audit.audit(evs, meta.get('condition'), leak_audit.local_bins(task_name))
        meta['eligibility'] = leak_audit.eligibility(audit, evs)
        if error:
            meta['error'] = error
        else:
            meta['finished'] = meta['eligibility'] == 'eligible'
    finally:
        if container:
            container.close()
        if relay:
            relay.close()
        shutil.rmtree(tmp, ignore_errors=True)
        common.write_json(out_dir / 'meta.json', meta)
    return meta


def finished(run_id):
    for meta in common.DATA.glob(f'*/runs/{run_id}/meta.json'):
        try:
            if json.loads(meta.read_text()).get('finished'):
                return meta.parent
        except ValueError:
            pass
    return None


def cells(tasks, conds, reps, only):
    out = []
    for t in tasks:
        for c in conds:
            for r in range(1, reps + 1):
                if only and not any(_match(o, t, c, r) for o in only):
                    continue
                out.append((t, c, r))
    return out


def _match(spec, t, c, r):
    parts = spec.split('/')
    want = [t, c, str(r)]
    return all(p in ('*', w) for p, w in zip(parts, want))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--tasks', nargs='+', default=common.TASK_NAMES)
    ap.add_argument('--conds', nargs='+', default=common.CONDITIONS)
    ap.add_argument('--reps', type=int, default=5)
    ap.add_argument('--only', action='append', help='TASK[/COND[/REP]], * for any; repeatable')
    ap.add_argument('--parallel', type=int, default=3)
    ap.add_argument('--date', default=datetime.date.today().isoformat())
    ap.add_argument('--model', default=MODEL)
    common.add_source_args(ap)
    a = ap.parse_args()
    todo = []
    for t, c, r in cells(a.tasks, a.conds, a.reps, a.only):
        run_id = f'{t}-{c}-r{r:02d}'
        done = finished(run_id)
        if done:
            print(f'skip {run_id}: finished in {done}')
            continue
        todo.append((t, c, r, run_id))
    # Cells whose manifest does not match the requested sources are rebuilt before any run.
    build_condition.build_all(sorted({t for t, _, _, _ in todo}), common.cell_sources(a))

    def go(item):
        t, c, r, run_id = item
        task = common.load_task(t)
        out = common.DATA / a.date / 'runs' / run_id
        extra = {'run_id': run_id, 'condition': c, 'replicate': r, 'attempt': 1}
        prior = [p for p in common.DATA.glob(f'*/runs/{run_id}') if (p / 'meta.json').is_file()]
        ineligible = [(p, m) for p, m in ((p, json.loads((p / 'meta.json').read_text())) for p in prior)
                      if m.get('eligibility', 'eligible') != 'eligible' and 'error' not in m]
        if ineligible:
            # Excluded, or an infrastructure failure before the first tool call: rerun once,
            # keeping the first try beside it.
            p, m = ineligible[0]
            p.rename(p.with_name(f'{run_id}.try1'))
            extra.update(attempt=2, retry_of=m.get('eligibility'))
        elif out.exists():
            shutil.rmtree(out)  # a harness failure (error recorded): not an attempt
        meta = run_one(t, common.condition_dir(t, c), out, task['prompt_text'], extra, model=a.model)
        if meta.get('attempt') == 2 and 'error' not in meta and not meta.get('finished'):
            meta['finished'] = True  # rerun once only; results.py leaves it out if excluded
            common.write_json(out / 'meta.json', meta)
        cost = (meta.get('result') or {}).get('total_cost_usd')
        return (f"{run_id}: exit {meta.get('exit_code')} timed_out {meta.get('timed_out')} "
                f"eligibility {meta.get('eligibility')} cost {cost}")

    with concurrent.futures.ThreadPoolExecutor(max_workers=a.parallel) as ex:
        for line in ex.map(go, todo):
            print(line, flush=True)


if __name__ == '__main__':
    main()
