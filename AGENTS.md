# Agent notes

Butter is a Chrome extension that adds a question rail, bookmarks, Ask in branch, the selection pill
and keyboard commands to ChatGPT, and makes long answers stream with less page lag. `extension/`
holds the extension, `test/` the unit tests, `lab/` the test lab and `scripts/` the packaging and
version tooling. Setup and checks: [docs/development.md](docs/development.md); `npm run check` runs
everything CI runs.

## Rules

- Releases: versions, tags, packages and the changelog format are in
  [docs/releasing.md](docs/releasing.md). A PR with a change the user can notice adds its bullet
  under `## [Unreleased]` in `CHANGELOG.md`. Before any release, stop and ask the user to run the
  [real-use test](lab/real-use-test.md).
- The lab runs its harness from the main checkout, so that checkout stays on `main`: never switch
  branches there, even when a brief says to. Work in a worktree, or stop and report.
- This repo is public. Never commit lab outputs (`.log`, `.json`, screenshots, recordings). A
  screenshot or GIF you share shows no account name, chat title, URL or real chat text.
- Butter fixes the bugs it causes. It also keeps its own features working when a ChatGPT change
  breaks them: the question rail, bookmarks, Ask in branch, the selection pill and the keyboard
  commands. It does not fix ChatGPT. For a bug, first reproduce it in the lab with Butter and
  without it (`EXT=` empty, see [lab/README.md](lab/README.md)). If it happens without Butter, it
  is ChatGPT's bug: say so on the issue, label it `wontfix`, close it and tell the user.
- The Smoother streaming speed-ups are best effort. Each one does nothing when the thing it looks
  for is missing from ChatGPT's page. When a ChatGPT update makes one stop matching, accept the
  loss and do not study the new page to win it back. Fix a speed-up only when it breaks the page,
  such as missing text, a broken layout, lost input, or a view jump that ChatGPT does not have
  without Butter. Remove a speed-up that no longer matches. A new speed-up must also do nothing
  when its target is missing.
- Write `Closes #N` only when the fix was seen working on real ChatGPT (a live-lab run, or the user
  on a test build); otherwise write `Refs #N`.
- Name things with [GLOSSARY.md](GLOSSARY.md)'s terms, and add a term there when you coin one.
- When the user attaches `butter-diag` files, read
  [Bug files from the dev build](docs/diagnostics/README.md#bug-files-from-the-dev-build) first.
  Popup and card styling follows [design/palette.md](design/palette.md); a test checks it against
  the code.
