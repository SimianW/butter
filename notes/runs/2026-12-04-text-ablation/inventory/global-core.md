# Global core claim inventory

Scope is the three global entrypoints and references plus every UTF-8 file in authored skills except review-loop and simianize. Upstream authorship comes from `~/.agents/.skill-lock.json` and the update behavior from `~/.agents/README.md:43-59`. Skill-level coverage for all shared skills is in [skills.md](skills.md).

Claude imports the shared steering from its global entrypoint, Codex follows its AGENTS.md symlink and discovers the shared skill directory directly, and Antigravity follows the two Gemini symlinks. The private T3 Antigravity configuration also links both paths. See `~/.agents/README.md:5-15` and `~/.agents/bin/sync:19-28`. The tables use each skill’s declared invocation mode. [The skills inventory](skills.md) records the discrepancy in the observed Codex catalog.

Counts are per claim. A citation identifies the external or earlier source of truth for a restatement. A duplicate points to the copy that controls or is preferred. Indivisible configuration includes skill frontmatter, OpenAI UI YAML, the Claude include directive, and executable Python. Estimates retain those bytes and Markdown scaffolding. Within a prose line, candidate claims receive equal byte shares, with ordinary continuations following the anchor. A candidate is any RESTATES, STALE, DUPLICATE, or fully checked claim. Partial checks remain in the estimate. This measures possible prose reduction and preserves the executable sources.

Past host observations and non-T3 harnesses were inventoried against their local files and wiring. Live Drone behavior, live WaterlooWorks selectors, and actual Claude and Antigravity startup prompt bytes were outside the verification performed.

| File | Bytes | Context | Tools that load it | RESTATES | ENFORCEABLE | JUDGMENT | PREFERENCE | STALE | DUPLICATE | Estimated bytes left |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| `~/.agents/AGENTS.md` | 3539 | always | Claude, Codex, Antigravity | 7 | 6 | 2 | 23 | 0 | 6 | 2913 |
| `~/.agents/claude/CLAUDE.md` | 21 | always | Claude | 0 | 1 | 0 | 0 | 0 | 0 | 21 |
| `~/.agents/delegation.md` | 3499 | on-demand | Claude, Codex, Antigravity when a workflow reads it | 2 | 19 | 11 | 0 | 1 | 0 | 3259 |
| `~/.agents/skills/ask-simian/SKILL.md` | 8177 | user-only | Claude, Antigravity. Codex path discoverable, catalog entry absent here | 66 | 10 | 4 | 0 | 4 | 23 | 1149 |
| `~/.agents/skills/ask-simian/agents/openai.yaml` | 157 | on-demand | Codex UI metadata, when used | 1 | 2 | 0 | 0 | 0 | 1 | 157 |
| `~/.agents/skills/drone-cicd/SKILL.md` | 4303 | user-only | Claude, Codex, Antigravity | 1 | 31 | 14 | 0 | 1 | 0 | 4109 |
| `~/.agents/skills/drone-cicd/agents/openai.yaml` | 238 | on-demand | Codex UI metadata, when used | 1 | 2 | 0 | 0 | 0 | 0 | 238 |
| `~/.agents/skills/drone-cicd/references/host-pattern.md` | 3759 | on-demand | Claude, Codex, Antigravity when referenced | 0 | 29 | 4 | 0 | 0 | 6 | 3221 |
| `~/.agents/skills/explain-math/SKILL.md` | 3763 | user-only | Claude, Antigravity. Codex path discoverable, catalog entry absent here | 2 | 20 | 8 | 2 | 0 | 5 | 3315 |
| `~/.agents/skills/explain-math/agents/openai.yaml` | 144 | on-demand | Codex UI metadata, when used | 1 | 2 | 0 | 0 | 0 | 1 | 144 |
| `~/.agents/skills/mockup-first/SKILL.md` | 5190 | on-demand | Claude, Codex, Antigravity | 5 | 27 | 10 | 1 | 1 | 6 | 4095 |
| `~/.agents/skills/mockup-first/agents/openai.yaml` | 230 | on-demand | Codex UI metadata, when used | 1 | 2 | 0 | 0 | 0 | 0 | 230 |
| `~/.agents/skills/pickup/SKILL.md` | 243 | user-only | Claude, Antigravity. Codex path discoverable, catalog entry absent here | 1 | 3 | 1 | 0 | 0 | 1 | 183 |
| `~/.agents/skills/pickup/agents/openai.yaml` | 132 | on-demand | Codex UI metadata, when used | 1 | 2 | 0 | 0 | 0 | 1 | 132 |
| `~/.agents/skills/review-loop-deprecated/SKILL.md` | 9485 | user-only | Claude, Codex, Antigravity | 14 | 75 | 18 | 1 | 4 | 18 | 6943 |
| `~/.agents/skills/second-opinion/SKILL.md` | 5800 | user-only | Claude, Codex, Antigravity | 6 | 15 | 34 | 0 | 0 | 1 | 5272 |
| `~/.agents/skills/second-opinion/agents/openai.yaml` | 226 | on-demand | Codex UI metadata, when used | 1 | 2 | 0 | 0 | 0 | 0 | 226 |
| `~/.agents/skills/simian-mode/SKILL.md` | 2139 | user-only | Claude, Codex, Antigravity | 6 | 6 | 10 | 2 | 1 | 6 | 1174 |
| `~/.agents/skills/waterlooworks-export/SKILL.md` | 5230 | user-only | Claude, Codex, Antigravity | 10 | 30 | 6 | 2 | 0 | 0 | 4181 |
| `~/.agents/skills/waterlooworks-export/references/browser-capture.md` | 5898 | on-demand | Claude, Codex, Antigravity when referenced | 13 | 35 | 6 | 2 | 0 | 2 | 4700 |
| `~/.agents/skills/waterlooworks-export/scripts/export_snapshot.py` | 5072 | on-demand | Claude, Codex, Antigravity when referenced | 1 | 40 | 0 | 0 | 0 | 0 | 5072 |
| **Total** | 67245 |  |  | **140** | 359 | 128 | 33 | 12 | 77 | 50734 |

