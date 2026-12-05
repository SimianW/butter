# Global skills claim inventory

Scope covers 15 text files in the global review-loop and simianize skill directories. Three generated Python bytecode files are excluded. Source files are read-only for this audit.

Each row records an instruction or fact. Executable templates and their configuration are inventoried by behavioral unit. A tested Butter counterpart counts as partial coverage when the global template or agent action lacks its own test. “Yes” means the check covers that claim. “Partly” leaves an uncovered condition or installation gap.

The byte estimate subtracts a source line only when marked claims cover it and every assigned claim is a restatement, stale, duplicate, or already fully checked. It preserves mixed and unclaimed lines, invocation frontmatter, executable code and configuration, and the deployment and CLI examples used as templates or help. It estimates a prose deletion pass with no pointer rewrites or whitespace cleanup. A duplicate count overlaps the class counts. The retained sources are recorded in the inventory notes and references.

The context column describes when an agent loads the file. Bytes are UTF‑8 on disk. Conditional rows incur the listed file’s bytes only on the relevant path. The host loads metadata.

| File | Bytes | Context cost | RESTATES | ENFORCEABLE | JUDGMENT | PREFERENCE | STALE | DUPLICATE | Est. bytes left |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| [review-loop/SKILL.md](~/.agents/skills/review-loop/SKILL.md) | 21481 | On invocation | 46 | 109 | 37 | 10 | 3 | 25 | 17613 |
| [review-loop/scripts/check-pr-body.py](~/.agents/skills/review-loop/scripts/check-pr-body.py) | 22012 | Gate/hash fallback maintenance or installation (review-loop 107–114, 377–379; simianize 37, 41–43) | 38 | 29 | 5 | 0 | 3 | 1 | 17521 |
| [simianize/AUDIT-EXISTING.md](~/.agents/skills/simianize/AUDIT-EXISTING.md) | 2570 | Existing gate, gate refresh, or existing length check (36–37, 53) | 3 | 12 | 0 | 1 | 0 | 1 | 2224 |
| [simianize/SKILL.md](~/.agents/skills/simianize/SKILL.md) | 9296 | On invocation | 12 | 44 | 4 | 9 | 0 | 8 | 8134 |
| [simianize/agents/openai.yaml](~/.agents/skills/simianize/agents/openai.yaml) | 150 | Host metadata; no instruction-body read | 0 | 2 | 0 | 0 | 0 | 0 | 150 |
| [simianize/bugfix.md](~/.agents/skills/simianize/bugfix.md) | 1984 | Generate missing bugfix guide (65) | 5 | 6 | 2 | 0 | 0 | 3 | 1463 |
| [simianize/changelog.md](~/.agents/skills/simianize/changelog.md) | 1622 | Generate versioned-release guidance (82–89) | 1 | 7 | 9 | 1 | 0 | 1 | 1452 |
| [simianize/coding-standards.md](~/.agents/skills/simianize/coding-standards.md) | 731 | Generate missing standards (63) | 1 | 2 | 2 | 0 | 0 | 0 | 545 |
| [simianize/file-length.py](~/.agents/skills/simianize/file-length.py) | 11429 | Install or refresh standalone length checker (54, 57) | 23 | 15 | 0 | 0 | 0 | 2 | 8245 |
| [simianize/file-length.yml](~/.agents/skills/simianize/file-length.yml) | 1020 | Install or adapt standalone length CI (55) | 2 | 7 | 0 | 0 | 0 | 0 | 948 |
| [simianize/pr-size.py](~/.agents/skills/simianize/pr-size.py) | 5124 | Install or refresh size checker (50, 57) | 10 | 12 | 2 | 0 | 1 | 0 | 4445 |
| [simianize/pr-size.yml](~/.agents/skills/simianize/pr-size.yml) | 1731 | Install or adapt size CI (51) | 3 | 10 | 1 | 0 | 0 | 0 | 1646 |
| [simianize/seams.md](~/.agents/skills/simianize/seams.md) | 481 | Write agreed test seam guide (64) | 0 | 2 | 2 | 0 | 1 | 0 | 481 |
| [simianize/workflow-block.md](~/.agents/skills/simianize/workflow-block.md) | 1199 | Install or migrate workflow pointers (72–75) | 7 | 5 | 1 | 0 | 0 | 5 | 706 |
| [simianize/workflow.md](~/.agents/skills/simianize/workflow.md) | 4225 | Generate or update detailed workflow (71) | 19 | 12 | 5 | 1 | 1 | 7 | 2320 |
| **Total** | 85055 | 21481 + 9296 bytes across both invocation paths | 170 | 274 | 70 | 22 | 9 | 53 | 67893 |

## Existing checks

Both global template directories ship check scripts and CI examples, without bundled test files. The global bin scripts synchronize steering files and check checkout drift. Butter's tests cover tier classification, PR body syntax and approved hashes, stacked and merged branches, gate trust, cap raises, and exact length caps in its own configuration. The PR size test covers unreadable untracked paths. Butter ran 190 Python tests and 12 exact-cap and line-count tests successfully.

