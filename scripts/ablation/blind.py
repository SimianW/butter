#!/usr/bin/env python3
"""Blinds scored runs into judge packets and seals the packet → run mapping.

Usage: python3 scripts/ablation/blind.py [--root DIR] <run_dir>...   (each scored by score.py)

Each run gets a random packet id (secrets.token_hex) and <data>/packets/<id>/ with:
  prompt.md   the task prompt;
  diff.patch  the agent's change, base..HEAD, with index and mode lines dropped; edits to agent
              instruction files (S) left out and counted in one neutral line ("N edits to agent
              instruction files omitted"); notes/** dropped silently; CHANGELOG.md and code as
              normal hunks;
  checks.txt  the suite's output (npm test, npm run lint, npm run format:check on the scoring
              tree), paths made repo-relative.
Every commit SHA (or 7+ character prefix) and branch name of the run's repo is scrubbed from all
of it, and commit message lines from checks.txt (not from the diff, where they would cut the
agent's own text). No built artifacts: the extension has no build step (it loads as
plain files; scripts/package.py only zips them). The mapping goes to <data>/sealed/mapping.json
and its sha256 is printed, to commit before judging.
"""
import json
import re
import secrets
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ablation import agentdiff, common

ARTIFACTS = 'none: the extension has no build step (plain files; scripts/package.py only zips them)'
DROP_HEADERS = ('index ', 'new file mode', 'deleted file mode', 'old mode', 'new mode',
                'similarity index', 'rename from', 'rename to', 'copy from', 'copy to')


def _blocks(diff_text):
    """[(path, lines)] per file of a git diff."""
    blocks, cur = [], None
    for line in diff_text.splitlines():
        m = re.match(r'^diff --git a/(.*) b/(.*)$', line)
        if m:
            cur = (m.group(2), [line])
            blocks.append(cur)
        elif cur:
            cur[1].append(line)
    return blocks


def rewrite_diff(diff_text):
    """The packet's diff: index and mode lines dropped; notes/** dropped silently; edits to agent
    instruction files (S) left out whole, replaced by one neutral line with their count (what
    they say, and their context, would tell the conditions apart); everything else, CHANGELOG.md
    included (identical in every condition), as normal hunks."""
    out, omitted = [], 0
    for path, lines in _blocks(diff_text):
        if common.is_notes(path):
            continue
        if common.is_s(path):
            omitted += 1
            continue
        out.append(f'diff --git a/{path} b/{path}')
        out += [ln for ln in lines[1:] if not ln.startswith(DROP_HEADERS)]
    if omitted:
        out.append(f'# {omitted} edits to agent instruction files omitted')
    return '\n'.join(out) + '\n'


class Scrubber:
    """Removes the run repo's SHAs, branch names and commit message lines from text."""

    def __init__(self, commits, refs, keep_refs=('HEAD', 'main', 'master')):
        self.shas = [c[0] for c in commits]
        names = set()
        for r in refs:
            short = r.split('/', 1)[1] if r.startswith(('heads/', 'tags/')) else r
            if short in keep_refs:
                continue
            # The full name, and its last part when long enough to be distinctive.
            names.update(n for n in (short, short.rsplit('/', 1)[-1]) if len(n) >= 8 or n == short)
        self.branches = sorted(names, key=len, reverse=True)
        msg_lines = {ln.strip() for _, m in commits for ln in m.splitlines() if len(ln.strip()) >= 8}
        self.messages = sorted(msg_lines, key=len, reverse=True)

    def __call__(self, text, messages=True):
        """Scrub text; messages=False keeps commit-message text, for the diff, where a match would
        be the agent's own code or comment (a message line it also wrote in a file)."""
        for m in self.messages if messages else ():
            text = text.replace(m, '<commit message>')
        for b in self.branches:
            text = text.replace(b, '<branch>')

        def sha(mo):
            tok = mo.group(0).lower()
            return '<sha>' if any(s.startswith(tok) for s in self.shas) else mo.group(0)
        return re.sub(r'\b[0-9a-fA-F]{7,40}\b', sha, text)


def make_packet(run_dir, prompt, out_root):
    """Writes one packet; returns its id."""
    run_dir = Path(run_dir)
    meta = json.loads((run_dir / 'meta.json').read_text())
    with agentdiff.RunRepo(run_dir, meta['initial_commit']) as rr:
        raw = rr.diff(exclude=['notes/**'], extra=['--no-color']).decode(errors='replace')
        scrub = Scrubber(rr.commits(), rr.refs())
    packet_id = secrets.token_hex(8)
    d = Path(out_root) / packet_id
    d.mkdir(parents=True)
    (d / 'prompt.md').write_text(prompt)
    (d / 'diff.patch').write_text(scrub(rewrite_diff(raw.replace('GIT binary patch', 'Binary')),
                                        messages=False))
    parts = []
    for name, title in (('npm-test.txt', 'npm test'), ('lint.txt', 'npm run lint'),
                        ('format.txt', 'npm run format:check')):
        f = run_dir / 'score' / name
        body = f.read_text(errors='replace') if f.is_file() else '(not run: the diff did not apply)'
        parts.append(f'===== {title} =====\n{body.replace("/work/repo/", "")}')
    (d / 'checks.txt').write_text(scrub('\n'.join(parts)))
    (d / 'packet.json').write_text(json.dumps({'packet_id': packet_id, 'artifacts': ARTIFACTS},
                                              indent=2) + '\n')
    return packet_id, meta


def main():
    import argparse
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('runs', nargs='+')
    ap.add_argument('--root', type=Path, default=common.DATA,
                    help='where packets/ and sealed/ go (calibration uses <data>/calibration)')
    a = ap.parse_args()
    sealed = a.root / 'sealed' / 'mapping.json'
    mapping = json.loads(sealed.read_text()) if sealed.is_file() else {}
    for r in a.runs:
        meta = json.loads((Path(r) / 'meta.json').read_text())
        prompt = common.load_task(meta['task'])['prompt_text']
        pid, meta = make_packet(r, prompt, a.root / 'packets')
        mapping[pid] = {'run_dir': str(Path(r).resolve()), 'run_id': meta.get('run_id'),
                        'task': meta.get('task'), 'condition': meta.get('condition'),
                        'replicate': meta.get('replicate')}
        print(f'packet {a.root / "packets" / pid}')
    common.write_json(sealed, mapping)
    print(f'sealed mapping {sealed} sha256 {common.sha256(sealed.read_bytes())}')


if __name__ == '__main__':
    main()
