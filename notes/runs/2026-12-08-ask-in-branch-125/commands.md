# Commands and observed output

Paths for the private transcripts and snap-readable extension are shortened to
`$RAW` and `$EXT`. Lab commands use `B=~/.local/share/chatgpt-lab/bin` and
`OWNER=ask-in-branch-125-stage1`. Private fixture URLs and chat identifiers
are omitted.

## Preparation

| Command | Observed output |
|---|---|
| `cat lab/README.md` and `cat ~/.local/share/chatgpt-lab/README.md` | Both exited 0. The lab handbook requires a performance lock for timings, the send guard, and restore before release. |
| `gh issue view 125 --json body` | Exit 0. Testing Decisions lists the four positions, older-page timing, hidden-tab paging, streaming decision, and post-stream turn key. |
| `git worktree add --track -b t3/feat-125-branch-selected-reply <worktree> origin/t3/feat-125-branch-selected-reply` | `HEAD is now at d1eb8bb0 Reach: a reach belongs to the conversation open when it started (#125, #230 review)` |
| `npm ci` | Exit 0. `added 96 packages, and audited 97 packages`. The install reported one critical audit finding in dependencies. |
| `git archive d1eb8bb extension \| tar -x -C <snap-readable-directory>` followed by `diff -qr extension "$EXT"` | Exit 0, empty comparison output. |
| `git -C ~/Dev/butter branch --show-current` | `main` |
| `git diff --check` and `node --check` on the three edited harness modules | Exit 0, empty output. |
| `npm run check` | Exit 0. Format and lint passed, Node reported `pass 1291`, `fail 0`, Python reported `Ran 235 tests` and `OK`. Version check reported `OK: 0.1.0-alpha.23 / 0.1.0.23; manifest, READMEs, and changelog agree.` |
| `$B/lab-lock status` | Lab 1 free, lab 2 and the shared performance lock held by another task. |
| `$B/lab-lock acquire --lab auto --owner "$OWNER" --wait 1800 --perf --needs-fixture math12` | Interrupted while waiting, exit 143, empty output. The next attempt targeted lab 2 for its longer `hunt18` fixture. |

## Live lab

- `$B/lab-lock acquire --lab 2 --owner "$OWNER" --wait 1800 --perf --needs-fixture hunt18` returned `2`.
- `LAB_ID=2 LAB_EXTENSIONS="$EXT" LAB_FLAGS='' "$B/lab" restart-browser` returned
  `chromium: stopped` and `chromium: started (pid 1662739)`, exit 0.
- The main harness commands used the following variables. Each row supplies its
  fixture, cases and result filename.

```sh
LAB_ID=2 LAB_OWNER="$OWNER" FIXTURE=<fixture> CASES=<cases> \
  BRANCH_PATH='^/backend-api/conversation/new_branch$' OUT="$RAW/<run>.json" \
  node lab/harness/branch-live.mjs
```

| Run | Fixture | Cases | Exit |
|---|---|---|---|
| r01 | `hunt18` | `latest,mounted` | 1 |
| r02 | `hunt18` | `latest,mounted` | 1 |
| r03 | `math12` | `latest,mounted` | 1 |
| r04 | `hunt18` | `latest,mounted` | 1 |
| r05 | `hunt18` | `latest,mounted,unmounted,paged,hidden` | 1 |
| r06 | `hunt18` | `latest,mounted,unmounted,paged,hidden` | 143, interrupted during the repeat to prioritize a retry with native tab visibility |
| r07 | `hunt18` | `paged,hidden` | 0 |
| r08 | `hunt18` | `latest` | 1 |

Before r07, a guarded CDP connection closed the two tabs left open by r06.
It reported `Closed 2 tabs from the interrupted test`.

Each harness verdict line and exit code is recorded in [verdicts.md](verdicts.md).

## Restore and release

```sh
"$B/lab-restore" --lab 2 --owner "$OWNER"
"$B/lab-lock" release --lab 2 --owner "$OWNER"
"$B/lab-lock" status
```

