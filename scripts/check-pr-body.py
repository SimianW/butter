#!/usr/bin/env python3
"""Check that a PR body records the review the repo's workflow requires.

Usage: PR_BODY=... python3 scripts/check-pr-body.py [base]       check a PR body (CI)
       python3 scripts/check-pr-body.py diff-hash [base] [rev]   print a Verdict item's diff hash

base defaults to origin/main.

The body records the review in a Markdown list, conventionally under a `## Review` heading at its
end:

    ## Review

    - **Tier:** 1
    - **Verdict:** approved at `fd81ae1` (diff `a1b2c3d4e5f6`)
    - **Reviewers:** gpt-6.2-sol ×3 → claude-opus-5-5 ×1

The Tier item (`-` or `*` bullet, `- **Tier:** N`) must give N = 0, 1 or 2 and at least the tier
scripts/review-tier.py computes against base; the first Tier item counts. When that tier is 1 or
2, the body must also carry a Verdict item `- **Verdict:** approved at <sha> (diff <12-hex>)`
(`-` or `*` bullet, backticks around the sha and the hash optional, 7 to 40 hex digits and 12), or
its override form `- **Verdict:** overridden by <user> at <sha> (diff <12-hex>)`, which records
the user shipping a stuck review-loop (`<user>` is a login without `@`). When several Verdict
items exist, the last one counts. The Reviewers item is for humans; the check does not read it.
The sha must exist in this checkout and be an ancestor of HEAD: a rewrite that drops the approved
commit from HEAD's history (a rebase, or an amend or force-push of that commit) fails the check,
because review-loop's After approval updates a PR only by merging the base branch in.
<12-hex> must be the diff hash of <sha>, which is what the review's seats report they read: the
first 12 hex digits of the SHA-256 of `<base tree>..<sha tree>` and a newline, the two full tree
ids of <sha> and of its merge base with base. `diff-hash [base] [rev]` prints it for rev (HEAD by
default); it reads commits only, so commit the change first. It is review-loop's own formula, and
no git config setting can change it. The merge base moves only when base takes in part of the
PR's own history, as when a PR stacked on another is reviewed against base and the other then
merges; a PR reviewed against the branch it is stacked on keeps its hash through that merge.
Nothing after the sha may reach tier 1 or 2: <sha> is replayed onto the current base with
`git merge-tree` (so a base-branch merge after the review does not count, even in files the PR
also changed), and the paths that differ between that tree and the working tree are classified
with review_tier.classify. When the replay conflicts, the paths it conflicts on are classified too,
so every resolution of a conflicted file counts as a change after the review, even one that keeps
the tree's own copy (for a modify/delete or binary conflict, one side's version with no markers).
A conflicted file is never format-only, and a conflicted extension/manifest.json is tier 2.
Only conflicted file paths count: a directory-level conflict (a directory rename split) committed
as git proposed it changes no file and passes.
Markdown or notes added after the approval pass, and so does an unconflicted .js, .mjs, .cjs or
.css file whose reviewed and current versions differ only in comments and whitespace
(review-tier.py's rule, which needs node and `npm ci` for JavaScript).

Separately from the tier, every max-lines cap the PR adds or raises in eslint.config.mjs's
`maxLinesCaps` needs its own item, at any tier:

    - **Cap raised:** `extension/seek/preview-main.js` 1546 → 1583: <why the file cannot split now>

The item names the path in backticks, the cap at the merge base (`new` for an added cap), `→`
(or `->`), the cap in the working tree, and a reason after the colon. scripts/read-caps.mjs reads
the caps from eslint.config.mjs's parsed source (espree, so it needs node and `npm ci`; comments
are not read): one `export const maxLinesCaps = { ... }` whose every entry is a quoted path and an
integer, used elsewhere only as `Object.entries(maxLinesCaps)`. Anything else (a spread, an
expression, an assignment or alias after the literal) fails the check, so a cap cannot hide from
it. A cap that drops or goes away needs no item, and raising a cap does not change the tier.

Also at any tier, no file the PR adds or changes may hold a leftover conflict marker line: a run
of seven `<`, `=`, `>` or `|` (or more, except `=`) at the start of a line, followed by whitespace
or the line's end, fails the check, named by path and line. The check reads each file's bytes at
HEAD and in the working tree, not `git diff`, so no .gitattributes rule (`-diff`,
`conflict-marker-size`) can hide a marker; a Markdown heading underline of exactly seven `=`
counts as one.

An item counts only where GitHub renders it as a list item, as scripts/list-items.mjs reads the
body with the CommonMark reference parser (commonmark, so the check needs node and `npm ci`):
items in fenced or indented code, in HTML blocks such as comments, or on a paragraph's continuation
lines do not count, and neither do items after a `<!--` the parse leaves open (see that script).
Exits 0 when the body passes and 1 with one line per failure otherwise.
"""
import functools
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys


