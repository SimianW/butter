# Agent notes

Butter is a Chrome extension that keeps long ChatGPT chats fast and adds a question rail, a seek
preview, bookmarks and Ask in branch. `extension/` holds the extension, `test/` the unit tests,
`lab/` the test lab and `scripts/` the packaging and version tooling. Setup and checks:
[docs/development.md](docs/development.md); `npm run check` runs everything CI runs.

## Rules

- Releases: versions, tags, packages and the changelog format are in
  [docs/releasing.md](docs/releasing.md). A PR with a change the user can notice adds its bullet
  under `## [Unreleased]` in `CHANGELOG.md`. Before any release, stop and ask the user to run the
  [real-use test](lab/real-use-test.md).
- The lab runs its harness from the main checkout, so that checkout stays on `main`: never switch
  branches there, even when a brief says to. Work in a worktree, or stop and report.
- This repo is public. Never commit lab outputs (`.log`, `.json`, screenshots, recordings). A
  screenshot or GIF you share shows no account name, chat title, URL or real chat text.
- For a bug, first reproduce it in the lab with Butter and without it (`EXT=` empty, see
  [lab/README.md](lab/README.md)). If it happens without Butter, it is ChatGPT's bug: stop and tell
  the user.
- Write `Closes #N` only when the fix was seen working on real ChatGPT (a live-lab run, or the user
  on a test build); otherwise write `Refs #N`.
- Name things with [GLOSSARY.md](GLOSSARY.md)'s terms, and add a term there when you coin one.
- When the user attaches `butter-diag` files, read
  [Bug files from the dev build](docs/diagnostics/README.md#bug-files-from-the-dev-build) first.
  Popup and card styling follows [design/palette.md](design/palette.md); a test checks it against
  the code.
