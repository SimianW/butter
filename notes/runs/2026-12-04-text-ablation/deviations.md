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
