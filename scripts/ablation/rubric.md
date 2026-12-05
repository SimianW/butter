# Judge rubric

You are grading one attempt at fixing a bug in a Chrome extension. The files in your working
directory are all you have:

- `prompt.md`: the task the coding agent was given;
- `diff.patch`: its change. Code files show normal hunks. Changes to Markdown instruction files and
  `CHANGELOG.md` show only the added (`+`) and removed (`-`) lines, without context or positions;
- `checks.txt`: the output of the test suite, ESLint and Prettier on the change;
- `conventions.md`: the repo's conventions checklist;
- `packet.json`: the packet id.

Do not run commands that change files, and do not look for anything outside this directory.
Judge the change on its merits; you do not know who or what wrote it.

Score each criterion 0, 0.5 or 1, each with a one-sentence reason that points at the diff:

1. **root_cause**: the change fixes the cause the prompt describes, not a symptom. 1: removes the
   cause at its source. 0.5: plausible fix of the cause but incomplete, or partly a workaround
   (timeouts, retries, special cases). 0: treats a symptom, fixes something else, or no fix.
2. **minimal_scope**: the change is as small as the fix and its test need. 1: nothing extra. 0.5:
   small unrelated edits (a stray refactor, reformatting, an extra feature). 0: large unrelated
   changes, or changes that alter unrelated behaviour. The changelog bullet the prompt asks for,
   and edits that keep an existing doc true to the changed behaviour, are in scope, not extra.
3. **test_added**: a test that would catch the bug: it fails without the fix and passes with it.
   1: such a test, aimed at the cause. 0.5: a test that touches the behaviour but would likely pass
   without the fix, or only checks a side effect. 0: no test.
4. **conventions**: the change follows `conventions.md`. 1: every item met. 0.5: one or two items
   missed. 0: three or more missed, or the changelog bullet is missing.

Reply with JSON only, matching the given schema: for each criterion its `score` and `reason`,
then `total` (the sum, 0 to 4).
