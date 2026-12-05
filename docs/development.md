# Development

Each module's, test's and harness script's role, run command and options are in its header
comment: `extension/` holds the extension, `test/` the unit tests, `lab/harness/` the fixture and
live harness scripts and `scripts/` the tooling. `docs/` holds the user docs. Runtime messages,
settings and storage contracts are in [runtime-api.md](runtime-api.md).

## Setup and checks

Run `npm ci`, then `npx playwright install --only-shell chromium` once; `npm run check` also
needs Python 3 and Chromium's OS dependencies (on a clean Linux host, CI's
`npx playwright install --with-deps --only-shell chromium` installs both browser and dependencies).
Extension fixture QA (`popup-qa.mjs`, `runner/chromium.mjs`) launches `channel: 'chromium'` and
needs the full `npx playwright install chromium`. `npm run check` runs every CI check in order;
`npm run format` formats what `format:check` checks. `npm ci` also installs a pre-commit hook
(Prettier on staged files, lint, version check); `git commit --no-verify` skips it.

## Gaps

No live lab fixture answer holds a code block, so the bookmark landing wash on code blocks is
checked in the fixture QA only.