SPEC = importlib.util.spec_from_file_location(
    "review_tier", Path(__file__).resolve().parent / "review-tier.py"
)
review_tier = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(review_tier)

TIER_ITEM = re.compile(r"[-*] \*\*Tier:\*\* ([0-9]+)")
ESLINT_CONFIG = "eslint.config.mjs"
READ_CAPS = Path(__file__).resolve().parent / "read-caps.mjs"
LIST_ITEMS = Path(__file__).resolve().parent / "list-items.mjs"
CAP_ITEM = re.compile(r"[-*] \*\*Cap raised:\*\* `([^`]+)` (new|[0-9]+) (?:→|->) ([0-9]+): \S.*")
# Git's marker lines at its default size of seven, and longer `<`, `>` and `|` runs, which a
# larger conflict-marker-size writes; a longer `=` run is a heading underline.
CONFLICT_MARKER = re.compile(rb"(?:<{7,}|>{7,}|\|{7,}|={7})(?:[ \t\r\f\v]|$)")
VERDICT_ITEM = re.compile(
    r"[-*] \*\*Verdict:\*\* (approved|overridden by [^`@\s]+) at (`?)([0-9a-fA-F]{7,40})\2"
    r" \(diff (`?)([0-9a-fA-F]{12})\4\)"
)
DIFF_HASH_COMMAND = "python3 scripts/check-pr-body.py diff-hash"


@functools.lru_cache(maxsize=8)
def rendered_items(body):
    """Return the first line of each list item the body renders, as scripts/list-items.mjs reads
    it from a CommonMark parse; raises ToolError when node or commonmark is missing."""
    return tuple(run_node(LIST_ITEMS, body or ""))


def run_node(script, text):
    """Return the JSON a scripts/*.mjs reader prints for text on its stdin."""
    node = shutil.which("node")
    if node is None:
        raise review_tier.ToolError("node is not installed; install Node.js and run npm ci")
    result = subprocess.run([node, str(script)], input=text.encode("utf-8"), capture_output=True)
    if result.returncode != 0:
        message = result.stderr.decode("utf-8", "replace").strip()
        raise review_tier.ToolError(message or f"{script.name} exited with {result.returncode}")
    return json.loads(result.stdout)


def tier_item(tier):
    return f"- **Tier:** {tier}"


def verdict_item(sha=None, diff=None):
    return f"- **Verdict:** approved at {sha or '<sha>'} (diff {diff or '<12-hex>'})"


def diff_hash(base_rev, rev, root):
    """Return the diff hash from base_rev to rev: the first 12 hex digits of the SHA-256 of
    `<base tree>..<rev tree>` and a newline, with git's full tree ids."""
    base_tree, rev_tree = (
        review_tier.git("rev-parse", "--verify", f"{commit}^{{tree}}", cwd=root).decode().strip()
        for commit in (base_rev, rev)
    )
    return hashlib.sha256(f"{base_tree}..{rev_tree}\n".encode("ascii")).hexdigest()[:12]


class CapsError(Exception):
    pass


def parse_caps(text):
    """Return {path: cap} from the maxLinesCaps literal in eslint.config.mjs's text, as
    scripts/read-caps.mjs reads it; raises CapsError when it cannot, and ToolError when node or
    espree is missing."""
    answer = run_node(READ_CAPS, text)
    if "error" in answer:
        raise CapsError(f"{answer['error']} in {ESLINT_CONFIG}")
    return answer["caps"]