## Existing checks

- The installed Claude and Codex SessionStart hooks invoke `~/.agents/bin/session-check`. It reports uncommitted files and ahead/behind counts. It has no task-end enforcement. The inspected Claude settings have two SessionStart command hooks and no PreToolUse Git guard. `~/.agents/bin/session-check:2-7`, `~/.agents/README.md:95`.
- Linux systemd ran the installed sync timer every 10 minutes during inspection. The repo also ships launchd configuration. Sync pulls with fast-forward-only and reconciles the Claude and Antigravity links. No repository tests or CI definitions were found in the tracked steering tree. The matching `skills/tdd/tests.md` is guidance. `~/.agents/bin/sync:4-28`, `~/.agents/systemd/agents-sync.timer:4-6`, `~/.agents/launchd/com.github.simianw.agents-sync.plist:9-22`.
- Butter has PR size, tier, body, and cap checks. PR-body verification covers the reviewed commit and diff hash, and the workflow applies it to ready PRs. Reviewers and ledger fields are outside that parser. Butter uses ESLint and its cap ratchet test for file limits. `scripts/check-pr-body.py:18-57`, `.github/workflows/pr-body.yml`, `.github/workflows/pr-size.yml`, `docs/agents/workflow.md:71-84`.
- The WaterlooWorks exporter validates the supplied bundle and prevents overwrites. It has no test file in the discovered steering repo and cannot attest which browser interaction produced the data. `~/.agents/skills/waterlooworks-export/scripts/export_snapshot.py:14-65`.
- The installed GitHub CLI returned `gh version 2.103.3` and exposed issue artifact create, download, edit, and the issue edit attachment flag. The T3 capabilities catalog confirmed all four model IDs in delegation.md and the requested option values. The historical browser reference names `preview_click`; the current catalog exposes `preview_act`.

## Checks to build

Claim totals refer to the proposed check grouped below. Paths in each row name the affected area; each claim’s complete path and line are in the JSONL.

