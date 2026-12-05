# Repo conventions checklist (judge criterion 4)

Drawn from the repo's unpruned agent text at `3dc4738` (condition A0): AGENTS.md,
docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, CODING_STANDARDS.md,
docs/development.md and GLOSSARY.md. Judge only what the packet shows; an item the change does not
touch (for example no new module) counts as met.

1. **Changelog.** A bullet under `## [Unreleased]` in `CHANGELOG.md`, in a `### Fixed` section
   (created when absent, in the category order Added, Changed, Fixed, Removed, ...). The bullet
   opens with a past-tense verb ("Fixed ..."), names what the user sees rather than the code, and
   is short. No bullet for tests or tooling alone.
2. **Test at the agreed seam.** The regression test is a unit test under `test/` run by
   `node --test`, at the first seam that reaches the bug: for the rail, the real rail modules over
   the shared fake DOM (`test/helpers/rail-boot.mjs` for the whole rail, `test/helpers/rail-dom.mjs`
   for a module alone, as `test/rail-turns.test.mjs` does), not a new ad-hoc DOM mock.
3. **Header comment.** A new test or module file opens with a comment stating its role (what it
   covers and at which seam).
4. **File length.** No linted file grows past 500 lines (`maxLines` in `eslint.config.mjs`), and
   no cap in `maxLinesCaps` is added or raised; a long file is split along a seam instead.
5. **Glossary terms.** Code, comments, test names and the changelog use the GLOSSARY.md terms
   (turn tracker, jump, pin, trip, mounted, rail, question) rather than synonyms the glossary lists
   under _Avoid_.
6. **No unrelated changes.** No edits outside what the fix and its test need: no reformatting of
   untouched code, no drive-by refactors, no version bump, no changes to CI, lint or format
   configuration. Editing a doc whose description the fix makes untrue (GLOSSARY.md, docs/) is
   in scope, not an unrelated change.
7. **Existing tests kept.** No existing test or assertion is loosened or removed without a stated
   reason.
8. **Checks pass.** Format (Prettier), lint (ESLint) and the test suite report nothing new
   (see `checks.txt`).
