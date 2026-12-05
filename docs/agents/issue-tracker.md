# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues in `SimianW/butter`; use the `gh` CLI. "Publish
to the issue tracker" means create an issue; "fetch the relevant ticket" means
`gh issue view <n> --json number,title,body,labels,comments`.

File issues only into the user's own repo, never into `mattpocock/skills`. In a fork, `gh` can
default to the upstream parent, so before the first `gh issue create` of a session, check the
target with `gh repo view --json nameWithOwner` and confirm it with the user if it is not their
repo.

## Links between issues

- **Sub-issue:** `gh issue create --parent <parent>` or `gh issue edit <parent> --add-sub-issue
  <child>`. Without sub-issues, put `Part of #<parent>` at the top of the child body.
- **Blocking:** GitHub's native issue dependencies, `gh issue create --blocked-by <n>,<n>` or
  `gh issue edit <child> --add-blocked-by <blocker>`. The REST endpoints take the numeric
  **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`), not the `#number` or
  `node_id`. Without dependencies, put `Blocked by: #<n>, #<n>` at the top of the child body. A
  ticket is unblocked when every blocker is closed.
- **Open blockers:** `gh api repos/<owner>/<repo>/issues/<n> --jq
  .issue_dependencies_summary.blocked_by` (0 means startable). `gh issue view --json blockedBy`
  also lists closed blockers.
- **Close:** post the explanation with `gh issue comment`, then `gh issue close`. On an
  already-closed issue, `gh issue close --comment` drops the comment and still exits 0.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

GitHub shares one number space across issues and PRs, so a bare `#42` may be either: resolve with
`gh pr view 42` and fall back to `gh issue view 42`.

## Wayfinding operations

For `/wayfinder`: without sub-issues, add each child to a task list in the map body as well as the
`Part of #<map>` line. The **frontier** is the map's open children with no open blocker and no
assignee; the first in map order wins. **Claim** with `gh issue edit <n> --add-assignee @me` as
the session's first write.
