# Agent notes

## Rules

- Every gate review, including a user's "review this PR or branch", runs `review-loop` at the tier
  `python3 scripts/review-tier.py origin/main` prints. Only `implement` and `implement-spec` add a
  `code-review` pass before it.
- The lab runs its harness from the main checkout, so that checkout stays on `main`: never switch
  branches there, even when a brief says to. Work in a worktree, or stop and report.
