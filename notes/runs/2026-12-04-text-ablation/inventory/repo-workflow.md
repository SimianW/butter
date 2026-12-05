# Repository workflow claim inventory

Source snapshot `3dc4738` (`HEAD` and `origin/main`). The 15 inventoried files match their HEAD blobs byte for byte. Line numbers point to the original text.

A RESTATES citation can point to an executable assertion, implementation, source comment or canonical instruction. `partly` means existing checks leave a gap. Checks can require evidence of judgment or approval, while the judgment and approval still come from people.

Estimated remaining bytes remove RESTATES, STALE, DUPLICATE and `check_exists: yes` once per claim. For mixed paragraphs, original text from one claim-start line to the next is allocated proportionally by paraphrase length. Leading markup is assigned to the first group. A practical edit may retain headings, links and short signposts.

| File | Bytes | Context | What loads it | RESTATES | ENFORCEABLE | JUDGMENT | PREFERENCE | STALE | DUPLICATE | Estimated bytes left |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `AGENTS.md` | 4,038 | always | Project-scoped startup instructions. Claude reaches it through CLAUDE.md. | 31 | 9 | 9 | 1 | 1 | 21 | 1,368 |
| `CLAUDE.md` | 11 | always | Claude's project memory import at startup. | 0 | 1 | 0 | 0 | 0 | 0 | 11 |
| `CODING_STANDARDS.md` | 780 | on-demand | code-review loads it at review time. review-loop includes it in reviewer briefs. | 3 | 3 | 3 | 0 | 1 | 2 | 329 |
| `docs/agents/changelog.md` | 1,705 | on-demand | AGENTS.md directs readers here before editing changelog entries. The release guide links it. | 4 | 6 | 11 | 3 | 0 | 0 | 1,412 |
| `docs/agents/domain.md` | 2,042 | on-demand | AGENTS.md points engineering skills here for domain context. | 8 | 0 | 6 | 1 | 0 | 0 | 963 |
| `docs/agents/issue-tracker.md` | 5,082 | on-demand | AGENTS.md supplies the tracker pointer to issue-oriented skills, including triage and Wayfinder. | 11 | 31 | 0 | 1 | 0 | 1 | 4,006 |
| `docs/agents/popup-lab.md` | 4,657 | on-demand | Development links it for popup changes and verification. | 43 | 2 | 1 | 0 | 1 | 3 | 157 |
| `docs/agents/real-use-test.md` | 5,440 | on-demand | The release guide links the MacBook agent to this user-gated test. | 2 | 38 | 11 | 4 | 0 | 1 | 5,334 |
| `docs/agents/recordings.md` | 2,067 | on-demand | AGENTS.md and the bug-fix guide point here for visible bugs and changes. | 4 | 11 | 9 | 2 | 0 | 1 | 1,765 |
| `docs/agents/releasing.md` | 3,684 | on-demand | AGENTS.md and development link it for version, packaging and release work. | 31 | 10 | 3 | 2 | 0 | 3 | 1,005 |
| `docs/agents/seams.md` | 1,856 | on-demand | AGENTS.md, coding standards and the bug-fix guide refer to it for seam selection. | 13 | 3 | 7 | 0 | 0 | 7 | 676 |
| `docs/agents/triage-labels.md` | 1,057 | on-demand | AGENTS.md supplies the label mapping to tracker skills. | 0 | 8 | 0 | 0 | 0 | 0 | 1,057 |
| `docs/agents/workflow.md` | 6,448 | on-demand | AGENTS.md requires it before PR work or a user-started feature step. | 32 | 20 | 10 | 2 | 1 | 10 | 2,651 |
| `docs/bugfix.md` | 2,736 | on-demand | AGENTS.md links it for bug fixes. | 9 | 8 | 9 | 0 | 0 | 5 | 1,851 |
| `docs/development.md` | 43,092 | on-demand | AGENTS.md links it for setup and tests. The size test describes it as read at the start of most tasks. | 316 | 3 | 3 | 0 | 1 | 16 | 200 |
| **Total** | **84,695** | | | 507 | 153 | 82 | 16 | 5 | 70 | **22,785** |

