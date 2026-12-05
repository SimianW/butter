#!/usr/bin/env python3
"""Count how often each agent skill and agent-facing doc was used, from local transcripts.

Role: Phase 0 of the agent-instruction audit (text ablation). Read-only over
~/.claude/projects/**/*.jsonl (Claude Code, subagent transcripts included),
~/.codex/sessions/**/*.jsonl and ~/.codex/archived_sessions/*.jsonl (Codex).
Writes usage.json and usage.md into --out. Stdlib only; files are streamed line by line.

Only events with timestamp < --cutoff count. Events are deduplicated per source
(Claude tool_use id / message uuid, Codex call_id / message position) so a resumed
session that copies old history does not count twice.

Counted kinds, per target (skill or doc):
  skill_tool  Claude assistant tool_use "Skill" whose input.skill is NAME or <plugin>:NAME.
  slash       Claude user message that starts with <command-message>/<command-name>/NAME;
              Codex user message that starts with /NAME or has $NAME as a token
              (injected "<...>" context messages and "# AGENTS.md" blocks are skipped).
  reads       a tool call INPUT (never a result) naming the target. Claude: Read file_path,
              Grep/Glob path+pattern+glob, Bash command. Codex: every function_call /
              custom_tool_call / local_shell_call argument. Text inside apply_patch bodies
              is not read text. Skill: path has /skills/NAME/ or ends /skills/NAME
              (also /skills/.system/NAME). Global doc: ".agents/<file>". Butter doc: the
              repo-relative path with a clean boundary, where a bare or ./ prefix needs the
              session cwd to contain /butter, and an absolute or ~ prefix must itself contain
              /butter (so another project's docs/bugfix.md does not count). A relative prefix
              with other directories (extension/lab/README.md) does not count.
  edits       Claude Edit/Write/MultiEdit/NotebookEdit file_path; Codex "*** Update/Add/Delete
              File:" headers of apply_patch. Counted apart from reads.
  sessions    distinct (source, session) with any counted event (all four kinds).
  last_used   UTC date of the latest counted event.
total = skill_tool + slash + reads (edits are not a use). Bash-text matches include
git/grep/sed commands that merely name a path; that is a known over-count of "reads".
Files that are always loaded (AGENTS.md, CLAUDE.md) never need opening, so low counts
for them say nothing about their value.

Usage: usage.py --cutoff 2026-12-05T00:27:22Z --out notes/runs/2026-12-04-text-ablation
"""
import argparse
import collections
import datetime as dt
import glob
import json
import os
import re
import sys

HOME = os.path.expanduser("~")
BUTTER_DOCS = [
    "AGENTS.md", "CLAUDE.md", "CODING_STANDARDS.md", "GLOSSARY.md",
    "docs/agents/changelog.md", "docs/agents/domain.md", "docs/agents/issue-tracker.md",
    "docs/agents/popup-lab.md", "docs/agents/real-use-test.md", "docs/agents/recordings.md",
    "docs/agents/releasing.md", "docs/agents/seams.md", "docs/agents/triage-labels.md",
    "docs/agents/workflow.md",
    "docs/bugfix.md", "docs/development.md", "docs/history-rail.md", "docs/how-it-works.md",
    "docs/install.md", "docs/layout-storage-data.md", "docs/layout-storage-design.md",
    "docs/runtime-api.md", "design/palette.md", "lab/README.md", "notes/runs/README.md",
    "notes/diagnostics/README.md", "notes/review.md",
]
GLOBAL_DOCS = ["AGENTS.md", "delegation.md", "claude/CLAUDE.md", "README.md"]
DELIMS = set(" \t\r\n'\"`\\=(),;<>|&:[]{}")
TAIL = r"(?![\w-]|\.\w)"


def parse_ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def discover_skills():
    """name -> list of locations (agents, claude, codex, codex-system)."""
    roots = {"agents": f"{HOME}/.agents/skills", "claude": f"{HOME}/.claude/skills",
             "codex": f"{HOME}/.codex/skills"}
    names = collections.defaultdict(list)
    for loc, root in roots.items():
        if not os.path.isdir(root):
            continue
        for n in sorted(os.listdir(root)):
            p = os.path.join(root, n)
            if n == ".system" and os.path.isdir(p):
                for m in sorted(os.listdir(p)):
                    if os.path.isdir(os.path.join(p, m)):
                        names[m].append("codex-system")
            elif os.path.isdir(p):
                names[n].append(loc)
    return dict(names)