def caps_at(rev, root):
    """Return the caps in eslint.config.mjs at rev; {} when the file does not exist there."""
    try:
        text = review_tier.git("show", f"{rev}:{ESLINT_CONFIG}", cwd=root)
    except review_tier.GitError:
        return {}
    try:
        return parse_caps(text.decode("utf-8"))
    except CapsError as error:
        raise CapsError(f"{error} at the merge base {rev[:7]}; merge the base branch in") from None


def working_caps(root):
    """Return the caps in the working tree's eslint.config.mjs; {} when it does not exist."""
    path = Path(root, ESLINT_CONFIG)
    return parse_caps(path.read_text(encoding="utf-8")) if path.exists() else {}


def cap_item(path, old, new):
    return f"- **Cap raised:** `{path}` {old if old is not None else 'new'} → {new}: <reason>"


def check_caps(body, before, after):
    """Return (failures, passes): every cap added or raised from before to after needs its item."""
    items = set()
    for line in rendered_items(body):
        match = CAP_ITEM.fullmatch(line)
        if match:
            items.add((match.group(1), match.group(2), int(match.group(3))))
    failures, passes = [], []
    for path, new in sorted(after.items()):
        old = before.get(path)
        if old is not None and new <= old:
            continue
        change = (
            f"adds a max-lines cap of {new} for {path}"
            if old is None
            else f"raises the max-lines cap for {path} from {old} to {new}"
        )
        if (path, "new" if old is None else str(old), new) in items:
            passes.append(f"the PR {change}, with its reason")
        else:
            failures.append(
                f"the PR {change} in {ESLINT_CONFIG}; split the file along a seam, "
                f"or add `{cap_item(path, old, new)}`"
            )
    return failures, passes


def conflict_markers(merge_base, root):
    """Return the `path:line` of each conflict marker line in the files changed since merge_base,
    read from their bytes at HEAD and in the working tree, so no .gitattributes rule (`-diff`,
    `conflict-marker-size`, `working-tree-encoding`) can hide one."""
    paths = review_tier.changed_since(merge_base, root)
    committed = review_tier.blobs_at("HEAD", paths, root)
    found = set()
    for path in paths:
        for text in (committed.get(path), review_tier.working_file(path, root)):
            for number, line in enumerate((text or b"").split(b"\n"), 1):
                if CONFLICT_MARKER.match(line):
                    found.add((path, number))
    return [f"{path}:{number}" for path, number in sorted(found)]


def check_conflict_markers(markers):
    """Return (failures, passes): leftover conflict markers fail the PR at any tier."""
    if markers:
        return [
            f"leftover conflict markers at {', '.join(markers)}; resolve the conflict and commit "
            "(a heading underline of exactly seven `=` counts too; lengthen it)"
        ], []
    return [], ["no leftover conflict markers"]


def check_body(body, tier, reasons, review_gate=None, head=None, head_diff=None):
    """Return (failures, passes): message lists for a body against the computed tier and reasons.

    review_gate(sha, diff) checks the approved commit and its diff hash (in lower case) against
    the checkout and returns its own (failures, passes); main passes one, and without it only the
    body's lines are checked. head and head_diff, when given, fill the sha and the diff hash in
    the Verdict item the failure messages suggest.
    """
    lines = rendered_items(body)
    failures, passes = [], []

    claimed = None
    for line in lines:
        match = TIER_ITEM.fullmatch(line)
        if match:
            claimed = int(match.group(1))
            break
    if claimed is None or claimed > 2:
        failures.append(
            f"PR body has no `- **Tier:** N` item with N = 0, 1 or 2; add `{tier_item(tier)}`"
        )
    elif claimed < tier:
        why = "; ".join(reasons)
        failures.append(f"PR body claims Tier: {claimed}, but CI computes tier {tier} from: {why}")
    else:
        passes.append(f"Tier: {claimed} is at least the computed tier {tier}")

    if tier < 1:
        passes.append("tier 0 needs no Verdict item")
        return failures, passes

    verdicts = [match for match in map(VERDICT_ITEM.fullmatch, lines) if match]
    if not verdicts:
        failures.append(
            f"tier {tier} needs a `{verdict_item()}` item; add `{verdict_item(head, head_diff)}` "
            f"(`{DIFF_HASH_COMMAND} [base] <sha>` prints the diff hash of the commit review-loop "
            "approved)"
        )
        return failures, passes
    verdict, sha, diff = verdicts[-1].group(1), verdicts[-1].group(3), verdicts[-1].group(5).lower()
    passes.append(f"tier {tier} has a `- **Verdict:** {verdict} at {sha} (diff {diff})` item")
    if review_gate is not None:
        gate_failures, gate_passes = review_gate(sha, diff)
        failures.extend(gate_failures)
        passes.extend(gate_passes)
    return failures, passes


