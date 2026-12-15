# Releasing

Versions follow SemVer pre-release naming: the alpha builds of `X.Y.Z` are `X.Y.Z-alpha`,
`X.Y.Z-alpha.1`, `X.Y.Z-alpha.2`, … Each released build bumps the alpha number; the user decides
when `X.Y.Z` itself moves. A stable `X.Y.Z` after alpha N takes the Chrome `version`
`X.Y.Z.<N+1>`, so Chrome still sees it as newer. `scripts/check-version.py` holds the rest of the
`version` / `version_name` mapping, and `scripts/package.py` the package and test-build rules
(`--test <tag>`, `--dev`).

On a version change, `scripts/check-version.py` (part of `npm run check`) checks that these agree:
`version` and `version_name` in `extension/manifest.json`, README's "Current version" line,
README.zh-CN's "当前版本" line, and the first version heading after `## [Unreleased]` in
`CHANGELOG.md`; the changelog's part is in [Changelog](#changelog).

GitHub tags and releases are `v<version_name>`; alpha builds are marked as prereleases. A release's
notes are its changelog entry without the `##` heading.

Commit messages from before 2026-11-01 use the old version names: 0.0.1-alpha is now 0.1.0-alpha,
0.0.2-alpha is 0.1.0-alpha.1, and 0.0.2-alpha.N is 0.1.0-alpha.N.

## Changelog

`CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), newest build
first. Every PR with a change the user can notice adds its bullet under `## [Unreleased]`, in that
same PR. The PR that changes the version renames that heading to `## [<version_name>] - YYYY-MM-DD`
and leaves a new, empty `## [Unreleased]` above it.

Use these `###` categories, in this order, and only the ones the build has:

| Category | For |
|---|---|
| Added | new features |
| Changed | changes to existing features |
| Fixed | bug fixes |
| Removed | removed features |
| Deprecated | features to be removed later |
| Security | security fixes |
| Performance | speed and resource use |

A problem the build ships with goes last, under `### Known issues`.

Each bullet is one change the user can notice, opening with a past-tense verb ("Added",
"Fixed", "Reduced"); a known issue instead describes the problem. Name what the user sees, keep
the bullet short, and give the measured number for a performance change when there is one. Leave
out changes only developers see (tests, dev build, CI, tooling).

## Before a release: the real-use test

Before the version change of any release, alpha builds included, stop and tell the user it is time
for the real-use test on their MacBook, and wait for its result. Give them the commit to test,
pushed to `origin`, and point them to [real-use-test.md](../lab/real-use-test.md). The lab does not stand
in for this test: it renders in software, on another account, with scripted input.

Release only after the user reports the test passed, or says to release without it. Put the
result in the release PR's body: the commit tested, the steps that failed, and the user's decision
on each.

## Dev build

On Windows and Linux, Alt+Shift+B (the dev build's `save-bug` key) is Chrome's own "focus
bookmarks bar" key, so Chrome does not assign it; set it in `chrome://extensions/shortcuts`.