class Matcher:
    def __init__(self, skills):
        alt = "|".join(re.escape(n) for n in sorted(skills, key=len, reverse=True))
        self.skill_re = re.compile(r"/skills/(?:\.system/)?(" + alt + r")(?![\w-])")
        self.glob_re = re.compile(r"\.agents/(" + "|".join(re.escape(d) for d in GLOBAL_DOCS) + r")" + TAIL)
        self.docs = [(d, re.compile(re.escape(d) + TAIL)) for d in BUTTER_DOCS]

    def find(self, text, cwd_butter):
        """Return set of target keys ('skill:x', 'butter:rel', 'global:f') named in text."""
        out = set()
        if "skills/" in text:
            for m in self.skill_re.finditer(text):
                out.add("skill:" + m.group(1))
        if ".agents/" in text:
            for m in self.glob_re.finditer(text):
                out.add("global:" + m.group(1))
        if ".md" in text:
            for rel, rx in self.docs:
                for m in rx.finditer(text):
                    if self._butter_ok(text, m.start(), cwd_butter):
                        out.add("butter:" + rel)
                        break
        return out

    @staticmethod
    def _butter_ok(text, start, cwd_butter):
        if start == 0:
            return cwd_butter
        c = text[start - 1]
        if c != "/":
            if c.isalnum() or c in "_.-":
                return False
            return cwd_butter
        i = start - 1
        while i > 0 and text[i - 1] not in DELIMS:
            i -= 1
        tok = text[i:start]  # ends with "/"
        if re.fullmatch(r"(\.{1,2}/)+", tok):
            return cwd_butter
        if tok.startswith(("/", "~", "file://")):
            return "/butter" in tok.lower()
        return False


PATCH_BODY = re.compile(r"\*\*\* Begin Patch.*?(?:\*\*\* End Patch|\Z)", re.S)
PATCH_FILE = re.compile(r"\*\*\* (?:Update|Add|Delete) File: ([^\n\\\"']+)")


def split_patches(text):
    """Return (edit_paths, text_without_patch_bodies)."""
    if "*** Begin Patch" not in text:
        return [], text
    paths = [m.group(1).strip() for m in PATCH_FILE.finditer(text)]
    return paths, PATCH_BODY.sub(" ", text)


def strings_of(v):
    if isinstance(v, str):
        return [v]
    if isinstance(v, dict):
        return [s for x in v.values() for s in strings_of(x)]
    if isinstance(v, list):
        return [s for x in v for s in strings_of(x)]
    return []


def codex_call_text(p):
    t = p.get("type")
    if t == "custom_tool_call":
        return p.get("input") or ""
    if t == "function_call":
        a = p.get("arguments") or ""
        try:
            return "\n".join(strings_of(json.loads(a)))
        except ValueError:
            return a
    if t == "local_shell_call":
        return "\n".join(strings_of(p.get("action")))
    return ""


class Stats:
    def __init__(self):
        self.c = collections.defaultdict(lambda: collections.defaultdict(int))  # key -> "src:kind" -> n
        self.sessions = collections.defaultdict(set)
        self.last = {}
        self.unlisted_skill = collections.Counter()

    def add(self, key, kind, src, sid, ts):
        self.c[key][f"{src}:{kind}"] += 1
        self.sessions[key].add((src, sid))
        if key not in self.last or ts > self.last[key]:
            self.last[key] = ts


def head_tail_ts(path):
    """First and last timestamp of a file without a full read."""
    first = last = None
    with open(path, "rb") as f:
        for i, line in enumerate(f):
            m = re.search(rb'"timestamp":"([^"]+)"', line)
            if m:
                first = m.group(1).decode()
                break
            if i > 400:
                break
        size = f.seek(0, 2)
        f.seek(max(0, size - 400_000))
        for line in reversed(f.read().splitlines()):
            m = re.search(rb'"timestamp":"([^"]+)"', line)
            if m:
                last = m.group(1).decode()
                break
    return first, last