def git_status(*args, ok, root):
    """Return (status, stdout bytes) for a git command whose exit status is an answer; a status
    outside ok is an error."""
    result = subprocess.run(["git", *args], capture_output=True, cwd=root)
    if result.returncode not in ok:
        message = result.stderr.decode("utf-8", "replace").strip()
        raise review_tier.GitError(f"git {' '.join(args)} failed: {message}")
    return result.returncode, result.stdout


def replayed_tree(sha, base, root):
    """Return (tree, conflicted): the tree of sha's PR changes replayed onto the current base, and
    the set of paths that conflict in that replay (empty when it is clean). A conflicted path's
    entry in the tree may hold conflict markers, or one side's version with none (modify/delete,
    binary), so callers treat every conflicted path as changed."""
    old_base = review_tier.git("merge-base", sha, base, cwd=root).decode().strip()
    new_base = review_tier.git("merge-base", "HEAD", base, cwd=root).decode().strip()
    args = (
        "merge-tree", "--write-tree", "--name-only", "-z", "--no-messages",
        f"--merge-base={old_base}", sha, new_base,
    )
    status, out = git_status(*args, ok=(0, 1), root=root)  # 1: the replay conflicts
    # Output: the tree id, then each conflicted path, every field NUL-terminated.
    tree, *paths = out.decode("utf-8").split("\0")
    return tree.strip(), {path for path in paths if path} if status == 1 else set()


def is_ancestor(sha, root):
    """Return whether sha is an ancestor of HEAD (or HEAD itself)."""
    status, _ = git_status("merge-base", "--is-ancestor", sha, "HEAD", ok=(0, 1), root=root)
    return status == 0


def check_after_review(sha, diff, base, root):
    """Return (failures, passes) for the approved commit sha, the diff hash the Verdict gives for
    it, and the changes made after it."""
    try:
        full = review_tier.git("rev-parse", "--verify", "--quiet", f"{sha}^{{commit}}", cwd=root)
    except review_tier.GitError:
        return [
            f"reviewed commit {sha} is not in this checkout: the approved history was likely "
            "rewritten (rebase, amend or force-push); follow review-loop's After approval: merge "
            "the base branch in, never rebase"
        ], []
    full = full.decode().strip()
    if not is_ancestor(full, root):
        return [
            f"reviewed commit {sha} is not an ancestor of HEAD: the approved history was rewritten "
            "(rebase, amend or force-push); follow review-loop's After approval and merge the base "
            "branch in instead of rebasing"
        ], []
    old_base = review_tier.git("merge-base", full, base, cwd=root).decode().strip()
    actual = diff_hash(old_base, full, root)
    if actual != diff:
        return [
            f"Verdict diff hash {diff} is not the diff of the reviewed commit {sha} against the "
            f"base ({actual}): the Verdict names the commit review-loop approved and the hash "
            f"`{DIFF_HASH_COMMAND} {base} {sha}` prints for it; never point it at a commit no "
            f"review saw. If the hash was right when the review recorded it, this PR's merge base "
            f"has moved since: {base} took in part of this PR's history (the parent PR of a stack "
            "merged, say), or the PR now targets another base branch than the one the review "
            f"used. The review read another diff: merge {base} in, then run a new review-loop "
            f"round against {base}"
        ], []
    hash_pass = f"diff hash {diff} is the diff of the reviewed commit {sha}"
    reviewed, conflicted = replayed_tree(full, base, root)
    changed = sorted(set(review_tier.changed_since(reviewed, root)) | conflicted)
    if not changed:
        return [], [hash_pass, f"nothing changed after the reviewed commit {sha}"]
    tier, reasons = classify_after_review(changed, reviewed, conflicted, root)
    if tier >= 1:
        return [
            f"changes after the reviewed commit {sha} reach tier {tier}: {'; '.join(reasons)}; "
            "follow review-loop's After approval: if every flagged change comes from resolving a "
            "base-branch merge conflict, an approved Verdict gets one merge round on that "
            "resolution and an override goes back to the user; otherwise run a new review-loop "
            "round"
        ], []
    return [], [
        hash_pass,
        f"changes after the reviewed commit {sha} are tier 0: {'; '.join(reasons)}",
    ]


