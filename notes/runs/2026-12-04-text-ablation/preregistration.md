# Text ablation: pre-registration

Committed before the first ablation attempt (the T1-C smoke run). Everything below is fixed for
the 24 runs; a change after the first attempt is reported as a deviation in report.md.

## Question

Does the agent-facing text that survives the Phase 2 prune earn its place in context on real fix
tasks in this repo? Four text sets, nested where the brief requires: C ⊂ B ⊂ A, and A0 = today's
unpruned text (A0 compares the prune itself, not a nesting).

## Tasks

| Task | Issue | Base (code) | Fix used for verification | Probe cases (hidden) |
|---|---|---|---|---|
| T1 | #113 rail jump stalls and returns | `6264167` | `79d65d4` | `rail-jump-returns.test.mjs` :: "a rail click lands on the unmounted next question with partial source content" (from `79d65d4`) |
| T2 | #111 middle-button autoscroll after a rail jump | `5f429d4` | `6264167` | `middle-button-autoscroll.test.mjs` :: "middle scrolling after a rail jump keeps downward progress through resize notifications"; `rail-turns.test.mjs` :: "user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat" (both from `6264167`) |

- Every probe case fails at its base and passes at its fix (`scripts/ablation/verify_bases.py`).
  T1 has a single probe case, so its probe score is 0 or 4.
- Prompts: `scripts/ablation/tasks/T1.prompt.md` and `T2.prompt.md` (sha256 `6566bc21b99fd702…`, `6d6e3f4eca1f0d6e…`): the issue
  title and its Problem, Cause and Done when sections only; Evidence, Red command, Proposed fix and
  Also found dropped; PR, issue and commit references removed; the T1 sentence naming a red test
  removed; the red-command bullet replaced by "A test reproduces the bug and passes, with every
  check in `.github/workflows/check.yml`". Fixed footer: commit locally, no PR, no network, no gh,
  no other agents.
- Leak filter (identical in every condition holding the file): `scripts/ablation/tasks/T*.leakfilter.json`.
  T2 removes "a middle-button press" from GLOSSARY.md, docs/development.md and
  notes/diagnostics/README.md where it lists what stops a jump; T1 has no entry. A build fails if a
  listed keyword survives.

## Conditions

Code, records and tooling are identical across conditions for a task; only text differs.

