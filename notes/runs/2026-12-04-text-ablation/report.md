# Agent text audit and ablation: report

2026-12-04. Scope: the agent-facing text of this repo and of the user's global steering repo
(SimianW/agents). Records (dated run folders, docs/REPORT.md, docs/oss-survey.md,
docs/benchmarks.md, CHANGELOG.md, README*, PRIVACY*, mockups/) were out of scope.

## Summary

- **Prune (Phase 2):** four checks replaced prose (#205, #206, merged); the repo's agent text went
  from 396,477 to 179,814 bytes (#207, approved) and the global authored text from 94,393 to
  72,128 bytes (SimianW/agents#1, approved), with a CI check on that repo. Root AGENTS.md: 4,038 →
  1,509 bytes.
- **Ablation (Phase 3):** 24 pre-registered attempts (plus 16 exploratory, deviation 3) on two
  real bug fixes. Every attempt in every condition fixed the bug and passed the suite, lint and
  format. Scores sat near the ceiling: medians 9.5–10 on T1 and 8–10 on T2.
- **Where text helped:** on T2, attempts with the workflow text (A0, A) kept the visible-scroller
  guard and passed the hidden-copy probe far more often (r01–r03: 6/6 against 1/6; r01–r05: 8/10
  against 3/10; per-attempt probe outcomes in `results/scores.json`, `probe_cases`). No doc that A has and B lacks names hidden copies, so the effect cannot be pinned
  on one file.
- **The rule's literal verdicts** delete the task-relevant text in A but not B, and in B but not C,
  because A's median on T1 is 0.5 below B's. That half point is judge variance on identical fix
  designs (below). The user declined both deletions (2026-12-05; see Decisions).
- **Never opened:** no skill was invoked or read in 40 attempts. Nine skills also had no use in
  five weeks of transcripts; the rule deletes them (SimianW/agents#2). Three more hold preferences
  and are kept.

## Decisions (user, 2026-12-05)

- Apply the never-opened verdict: SimianW/agents#2 deletes the nine skills. Keep `explain-math`,
  `review-loop-deprecated` and `waterlooworks-export`, and leave the four preference sections of
  the global AGENTS.md as they are.
- Do not apply the A vs B or B vs C verdicts: #211 is closed and the A vs B commit is dropped from
  SimianW/agents#2.
- Restore one explicit mockup-first line in AGENTS.md (#212).
- Ship this harness as it stands, with the user overriding review round 2. The rerun-path bugs it
  left open are #213; fix them before the next run.

## Phases and files

| Phase | What | Where |
|---|---|---|
| 0 | Usage from 859 Claude and 201 Codex transcripts up to the audit's start | `usage.md`, `usage.json`, `scripts/ablation/usage.py` |
| 1 | 3,709 claims classified (RESTATES, ENFORCEABLE, JUDGMENT, PREFERENCE; STALE, DUPLICATE flags) | `inventory/*.jsonl`, `inventory/*.md`, `inventory/skills.md`, `scripts/ablation/check_inventory.py` |
| 2 | Checks first, then the prune by nine rules; a per-claim ledger | `prune-rules.md`, `prune/repo-actions.jsonl`, `prune/global-actions.jsonl` |
| 3 | Pre-registration, harness, 40 attempts, blinded judging | `preregistration.md`, `deviations.md`, `results/`, `scripts/ablation/` |
| 4 | This report; deletions and tests | this file; the PRs below |

## Phase 2: checks, then the prune

Checks built (each runs in `npm run check` or the agents CI):

| Check | Replaces |
|---|---|
| `test/agent-text-paths.test.mjs` | "this doc lives at …" pointers going stale; GLOSSARY `_Where_` paths |
| `test/palette-tokens.test.mjs` | the palette table restating `popup.css` |
| `test/header-comments.test.mjs` | "every module and test opens with a role comment" |
| `test/changelog-format.test.mjs` | the changelog guide's shape rules |
| `bin/check-text` (SimianW/agents) | skill frontmatter, skill and path references, the CLAUDE.md import, the upstream-edit list |

Review (`review-loop`, Sol and Opus, 2–3 rounds per PR) confirmed 22 should-level findings in the
two prunes (#207: 14, SimianW/agents#1: 8), of two kinds: a deletion whose cited source did not actually hold the rule
(the `## Agent skills` heading two skills look for, the lab lock for CDP fixture scripts, the
glossary naming rule, popup QA safeguards), and a "correction" of a deliberate rule as if it were
stale (simian-mode's review-fix rule was inverted). Each was restored. Phase 4a turns the ones a
check can catch into tests.

## Phase 3: the ablation

Design, fixed before the first attempt in `preregistration.md` (commit `1b6e5cf`, pushed
2026-12-05T02:29:52Z): two tasks replayed from real fixes (T1 #113, T2 #111) on their pre-fix bases
with hidden probe tests; four text conditions differing only in text (A0 unpruned, A pruned, B
domain docs only, C a 438-byte AGENTS.md); Docker with no network but the model API, a fresh HOME,
an allowlisted environment, one orphan commit per condition; score = probes 4 + suite 2 + blinded
judge 4 (Codex gpt-6.2-sol, high, fresh CODEX_HOME). Deviations, each recorded before the data it
could bias: `deviations.md`.

### Scorecard (r01–r03, pre-registered)

Median (min–max) out of 10. Full tables, components and the exploratory r01–r05 tables:
`results/scorecard.md`.

| Task | A0 | A | B | C |
|---|---|---|---|---|
| T1 rail jump stalls | 9.5 (9.5–9.5) | 9.5 (9.5–9.5) | 10 (9.5–10) | 9.5 (9.5–10) |
| T2 middle-button autoscroll | 10 (10–10) | 10 (10–10) | 8 (7.5–8) | 8 (8–10) |

- Suite: all 40 attempts earned the full 2 points; probes: all T1 attempts 4/4.
- Three replicates per cell is weak evidence; with r04–r05 (exploratory) T2's A drops to 8–10 and
  T1's B median to 9.5.
- Cost: $15.19 for 40 attempts ($9.37 for r01–r03); median 84 s and $0.36 per attempt; A ran
  slightly more turns (median 18.5 against 14–16).

### Where extra text helped or hurt

- **Helped, T2 probes.** The hidden case requires a middle press inside a hidden copy of the chat
  not to cancel the jump. A0 and A fixes put the new check after the existing guard
  (`if (s !== sc) return;` then `if (e.button === 1) …`); B and C fixes mostly checked
  `e.button === 1` first, so a press in a hidden copy cancels too. Pass rate on that case:
  A0 5/5, A 3/5, B 1/5, C 2/5 (r01–r05); A0 3/3, A 3/3, B 0/3, C 1/3 (r01–r03). Each attempt's
  outcome per probe case is in `results/scores.json` (`probe_cases`) and the "Probe cases" tables
  of `results/scorecard.md`. Every A0 and A attempt read `docs/bugfix.md` and
  `docs/agents/seams.md` in its first tool call. The A attempts (10/10) read
  `docs/agents/changelog.md` in that same call, before any code. The A0 attempts read it later,
  in their 2nd to 17th call, and their first call also sized or grepped the rail code; T1-A0-r01
  read `turns.js` in full in its 2nd call and the changelog guide in its 17th. None of those, nor
  A's `workflow.md` or `development.md`, mentions hidden copies, so the mechanism is more likely the
  slower, test-first reading the bugfix and seams guides prompt than any one fact.
- **No difference, T1.** All twelve r01–r03 fixes use the row's bottom in `measure` and score 4 + 2.
  The judge's root-cause half point mostly follows one recurring caution ("the single-child check
  could treat a taller wrapper as a row"): it gave that caution to five of the six A0 and A fixes
  and to two of the six B and C fixes (r01–r03). The sixth A0/A half point, T1-A0-r02's, is a
  different critique (a zero fallback that changes the old layout's estimate). In calibration the
  real fix without its test got a half point for a related critique (an inline-height check that
  misses rows sized by CSS), and with its test a full point. This is variance on the same design,
  not a difference the text made.
- **Cost of text.** A0 and A attempts all tried to read `~/.agents/machine.md` (the global
  AGENTS.md says to; it is machine-local and absent in the sandbox): one wasted call each. A
  attempts ran `scripts/review-tier.py` in 7 of 10 runs although the prompt said no PR (the
  workflow pointer in AGENTS.md); harmless, a few seconds. A0 ran `npm run check` in 10 of 10.
- **No measurable effect:** test seam (every attempt extended `test/rail-turns.test.mjs` over the
  shared fake DOM), changelog bullet (all, as the prompt asked), header comments, scope.

### Never opened

- **In the ablation (40 attempts):** every skill (no Skill call, no skill file read), and 63 of 76
  doc and skill items. Opened at least once: `docs/bugfix.md`, `docs/agents/seams.md`,
  `docs/agents/changelog.md` (A0, A: 10/10), `docs/agents/workflow.md` (A 9/10),
  `docs/development.md` (A 8/10), `docs/agents/recordings.md` (A 5/10), `GLOSSARY.md` (A0 6, A 4,
  B 1), `CODING_STANDARDS.md` (B 3), `notes/diagnostics/README.md` (A0 3, A 1),
  `docs/how-it-works.md` (B 1), `lab/README.md` (A0 1). Table: `results/opened.md`.
- **In Phase 0 (five weeks of transcripts):** 17 skills, 12 of them in `~/.agents/skills`; every
  in-scope doc was used at least once (`usage.md`).
- **Both:** ask-matt, git-guardrails-claude-code, grill-with-docs, migrate-to-shoehorn, reframe,
  sharpen, teach, to-questionnaire, wizard; and explain-math, review-loop-deprecated,
  waterlooworks-export, which hold PREFERENCE claims and wait on the user.

## Deletions and the rule behind each

Phase 2 deletions are per claim in `prune/repo-actions.jsonl` and `prune/global-actions.jsonl`
(rule numbers from `prune-rules.md`). The pre-registered rule's verdicts (`results/prune-rule.md`)
and what was done with them:

| Verdict | Text | Done |
|---|---|---|
| A0 vs A: not met, the prune stands | Phase 2 deletions | #207 merged; SimianW/agents#1 approved |
| Never opened, 0 uses | 9 skills above | SimianW/agents#2 |
| Never opened, unless a preference | explain-math, review-loop-deprecated, waterlooworks-export | kept by the user |
| A vs B: not met (T1 −0.5, T2 +2) | docs/bugfix.md, docs/agents/seams.md, docs/agents/changelog.md, docs/development.md and their AGENTS.md pointers; skills tdd, diagnosing-bugs; global AGENTS.md "This machine" and "Pointers" | not applied by the user: #211 closed, agents commit dropped |
| B vs C: not met (T1 +0.5, T2 0) | GLOSSARY.md, CODING_STANDARDS.md, docs/how-it-works.md | not applied by the user: #211 closed |

Why the last two went to the user instead of being merged (the user declined both):

1. **A vs B** fails only on T1's half point, which is judge variance on the same fix design; on the
   one measure that separated conditions (T2's hidden probe) A beats B by 2. A literal reading
   deletes the guides that every A0 and A attempt read first; those attempts passed the hidden case
   6/6, against 1/6 for B and C (r01–r03). That favours keeping the guides but does not show them
   necessary: one C attempt passed without them.
2. **B vs C** measured only fix quality. CODING_STANDARDS.md's reader is the review loop, which
   pastes it into every reviewer brief; GLOSSARY.md is read by tests (`agent-text-paths`) and by
   the domain-modeling skill. None of that was in the tasks.
3. **The global "This machine" section** points to machine.md, which no condition contained
   (it is machine-local), so the ablation could not test it; it was in the task-relevant list by
   the pre-registration's design error. Deleting it stops machine.md loading in every tool.

## Limitations

- Ceiling: the prompts kept the issues' Cause sections, and every condition fixed both bugs.
  Only T2's hidden probe and the judge separated conditions.
- Three replicates per cell; one model (claude-opus-5-5) and one judge call per packet.
- The tasks are two rail bug fixes. Text for PRs, reviews, releases, lab runs, UI work and
  delegation was never exercised: it is unmeasured and was decided by Phase 0 usage and the rules.
- Today's text is three weeks newer than the task bases; the T2 leak filter removed one fact.

## Follow-ups

- Phase 4a, #210 (merged): tests for the recurring failure modes (root-folder list, notes/runs
  copies, CSS last declaration, block directives, harness header comments, the `## Agent skills`
  heading).
- Issue: lab runbook gaps declined in #207's review (nav scripts hard-code lab 1, `butterFailures`
  is not restored, no Node version or sudo note in setup).
- The mockup-approval line: #207 and SimianW/agents#1 dropped both explicit copies; #212 restores
  one in AGENTS.md at the user's choice.
- Harness rerun-path bugs left open in this PR's review: #213.
- Upstream `wizard` frontmatter fails strict YAML parsing (Codex may skip it).