```text
chromium: stopped
chromium: started (pid 1723878)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":1723878,"extensions":[],"flags":[]},"at":"2026-12-09T01:48:59.269Z","ok":true}
lab-restore exit 0
{"lab": 2, "lab_released": true, "perf_released": true}
lab-lock release exit 0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

## Stage 2

`$FEATURE` is the reused `stage1-ask-in-branch-125` worktree. `$MAIN` is
the separate worktree at `07c2e31e`. `$RAW` is the private local results
directory and `$COPIES` is a directory under `~/snap/chromium/common/`.

| Command | Observed output |
|---|---|
| `git -C "$FEATURE" pull --ff-only` | Exit 0, `Already up to date.` |
| `git -C "$FEATURE" rev-parse HEAD origin/main` | `2753c1b2bda38e631fdfb96deb71475b47d0124f` and `07c2e31e4ca8e19cfd7333cdeca91d998f099bfe` |
| `git -C "$MAIN" rev-parse HEAD` | `07c2e31e4ca8e19cfd7333cdeca91d998f099bfe` |
| `git -C ~/Dev/butter branch --show-current` | `main` |
| `git -C "$WT" archive HEAD extension \| tar -x -C "$COPY"`, with each worktree and copy | Both archives exited 0. `diff -qr "$WT/extension" "$COPY/extension"` printed nothing for either copy. |
| `node lab/harness/branch/trace-live.mjs "$COPY/extension"` for both copies | `Added Ask in branch timing probe to the extension copy.` twice, exit 0. Afterward `diff -qr --exclude=manifest.json --exclude=lab-timing.js "$WT/extension" "$COPY/extension"` again printed nothing for both. |
| `node --check` on both generated probe scripts and the three harness modules, `git diff --check` | Exit 0, no output. |
| `node --input-type=module` with a VM stub for the run and adapter | `Probe passed: adapter results and sleep promise retained, state and call events redacted.` |
| `npm run check` | Exit 0. `All matched files use Prettier code style!` ESLint exited 0. `ℹ tests 1291`, `ℹ pass 1291`, `ℹ fail 0`. `Ran 235 tests in 20.121s`, `OK`. `OK: 0.1.0-alpha.23 / 0.1.0.23; manifest, READMEs, and changelog agree.` |

### Live lab commands

```sh
B=~/.local/share/chatgpt-lab/bin
OWNER=ask-in-branch-125-stage2
"$B/lab-lock" acquire --lab 2 --owner "$OWNER" --wait 1800 --perf --needs-fixture hunt18
```

Lock status before acquisition showed lab 2 and the performance lock held
by `ph131-acc3`. Acquisition then printed `2` and exited 0 at
`2026-12-08T21:15:54-05:00`.

The session restarted Chromium on each build change with
`LAB_ID=2 LAB_EXTENSIONS="$COPIES/$BUILD/extension" LAB_FLAGS='' "$B/lab" restart-browser`.
Each restart printed `chromium: stopped`, then the following line.

| Restart | Output | Exit |
|---|---|---:|
| Feature | `chromium: started (pid 1792510)` | 0 |
| Main | `chromium: started (pid 1797334)` | 0 |
| Feature | `chromium: started (pid 1801507)` | 0 |

```sh
LAB_ID=2 LAB_OWNER="$OWNER" FIXTURE=hunt18 CASES="$CASES" \
  BRANCH_PATH='^/backend-api/conversation/new_branch$' OUT="$RAW/$RUN.json" \
  node lab/harness/branch-live.mjs
