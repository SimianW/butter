# Changelog rules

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
