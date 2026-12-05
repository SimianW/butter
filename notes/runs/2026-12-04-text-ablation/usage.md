# Agent skill and doc usage (text ablation, Phase 0)

Counts events with timestamp < `2026-12-05T00:27:22Z`. Produced by `scripts/ablation/usage.py`;
machine-readable copy in `usage.json`. The report holds only counts, dates and target paths.

## What was scanned

| Source | Files | Of which subagent | Size (MB) | First event | Last event | Files starting after cutoff |
|---|---|---|---|---|---|---|
| claude | 859 | 71 | 2661 | 2026-11-01T21:59:51.243Z | 2026-12-05T00:38:27.763Z | 2 |
| codex | 201 | 0 | 185 | 2026-11-19T02:13:01.488Z | 2026-12-05T00:38:29.580Z | 5 |

First/last event come from each file's head and tail, so they are bounds, not an exact scan. Claude = `~/.claude/projects/**/*.jsonl`; Codex = `~/.codex/sessions` plus `archived_sessions`.

## Counting rules

- **skill_tool**: Claude `Skill` tool call whose `input.skill` is the name or `<plugin>:<name>`.
- **slash**: Claude user message starting with `<command-name>/name</command-name>`; Codex user message starting with `/name` or holding the token `$name` (injected `<...>` context and `# AGENTS.md` blocks skipped).
- **reads**: tool-call input (never a result) naming the target. Claude: Read `file_path`, Grep/Glob `path`/`pattern`/`glob`, Bash `command`. Codex: arguments of every function, custom and shell call. Skill = path with `/skills/<name>/` or ending `/skills/<name>`. Butter doc = repo-relative path, counted only with a `/butter` cwd or an absolute path containing `/butter`. Global doc = `.agents/<file>`. A bare listing of `~/.agents/skills` counts for nobody.
- **edits**: Claude Edit/Write/MultiEdit/NotebookEdit `file_path`; Codex `apply_patch` file headers. Not part of total. Text inside patch bodies is not read text.
- **total** = skill_tool + slash + reads. **sessions** = distinct sessions with any counted event, edits included. **last_used** = UTC date of the latest counted event.
- Events are deduplicated by tool-call id (Claude message uuid for slash) so a resumed session copying history counts once. Subagent transcripts count as part of their session.
- Known limits: Bash/shell text that merely names a path (`git diff -- docs/bugfix.md`, `grep`) counts as a read, so reads over-count real opening. Reads through other paths (the `~/.claude/CLAUDE.md` symlink, `@`-imports, a skill the harness injects after `Skill`) are not seen. A Claude `Skill` call does not also add a read.
- **AGENTS.md and CLAUDE.md are always loaded** by the harness, so they never need to be opened and their counts cannot judge them. The same holds for `~/.agents/AGENTS.md` and any file it `@`-imports.

## Skills

