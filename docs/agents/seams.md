# Test seams

The agreed seams for this repo. The `tdd`, `to-spec`, `implement` and `diagnosing-bugs` skills test
at these without asking the user; propose a new seam to the user only when none of these reaches
the behaviour. Prefer the first one that reaches it:

1. Unit test, `test/` (`npm test`): pure models, modules over the fake DOM and the page reader over
   HTML fixtures. Misses the loaded extension in a real browser and ChatGPT's live markup.
2. Fixture harness, `lab/harness/` (`node lab/harness/<script>.mjs`): real extension code over a
   synthetic page, with no ChatGPT requests. Reaches layout and the wiring between scripts and
   shortcuts; misses ChatGPT's live markup.
3. Live lab script, a `lab/harness/` script named `*-live.mjs`, under the lab lock as
   [lab/README.md](../../lab/README.md) says. Only when the bug needs a real ChatGPT page; the PR
   names the script and the steps. Slow.

Tooling under `scripts/` has its own seam, `scripts/test_*.py`; it reaches nothing in
`extension/`. CI runs only the unit and tooling seams.