| Proposal | Claims covered | Rough cost |
|---|---|---|
| Record prerequisite reads in a shared harness event log and reject dependent actions when a required path read is missing. | 6 in `AGENTS.md`, `delegation.md`, `mockup-first`, `simian-mode`, `waterlooworks-export` | 1–2 d |
| Compare machine-file heading names with machine.example.md in a local hook without logging machine content. | 1 in `AGENTS.md` | 1–2 h |
| Add a local pre-write secret-pattern gate and redact configuration output through explicit field allowlists in wrappers. | 8 in `AGENTS.md`, `drone-cicd`, `waterlooworks-export` | 3–5 h |
| Assert the Claude import and machine pointer in loader-link fixtures without opening machine content. | 3 in `AGENTS.md`, `ask-simian`, `claude/CLAUDE.md` | 1–2 h |
| Keep bin/session-check drift reporting and add task-end dirty/ahead detection using git status and rev-list. | 1 in `AGENTS.md` | 2–3 h per supported hook |
| Validate each delegate role, model and options against orchestrator_capabilities and enforce the harness route when emitting a task. | 15 in `delegation.md`, `review-loop-deprecated`, `simian-mode`, `waterlooworks-export` | 4–6 h |
| Add review state and event assertions for round counts, scoped changes, checks, fresh task IDs, and current-diff approvals. | 43 in `delegation.md`, `review-loop-deprecated` | 2–3 d |
| Validate structured delegation and review input fields, required endings, reply headings, and paths before submission. | 23 in `delegation.md`, `mockup-first`, `review-loop-deprecated` | 4–8 h |
| Add agents CI to validate SKILL.md and OpenAI YAML schemas, folder/name agreement, and deliberate invocation and UI metadata. | 30 in `ask-simian`, `drone-cicd`, `explain-math`, `mockup-first`, `pickup`, `review-loop-deprecated`, `second-opinion`, `simian-mode`, `waterlooworks-export` | 2–4 h |
| Use per-skill report fixtures and validators for required sections, header fields, evidence URLs, scores, and counts. | 22 in `ask-simian`, `drone-cicd`, `review-loop-deprecated`, `second-opinion`, `waterlooworks-export` | 1–2 d for initial schemas |
| Re-run simianize in fixture repos and assert which files and file regions are updated or preserved. | 1 in `ask-simian` | 4–6 h |
| Use synthetic repository fixtures to resolve workflow pointers for both generated Python checks and repos with existing ESLint or split tier checks. | 3 in `ask-simian` | 3–5 h |
| Add fixtures comparing pr and review-loop examples against the configured PR-body parser and validate reviewer or ledger fields separately where required. | 7 in `ask-simian`, `review-loop-deprecated` | 4–8 h |
| Compare changed locked-skill paths against the README override list in SimianW/agents CI. | 1 in `ask-simian` | 2–3 h |
| Add reusable Drone and Compose fixtures that assert push-only deploy, SHA equality, check ordering, network reachability, migration gating, and image contents. | 38 in `drone-cicd` | 1–2 d |
| Wire the installed Drone trusted lint, shell syntax tests, and Compose validation into each generated repo's checks. | 2 in `drone-cicd` | 2–4 h per repository |
| Extend bin/session-check with loader-link checks and read-only fixtures for Claude imports, Codex discovery, and Antigravity link resolution. | 1 in `drone-cicd` | 3–5 h |
| Add an opt-in read-only host preflight that compares Docker versions, selected mounts, network, and fixture paths against expected values. | 12 in `drone-cicd` | 3–5 h |
| Validate standalone HTML, panel IDs and layout, then use light/dark/narrow screenshots and PR media-link checks. | 30 in `explain-math`, `mockup-first` | 1–2 d |
| Require an explicit approval event tied to the current mockup hash before touching opted-in UI paths. | 3 in `mockup-first` | 1–2 d |
| Preflight CLI version and artifact subcommands, then assert named artifact and matching file hash with read-only issue lookup. | 6 in `mockup-first` | 3–5 h |
| Add a temporary-directory resolver test covering platform temp config, newest selection, and unavailable files. | 1 in `pickup` | 2–3 h |
| Use the existing PR size check and require a reported split or an explicit exception when a workflow declares combined work. | 2 in `simian-mode` | 3–6 h |
| Add a synthetic browser fixture for tab state, result filters, modal ID matching, pagination, bounded retries and read-only actions. | 40 in `waterlooworks-export` | 1–2 d |
| Extend the exporter contract to validate timestamps, provenance, partial naming, initial count reconciliation, and expected output path conventions. | 7 in `waterlooworks-export` | 3–5 h |
| Validate slice counts and lengths, strict base64, gzip and JSON round trips with a synthetic capture fixture. | 8 in `waterlooworks-export` | 2–4 h |
| Add CLI contract fixtures for required fields, malformed inputs, duplicate and mismatched IDs, valid output and overwrite rejection. | 40 in `waterlooworks-export` | 4–6 h |

## Stale claims

- In T3 Code, use delegate_task with the role's matching target. Current T3 runtime routes same-provider, same-settings children through native tools. `~/.agents/delegation.md:23`.
- Treat existing seams and bugfix documents as outside later simianize updates. Simianize step 4 also refreshes existing seams and points existing bugfix docs to seams.md. `~/.agents/skills/ask-simian/SKILL.md:18`.
- Edit the current repository's code-file limits in scripts/file-length.py. Butter uses eslint.config.mjs and test/max-lines-caps.test.mjs, per docs/agents/workflow.md:73-84. `~/.agents/skills/ask-simian/SKILL.md:30`.
- Edit the current repository's file-length CI in .github/workflows/file-length.yml. Butter has no file-length.yml. Its check workflow runs npm run lint. `~/.agents/skills/ask-simian/SKILL.md:31`.
- Find path tiers in the repository's scripts/check-pr-body.py. Butter computes path tiers in scripts/review-tier.py, which the PR-body checker imports. `~/.agents/skills/ask-simian/SKILL.md:81`.
- Install the Codex skill through a cc-switch source and a Codex directory symlink. Both home-directory paths are absent. The active Codex catalog finds the skill directly in ~/.agents/skills. `~/.agents/skills/drone-cicd/SKILL.md:44`.
- Serve mockups above the suggested inline size threshold on a local server in T3. Current T3 instructions use the path-backed renderer for visuals and disallow starting a server for this purpose. `~/.agents/skills/mockup-first/SKILL.md:19`.
- The current review-loop uses a three-model replacement panel. Current review-loop table lists two seats, Sol and Opus, at lines 19–22. `~/.agents/skills/review-loop-deprecated/SKILL.md:9`.
- Record override Verdict with only the reviewer commit SHA. Butter's override Verdict requires the 12-character diff hash suffix in addition to the commit SHA. `~/.agents/skills/review-loop-deprecated/SKILL.md:156`.
- Write an approval or override Verdict with only the short commit hash. Butter checker requires a 12-character diff hash suffix in addition to the reviewed commit hash. `~/.agents/skills/review-loop-deprecated/SKILL.md:167`.
- Use the legacy Verdict shape because CI matches it. Butter rejects the legacy shape. The active review-loop retains it only for pre-diff-hash checkers. `~/.agents/skills/review-loop-deprecated/SKILL.md:181`.
- Override T3's parent-only rule for small review fixes when the combined block calls for delegation. Current T3 instructions reserve small review fixes for the parent and say to start no delegate for them. `~/.agents/skills/simian-mode/SKILL.md:27`.