| Target | Dirs | skill_tool | slash | reads | edits | total | sessions | last_used |
|---|---|---|---|---|---|---|---|---|
| `review-loop` | agents,claude | 62 | 0 | 151 | 2 | 213 | 103 | 2026-12-02 |
| `tdd` | agents,claude | 104 | 0 | 10 | 0 | 114 | 109 | 2026-11-30 |
| `pr` | agents,claude | 68 | 0 | 37 | 2 | 105 | 89 | 2026-12-02 |
| `simianize` | agents,claude | 1 | 5 | 37 | 4 | 43 | 15 | 2026-11-27 |
| `mockup-first` | agents,claude | 33 | 0 | 8 | 3 | 41 | 37 | 2026-12-02 |
| `code-review` | agents,claude | 9 | 0 | 25 | 0 | 34 | 34 | 2026-11-30 |
| `wayfinder` | agents,claude | 0 | 30 | 0 | 0 | 30 | 29 | 2026-11-23 |
| `domain-modeling` | agents,claude | 19 | 0 | 7 | 0 | 26 | 20 | 2026-11-27 |
| `grilling` | agents,claude | 19 | 0 | 0 | 0 | 19 | 19 | 2026-11-21 |
| `research` | agents,claude | 12 | 0 | 5 | 0 | 17 | 13 | 2026-11-30 |
| `simian-mode` | agents,claude | 0 | 14 | 1 | 0 | 15 | 15 | 2026-12-02 |
| `writing-for-agents` | agents,claude | 12 | 0 | 3 | 0 | 15 | 13 | 2026-11-23 |
| `to-spec` | agents,claude | 0 | 12 | 2 | 0 | 14 | 13 | 2026-11-28 |
| `prototype` | agents,claude | 7 | 0 | 5 | 0 | 12 | 7 | 2026-11-15 |
| `frontend-design` | agents,claude | 9 | 0 | 2 | 0 | 11 | 11 | 2026-11-27 |
| `implement-spec` | agents,claude | 0 | 9 | 0 | 0 | 9 | 9 | 2026-11-24 |
| `setup-matt-pocock-skills` | agents,claude | 0 | 1 | 8 | 0 | 9 | 5 | 2026-11-26 |
| `diagnosing-bugs` | agents,claude | 5 | 0 | 3 | 0 | 8 | 8 | 2026-11-30 |
| `pickup` | agents,claude | 0 | 8 | 0 | 0 | 8 | 8 | 2026-11-26 |
| `to-tickets` | agents,claude | 0 | 6 | 1 | 0 | 7 | 7 | 2026-11-24 |
| `implement` | agents,claude | 0 | 6 | 0 | 0 | 6 | 6 | 2026-11-24 |
| `handoff` | agents,claude | 0 | 4 | 1 | 0 | 5 | 5 | 2026-11-26 |
| `retro` | agents,claude | 0 | 2 | 3 | 0 | 5 | 3 | 2026-11-22 |
| `ask-simian` | agents,claude | 0 | 0 | 3 | 0 | 3 | 3 | 2026-11-26 |
| `grill-me` | agents,claude | 0 | 3 | 0 | 0 | 3 | 3 | 2026-11-10 |
| `second-opinion` | agents,claude | 0 | 3 | 0 | 0 | 3 | 2 | 2026-11-23 |
| `codebase-design` | agents,claude | 1 | 0 | 1 | 0 | 2 | 2 | 2026-11-26 |
| `drone-cicd` | agents,claude | 1 | 0 | 1 | 0 | 2 | 1 | 2026-11-22 |
| `setup-pre-commit` | agents,claude | 0 | 0 | 2 | 0 | 2 | 1 | 2026-11-22 |
| `improve-codebase-architecture` | agents,claude | 0 | 0 | 1 | 0 | 1 | 1 | 2026-11-10 |
| `openai-docs` | codex-system | 0 | 0 | 1 | 0 | 1 | 1 | 2026-11-19 |
| `triage` | agents,claude | 0 | 0 | 1 | 0 | 1 | 1 | 2026-11-13 |
| `wait-what` | agents,claude | 0 | 0 | 1 | 0 | 1 | 1 | 2026-11-16 |
| `ask-matt` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `create-statusline` | codex-system | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `explain-math` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `git-guardrails-claude-code` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `grill-with-docs` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `imagegen` | codex-system | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `migrate-to-shoehorn` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `reframe` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `review-agent` | codex-system | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `review-loop-deprecated` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `sharpen` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `skill-creator` | codex-system | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `skill-installer` | codex-system | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `teach` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `to-questionnaire` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `waterlooworks-export` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |
| `wizard` | agents,claude | 0 | 0 | 0 | 0 | 0 | 0 | - |

**Never opened** (0 skill_tool, 0 slash, 0 reads): 17

- `ask-matt`
- `create-statusline`
- `explain-math`
- `git-guardrails-claude-code`
- `grill-with-docs`
- `imagegen`
- `migrate-to-shoehorn`
- `reframe`
- `review-agent`
- `review-loop-deprecated`
- `sharpen`
- `skill-creator`
- `skill-installer`
- `teach`
- `to-questionnaire`
- `waterlooworks-export`
- `wizard`

## Butter repo docs