def scan_claude(files, cutoff, matcher, skills, st, seen):
    skill_names = set(skills)
    for path in files:
        stem = os.path.basename(path)[:-6]
        cwd = ""
        with open(path, encoding="utf-8", errors="replace") as f:
            for line in f:
                if line.startswith('{"type":"api-') or len(line) < 20:
                    continue
                if not ('"name":"' in line or "<command-name>" in line):
                    continue
                if not ("Skill" in line or "<command-name>" in line or "skills/" in line
                        or ".md" in line or ".agents" in line):
                    continue
                try:
                    d = json.loads(line)
                except ValueError:
                    continue
                typ = d.get("type")
                if typ not in ("assistant", "user"):
                    continue
                ts = d.get("timestamp")
                if not ts or parse_ts(ts) >= cutoff:
                    continue
                cwd = d.get("cwd") or cwd
                sid = d.get("sessionId") or stem
                cb = "/butter" in cwd.lower()
                m = d.get("message")
                if not isinstance(m, dict):
                    continue
                c = m.get("content")
                if typ == "user":
                    texts = [c] if isinstance(c, str) else [
                        b.get("text", "") for b in c or [] if isinstance(b, dict) and b.get("type") == "text"]
                    for t in texts:
                        t = t.lstrip()
                        mm = re.match(r"(?:<command-message>[^<]*</command-message>\s*)?<command-name>/?([^<\s]+)</command-name>", t)
                        if mm and d.get("uuid") not in seen:
                            seen.add(d.get("uuid"))
                            name = mm.group(1).split(":")[-1]
                            if name in skill_names:
                                st.add("skill:" + name, "slash", "claude", sid, ts)
                    continue
                for b in c if isinstance(c, list) else []:
                    if not isinstance(b, dict) or b.get("type") != "tool_use":
                        continue
                    bid = b.get("id")
                    if bid in seen:
                        continue
                    seen.add(bid)
                    name, inp = b.get("name"), b.get("input") or {}
                    if name == "Skill":
                        sk = str(inp.get("skill", "")).lstrip("/")
                        base = sk.split(":")[-1]
                        if base in skill_names:
                            st.add("skill:" + base, "skill_tool", "claude", sid, ts)
                        else:
                            st.unlisted_skill[sk] += 1
                    elif name in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
                        fp = inp.get("file_path") or inp.get("notebook_path") or ""
                        for k in matcher.find(fp, cb):
                            st.add(k, "edits", "claude", sid, ts)
                    else:
                        if name == "Read":
                            text = inp.get("file_path", "")
                        elif name in ("Grep", "Glob"):
                            text = "\n".join(str(inp.get(x, "")) for x in ("path", "pattern", "glob"))
                        elif name == "Bash":
                            text = inp.get("command", "")
                        else:
                            continue
                        paths, text = split_patches(text)
                        for p in paths:
                            for k in matcher.find(p, cb):
                                st.add(k, "edits", "claude", sid, ts)
                        for k in matcher.find(text, cb):
                            st.add(k, "reads", "claude", sid, ts)


def scan_codex(files, cutoff, matcher, skills, st, seen):
    skill_names = set(skills)
    for path in files:
        sid = os.path.basename(path)[:-6]
        cwd = ""
        n_user = 0
        with open(path, encoding="utf-8", errors="replace") as f:
            for lineno, line in enumerate(f):
                typ_hint = line[:120]
                if '"turn_context"' in typ_hint or '"session_meta"' in typ_hint:
                    try:
                        d = json.loads(line)
                        cwd = (d.get("payload") or {}).get("cwd") or cwd
                    except ValueError:
                        pass
                    continue
                if '"response_item"' not in typ_hint:
                    continue
                if not ('"type":"message"' in line or "call" in line[:400]):
                    continue
                try:
                    d = json.loads(line)
                except ValueError:
                    continue
                ts = d.get("timestamp")
                p = d.get("payload")
                if not ts or not isinstance(p, dict) or parse_ts(ts) >= cutoff:
                    continue
                pt = p.get("type")
                cb = "/butter" in cwd.lower()
                if pt == "message":
                    if p.get("role") != "user":
                        continue
                    key = (sid, lineno)
                    texts = [b.get("text", "") for b in p.get("content") or []
                             if isinstance(b, dict) and b.get("type") == "input_text"]
                    for t in texts:
                        s = t.lstrip()
                        if s.startswith("<") or s.startswith("# AGENTS.md"):
                            continue
                        for name in skill_names:
                            if re.match(r"/" + re.escape(name) + r"(?![\w-])", s) or \
                               re.search(r"(?<![\w$])\$" + re.escape(name) + r"(?![\w-])", s):
                                st.add("skill:" + name, "slash", "codex", sid, ts)
                elif pt in ("function_call", "custom_tool_call", "local_shell_call"):
                    cid = p.get("call_id") or (sid, lineno)
                    if cid in seen:
                        continue
                    seen.add(cid)
                    text = codex_call_text(p)
                    paths, text = split_patches(text)
                    for q in paths:
                        for k in matcher.find(q, cb):
                            st.add(k, "edits", "codex", sid, ts)
                    for k in matcher.find(text, cb):
                        st.add(k, "reads", "codex", sid, ts)


