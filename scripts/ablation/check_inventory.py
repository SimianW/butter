#!/usr/bin/env python3
"""Validate a text-ablation claim inventory (Phase 1 of the 2026-12-04 text ablation).

Usage: python3 scripts/ablation/check_inventory.py <claims.jsonl> <expected file>...

Each line of the JSONL is one claim from an agent-facing text file:
  {"file", "line", "claim", "class", "cite", "check", "check_exists", "stale", "duplicate_of", "note"}
Paths are repo-relative (docs/bugfix.md) or start with ~/.agents/. A cite or duplicate_of is
"path:line" (or "path:line-line"). Exits 1 and lists every problem; prints per-file counts.
"""
import json
import os
import re
import sys
from collections import Counter, defaultdict

CLASSES = {"RESTATES", "ENFORCEABLE", "JUDGMENT", "PREFERENCE"}
KEYS = {"file", "line", "claim", "class", "cite", "check", "check_exists", "stale", "duplicate_of", "note"}
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = re.compile(r"^(?P<path>[^:\s]+):(?P<a>\d+)(?:-(?P<b>\d+))?$")
_lines = {}


def nlines(path):
    full = os.path.expanduser(path) if path.startswith("~") else os.path.join(ROOT, path)
    if full not in _lines:
        try:
            with open(full, encoding="utf-8", errors="replace") as f:
                _lines[full] = sum(1 for _ in f)
        except OSError:
            _lines[full] = None
    return _lines[full]


def check_ref(ref, where, errors):
    for part in re.split(r"[;,]\s*", ref.strip()):
        m = REF.match(part)
        if not m:
            errors.append(f"{where}: reference {part!r} is not path:line")
            continue
        n = nlines(m["path"])
        if n is None:
            errors.append(f"{where}: reference {part!r}: no such file")
        elif not 1 <= int(m["a"]) <= n or (m["b"] and not int(m["a"]) <= int(m["b"]) <= n):
            errors.append(f"{where}: reference {part!r}: line out of range (file has {n})")


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    errors, counts, flags = [], defaultdict(Counter), defaultdict(Counter)
    with open(argv[1], encoding="utf-8") as f:
        for i, raw in enumerate(f, 1):
            if not raw.strip():
                continue
            where = f"{argv[1]}:{i}"
            try:
                c = json.loads(raw)
            except json.JSONDecodeError as e:
                errors.append(f"{where}: bad JSON ({e})")
                continue
            missing = KEYS - c.keys()
            if missing:
                errors.append(f"{where}: missing keys {sorted(missing)}")
                continue
            n = nlines(c["file"])
            if n is None:
                errors.append(f"{where}: no such file {c['file']!r}")
            elif not isinstance(c["line"], int) or not 1 <= c["line"] <= n:
                errors.append(f"{where}: line {c['line']!r} out of range for {c['file']} ({n} lines)")
            if c["class"] not in CLASSES:
                errors.append(f"{where}: class {c['class']!r} not in {sorted(CLASSES)}")
            if not str(c["claim"]).strip():
                errors.append(f"{where}: empty claim")
            if c["class"] == "RESTATES":
                if not c["cite"]:
                    errors.append(f"{where}: RESTATES without cite")
                else:
                    check_ref(c["cite"], where, errors)
            if c["class"] == "ENFORCEABLE":
                if not c["check"]:
                    errors.append(f"{where}: ENFORCEABLE without check")
                if c["check_exists"] not in ("yes", "partly", "no"):
                    errors.append(f"{where}: check_exists must be yes, partly or no")
            if c["duplicate_of"]:
                check_ref(c["duplicate_of"], where, errors)
                flags[c["file"]]["DUPLICATE"] += 1
            if c["stale"]:
                flags[c["file"]]["STALE"] += 1
            counts[c["file"]][c["class"]] += 1
    for path in argv[2:]:
        if path not in counts:
            errors.append(f"expected file {path} has no claims")
    for path in sorted(counts):
        cls = " ".join(f"{k}={v}" for k, v in sorted(counts[path].items()))
        fl = " ".join(f"{k}={v}" for k, v in sorted(flags[path].items()))
        print(f"{path}: {sum(counts[path].values())} claims; {cls}{'; ' + fl if fl else ''}")
    for e in errors:
        print("ERROR", e)
    print(f"{sum(sum(c.values()) for c in counts.values())} claims, {len(errors)} errors")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