| Target | skill_tool | slash | reads | edits | total | sessions | last_used |
|---|---|---|---|---|---|---|---|
| `lab/README.md` | 0 | 0 | 545 | 7 | 545 | 215 | 2026-12-02 |
| `notes/runs/README.md` | 0 | 0 | 432 | 7 | 432 | 151 | 2026-12-02 |
| `docs/development.md` | 0 | 0 | 402 | 4 | 402 | 142 | 2026-12-02 |
| `AGENTS.md` | 0 | 0 | 293 | 6 | 293 | 119 | 2026-12-02 |
| `GLOSSARY.md` | 0 | 0 | 277 | 3 | 277 | 112 | 2026-11-30 |
| `docs/agents/seams.md` | 0 | 0 | 218 | 0 | 218 | 154 | 2026-12-02 |
| `CODING_STANDARDS.md` | 0 | 0 | 217 | 0 | 217 | 122 | 2026-12-02 |
| `docs/how-it-works.md` | 0 | 0 | 133 | 2 | 133 | 46 | 2026-11-30 |
| `docs/bugfix.md` | 0 | 0 | 110 | 6 | 110 | 79 | 2026-12-01 |
| `notes/diagnostics/README.md` | 0 | 0 | 74 | 0 | 74 | 28 | 2026-12-01 |
| `docs/agents/workflow.md` | 0 | 0 | 66 | 1 | 66 | 35 | 2026-12-02 |
| `docs/agents/changelog.md` | 0 | 0 | 66 | 0 | 66 | 47 | 2026-11-30 |
| `docs/agents/releasing.md` | 0 | 0 | 62 | 1 | 62 | 27 | 2026-12-01 |
| `docs/runtime-api.md` | 0 | 0 | 57 | 0 | 57 | 23 | 2026-11-30 |
| `docs/agents/recordings.md` | 0 | 0 | 53 | 1 | 53 | 33 | 2026-11-30 |
| `CLAUDE.md` | 0 | 0 | 36 | 0 | 36 | 17 | 2026-11-26 |
| `docs/agents/real-use-test.md` | 0 | 0 | 30 | 1 | 30 | 13 | 2026-12-01 |
| `design/palette.md` | 0 | 0 | 28 | 1 | 28 | 12 | 2026-11-30 |
| `docs/agents/issue-tracker.md` | 0 | 0 | 24 | 0 | 24 | 19 | 2026-11-30 |
| `docs/install.md` | 0 | 0 | 22 | 0 | 22 | 13 | 2026-12-01 |
| `docs/history-rail.md` | 0 | 0 | 21 | 0 | 21 | 11 | 2026-11-30 |
| `docs/layout-storage-data.md` | 0 | 0 | 21 | 0 | 21 | 13 | 2026-11-25 |
| `docs/layout-storage-design.md` | 0 | 0 | 20 | 0 | 20 | 11 | 2026-11-24 |
| `docs/agents/triage-labels.md` | 0 | 0 | 14 | 0 | 14 | 12 | 2026-11-30 |
| `docs/agents/popup-lab.md` | 0 | 0 | 12 | 0 | 12 | 7 | 2026-11-30 |
| `docs/agents/domain.md` | 0 | 0 | 5 | 0 | 5 | 4 | 2026-11-26 |
| `notes/review.md` | 0 | 0 | 2 | 0 | 2 | 2 | 2026-11-16 |

**Never opened** (0 skill_tool, 0 slash, 0 reads): 0

- none

## Global docs

| Target | skill_tool | slash | reads | edits | total | sessions | last_used |
|---|---|---|---|---|---|---|---|
| `delegation.md` | 0 | 0 | 20 | 0 | 20 | 18 | 2026-12-02 |
| `AGENTS.md` | 0 | 0 | 11 | 1 | 11 | 8 | 2026-11-24 |
| `claude/CLAUDE.md` | 0 | 0 | 10 | 8 | 10 | 7 | 2026-11-24 |
| `README.md` | 0 | 0 | 8 | 0 | 8 | 7 | 2026-11-30 |

**Never opened** (0 skill_tool, 0 slash, 0 reads): 0

- none

Claude `Skill` calls naming a skill that is not in the three skill dirs: 33 calls, 7 names (not listed; they are built-in or project-local).