## Checks to build

Counts are claims covered, including claims that share a starting line. Partial coverage appears where the proposal would add validation. Costs are rough implementation lines, excluding fixtures and third-party setup.

### GitHub issue workflow helper

39 claims, about 110 lines. Add a fixture-tested read/write helper with owner validation, label schema, dependency states, and Wayfinder map/frontier/claim/resolve operations.

`docs/agents/issue-tracker.md:3`, `docs/agents/issue-tracker.md:7`, `docs/agents/issue-tracker.md:8`, `docs/agents/issue-tracker.md:9`, `docs/agents/issue-tracker.md:10`, `docs/agents/issue-tracker.md:11`, `docs/agents/issue-tracker.md:12`, `docs/agents/issue-tracker.md:13`, `docs/agents/issue-tracker.md:14`, `docs/agents/issue-tracker.md:15`, `docs/agents/issue-tracker.md:17`, `docs/agents/issue-tracker.md:19`, `docs/agents/issue-tracker.md:23`, `docs/agents/issue-tracker.md:27`, `docs/agents/issue-tracker.md:28`, `docs/agents/issue-tracker.md:29`, `docs/agents/issue-tracker.md:31`, `docs/agents/issue-tracker.md:46`, `docs/agents/issue-tracker.md:48`, `docs/agents/issue-tracker.md:49`, `docs/agents/triage-labels.md:3`, `docs/agents/triage-labels.md:7`, `docs/agents/triage-labels.md:8`, `docs/agents/triage-labels.md:9`, `docs/agents/triage-labels.md:10`, `docs/agents/triage-labels.md:11`, `docs/agents/triage-labels.md:13`, `docs/agents/triage-labels.md:15`

### Real-use runner log and report

31 claims, about 100 lines. Validate a structured manual-run report with profile and build attestation, case inputs/results, durations, switch restores, metadata and local-only artifact names.

`docs/agents/real-use-test.md:3`, `docs/agents/real-use-test.md:13`, `docs/agents/real-use-test.md:15`, `docs/agents/real-use-test.md:17`, `docs/agents/real-use-test.md:19`, `docs/agents/real-use-test.md:26`, `docs/agents/real-use-test.md:28`, `docs/agents/real-use-test.md:32`, `docs/agents/real-use-test.md:48`, `docs/agents/real-use-test.md:49`, `docs/agents/real-use-test.md:51`, `docs/agents/real-use-test.md:55`, `docs/agents/real-use-test.md:56`, `docs/agents/real-use-test.md:58`, `docs/agents/real-use-test.md:60`, `docs/agents/real-use-test.md:63`, `docs/agents/real-use-test.md:64`, `docs/agents/real-use-test.md:66`, `docs/agents/real-use-test.md:68`, `docs/agents/real-use-test.md:69`, `docs/agents/real-use-test.md:70`, `docs/agents/real-use-test.md:72`, `docs/agents/real-use-test.md:73`, `docs/agents/real-use-test.md:77`, `docs/agents/real-use-test.md:78`, `docs/agents/real-use-test.md:80`, `docs/agents/real-use-test.md:84`, `docs/agents/real-use-test.md:85`, `docs/agents/real-use-test.md:86`

### PR evidence schema

10 claims, about 65 lines. Extend the PR-body CI check to parse declared bug or visibility status, regression evidence, playbacks and structured refs. Human review decides declarations and behavior.

`CODING_STANDARDS.md:9`, `docs/agents/recordings.md:14`, `docs/agents/recordings.md:18`, `docs/agents/recordings.md:24`, `docs/agents/seams.md:22`, `docs/bugfix.md:14`, `docs/bugfix.md:16`, `docs/bugfix.md:23`, `docs/bugfix.md:46`, `docs/bugfix.md:48`

### Release gate

