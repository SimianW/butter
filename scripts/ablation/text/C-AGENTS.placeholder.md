# Agent notes

## Workflow

- File length: every linted file stays within `maxLines` (500) in `eslint.config.mjs`, which
  `npm run lint` checks. Split a file along a seam rather than raise its cap; the cap rules are in
  [docs/agents/workflow.md](docs/agents/workflow.md).
