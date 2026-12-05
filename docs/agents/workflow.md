# Repo workflow

The PR procedure, stacked PRs and the feature steps. `scripts/check-pr-body.py`,
`scripts/review-tier.py`, `scripts/pr-size.py` and `eslint.config.mjs` state the gate's rules in
their header comments; this file holds what they cannot check.

## Pull requests and review gate

1. Put the tier `python3 scripts/review-tier.py origin/main` prints in the PR body's `## Review`
   section as `- **Tier:** N`, and open the PR as a **draft**.
2. For tiers 1 and 2, run `review-loop` on the final, committed diff; it records the Verdict.
3. Run the local body check, `PR_BODY="$(cat body.md)" python3 scripts/check-pr-body.py`, and
   `npm run check`.
4. Mark the draft **ready** only after `review-loop` approves (tiers 1 and 2) and the body check
   passes. Merge on green CI.

**After approval.** When `main` moves and GitHub reports a conflict, follow review-loop's After
approval: merge `origin/main` in, never rebase, and never edit the Verdict yourself.

**Codex GitHub bot.** Do not wait for its review before merging. If it has already posted when CI
is green, handle its comments first; comments that arrive after the merge become a follow-up
issue.

**After the merge.** The thread drops its local branch from its own worktree:
`git fetch --prune origin && git switch --detach origin/main && git branch -d <branch>` (never
`-D`). T3 keeps the worktree.

## PR size and splitting

The `size/*` label is CI's to set. When a task mixes a **structural refactor** (such as splitting
a capped file along a seam) with **behaviour changes**, or is likely to pass `size/L`, ship the
refactor that keeps behaviour as its own small PR first, then stack the bug fix or feature PR on
top of it.

Open the stacked PR against the first PR's branch, and give `origin/<branch>` in place of
`origin/main` to `review-loop` and to the tier, `diff-hash` and body-check commands, so the review
reads only the stacked change. Do not review it against `main` while the first PR is open. If the
first PR merges by squash or rebase, its Verdict no longer matches: keep the stacked PR a draft
until then, and after a diff hash mismatch merge `origin/main` in and run `review-loop` against
`origin/main`.

## New features

1. `to-spec` publishes the spec as a `ready-for-agent` issue in `SimianW/butter`.
2. Either `implement <spec>` builds it directly, or `to-tickets` splits it into tickets and
   `implement-spec <spec>` builds them.
3. Their review runs `code-review` against the spec issue. Sort its findings into **fix now /
   follow-up issue / drop**, one line of reason each, and stop for the user to choose. File each
   follow-up as a `ready-for-agent` issue.
4. After the fixes, `review-loop` gates the final diff at its tier, with the approved refactors
   listed in its Intent.
5. The work ends in a PR whose body carries `Closes #<issue>`.

`to-spec`, `to-tickets`, `implement` and `implement-spec` are user-only, so the user starts each
one: when the work reaches a step, tell the user it is time and give the command to type, such as
`/to-spec`.

A brief for delegated `implement` work names the `tdd` skill and [seams.md](seams.md).