9 claims, about 45 lines. Check the alpha bump against base, match published tag and prerelease metadata, and require a human real-use result or waiver in the release PR.

`docs/agents/releasing.md:4`, `docs/agents/releasing.md:18`, `docs/agents/releasing.md:33`, `docs/agents/releasing.md:34`, `docs/agents/releasing.md:42`, `docs/agents/releasing.md:43`, `docs/agents/releasing.md:48`

### Approval and feature-step provenance

7 claims, about 35 lines. Check command events and release/feature PR evidence for user invocation or approval and matching recorded identifiers.

`AGENTS.md:25`, `AGENTS.md:49`, `docs/agents/seams.md:3`, `docs/agents/workflow.md:92`, `docs/agents/workflow.md:95`, `docs/agents/workflow.md:100`, `docs/agents/workflow.md:107`

### Install test config verification

7 claims, about 30 lines. Record Chrome profile, installed extension, initial store state and the four active shortcut bindings; compare to the checked-out manifest.

`docs/agents/real-use-test.md:29`, `docs/agents/real-use-test.md:36`, `docs/agents/real-use-test.md:38`, `docs/agents/real-use-test.md:40`, `docs/agents/real-use-test.md:43`, `docs/agents/real-use-test.md:45`, `docs/agents/real-use-test.md:86`

### PR gate event audit

7 claims, about 35 lines. Audit PR-only branch protection and check draft/ready history, local gate evidence, and required sections/fields that the current body check accepts anywhere.

`docs/agents/workflow.md:10`, `docs/agents/workflow.md:11`, `docs/agents/workflow.md:24`, `docs/agents/workflow.md:47`, `docs/agents/workflow.md:53`, `docs/agents/workflow.md:64`, `docs/agents/workflow.md:98`

### Changelog structure

6 claims, about 55 lines. Check release and category order, nonempty categories, and on a version diff verify the old Unreleased section rolls forward into the new dated release.

`docs/agents/changelog.md:3`, `docs/agents/changelog.md:4`, `docs/agents/changelog.md:8`, `docs/agents/changelog.md:9`, `docs/agents/changelog.md:29`, `docs/agents/changelog.md:41`

### Recording artifact checks

6 claims, about 55 lines. CI verifies GIF resolution by pinned commit, media signatures, duration, width, size and sibling long-form links.

`docs/agents/recordings.md:3`, `docs/agents/recordings.md:20`, `docs/agents/recordings.md:26`, `docs/agents/recordings.md:37`, `docs/agents/recordings.md:40`

### PR drafting hook

4 claims, about 35 lines. Warn or fail before PR open/update in agent tool logs without recorded local lint/body checks and linked workflow context.

`AGENTS.md:19`, `AGENTS.md:44`, `docs/agents/seams.md:29`, `docs/agents/workflow.md:83`

### Red-green regression replay

4 claims, about 55 lines. Run a declared regression command against base plus the test and then against head, retaining both exits. Live-only cases require the evidence declaration.

`CODING_STANDARDS.md:8`, `docs/bugfix.md:10`, `docs/bugfix.md:31`, `docs/bugfix.md:39`

### Feature issue and PR link guard

3 claims, about 30 lines. Validate ready-for-agent labels, source issue references and closure links in feature workflow records.

`docs/agents/workflow.md:88`, `docs/agents/workflow.md:93`, `docs/agents/workflow.md:97`

### Lab and checkout guard

3 claims, about 25 lines. A shell hook rejects branch switches in the lab-linked checkout and verifies a current owned lock before shared-browser commands.

`AGENTS.md:53`, `AGENTS.md:54`, `AGENTS.md:55`

### Repository link and source checks

3 claims, about 40 lines. Validate tracked agent pointers, Claude import, source/test header presence, and repository layout claims with expected paths.

`AGENTS.md:35`, `CLAUDE.md:1`, `docs/agents/popup-lab.md:8`

### Branch cleanup helper

2 claims, about 25 lines. After detecting a merged PR, detach only its worktree, then assert safe deletion of its merged branch.