## PREFERENCE list

- The user is learning English. `~/.agents/AGENTS.md:9`.
- Coach spelling, word choice, phrasing, and grammar in the user's own prose. `~/.agents/AGENTS.md:9`.
- Exclude code, commands, and pasted text from English coaching. `~/.agents/AGENTS.md:9`.
- Open eligible replies with a one-to-three-bullet English tips block, ordered by importance. `~/.agents/AGENTS.md:9`.
- Separate English tips from the answer with a horizontal rule. `~/.agents/AGENTS.md:9`.
- Ignore capitalization and skip tips when capitalization is the only issue. `~/.agents/AGENTS.md:11`.
- Preserve original capitalization inside quoted examples. `~/.agents/AGENTS.md:11`.
- Format each tip as a bullet with quoted original and correction joined by an arrow. `~/.agents/AGENTS.md:12`.
- Add one short explanation after a dash, without a category label. `~/.agents/AGENTS.md:12`.
- Use plain quotes around examples. `~/.agents/AGENTS.md:13`.
- Bold only words changed on either side of a correction. `~/.agents/AGENTS.md:13`.
- Bold punctuation together with its adjacent word. `~/.agents/AGENTS.md:13`.
- Bold whole words only. `~/.agents/AGENTS.md:25`.
- Space bare URLs away from markup and full-width punctuation, or make an explicit link. `~/.agents/AGENTS.md:25`.
- Use inline or display LaTeX delimiters for all math, even when relaying terminal output. `~/.agents/AGENTS.md:26`.
- Suggest vim when asking the user to edit a file. `~/.agents/AGENTS.md:27`.
- Send files as Markdown links to absolute paths instead of attachments. `~/.agents/AGENTS.md:27`.
- Serve generated pages at the local address and bind specified in the machine file. `~/.agents/AGENTS.md:31`.
- Verify that the review URL responds. `~/.agents/AGENTS.md:31`.
- Share the local page as a clickable link. `~/.agents/AGENTS.md:31`.
- Leave the local server running during review. `~/.agents/AGENTS.md:31`.
- Regenerate a T3 Code thread title only when a topic shift makes the current title unsuitable. `~/.agents/AGENTS.md:35`.
- Batch title regeneration with another tool call. `~/.agents/AGENTS.md:35`.
- Keep the follow-up chat short and add only useful material absent from the page. `~/.agents/skills/explain-math/SKILL.md:18`.
- Keep English tips in the chat reply below the rendered page. `~/.agents/skills/explain-math/SKILL.md:39`.
- Summarize the proposed change in two to four bullets. `~/.agents/skills/mockup-first/SKILL.md:20`.
- Show each side of a stuck disagreement in two or three lines and let the user decide. `~/.agents/skills/review-loop-deprecated/SKILL.md:151`.
- Confirm activation and whether the workflow file loaded in one line, then continue. `~/.agents/skills/simian-mode/SKILL.md:16`.
- Suggest a new thread after shipping one task, with the PR and run report as handoff context. `~/.agents/skills/simian-mode/SKILL.md:41`.
- Tell the user the search scope and expected posting total. `~/.agents/skills/waterlooworks-export/SKILL.md:27`.
- Report progress approximately once a minute. `~/.agents/skills/waterlooworks-export/SKILL.md:37`.
- Avoid showing entire accessibility trees and full capture batches in the conversation. `~/.agents/skills/waterlooworks-export/references/browser-capture.md:9`.
- Keep raw transfer slices out of the user-facing output. `~/.agents/skills/waterlooworks-export/references/browser-capture.md:69`.