```

The session wrapped the command in `timeout -k 3s` with the remaining
wall-clock budget minus two minutes for cleanup. No invocation timed out.

| Run | Build | `CASES` | Start (local) | Exit |
|---|---|---|---|---:|
| `s2-01-feature-latest` | Feature | `latest` | 21:15:56 | 1 |
| `s2-02-main-latest` | Main | `latest` | 21:17:40 | 1 |
| `s2-03-feature-earlier` | Feature | `mounted,unmounted` | 21:19:24 | 1 |
| `s2-04-feature-latest` | Feature | `latest` | 21:23:05 | 1 |
| `s2-05-feature-paged` | Feature | `paged` | 21:24:43 | 0 |

[Every harness verdict line and process exit](verdicts.md#stage-2)

### Restore and release

```sh
"$B/lab-restore" --lab 2 --owner "$OWNER"
"$B/lab-lock" release --lab 2 --owner "$OWNER"
"$B/lab-lock" status
```

```text
lab-restore exit 0
restore lab 2: restarting browser (now {"pid":1801507,"extensions":["$COPIES/feature/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 1818144)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":1818144,"extensions":[],"flags":[]},"at":"2026-12-09T02:27:36.417Z","ok":true}
{"lab": 2, "lab_released": true, "perf_released": true}
lab-lock release exit 0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

## Stage 3

`$B` is `~/.local/share/chatgpt-lab/bin`, `$OWNER` is
`ask-in-branch-125-stage3`, and `$COPY` is the disposable snap-readable
extension copy's parent. Commands ran from the reused stage 1 worktree.

| Command | Observed output |
|---|---|
| `git status --porcelain=v1` and `git rev-list --left-right --count HEAD...@{upstream}` | Exit 0, clean status and `0  2` (ahead, behind). |
| `git branch --list t3/feat-125-live-lab` and `git fetch origin` | Exit 0, no output. |
| `git switch -C t3/feat-125-live-lab origin/t3/feat-125-live-lab` | Exit 0, created the local branch and set upstream to `origin/t3/feat-125-live-lab`. |
| `git rev-parse HEAD origin/t3/feat-125-branch-selected-reply` | `9ed3cbc8b947ee31af5ace0ffd5e5c86c52ae8d3` and `65c48db7cd6e950e3d511764e59b9e8340381a9c`. |
| `git diff --exit-code origin/t3/feat-125-branch-selected-reply HEAD -- extension` | Exit 0, no output. |
| `git archive HEAD extension \| tar -x -C "$COPY"` and `diff -qr extension "$COPY/extension"` | Exit 0, no output. |
| `node lab/harness/branch/trace-live.mjs "$COPY/extension"` | Exit 0, `Added Ask in branch timing probe to the extension copy.` |
| `diff -qr --exclude=manifest.json --exclude=lab-timing.js extension "$COPY/extension"` and `node --check "$COPY/extension/branch/lab-timing.js"` | Exit 0, no output. |
| `git -C ~/Dev/butter branch --show-current` | `main` before and after the lab checks. |
| `python3 scripts/review-tier.py origin/t3/feat-125-branch-selected-reply` | `Review tier: 1` for the existing stack diff, which includes four harness modules. The stage 3 patch is report-only. Review-loop was skipped under the self-only brief. |

### Fixture survey

`"$B/lab-lock" acquire --lab 2 --owner "$OWNER" --wait 120 --perf`
returned `2` at `2026-12-09T13:04:26-05:00`. The first
`LAB_ID=2 LAB_EXTENSIONS="$COPY/extension" LAB_FLAGS='' "$B/lab" restart-browser`
printed `chromium: started (pid 110066)`, exit 0. The guarded survey then
exited 1 with `ECONNREFUSED`. `LAB_ID=2 "$B/lab" status` showed all four
services stopped. Chromium logged `Missing X server or $DISPLAY` and
`The platform failed to initialize. Exiting.` Running
`LAB_ID=2 LAB_EXTENSIONS="$COPY/extension" LAB_FLAGS='' "$B/lab" start`
exited 0 and reported Xvfb, Chromium, x11vnc and noVNC running
(PIDs 111264, 111271, 111273 and 111275).

The inline survey ran as
`LAB_ID=N LAB_OWNER="$OWNER" timeout -k 3s 200s node --input-type=module -`
(90 s on lab 1). It checked lock ownership, installed `L.sendGuard`,
then used the harness's `observeBranch` and `replySelector` in fresh
tabs at 1280 × 800. It waited for the first reply and let the page settle
for 2 s. Its first connected attempt on lab 2 exited 1 with
`AssertionError during guarded fixture survey` for all five labels
because it compared the full page path. The repeat compared the chat ID
as the branch harness does and exited 0. Its numeric output is transcribed
below in DOM order. Each triple is normalized text length, matching math
elements and code blocks. All three listed replies per fixture belonged
to the initial mount.

| Lab | Label | Earlier | Earlier | Latest |
|---|---|---|---|---|
| 2 | `math12` | 5641 / 222 / 0 | 9543 / 447 / 0 | 11 / 0 / 0 |
| 2 | `ats12` | 1983 / 93 / 0 | 842 / 42 / 0 | 8 / 0 / 0 |
| 2 | `math9` | 16487 / 290 / 0 | 21069 / 331 / 0 | 19260 / 461 / 0 |
| 2 | `demo-en12` | 7040 / 235 / 0 | 9814 / 351 / 0 | 11783 / 342 / 0 |
| 2 | `hunt18` | 30093 / 11 / 0 | 65327 / 648 / 0 | 36282 / 195 / 0 |

After restoring and releasing lab 2,
`"$B/lab-lock" acquire --lab 1 --owner "$OWNER" --wait 60 --perf --needs-fixture math12`
returned `1` at `2026-12-09T13:06:46-05:00`.
`LAB_ID=1 LAB_EXTENSIONS="$COPY/extension" LAB_FLAGS='' "$B/lab" start`
exited 0 with the four services running (PIDs 116278, 116285, 116287
and 116289). The guarded survey printed
`math12 TimeoutError during guarded fixture survey`, exit 1.

After the first lab 1 restore and release, the same acquisition command
returned `1` again. An inline
`timeout -k 3s 70s node --input-type=module -` connected to lab 1 with
the default extension, installed `L.sendGuard`, classified the current
home tab and navigated a fresh tab to `math12`. It printed the following
and exited 0.

```text
home {"route":"root","replies":0,"composers":1,"loginUi":false}
math12 {"status":200,"route":"exact","replies":0,"composers":1,"loginUi":false}
```

There were zero `branch-live.mjs` invocations, so there are no harness
verdict lines or process exits for the two branch cases.

### Cleanup

Each cleanup ran `"$B/lab-restore" --lab N --owner "$OWNER"` before
`"$B/lab-lock" release --lab N --owner "$OWNER"`. Private URLs are
redacted.

| Lab | Restore output | Restore exit | Release output (exit 0) |
|---|---|---:|---|
| 2 | `chromium: stopped`, `chromium: started (pid 115484)`, one home tab, empty composer, `extensions: []`, `ok: true`, at `18:06:38.816Z` | 0 | `{"lab": 2, "lab_released": true, "perf_released": true}` |
| 1 | `chromium: stopped`, `chromium: started (pid 117418)`, one tab, empty composer, default `butter-blank-head` extension, `ok: false`, at `18:07:17.203Z` | 3 | `{"lab": 1, "lab_released": true, "perf_released": true}` |
| 1 retry | `restarted: false`, one tab, empty composer, default `butter-blank-head` extension, `ok: false`, at `18:07:56.123Z` | 3 | `{"lab": 1, "lab_released": true, "perf_released": true}` |

`"$B/lab-lock" status` exited 0 after each release and printed

```text
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

A read-only CDP target check after cleanup exited 0 and printed

```text
{"lab":1,"pages":1,"home":"root","defaults":true}
{"lab":2,"pages":1,"home":"exact","defaults":true}
```

`git diff --check` exited 0 with empty output. The final patch touched
only `report.md` and `commands.md` in this run directory. The added lines
contained zero private chat URLs or lab endpoints.