def fmt_date(ts):
    return ts[:10] if ts else ""


def build(cutoff_s, out):
    cutoff = parse_ts(cutoff_s)
    skills = discover_skills()
    matcher = Matcher(skills)
    claude_files = sorted(glob.glob(f"{HOME}/.claude/projects/**/*.jsonl", recursive=True))
    codex_files = sorted(glob.glob(f"{HOME}/.codex/sessions/**/*.jsonl", recursive=True)
                         + glob.glob(f"{HOME}/.codex/archived_sessions/*.jsonl"))
    st = Stats()
    scan_claude(claude_files, cutoff, matcher, skills, st, set())
    scan_codex(codex_files, cutoff, matcher, skills, st, set())

    scanned = {}
    for src, files in (("claude", claude_files), ("codex", codex_files)):
        firsts, lasts, after = [], [], 0
        for p in files:
            a, b = head_tail_ts(p)
            if a:
                firsts.append(a)
            if b:
                lasts.append(b)
            if a and parse_ts(a) >= cutoff:
                after += 1
        scanned[src] = {
            "files": len(files),
            "subagent_files": sum("/subagents/" in p for p in files),
            "bytes": sum(os.path.getsize(p) for p in files),
            "first_event": min(firsts) if firsts else None,
            "last_event": max(lasts) if lasts else None,
            "files_starting_after_cutoff": after,
        }

    def record(key, group, extra):
        k = st.c.get(key, {})
        tot = lambda kind: sum(v for kk, v in k.items() if kk.endswith(":" + kind))
        r = {"target": key.split(":", 1)[1], "group": group, **extra,
             "skill_tool": tot("skill_tool"), "slash": tot("slash"),
             "reads": tot("reads"), "edits": tot("edits")}
        r["total"] = r["skill_tool"] + r["slash"] + r["reads"]
        r["sessions"] = len(st.sessions.get(key, ()))
        r["last_used"] = fmt_date(st.last.get(key))
        r["by_source"] = {s: {kind: k.get(f"{s}:{kind}", 0) for kind in ("skill_tool", "slash", "reads", "edits")}
                          for s in ("claude", "codex")}
        return r

    result = {
        "cutoff": cutoff_s, "scanned": scanned,
        "skills": [record("skill:" + n, "skills", {"locations": l}) for n, l in sorted(skills.items())],
        "butter_docs": [record("butter:" + d, "butter_docs", {}) for d in BUTTER_DOCS],
        "global_docs": [record("global:" + d, "global_docs", {"path": "~/.agents/" + d}) for d in GLOBAL_DOCS],
        "unlisted_skill_tool_calls": sum(st.unlisted_skill.values()),
        "unlisted_skill_tool_names": len(st.unlisted_skill),
    }
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "usage.json"), "w") as f:
        json.dump(result, f, indent=1)
        f.write("\n")
    with open(os.path.join(out, "usage.md"), "w") as f:
        f.write(render_md(result))
    return result