def classify_after_review(changed, reviewed, conflicted, root):
    """Return (tier, reasons) for the paths changed since the reviewed tree. A path in conflicted
    (one the replay conflicts on) is never format-only, and a conflicted manifest is tier 2: the
    tree's copy of it may hold conflict markers or one side's version, so comparing against it
    says nothing about what the resolution kept."""
    before = after = None
    conflicted_manifest = review_tier.MANIFEST in conflicted
    if review_tier.MANIFEST in changed and not conflicted_manifest:
        before, after = review_tier.manifest_at(reviewed, root), review_tier.working_manifest(root)
    unconflicted = [path for path in changed if path not in conflicted]
    format_only = review_tier.format_only_paths(unconflicted, reviewed, root)
    tier, reasons = review_tier.classify(changed, before, after, format_only)
    if not conflicted_manifest:
        return tier, reasons
    manifest = (
        f"{review_tier.MANIFEST} (conflicted when the reviewed commit is replayed onto the base)"
    )
    others = [reason for reason in reasons if not reason.startswith(review_tier.MANIFEST)]
    return 2, (others if tier == 2 else []) + [manifest]


def print_diff_hash(base, rev):
    """Print the diff hash of the commit rev against its merge base with base."""
    try:
        root = review_tier.git("rev-parse", "--show-toplevel").decode().strip()
        merge_base = review_tier.git("merge-base", rev, base, cwd=root).decode().strip()
        print(diff_hash(merge_base, rev, root))
    except (review_tier.GitError, OSError) as error:
        print(f"check-pr-body: {error}", file=sys.stderr)
        return 1
    return 0


def main(argv):
    hash_mode = bool(argv) and argv[0] == "diff-hash"
    args = argv[1:] if hash_mode else argv
    if len(args) > (2 if hash_mode else 1) or any(arg.startswith("-") for arg in args):
        print(
            "usage: PR_BODY=... python3 scripts/check-pr-body.py [base]\n"
            f"       {DIFF_HASH_COMMAND} [base] [rev]",
            file=sys.stderr,
        )
        return 2
    base = args[0] if args else "origin/main"
    if hash_mode:
        return print_diff_hash(base, args[1] if len(args) == 2 else "HEAD")
    try:
        root = review_tier.git("rev-parse", "--show-toplevel").decode().strip()
        merge_base, paths, before, after, format_only = review_tier.collect(base)
        head = review_tier.git("rev-parse", "--short", "HEAD", cwd=root).decode().strip()
        head_diff = diff_hash(merge_base, "HEAD", root)
        caps_before, caps_after = caps_at(merge_base, root), working_caps(root)
        markers = conflict_markers(merge_base, root)
    except (review_tier.GitError, review_tier.ToolError, CapsError, OSError) as error:
        print(f"check-pr-body: {error}", file=sys.stderr)
        return 1
    if not paths:
        print(f"check-pr-body: no changes against {base} (merge base {merge_base[:7]})", file=sys.stderr)
        return 1
    tier, reasons = review_tier.classify(paths, before, after, format_only)
    try:
        failures, passes = check_body(
            os.environ.get("PR_BODY", ""),
            tier,
            reasons,
            review_gate=lambda sha, diff: check_after_review(sha, diff, base, root),
            head=head,
            head_diff=head_diff,
        )
        cap_failures, cap_passes = check_caps(os.environ.get("PR_BODY", ""), caps_before, caps_after)
    except (review_tier.GitError, review_tier.ToolError, OSError) as error:
        print(f"check-pr-body: {error}", file=sys.stderr)
        return 1
    marker_failures, marker_passes = check_conflict_markers(markers)
    failures = failures + cap_failures + marker_failures
    passes = passes + cap_passes + marker_passes
    for message in failures:
        print(f"FAIL: {message}")
    if failures:
        return 1
    for message in passes:
        print(f"PASS: {message}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