## Checks to build

Effort is implementation and test time for one engineer in the first harness or repository. Cross-provider rollout can add work.

| Proposal | Implementation | Claims covered (source lines) | Rough cost |
|---|---|---|---|
| Review receipts and ledger validation | Check panel models, fresh calls, blind first-round prompts, cross-check routing, verdict hashes, finding IDs, and round budgets. Preserve evidence judgment with the lead. | review-loop/SKILL.md:8–52, 72–86, 132–245, 267–314 | 3–5 days |
| Approval and publish integration | Bind approve/override to the Git head and reviewed tree hash; require a captured user override, scoped pass, and PR preflight. Reuse current ancestry and tier checks. | review-loop/SKILL.md:304–375, 404–418; simianize/workflow.md:9–12, 20–23 | 2–4 days after receipts |
| Git base, scope, and size preflight | Check status, committed scope, base selection, checked paths, tier boundaries and size inputs; leave splitting and risk exceptions to the lead. | review-loop/SKILL.md:56–68, 89–130, 274–290; simianize/workflow.md:18–23 | 1–2 days |
| Generated-repo conformance suite | Use starter fixtures for blank installs, reruns, custom gates, existing length tooling, frontend/release options, and links/placeholders. Verify same-classifier and gate-file coverage. | simianize/SKILL.md:22–98; simianize/AUDIT-EXISTING.md:7–27; simianize/workflow-block.md:3–10 | 2–4 days |
| Generic template contract tests | Run generated gate and length checks against small repo fixtures, including trusted gate source, draft readiness, cap evidence parsing, merge replay, and size label reconciliation. Reuse Butter's existing test cases. | review-loop/scripts/check-pr-body.py:136–457; simianize/file-length.py:65–259; simianize/pr-size.py:79–141; both CI YAMLs | 2–4 days |
| Evidence and changelog checks | Validate reproduction receipts and the local check list, test-change disclosures, and changelog shape. Use explicit visible-change and manual-only metadata for requirements that depend on judgment. | review-loop/SKILL.md:124–130, 174–175, 254–257; simianize/bugfix.md:7–29; simianize/coding-standards.md:7–15; simianize/changelog.md:3–35; simianize/seams.md:5–10 | 1–2 days |

## Stale claims

- Query T3 capabilities once before review delegation. T3 allows capability refresh after an error or a user-requested provider change. [review-loop/SKILL.md:27](~/.agents/skills/review-loop/SKILL.md:27)
- Read PR base and head using gh pr view. Current T3 instructions require pull_request tools when available. This session exposes pull_request_read. [review-loop/SKILL.md:95](~/.agents/skills/review-loop/SKILL.md:95)
- After a failed body check on a merge, use an extra round limited to the remerge diff. Checker reserves merge rounds for cases where every flagged change comes from conflict resolution. scripts/check-pr-body.py:380–386. [review-loop/SKILL.md:409](~/.agents/skills/review-loop/SKILL.md:409)
- Run the PR-body checker on every pull request. Bundled workflow checks ready PRs only. lines 441–457. [review-loop/scripts/check-pr-body.py:4](~/.agents/skills/review-loop/scripts/check-pr-body.py:4)
- The template CI guarantees weakening the checker requires a Tier 2 review. Example executes the head checker at lines 447–457. compare Butter .github/workflows/pr-body.yml:30–42, 61–66. [review-loop/scripts/check-pr-body.py:83](~/.agents/skills/review-loop/scripts/check-pr-body.py:83)
- Butter treats every content_scripts change as tier two, version-only as tier zero, and other manifest changes as tier one. Butter recognizes content_scripts js/css list-only changes as tier one. scripts/review-tier.py:148–160. [review-loop/scripts/check-pr-body.py:119](~/.agents/skills/review-loop/scripts/check-pr-body.py:119)
- CI sets a size label on every PR. pr-size.yml:19–20 skips fork PRs. [simianize/pr-size.py:18](~/.agents/skills/simianize/pr-size.py:18)
- The to-spec skill proceeds with agreed testing seams without asking the user. to-spec explicitly checks the proposed seams with the user at SKILL.md:15–17. [simianize/seams.md:3](~/.agents/skills/simianize/seams.md:3)
- After merge-commit retargeting, a child Verdict remains valid because its merge base stays on the parent tip. In Butter, a previously merged-in main can move the child merge base. See docs/agents/workflow.md:58-61. [simianize/workflow.md:22](~/.agents/skills/simianize/workflow.md:22)

The runtime exposes T3 delegate support and lists Claude Opus 5.5 with high effort. The current Codex runtime identifies as GPT-6.2 Sol with high effort. The inventory checks target specifications and source behavior without starting reviewers, changing repository settings, or attempting rollouts.
