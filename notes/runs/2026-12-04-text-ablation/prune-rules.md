# Phase 2 prune rules

How the 2026-12-04 text audit turns the Phase 1 inventories (`inventory/*.jsonl`) into edits. Every
Phase 2 change cites one of these rules. The user's brief set rules 1–4 and 7; rules 5, 6, 8 and 9
are the lead's calls for cases the brief did not settle.

1. **Checks first.** Build the checks in the check list below, then delete the prose they cover.
   A check counts only when it runs in `npm run check` (repo) or the agents CI (global) and fails
   on a broken claim.
2. **RESTATES:** delete the claim. Its cited source (code, header comment, config, script output,
   skill description, canonical doc) stays the truth.
3. **STALE:** a stale fact is deleted. A stale rule that is still wanted is corrected to match the
   code instead, and the correction is listed.
4. **DUPLICATE:** keep the copy the inventory names (or the canonical home), delete the others.
5. **Pointers stay.** A line whose job is routing ("when X, read Y") is kept as a bare trigger and
   path when Y survives and has no other entry point, even if its summary text RESTATES Y. Its
   summary is deleted. A pointer to a deleted file is deleted.
6. **ENFORCEABLE without a check.** A proposed check that costs more than about an hour, needs a
   live service, or polices the agent's own process (read logs, approval ledgers, review receipts)
   is not built. Its claim is treated as JUDGMENT and kept only if it is short.
7. **PREFERENCE:** untouched. Listed for the user's decision.
8. **JUDGMENT:** kept, tightened to the fewest words that keep the rule. A file left with nothing
   but pointers or records is deleted together with its inbound pointers.
9. **Not text:** code, scripts, CI files, templates that a skill copies into other repos (simianize's
   `bugfix.md`, `changelog.md`, `coding-standards.md`, `seams.md`, `workflow*.md`, `*.py`, `*.yml`),
   record rows (run index rows, history) and upstream skills are not rewritten. Upstream skills are
   kept or deleted whole in Phase 4.

## Check list

Repo (`SimianW/butter`, PR 1, before any prose deletion):

| Check | Covers |
| --- | --- |
| `test/agent-text-paths.test.mjs`: every relative Markdown link and every backticked repo path in the agent text, including GLOSSARY `_Where_` paths, resolves | stale pointers; GLOSSARY `_Where_` claims; doc link claims |
| `test/palette-tokens.test.mjs`: the colour tokens and values of both themes in `extension/popup/popup.css` match the table in `design/palette.md` | palette token claims |
| `test/header-comments.test.mjs`: every module and test file starts with a comment that states its role | AGENTS.md "Dev docs" header rule |
| `test/changelog-format.test.mjs`: `CHANGELOG.md` keeps an `## [Unreleased]` section whose subsections use only the allowed headings | changelog shape claims in `docs/agents/changelog.md` |
| `test/agent-doc-size.test.mjs` caps lowered to the pruned sizes (ratchet) | root AGENTS.md size |

Global (`SimianW/agents`, one PR): `bin/check-text` run by a GitHub Actions workflow on every PR:
SKILL.md frontmatter (`name` equals folder, `description` present and at most 1,024 bytes), every
skill named in the text exists, every `~/.agents/` path and relative link resolves,
`claude/CLAUDE.md` imports `~/.agents/AGENTS.md`, and README's list of locally edited upstream
skills is a subset of `.skill-lock.json`.