def render_md(r):
    L = ["# Agent skill and doc usage (text ablation, Phase 0)", ""]
    L += [f"Counts events with timestamp < `{r['cutoff']}`. Produced by `scripts/ablation/usage.py`;",
          "machine-readable copy in `usage.json`. The report holds only counts, dates and target paths.", "",
          "## What was scanned", "",
          "| Source | Files | Of which subagent | Size (MB) | First event | Last event | Files starting after cutoff |",
          "|---|---|---|---|---|---|---|"]
    for s, v in r["scanned"].items():
        L.append(f"| {s} | {v['files']} | {v['subagent_files']} | {v['bytes'] // 1_000_000} | "
                 f"{v['first_event']} | {v['last_event']} | {v['files_starting_after_cutoff']} |")
    L += ["", "First/last event come from each file's head and tail, so they are bounds, not an exact scan. "
          "Claude = `~/.claude/projects/**/*.jsonl`; Codex = `~/.codex/sessions` plus `archived_sessions`.", "",
          "## Counting rules", "",
          "- **skill_tool**: Claude `Skill` tool call whose `input.skill` is the name or `<plugin>:<name>`.",
          "- **slash**: Claude user message starting with `<command-name>/name</command-name>`; Codex user message starting with `/name` or holding the token `$name` (injected `<...>` context and `# AGENTS.md` blocks skipped).",
          "- **reads**: tool-call input (never a result) naming the target. Claude: Read `file_path`, Grep/Glob `path`/`pattern`/`glob`, Bash `command`. Codex: arguments of every function, custom and shell call. Skill = path with `/skills/<name>/` or ending `/skills/<name>`. Butter doc = repo-relative path, counted only with a `/butter` cwd or an absolute path containing `/butter`. Global doc = `.agents/<file>`. A bare listing of `~/.agents/skills` counts for nobody.",
          "- **edits**: Claude Edit/Write/MultiEdit/NotebookEdit `file_path`; Codex `apply_patch` file headers. Not part of total. Text inside patch bodies is not read text.",
          "- **total** = skill_tool + slash + reads. **sessions** = distinct sessions with any counted event, edits included. **last_used** = UTC date of the latest counted event.",
          "- Events are deduplicated by tool-call id (Claude message uuid for slash) so a resumed session copying history counts once. Subagent transcripts count as part of their session.",
          "- Known limits: Bash/shell text that merely names a path (`git diff -- docs/bugfix.md`, `grep`) counts as a read, so reads over-count real opening. Reads through other paths (the `~/.claude/CLAUDE.md` symlink, `@`-imports, a skill the harness injects after `Skill`) are not seen. A Claude `Skill` call does not also add a read.",
          "- **AGENTS.md and CLAUDE.md are always loaded** by the harness, so they never need to be opened and their counts cannot judge them. The same holds for `~/.agents/AGENTS.md` and any file it `@`-imports.", ""]

    def table(title, rows, cols):
        rows = sorted(rows, key=lambda x: (-x["total"], -x["edits"], x["target"]))
        L.extend([f"## {title}", "", "| " + " | ".join(h for h, _ in cols) + " |",
                  "|" + "---|" * len(cols)])
        for x in rows:
            L.append("| " + " | ".join(str(g(x)) for _, g in cols) + " |")
        never = [x["target"] for x in rows if x["total"] == 0]
        L.extend(["", f"**Never opened** (0 skill_tool, 0 slash, 0 reads): {len(never)}", ""])
        L.extend([f"- `{n}`" for n in never] or ["- none"])
        L.append("")

    base = [("Target", lambda x: f"`{x['target']}`"), ("skill_tool", lambda x: x["skill_tool"]),
            ("slash", lambda x: x["slash"]), ("reads", lambda x: x["reads"]),
            ("edits", lambda x: x["edits"]), ("total", lambda x: x["total"]),
            ("sessions", lambda x: x["sessions"]), ("last_used", lambda x: x["last_used"] or "-")]
    table("Skills", r["skills"], [base[0], ("Dirs", lambda x: ",".join(x["locations"]))] + base[1:])
    table("Butter repo docs", r["butter_docs"], base)
    table("Global docs", r["global_docs"], base)
    L += [f"Claude `Skill` calls naming a skill that is not in the three skill dirs: {r['unlisted_skill_tool_calls']} calls, {r['unlisted_skill_tool_names']} names (not listed; they are built-in or project-local).", ""]
    return "\n".join(L)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--cutoff", required=True, help="ISO UTC, e.g. 2026-12-05T00:27:22Z")
    ap.add_argument("--out", required=True, help="output directory")
    a = ap.parse_args()
    r = build(a.cutoff, a.out)
    for s, v in r["scanned"].items():
        print(f"{s}: {v['files']} files ({v['subagent_files']} subagent), {v['first_event']} .. {v['last_event']}")
    for g in ("skills", "butter_docs", "global_docs"):
        rows = r[g]
        used = sum(1 for x in rows if x["total"])
        print(f"{g}: {len(rows)} targets, {used} used, {len(rows) - used} never opened")
        for x in sorted(rows, key=lambda x: -x["total"])[:5]:
            print(f"  {x['target']}: total={x['total']} sessions={x['sessions']} last={x['last_used']}")
    print(f"wrote {a.out}/usage.json and usage.md")


if __name__ == "__main__":
    sys.exit(main())