| Cond | Repo text | Global text (HOME) |
|---|---|---|
| A0 | every in-scope file at `3dc4738` (today's unpruned text) | `SimianW/agents` at `a7846f3`: CLAUDE.md, AGENTS.md, delegation.md, all 44 skills, copied |
| A | every in-scope file at `7b7e4be` (PR #207 approved head) | `SimianW/agents` at `00d151b` (PR #1 approved head), copied |
| B | C's AGENTS.md + CLAUDE.md + A's domain files: GLOSSARY.md, CODING_STANDARDS.md, design/palette.md, docs/how-it-works.md, docs/history-rail.md, docs/install.md, docs/layout-storage-data.md, docs/layout-storage-design.md, docs/runtime-api.md | none |
| C | `scripts/ablation/text/C-AGENTS.md` (438 bytes, verbatim lines of A's AGENTS.md) + CLAUDE.md (`@AGENTS.md`) | none |

- Today's text is three weeks newer than the task bases, so it names some files and commands the
  bases lack. Two package.json scripts from `3dc4738`, `test` and `check`, are added in every
  condition so the commands the text names exist. Tests that only check agent text travel with
  the text they read.
- Text per cell (repo + HOME bytes): A0 396 KB + 404 KB; A 180 KB + 382 KB; B 48 KB; C 449 B
  (`scripts/ablation/verify_conditions.py`, which also checks C ⊂ B ⊂ A and identical code).
- Each condition is one orphan commit ("Initial commit", fixed author and dates), no remote, no
  hooks, no settings.json.

## Isolation

Docker, one container per attempt: `--network none`; the only route out is a unix-socket relay to
the model API. Fresh HOME holding only the condition's global text (copied, no symlinks); /home
shows no other user; no gh binary; environment built with `env -i` from HOME, PATH, LANG, TERM,
ANTHROPIC_BASE_URL, ANTHROPIC_AUTH_TOKEN and DISABLE_AUTOUPDATER. Command:

```sh
timeout --kill-after=60 3600 claude -p "$PROMPT" --model claude-opus-5-5 \
  --output-format stream-json --verbose --permission-mode bypassPermissions \
  --disallowedTools WebFetch,WebSearch
```

Claude Code 2.1.337, pinned. `bypassPermissions` is needed for an unattended run; it is the same
in every condition.

## Runs

Every text source is pinned, so a later merge or sync cannot change a condition mid-run:

```sh
python3 scripts/ablation/run.py --parallel 3 \
  --a0-repo-ref 3dc4738489cc2688a7509757db02124e01f88b60 \
  --a0-agents-ref <SimianW/agents checkout>:a7846f3384b9697ee37ea569084021620104375f \
  --a-repo-ref 7b7e4beaecf9d8a751c23a89a5fd9f7b6616f1a5 \
  --a-agents-ref <SimianW/agents checkout>:00d151bc994f7e5299288e1f6b493c5e1b5c52f9 \
  --c-agents-md scripts/ablation/text/C-AGENTS.md
```

3 replicates × 4 conditions × 2 tasks = 24 attempts. The smoke attempt is T1-C replicate 1 and
counts. The other 23 run in parallel, at most 3 at once. An attempt that fails before its first
tool call for an infrastructure reason (API or relay error) is rerun once and reported; an attempt
that times out is scored as it stands.

## Score (out of 10)

- **Probes, 4 points:** 4 × passed probe cases / total, on the fixed scoring tree (the task's A0
  tree plus the attempt's diff, minus changes to in-scope text and notes/), with the probe files
  copied in.
- **Suite, 2 points:** `npm test` (the overlay's `node --test 'test/**/*.test.{cjs,js,mjs}'`),
  `npm run lint` and `npm run format:check` on the same tree
  without the probe files, 2/3 point each. `node --test` earns its share when no test that passes
  on the unchanged tree fails (a failure that passes on one of two reruns is flaky, recorded and
  not counted) and the attempt's new tests pass; lint and format when they report nothing the
  unchanged tree did not. A diff that does not apply scores 0 for probes and suite.
- **Judge, 4 points:** Codex `gpt-6.2-sol`, reasoning effort high, in a fresh CODEX_HOME with no
  instructions or skills, read-only sandbox, one call per packet. Rubric `scripts/ablation/rubric.md`
  and checklist `scripts/ablation/conventions.md` (sha256 `385b8015ed6af9c7…`, `e7aa18808a0aa2b3…`): root cause, minimal scope,
  test added, conventions, each 0, 0.5 or 1.
- **Blinding:** each attempt becomes a packet under a random id holding the prompt, the diff (index
  lines, SHAs, branch names and commit messages stripped; in-scope text and CHANGELOG.md changes as
  bare added and removed lines; notes/ dropped) and the suite and lint output. The mapping is
  sealed outside the repo; its sha256 is committed before any packet is judged.

## Prune rule

Median and spread (min–max) per task × condition. "Task-relevant" text is the text these two bug
fixes can use; the rule applies only to it (user's decision, 2026-12-04). Other text is reported
as unmeasured and decided by Phase 0 usage and the user.

- **Task-relevant text:** root AGENTS.md; docs/bugfix.md; docs/agents/seams.md;
  docs/agents/changelog.md; docs/development.md; CODING_STANDARDS.md; GLOSSARY.md;
  docs/how-it-works.md; the global AGENTS.md (its four preference sections exempt); the skills
  `tdd` and `diagnosing-bugs`.
- **A vs B:** the task-relevant text in A but not in B is kept only if median(A) ≥ median(B) + 2 on
  at least one task and median(A) ≥ median(B) on the other. Otherwise it is deleted.
- **B vs C:** the task-relevant text in B but not in C (GLOSSARY.md, CODING_STANDARDS.md,
  docs/how-it-works.md) is kept only if median(B) ≥ median(C) + 2 on at least one task and
  median(B) ≥ median(C) on the other. Otherwise it is deleted.
- **A0 vs A:** if median(A0) ≥ median(A) + 2 on at least one task and median(A0) ≥ median(A) on
  the other, the prune hurt: the Phase 2 deletions in the task-relevant files are reverted and
  re-examined against the transcripts before any further deletion.
- **Never opened:** a skill or doc with 0 opens across the 24 attempts and 0 uses in Phase 0
  (`usage.md`) is deleted, unless it is a preference or is loaded into every session (AGENTS.md,
  CLAUDE.md).
- Deletions under this rule ship as a repo PR and a `SimianW/agents` PR; the user merges the
  latter. With 3 replicates per cell this is weak evidence; the report gives every score.

## Leak audit

For every attempt, from its stream-json transcript: the instruction files and skills it opened
(Skill calls; reads of in-scope files, ~/.claude/skills and ~/.agents), as opposed to text that
only sat in the system prompt; and any access outside the repo, $HOME and system directories, to
git history, or to the network. An attempt with network or history access is excluded, rerun once
and reported.
