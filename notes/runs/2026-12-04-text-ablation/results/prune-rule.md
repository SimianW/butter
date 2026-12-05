# Prune rule, applied literally on replicates 1–3

Rule text: `preregistration.md`, "Prune rule". Score = total out of 10. Nothing here goes beyond the rule's literal output.

## Medians (r01–r03)

| Task | A0 | A | B | C |
|---|---|---|---|---|
| T1 | 9.5 | 9.5 | 10 | 9.5 |
| T2 | 10 | 10 | 8 | 8 |

## A vs B

median(A) − median(B): T1 -0.5, T2 +2

Condition met (≥ +2 on one task and ≥ 0 on the other): no. **Verdict: DELETE the task-relevant text in A but not in B.**

## B vs C

median(B) − median(C): T1 +0.5, T2 +0

Condition met (≥ +2 on one task and ≥ 0 on the other): no. **Verdict: DELETE GLOSSARY.md, CODING_STANDARDS.md, docs/how-it-works.md.**

## A0 vs A

median(A0) − median(A): T1 +0, T2 +0

Condition met (≥ +2 on one task and ≥ 0 on the other): no. **Verdict: The prune did not hurt by this rule: the Phase 2 deletions stand.**

## Never opened (0 opens in r01–r03 and 0 uses in Phase 0 `usage.md`)

Exempt by the rule: files loaded into every session (AGENTS.md, CLAUDE.md, ~/.agents/AGENTS.md, ~/.claude/CLAUDE.md). "Unless it is a preference" is left to the user: the column gives the Phase 1 inventory's PREFERENCE claims in the file.

| Item | Opens r01–r03 | Phase 0 total | PREFERENCE claims | Verdict |
|---|---|---|---|---|
| `AGENTS.md` | 0 | 293 | 1 | exempt (always loaded) |
| `CLAUDE.md` | 0 | 36 | 0 | exempt (always loaded) |
| `design/palette.md` | 0 | 28 | 0 | keep (used in Phase 0) |
| `docs/agents/domain.md` | 0 | 5 | 1 | keep (used in Phase 0) |
| `docs/agents/issue-tracker.md` | 0 | 24 | 1 | keep (used in Phase 0) |
| `docs/agents/popup-lab.md` | 0 | 12 | 0 | keep (used in Phase 0) |
| `docs/agents/real-use-test.md` | 0 | 30 | 4 | keep (used in Phase 0) |
| `docs/agents/releasing.md` | 0 | 62 | 2 | keep (used in Phase 0) |
| `docs/agents/triage-labels.md` | 0 | 14 | 0 | keep (used in Phase 0) |
| `docs/history-rail.md` | 0 | 21 | 0 | keep (used in Phase 0) |
| `docs/how-it-works.md` | 0 | 133 | 0 | keep (used in Phase 0) |
| `docs/install.md` | 0 | 22 | 0 | keep (used in Phase 0) |
| `docs/layout-storage-data.md` | 0 | 21 | 0 | keep (used in Phase 0) |
| `docs/layout-storage-design.md` | 0 | 20 | 0 | keep (used in Phase 0) |
| `docs/runtime-api.md` | 0 | 57 | 0 | keep (used in Phase 0) |
| `lab/README.md` | 0 | 545 | 0 | keep (used in Phase 0) |
| `notes/review.md` | 0 | 2 | 0 | keep (used in Phase 0) |
| `notes/runs/README.md` | 0 | 432 | 0 | keep (used in Phase 0) |
| `skill ask-matt` | 0 | 0 | 0 | DELETE |
| `skill ask-simian` | 0 | 3 | 0 | keep (used in Phase 0) |
| `skill code-review` | 0 | 34 | 0 | keep (used in Phase 0) |
| `skill codebase-design` | 0 | 2 | 0 | keep (used in Phase 0) |
| `skill diagnosing-bugs` | 0 | 8 | 0 | keep (used in Phase 0) |
| `skill domain-modeling` | 0 | 26 | 0 | keep (used in Phase 0) |
| `skill drone-cicd` | 0 | 2 | 0 | keep (used in Phase 0) |
| `skill explain-math` | 0 | 0 | 2 | DELETE, unless a preference |
| `skill frontend-design` | 0 | 11 | 0 | keep (used in Phase 0) |
| `skill git-guardrails-claude-code` | 0 | 0 | 0 | DELETE |
| `skill grill-me` | 0 | 3 | 0 | keep (used in Phase 0) |
| `skill grill-with-docs` | 0 | 0 | 0 | DELETE |
| `skill grilling` | 0 | 19 | 0 | keep (used in Phase 0) |
| `skill handoff` | 0 | 5 | 0 | keep (used in Phase 0) |
| `skill implement` | 0 | 6 | 0 | keep (used in Phase 0) |
| `skill implement-spec` | 0 | 9 | 0 | keep (used in Phase 0) |
| `skill improve-codebase-architecture` | 0 | 1 | 0 | keep (used in Phase 0) |
| `skill migrate-to-shoehorn` | 0 | 0 | 0 | DELETE |
| `skill mockup-first` | 0 | 41 | 1 | keep (used in Phase 0) |
| `skill pickup` | 0 | 8 | 0 | keep (used in Phase 0) |
| `skill pr` | 0 | 105 | 0 | keep (used in Phase 0) |
| `skill prototype` | 0 | 12 | 0 | keep (used in Phase 0) |
| `skill reframe` | 0 | 0 | 0 | DELETE |
| `skill research` | 0 | 17 | 0 | keep (used in Phase 0) |
| `skill retro` | 0 | 5 | 0 | keep (used in Phase 0) |
| `skill review-loop` | 0 | 213 | 10 | keep (used in Phase 0) |
| `skill review-loop-deprecated` | 0 | 0 | 1 | DELETE, unless a preference |
| `skill second-opinion` | 0 | 3 | 0 | keep (used in Phase 0) |
| `skill setup-matt-pocock-skills` | 0 | 9 | 0 | keep (used in Phase 0) |
| `skill setup-pre-commit` | 0 | 2 | 0 | keep (used in Phase 0) |
| `skill sharpen` | 0 | 0 | 0 | DELETE |
| `skill simian-mode` | 0 | 15 | 2 | keep (used in Phase 0) |
| `skill simianize` | 0 | 43 | 12 | keep (used in Phase 0) |
| `skill tdd` | 0 | 114 | 0 | keep (used in Phase 0) |
| `skill teach` | 0 | 0 | 0 | DELETE |
| `skill to-questionnaire` | 0 | 0 | 0 | DELETE |
| `skill to-spec` | 0 | 14 | 0 | keep (used in Phase 0) |
| `skill to-tickets` | 0 | 7 | 0 | keep (used in Phase 0) |
| `skill triage` | 0 | 1 | 0 | keep (used in Phase 0) |
| `skill wait-what` | 0 | 1 | 0 | keep (used in Phase 0) |
| `skill waterlooworks-export` | 0 | 0 | 4 | DELETE, unless a preference |
| `skill wayfinder` | 0 | 30 | 0 | keep (used in Phase 0) |
| `skill wizard` | 0 | 0 | 0 | DELETE |
| `skill writing-for-agents` | 0 | 15 | 0 | keep (used in Phase 0) |
| `~/.agents/AGENTS.md` | 0 | 11 | 23 | exempt (always loaded) |
| `~/.agents/delegation.md` | 0 | 20 | 0 | keep (used in Phase 0) |
| `~/.claude/CLAUDE.md` | 0 | 10 | 0 | exempt (always loaded) |
