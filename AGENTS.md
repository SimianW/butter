# Agent notes

## Agent skills

- Issues: [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md); triage labels:
  [docs/agents/triage-labels.md](docs/agents/triage-labels.md); domain docs:
  [docs/agents/domain.md](docs/agents/domain.md).

## Read first

- Opening, updating or merging a PR, or a `to-spec`, `to-tickets`, `implement` or `implement-spec`
  step: [docs/agents/workflow.md](docs/agents/workflow.md).
- Bugs: [docs/bugfix.md](docs/bugfix.md). Choosing a test seam:
  [docs/agents/seams.md](docs/agents/seams.md). A visible bug or change:
  [docs/agents/recordings.md](docs/agents/recordings.md).
- Setup and test commands: [docs/development.md](docs/development.md). Popup styling:
  [design/palette.md](design/palette.md).
- Lab runs: [lab/README.md](lab/README.md).
- A PR with a change the user can notice: [docs/agents/changelog.md](docs/agents/changelog.md).
  Versions, packages, test builds (`0.1.0.5` names `0.1.0-alpha.5`) and tags:
  [docs/agents/releasing.md](docs/agents/releasing.md).

## Rules

- Every gate review, including a user's "review this PR or branch", runs `review-loop` at the tier
  `python3 scripts/review-tier.py origin/main` prints. Only `implement` and `implement-spec` add a
  `code-review` pass before it.
- The lab runs its harness from the main checkout, so that checkout stays on `main`: never switch
  branches there, even when a brief says to. Work in a worktree, or stop and report.
- Before any visible frontend change, run `mockup-first` and wait for the user to approve.
- Never commit lab outputs (`.log`, `.json`, screenshots, reports); put conclusions in the PR body and upload recordings via [docs/agents/recordings.md](docs/agents/recordings.md).