`docs/agents/workflow.md:39`, `docs/agents/workflow.md:40`

### Existing-test diff inventory

1 claims, about 85 lines. Compare changed/deleted test blocks and assertions against Evidence entries keyed by file and test name, requiring a reason per affected test.

`CODING_STANDARDS.md:16`

### Lab report privacy and path checks

1 claims, about 45 lines. CI checks run folder naming, allowed artifacts and known sensitive patterns. Review handles private content that cannot be inferred from text.

`docs/agents/recordings.md:33`

## Stale claims

- `AGENTS.md:15` — git ls-tree at HEAD shows GLOSSARY.md only; no ADR directory is tracked. The path remains an intended convention. `git ls-tree -r --name-only HEAD -- GLOSSARY.md GLOSSARY-MAP.md docs/adr` printed `GLOSSARY.md` alone.

- `CODING_STANDARDS.md:4` — Existing-test disclosure at lines 16–17 can be partially checked against test diffs. `CODING_STANDARDS.md:16-17` prescribes a named PR section and entries with reasons. `scripts/check-pr-body.py:262-307` has no such validation today.

- `docs/agents/popup-lab.md:14` — For panels compared, pass/fail is height-only. Pixel ratio is report-only, as line 6 already specifies. `lab/harness/popup/mockup.mjs:153-156` records `row.ratio` and sets `row.ok` from the height comparison. `lab/harness/popup-qa.mjs:296-298` checks `row.ok`.

- `docs/agents/workflow.md:22` — The workflow says main unconditionally. PR-body uses each PR's base ref, including stacked branches. `.github/workflows/pr-body.yml:28-33` checks out `github.event.pull_request.base.sha`. The job runs those scripts at `.github/workflows/pr-body.yml:62-66`.

- `docs/development.md:8` — The group map has six entries at lines 53–60: streaming, scrolling, rail, branch, bookmarks and layout. `extension/shared/status.js:53-62` defines six groups. `test/popup-pages.test.cjs:29-63` covers four finished features plus the experimental groups.

## Verification evidence

- `git rev-parse --short HEAD` and `git rev-parse --short origin/main` each returned `3dc4738`. `git diff --stat HEAD` returned no tracked diffs. Initial status on `chore/prune-agent-instructions` included the pre-existing untracked `scripts/ablation/` directory.
- `git ls-tree -r --name-only HEAD -- GLOSSARY.md GLOSSARY-MAP.md docs/adr .claude .codex` returned `GLOSSARY.md` only.
- The `gh api repos/SimianW/butter/branches/main/protection` probe reported admin enforcement enabled, required pull requests with `required_approving_review_count: 0`, and required `check` and `pr-body` contexts. The separate rulesets API returned `[]`.
- `gh repo view SimianW/butter --json visibility --jq .visibility` returned `PUBLIC`. `gh issue list -R SimianW/butter --limit 1 --json number,title,body,labels,comments --jq '.[0]|keys|join(",")'` returned `body,comments,labels,number,title`.
- `gh label list -R SimianW/butter --limit 100 --json name,description` confirmed `wontfix`, `ready-for-agent`, `needs-triage`, `needs-info` and `ready-for-human`, alongside the `wayfinder:` labels.
- `gh version` returned `2.103.3`. `gh issue create --help` included `--parent` and `--blocked-by`. `gh issue edit --help` included `--add-sub-issue`, `--add-blocked-by` and `--add-assignee`.
- `readlink -f ~/.local/share/chatgpt-lab/harness` returned `~/Dev/butter/lab/harness`. `git -C ~/Dev/butter branch --show-current` returned `main`.
- Importing `experimentalCases` via `node --input-type=module` printed `{"base":24,"experimental":24,"states":48,"storeScreenshots":96}` using the 24 base cases from `popup-qa.mjs`.

Source and check reads used `rg`, `nl`, `sed` and `git show HEAD:<file>`. Lab behavior was inventoried from source and fixtures.
