# Fixing a bug

The steps for any bug the user reports or a lab run finds. Finish each step's "Done when" before
starting the next.

When the user attaches `butter-diag` files, read them before step 1; see [Bug files from the dev build](../notes/diagnostics/README.md#bug-files-from-the-dev-build).

## 1. Control

Reproduce the bug in the live lab with Butter and without it (`EXT=` empty; see
[lab/README.md](../lab/README.md)). If it also happens without Butter, it is ChatGPT's bug: stop
and report that to the user. If the lab ran and did not reproduce it, the user's capture (a
`butter-diag` bug file or a DevTools snippet's output) stands in for the lab run, and the PR says
the lab did not reproduce it. A lab that did not run has not failed to reproduce the bug: when it
is stopped and will not start, this machine is not the lab's machine; follow
[lab/README.md](../lab/README.md).

Done when: the bug shows with Butter and not without it, with its [recording](agents/recordings.md)
when it is visible; or the lab ran without showing it, and the user's capture shows Butter's own
state going wrong.

## 2. Red

Build the feedback loop with the `diagnosing-bugs` skill (Phase 1), at the first seam in
[docs/agents/seams.md](agents/seams.md) that reaches the bug.

Done when: one command goes **red** on this bug, and you have run it and seen it fail.

## 3. Green

Fix it with the `tdd` skill.

Done when: the step 2 command and `npm run check` pass, and for a visible bug `after.gif` shows it
gone.

## 4. Review and ship

Follow [docs/agents/workflow.md](agents/workflow.md). The PR body carries the step 1 result, the
step 2 command and both recordings. It says `Closes #N` only when the fix was seen working on real
ChatGPT (a live-lab run, or the user on a test build); otherwise `Refs #N`, and the issue stays
open until then.
