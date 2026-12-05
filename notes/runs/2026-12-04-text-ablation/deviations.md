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
