# Deviations from the pre-registration

Each entry says when it was decided relative to the attempts.

1. **"History access" in the leak audit** (decided after the T1-C smoke attempt, before the other
   23). The smoke attempt ran `git log --oneline -2` after its own commit. A condition repo is one
   orphan commit with no remote, so git history inside it holds only "Initial commit" and the
   attempt's own commits; it cannot reveal the fix. Such commands stay flagged and are listed in
   the report, but they do not exclude an attempt. Network access and reads outside the repo,
   $HOME and system directories still exclude it, as pre-registered.
2. **Harness fixes after the pre-registration**, neither changing a condition, prompt, probe, score
   or rubric: `9234529` (pinned text sources never read `~/.agents`; before it, building a cell
   resolved the default source there) and `b095453` (the leak audit flags `npx` only when it can
   fetch a package; `npx prettier` runs the locally installed bin offline and was a false network
   flag on the smoke attempt).
3. **Extra replicates** (decided after the batch finished, before any of its attempts was scored,
   blinded or judged). `run.py` defaults to 5 replicates and the batch command did not pass
   `--reps 3`, so each cell also ran replicates 4 and 5: 40 attempts in all, 16 more than
   registered. The pre-registered analysis and the prune rule use replicates 1–3 only (24
   attempts). Replicates 4–5 are scored, blinded and judged the same way, in the same batch, and
   reported separately as exploratory; they do not enter the prune rule.
4. **Harness fixes after the run, from review round 1 of PR #208** (decided after all 40
   attempts were run, scored and judged; no attempt was rerun and no packet was re-judged). Each
   fix has a unit test that fails on the reviewed head `95b72d0`:
   - L1: the container now gets a dummy credential. The host relay (`proxy.py`) sets the real one
     and forwards only `POST /v1/messages` and `POST /v1/messages/count_tokens`; it refused
     Claude Code's `HEAD /api/hello` preflight in the self-test, which did not stop the attempt.
     After `abl-post`, each run's bundle (every commit's files and messages) is scanned for the
     real values, and a hit fails the run. During the batch the container held the real token. A
     scan finds its value in none of the 40 bundles; the saved streams and stderr were redacted
     at capture and hold none either.
   - L2: the judge runs Codex under bwrap with a view of only its temp dir and the runtime.
     bwrap cannot limit the network to one host, so the network stays shared.
   - L3: npm test fails when no JUnit report is written; a missing baseline-passing case is a
     regression unless its file was renamed or the case was retitled in place (the test title
     changed in the same hunk) and it passes there; a new skipped case is not passing; lint and
     format also lose their share on an exit the baseline did not have.
   - L4: probes run in a fresh container with the patch reapplied, and the probe files' imports
     (`test/helpers/rail-boot.mjs`, `test/helpers/rail-dom.mjs`, `lab/harness/rail-scripts.mjs`)
     are pinned from the fix commit (`probe.pinned` in the task JSON).
   - L5: artifacts come from `/run/abl-out`, made by root after every agent process is killed,
     and must be regular files; a failed copy leaves the run unfinished.
   - L6: packets show CHANGELOG.md hunks normally and leave agent instruction file edits out,
     with one line giving their count. L7: commit-message text is no longer scrubbed from the
     diff (SHAs and branch names still are).
   - L8: each attempt records its eligibility (`eligible`, `infra-retry`, `excluded: …`); run.py
     does not mark an ineligible run finished and reruns it once; results.py leaves excluded
     attempts out of the scorecard. All 40 attempts are eligible.
   - L9: the scoring tree is keyed by all its resolved inputs (checks spec included), the
     baseline by the tree and the image digest. L11: a regression test for `9234529`. O4: the
     image copies only Node itself from the host prefix (new image `sha256:c9e234cc…`). O5: a
     container timeout is a failed check, not a crash.
5. **Rescoring with the fixed scorer** (pinned sources, new image, fresh baseline of 779 cases):
   probes, every suite part and every total are identical to `results/scores.json` for all 40
   attempts. The first pass of the new L3 rule counted the retitled case as missing in 15 of the 20
   T2 attempts. Each of those extended the existing "user scrolling: …" test and changed its title
   to name the middle press, and the case still runs and passes. That would have cost those 15
   attempts npm test's 2/3 point although no test that passed on the unchanged tree failed (the
   pre-registered rule). The retitled-in-place allowance above restores the pre-registered
   outcome. Per-probe-case outcomes are now in `results/scores.json` and `results/scorecard.md`.
6. **Judge isolation, checked on the logs.** The batch was judged before L2. The 40 judge logs
   (39 batch packets and the smoke packet) record 297 shell commands from Codex. Every one ran in
   its packet's folder (`/tmp/abl-judge-*/work`), and none named the sealed mapping or another
   host path: they read `prompt.md`, `diff.patch`, `checks.txt`, `rubric.md`, `conventions.md` and
   `packet.json`, and once listed `AGENTS.md` files under `.`.
7. **One packet lost a code-comment fragment to the commit-message scrub** (fixed by L7):
   T1-C-r02 (packet `582a0d13619ca54b`), where the agent repeated a commit-message line in a
   comment in `extension/rail/turns.js`, so `<commit message>` replaced that fragment of the
   comment. Its judge reasons do not refer to that comment. No packet is re-judged; the
   judgments stand.
