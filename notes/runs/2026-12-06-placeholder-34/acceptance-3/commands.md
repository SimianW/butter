# Acceptance-3 stage 1 command log

Times are UTC. The harness ran from the lab's main checkout. The per-run logs contain stripped harness output. Raw captures stay local.

```sh
cd ~/Dev/butter
R=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
W="$R/acceptance-3-private"
E=~/snap/chromium/common/ph131/acceptance-3
T=~/Dev/butter-wt-acc3
P=notes/runs/2026-12-06-placeholder-34/acceptance-3
O="$T/$P"
git fetch origin
git status --porcelain=v1
git branch --show-current
git rev-parse HEAD origin/main origin/t3/stream-block-placeholder-height
git diff --exit-code 1ca7216 origin/main -- lab/harness
git show origin/t3/stream-block-placeholder-height:notes/runs/2026-12-06-placeholder-34/acceptance-2/report.md
git show origin/t3/stream-block-placeholder-height:notes/runs/2026-12-06-placeholder-34/acceptance-2/commands.md
umask 077
mkdir "$W"
git worktree add --detach "$T" origin/t3/stream-block-placeholder-height
mkdir -p "$O" "$E"/{main,fixed34}/butter
git archive 1ca7216 extension | tar -x -C "$E/main/butter"
git archive 493c2f5 extension | tar -x -C "$E/fixed34/butter"
cp "$R/acceptance-2-private/"{run.sh,clock-command.sh,clock-lines.py} "$W/"
bash -n "$W/run.sh"
bash -n "$W/clock-command.sh"
bash "$W/run.sh" > "$W/sequence.log" 2>&1
```

Fetch, clean-tree status, harness diff, archive extraction and shell syntax checks exited 0 with no output. The checkout and refs are recorded again in the sequence output. The two `git show` commands printed the prior [report](../acceptance-2/report.md) and [command log](../acceptance-2/commands.md). The worktree command printed the following.

```text
Preparing worktree (detached HEAD 493c2f54)
HEAD is now at 493c2f54 Veil activation tests (#131): the first-frame helper records the blocks that rendered, as the branch's gain check needs since the merge
```

The copied runner was trimmed to three reader pairs. It verified the build trees against fresh archives, then checked the only code delta after stripping comments. After acquiring one lab and performance lock it started the acceptance-2 load sampler and waited 20 seconds for the idle baseline. It stopped after six attempts or at the 35-minute stage limit, with a 600-second timeout per replay and a shorter cap if the remaining stage budget required it.

## Sequence output

```text
[2026-12-09T00:05:31.361Z] start git status --short
[2026-12-09T00:05:31.390Z] exit=0
[2026-12-09T00:05:31.391Z] start git branch --show-current
main
[2026-12-09T00:05:31.414Z] exit=0
[2026-12-09T00:05:31.415Z] start git rev-parse HEAD origin/main origin/t3/stream-block-placeholder-height
1ca72166927eb011f9dee60102268d3578e67707
1ca72166927eb011f9dee60102268d3578e67707
493c2f540c1c63a140329f6b7797fb518115fbf3
[2026-12-09T00:05:31.438Z] exit=0
[2026-12-09T00:05:31.439Z] start git diff --exit-code 1ca7216 origin/main -- lab/harness
[2026-12-09T00:05:31.462Z] exit=0
[2026-12-09T00:05:31.463Z] start git diff --exit-code 1ca7216 HEAD -- lab/harness
[2026-12-09T00:05:31.486Z] exit=0
[2026-12-09T00:05:31.488Z] start git diff --exit-code ca05c88 HEAD -- lab/harness
[2026-12-09T00:05:31.511Z] exit=0
[2026-12-09T00:05:31.512Z] start verify_extension 1ca7216 main
Complete extension tree matches 1ca7216.
[2026-12-09T00:05:31.547Z] exit=0
[2026-12-09T00:05:31.548Z] start verify_extension 493c2f5 fixed34
Complete extension tree matches 493c2f5.
[2026-12-09T00:05:31.584Z] exit=0
[2026-12-09T00:05:31.585Z] start diff -qr ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/seek/layout-cache-main.js and ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/seek/layout-cache-main.js differ
Files ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/containment.css differ
Files ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/offscreen.js and ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/offscreen.js differ
[2026-12-09T00:05:31.608Z] exit=1
[2026-12-09T00:05:31.610Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/seek/layout-cache-main.js ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/seek/layout-cache-main.js
--- ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/seek/layout-cache-main.js	2026-12-06 19:48:32.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/seek/layout-cache-main.js	2026-12-08 18:55:54.000000000 -0500
@@ -219,7 +219,7 @@
   };
   const boxless = (el) => !!el.getClientRects && el.getClientRects().length === 0;
   // A block skipped by the streaming rule before it ever rendered is only its placeholder size
-  // (contain-intrinsic-size 120px: a display formula read as 152 px). stream/offscreen.js marks a
+  // (contain-intrinsic-size 34px: a display formula reads as 66 px). stream/offscreen.js marks a
   // block data-butter-seen only once it has rendered at its real size; until then, a block it held
   // back (data-butter-unrendered) stays skipped after the answer completes.
   const placeholder = (b, t) => {
[2026-12-09T00:05:31.632Z] exit=1
[2026-12-09T00:05:31.634Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/containment.css
--- ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/containment.css	2026-12-06 19:48:32.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/containment.css	2026-12-08 18:55:54.000000000 -0500
@@ -27,6 +27,13 @@
   contain-intrinsic-size: auto 1500px;
   overflow-clip-margin: 8px;
 }
+/* An answer block skipped before it ever rendered keeps this placeholder until it comes into view,
+   and it sizes the content box: a display formula (32px of padding) is held at 66px. 34px is near
+   the median real block's content height (26px) with that padding counted, and no surveyed block
+   has a content height of 34px, so the veil's height watch (stream/offscreen.js) still sees a held
+   block's height change when it renders. A fixed value rather than one sized from the answer's
+   rendered blocks, which came out further off and was not repeatable
+   (notes/runs/2026-11-30-placeholder-height/report.md). */
 html:not([data-butter-off~='cv'])
   [data-markdown-text-style='assistant-message']
   > :not([data-dil-source-message-id]):not([data-wide-block]):not([class*='TableFrame-']),
@@ -34,7 +41,7 @@
   [data-markdown-text-style='assistant-message']
   [data-butter-dil-root]
   > :not([data-wide-block]):not([class*='TableFrame-']) {
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
 }
 html:not([data-butter-off~="cv"]) [data-turn-key][data-butter-seen],
 html:not([data-butter-off~="cv"]) [data-markdown-text-style="assistant-message"] > [data-butter-seen]:not([data-dil-source-message-id]):not([data-wide-block]):not([class*="TableFrame-"]),
[2026-12-09T00:05:31.656Z] exit=1
[2026-12-09T00:05:31.658Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/offscreen.js ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/offscreen.js
--- ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/offscreen.js	2026-12-06 19:48:32.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/offscreen.js	2026-12-08 18:55:54.000000000 -0500
@@ -6,7 +6,7 @@
 // blocks progressively, so late blocks would be skipped before they were ever measured.)
 // Blocks of an answer still streaming are skipped before they are marked (containment.css). ChatGPT
 // does not scroll with the stream, so most of a long answer arrives below the fold and is skipped
-// before it ever renders: its size is then only the 120px placeholder. Such a block is not marked;
+// before it ever renders: its size is then only the 34px placeholder. Such a block is not marked;
 // at the flush it gets data-butter-unrendered instead, which keeps it skipped after the answer
 // completes (containment.css). It is marked once it has rendered, when it comes into view.
 // The attribute must be in place before completion: ChatGPT lays out every block that is no longer
[2026-12-09T00:05:31.680Z] exit=1
[2026-12-09T00:05:31.681Z] start python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/verify-delta.py ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension
The two JavaScript changes are line comments. The only CSS change outside comments is auto 120px to auto 34px.
[2026-12-09T00:05:31.724Z] exit=0
[2026-12-09T00:05:31.725Z] start sha256sum ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/containment.css
88bb1141889f53f7e67ea19eb3ceacf1d30f3fda58180c50e4d5908b315e39c9  ~/snap/chromium/common/ph131/acceptance-3/main/butter/extension/stream/containment.css
7170e976450bcfee6ede0fd743a5ba9af85874a9044f7452ca8f5778ff56f490  ~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension/stream/containment.css
[2026-12-09T00:05:31.748Z] exit=0
[2026-12-09T00:05:31.750Z] start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner ph131-acc3 --wait 1800 --perf --needs-fixture ats12
2
[2026-12-09T00:07:12.853Z] exit=0
[2026-12-09T00:07:12.857Z] 35-minute wall-clock budget started at 2026-12-09T00:07:12.854Z
[2026-12-09T00:07:12.858Z] start python3 -u "$R/stream-cause-private/load.py" "$LAB_ID" "$W" > "$W/load.jsonl"
[2026-12-09T00:07:12.859Z] start sleep 20 (idle baseline)
[2026-12-09T00:07:32.862Z] start main-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3/main/butter/extension LABEL=main-reader-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-1.raw.log 2>&1
[2026-12-09T00:12:03.295Z] exit=0 main-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":359,"blockingMs":29280.9,"longestMs":980.7}, after {"frames":1,"blockingMs":5.6,"longestMs":355.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-1: 0 FAILs
[2026-12-09T00:12:03.335Z] start fixed34-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension LABEL=fixed34-reader-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-1.raw.log 2>&1
[2026-12-09T00:16:35.172Z] exit=0 fixed34-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":349,"blockingMs":29626.2,"longestMs":925.9}, after {"frames":2,"blockingMs":0,"longestMs":343}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-1: 0 FAILs
[2026-12-09T00:16:35.210Z] start fixed34-reader-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension LABEL=fixed34-reader-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-2.raw.log 2>&1
[2026-12-09T00:21:06.462Z] exit=0 fixed34-reader-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":361,"blockingMs":28122,"longestMs":953.8}, after {"frames":1,"blockingMs":0,"longestMs":329}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-2: 0 FAILs
[2026-12-09T00:21:06.500Z] start main-reader-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3/main/butter/extension LABEL=main-reader-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-2.raw.log 2>&1
[2026-12-09T00:25:35.997Z] exit=0 main-reader-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":355,"blockingMs":28827.7,"longestMs":759.7}, after {"frames":1,"blockingMs":11.5,"longestMs":387.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-2: 0 FAILs
[2026-12-09T00:25:36.035Z] start main-reader-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3/main/butter/extension LABEL=main-reader-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/main-reader-3.raw.log 2>&1
[2026-12-09T00:30:06.236Z] exit=0 main-reader-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":348,"blockingMs":28471.4,"longestMs":784.6}, after {"frames":2,"blockingMs":0,"longestMs":315.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-3: 0 FAILs
[2026-12-09T00:30:06.276Z] start fixed34-reader-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension LABEL=fixed34-reader-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/fixed34-reader-3.raw.log 2>&1
[2026-12-09T00:34:40.098Z] exit=0 fixed34-reader-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":358,"blockingMs":29124.3,"longestMs":947}, after {"frames":2,"blockingMs":0,"longestMs":202.7}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-3: 0 FAILs
[2026-12-09T00:34:40.138Z] start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-acc3
restore lab 2: restarting browser (now {"pid":1539435,"extensions":["~/snap/chromium/common/ph131/acceptance-3/fixed34/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 1550742)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":1550742,"extensions":[],"flags":[]},"at":"2026-12-09T00:34:50.732Z","ok":true}
[2026-12-09T00:34:50.769Z] exit=0
[2026-12-09T00:34:50.771Z] start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-acc3
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-09T00:34:50.845Z] exit=0
[2026-12-09T00:34:50.846Z] lock held for 1658 seconds
[2026-12-09T00:34:50.848Z] start kill -TERM <sampler-pid>; wait <sampler-pid>
[2026-12-09T00:34:50.850Z] exit=143 load sampler
[2026-12-09T00:34:50.852Z] start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-09T00:34:50.926Z] exit=0
[2026-12-09T00:34:50.927Z] exit=0 sequence
```

## Report generation

```sh
python3 "$W/analyze.py" > "$W/stage-1.md"
cp "$W/stage-1.md" "$O/stage-1.md"
```

The summarizer reused acceptance-2's reader extraction, verdicts, timing and host load calculations. A check against the six historical reader captures reproduced acceptance-2's medians and timing gaps. The current report generation exited 0 and wrote the [reader tables, verdicts and comparison](stage-1.md).

The privacy scan used `rg -qi` on the delivery folder for URLs, absolute home paths, UUIDs, project and extension IDs, and email addresses. It exited 1 with no matches.

## Post-run checkout check

The shared checkout was fast-forwarded while the lock command was waiting. These commands ran from `~/Dev/butter` after restore and release.

```text
$ git status --short --branch
## main...origin/main
$ git rev-parse HEAD origin/main
ae57350da8c708da409ad67c98fb3cf99017ea3e
ae57350da8c708da409ad67c98fb3cf99017ea3e
$ git diff --exit-code 1ca7216 origin/main -- lab/harness
$ git diff --exit-code 1ca7216 HEAD -- lab/harness package.json package-lock.json
$ git reflog -1 --date=iso-strict main
ae57350d main@{2026-12-08T19:06:45-05:00}: pull --ff-only: Fast-forward
```

Both diff commands exited 0 with no output. The lock listing printed at the end of the sequence showed lab 2 and the performance lock free. The next listing showed lab 2 held by `fix221` and the performance lock still free.

## Stage 1 rerun after #216 and #230

```sh
cd ~/Dev/butter
R=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
V="$R/acceptance-3-private"
W="$V/stage1b"
T=~/Dev/butter-wt-acc3b
P=notes/runs/2026-12-06-placeholder-34/acceptance-3
O="$T/$P"
E=~/snap/chromium/common/ph131/acceptance-3b
umask 077
mkdir "$W"
cp "$V/"{run.sh,clock-command.sh,clock-lines.py,verify-delta.py,analyze.py} "$W/"
bash -n "$W/run.sh"
bash -n "$W/clock-command.sh"
bash "$W/run.sh" > "$W/sequence.log" 2>&1
git worktree add --detach "$T" origin/t3/stream-block-placeholder-height
```

The copied runner uses the new pinned builds and a private output directory. It makes each unpacked build with `git archive "$ref" extension | tar -x -C "$E/$build/butter"`. The archive verification repeats the archive in a fresh temporary directory and runs `diff -qr` between that archive and the unpacked build. The summarizer keeps the existing extraction, timing and load calculations and reports the two veil checks and held counts.

The setup, copy and shell syntax checks exited 0 with no output. The separate report worktree was created from the PR head.

```text
Preparing worktree (detached HEAD 1acf95e4)
HEAD is now at 1acf95e4 Merge origin/main (#230) into t3/stream-block-placeholder-height (#131)
```

### Rerun sequence output

```text
[2026-12-09T00:51:33.151Z] start git fetch origin
[2026-12-09T00:51:33.423Z] exit=0
[2026-12-09T00:51:33.424Z] start git status --short
[2026-12-09T00:51:33.451Z] exit=0
[2026-12-09T00:51:33.452Z] start git branch --show-current
main
[2026-12-09T00:51:33.475Z] exit=0
[2026-12-09T00:51:33.476Z] start git merge --ff-only origin/main
Already up to date.
[2026-12-09T00:51:33.499Z] exit=0
[2026-12-09T00:51:33.500Z] start git rev-parse HEAD origin/main origin/t3/stream-block-placeholder-height
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
1acf95e460017ac1217667f33d393f8ccba6957b
[2026-12-09T00:51:33.524Z] exit=0
[2026-12-09T00:51:33.525Z] start git diff --exit-code 1ca7216 HEAD -- lab/harness
[2026-12-09T00:51:33.548Z] exit=0
[2026-12-09T00:51:33.551Z] start archive_extension 07c2e31 main
[2026-12-09T00:51:33.581Z] exit=0
[2026-12-09T00:51:33.582Z] start archive_extension 1acf95e fixed34
[2026-12-09T00:51:33.613Z] exit=0
[2026-12-09T00:51:33.614Z] start verify_extension 07c2e31 main
Complete extension tree matches 07c2e31.
[2026-12-09T00:51:33.648Z] exit=0
[2026-12-09T00:51:33.650Z] start verify_extension 1acf95e fixed34
Complete extension tree matches 1acf95e.
[2026-12-09T00:51:33.684Z] exit=0
[2026-12-09T00:51:33.686Z] start diff -qr ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js differ
[2026-12-09T00:51:33.709Z] exit=1
[2026-12-09T00:51:33.711Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js	2026-12-08 19:46:57.000000000 -0500
@@ -218,8 +218,8 @@
     return top === Infinity ? r : { top, left, width: right - left, height: bottom - top };
   };
   const boxless = (el) => !!el.getClientRects && el.getClientRects().length === 0;
-  // A block skipped by the streaming rule before it ever rendered is its placeholder size (120px:
-  // a display formula read as 152 px) until stream/offscreen.js marks it data-butter-seen; one held
+  // A block skipped by the streaming rule before it ever rendered is its placeholder size (34px:
+  // a display formula reads as 66 px) until stream/offscreen.js marks it data-butter-seen; one held
   // back (data-butter-unrendered) stays so. A restored one is real only if `sized`, in its layout.
   const placeholder = (b, sized) => {
     if (!skipped.has(b) || b.hasAttribute?.('data-butter-seen')) return false;
[2026-12-09T00:51:33.733Z] exit=1
[2026-12-09T00:51:33.734Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css	2026-12-08 19:46:57.000000000 -0500
@@ -27,6 +27,13 @@
   contain-intrinsic-size: auto 1500px;
   overflow-clip-margin: 8px;
 }
+/* An answer block skipped before it ever rendered keeps this placeholder until it comes into view,
+   and it sizes the content box: a display formula (32px of padding) is held at 66px. 34px is near
+   the median real block's content height (26px) with that padding counted, and no surveyed block
+   has a content height of 34px, so the veil's height watch (stream/offscreen.js) still sees a held
+   block's height change when it renders. A fixed value rather than one sized from the answer's
+   rendered blocks, which came out further off and was not repeatable
+   (notes/runs/2026-11-30-placeholder-height/report.md). */
 html:not([data-butter-off~='cv'])
   [data-markdown-text-style='assistant-message']
   > :not([data-dil-source-message-id]):not([data-wide-block]):not([class*='TableFrame-']),
@@ -34,7 +41,7 @@
   [data-markdown-text-style='assistant-message']
   [data-butter-dil-root]
   > :not([data-wide-block]):not([class*='TableFrame-']) {
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
 }
 html:not([data-butter-off~="cv"]) [data-turn-key][data-butter-seen],
 html:not([data-butter-off~="cv"]) [data-markdown-text-style="assistant-message"] > [data-butter-seen]:not([data-dil-source-message-id]):not([data-wide-block]):not([class*="TableFrame-"]),
[2026-12-09T00:51:33.756Z] exit=1
[2026-12-09T00:51:33.758Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js	2026-12-08 19:46:57.000000000 -0500
@@ -6,7 +6,7 @@
 // blocks progressively, so late blocks would be skipped before they were ever measured.)
 // Blocks of an answer still streaming are skipped before they are marked (containment.css). ChatGPT
 // does not scroll with the stream, so most of a long answer arrives below the fold and is skipped
-// before it ever renders: its size is then only the 120px placeholder. Such a block is not marked;
+// before it ever renders: its size is then only the 34px placeholder. Such a block is not marked;
 // at the flush it gets data-butter-unrendered instead, which keeps it skipped after the answer
 // completes (containment.css). It is marked once it has rendered, when it comes into view.
 // The attribute must be in place before completion: ChatGPT lays out every block that is no longer
[2026-12-09T00:51:33.779Z] exit=1
[2026-12-09T00:51:33.781Z] start python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/verify-delta.py ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
The two JavaScript changes are line comments. The only CSS change outside comments is auto 120px to auto 34px.
[2026-12-09T00:51:33.823Z] exit=0
[2026-12-09T00:51:33.824Z] start sha256sum ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
88bb1141889f53f7e67ea19eb3ceacf1d30f3fda58180c50e4d5908b315e39c9  ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css
7170e976450bcfee6ede0fd743a5ba9af85874a9044f7452ca8f5778ff56f490  ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
[2026-12-09T00:51:33.849Z] exit=0
[2026-12-09T00:51:33.850Z] start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner ph131-acc3 --wait 1800 --perf --needs-fixture ats12
2
[2026-12-09T00:51:33.926Z] exit=0
[2026-12-09T00:51:33.930Z] 35-minute wall-clock budget started at 2026-12-09T00:51:33.927Z
[2026-12-09T00:51:33.931Z] start python3 -u "$R/stream-cause-private/load.py" "$LAB_ID" "$W" > "$W/load.jsonl"
[2026-12-09T00:51:33.932Z] start sleep 20 (idle baseline)
[2026-12-09T00:51:53.935Z] start main-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension LABEL=main-reader-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-1.raw.log 2>&1
[2026-12-09T00:57:15.075Z] exit=0 main-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":344,"blockingMs":28878.8,"longestMs":924.7}, after {"frames":2,"blockingMs":0,"longestMs":337.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-1: 0 FAILs
[2026-12-09T00:57:15.114Z] start fixed34-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension LABEL=fixed34-reader-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-1.raw.log 2>&1
[2026-12-09T01:01:48.834Z] exit=0 fixed34-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":365,"blockingMs":28503.4,"longestMs":773.5}, after {"frames":3,"blockingMs":0,"longestMs":322.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-1: 0 FAILs
[2026-12-09T01:01:48.877Z] start fixed34-reader-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension LABEL=fixed34-reader-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-2.raw.log 2>&1
[2026-12-09T01:06:20.496Z] exit=0 fixed34-reader-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":352,"blockingMs":28024.5,"longestMs":754.7}, after {"frames":2,"blockingMs":0,"longestMs":341.3}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-2: 0 FAILs
[2026-12-09T01:06:20.535Z] start main-reader-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension LABEL=main-reader-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-2.raw.log 2>&1
[2026-12-09T01:10:50.044Z] exit=0 main-reader-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":352,"blockingMs":28618.2,"longestMs":781.3}, after {"frames":3,"blockingMs":15.8,"longestMs":347.3}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-2: 0 FAILs
[2026-12-09T01:10:50.085Z] start main-reader-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension LABEL=main-reader-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/main-reader-3.raw.log 2>&1
[2026-12-09T01:15:27.103Z] exit=0 main-reader-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":347,"blockingMs":29074,"longestMs":762.6}, after {"frames":1,"blockingMs":0,"longestMs":337.6}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-3: 0 FAILs
[2026-12-09T01:15:27.142Z] start fixed34-reader-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension LABEL=fixed34-reader-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage1b/fixed34-reader-3.raw.log 2>&1
[2026-12-09T01:20:02.097Z] exit=0 fixed34-reader-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":346,"blockingMs":28982.3,"longestMs":828.7}, after {"frames":2,"blockingMs":0,"longestMs":312.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-3: 0 FAILs
[2026-12-09T01:20:02.144Z] start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-acc3
restore lab 2: restarting browser (now {"pid":1647758,"extensions":["~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 1661724)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":1661724,"extensions":[],"flags":[]},"at":"2026-12-09T01:20:12.648Z","ok":true}
[2026-12-09T01:20:12.687Z] exit=0
[2026-12-09T01:20:12.688Z] start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-acc3
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-09T01:20:12.774Z] exit=0
[2026-12-09T01:20:12.775Z] lock held for 1719 seconds
[2026-12-09T01:20:12.777Z] start kill -TERM <sampler-pid>; wait <sampler-pid>
[2026-12-09T01:20:12.780Z] exit=143 load sampler
[2026-12-09T01:20:12.784Z] start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-09T01:20:12.860Z] exit=0
[2026-12-09T01:20:12.862Z] exit=0 sequence
```

### Rerun report generation

```sh
python3 -m py_compile "$W/analyze.py"
bash "$W/assemble.sh"
```

The first assembly exited 1 because the summarizer read the cleanup exit records as reader records. The summary input was narrowed to reader exit files. The first diff check found a blank line at the end of the report, which was removed. The syntax check and final summarizer exited 0. The summarizer wrote the [rerun tables and verdicts](stage-1.md). The report includes the original stage 1 medians and uses acceptance-2's previously measured native height.

The privacy scan used `rg -qi` on the delivery folder for URLs, absolute home paths, UUIDs, project and extension IDs, and email addresses. It exited 1 with no matches.

## Stage 2

```sh
cd ~/Dev/butter
R=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
V="$R/acceptance-3-private"
W="$V/stage2"
T=~/Dev/butter-wt-acc3-stage2
P=notes/runs/2026-12-06-placeholder-34/acceptance-3
umask 077
mkdir "$W"
cp "$V/stage1b/"{clock-command.sh,clock-lines.py,verify-delta.py} "$W/"
bash -n "$W/run.sh"
bash -n "$W/clock-command.sh"
bash "$W/run.sh" > "$W/sequence.log" 2>&1
git worktree add --detach "$T" origin/t3/stream-block-placeholder-height
```

The stage 1 rerun script was adapted to use the existing unpacked builds and the acceptance-2 direct-drag environment. Archive verification extracted each pinned extension into a fresh temporary directory and ran `diff -qr` against the unpacked build. The runner started the existing load sampler after acquiring the lab and performance locks, waited 20 seconds for an idle baseline and ran three pairs in the order below. Each replay had a 600-second timeout capped by the remaining 35-minute stage budget.

The setup and syntax checks exited 0 with no output. The separate worktree command printed the following.

```text
Preparing worktree (detached HEAD c161cefe)
HEAD is now at c161cefe Lab (#131): acceptance-3 stage 1 rerun on main 07c2e31 vs 34 px 1acf95e
```

### Stage 2 sequence output

```text
[2026-12-09T01:22:20.745Z] start git fetch origin
[2026-12-09T01:22:21.017Z] exit=0
[2026-12-09T01:22:21.019Z] start git status --short
[2026-12-09T01:22:21.052Z] exit=0
[2026-12-09T01:22:21.053Z] start git branch --show-current
main
[2026-12-09T01:22:21.078Z] exit=0
[2026-12-09T01:22:21.079Z] start git merge --ff-only origin/main
Already up to date.
[2026-12-09T01:22:21.104Z] exit=0
[2026-12-09T01:22:21.105Z] start git rev-parse HEAD origin/main origin/t3/stream-block-placeholder-height
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
c161cefed26374f43b21ad68304da8535f045f0e
[2026-12-09T01:22:21.130Z] exit=0
[2026-12-09T01:22:21.131Z] start git diff --exit-code 1ca7216 HEAD -- lab/harness
[2026-12-09T01:22:21.155Z] exit=0
[2026-12-09T01:22:21.157Z] start verify_extension 07c2e31 main
Complete extension tree matches 07c2e31.
[2026-12-09T01:22:21.197Z] exit=0
[2026-12-09T01:22:21.199Z] start verify_extension 1acf95e fixed34
Complete extension tree matches 1acf95e.
[2026-12-09T01:22:21.236Z] exit=0
[2026-12-09T01:22:21.237Z] start diff -qr ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js differ
[2026-12-09T01:22:21.261Z] exit=1
[2026-12-09T01:22:21.263Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js	2026-12-08 19:46:57.000000000 -0500
@@ -218,8 +218,8 @@
     return top === Infinity ? r : { top, left, width: right - left, height: bottom - top };
   };
   const boxless = (el) => !!el.getClientRects && el.getClientRects().length === 0;
-  // A block skipped by the streaming rule before it ever rendered is its placeholder size (120px:
-  // a display formula read as 152 px) until stream/offscreen.js marks it data-butter-seen; one held
+  // A block skipped by the streaming rule before it ever rendered is its placeholder size (34px:
+  // a display formula reads as 66 px) until stream/offscreen.js marks it data-butter-seen; one held
   // back (data-butter-unrendered) stays so. A restored one is real only if `sized`, in its layout.
   const placeholder = (b, sized) => {
     if (!skipped.has(b) || b.hasAttribute?.('data-butter-seen')) return false;
[2026-12-09T01:22:21.285Z] exit=1
[2026-12-09T01:22:21.287Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css	2026-12-08 19:46:57.000000000 -0500
@@ -27,6 +27,13 @@
   contain-intrinsic-size: auto 1500px;
   overflow-clip-margin: 8px;
 }
+/* An answer block skipped before it ever rendered keeps this placeholder until it comes into view,
+   and it sizes the content box: a display formula (32px of padding) is held at 66px. 34px is near
+   the median real block's content height (26px) with that padding counted, and no surveyed block
+   has a content height of 34px, so the veil's height watch (stream/offscreen.js) still sees a held
+   block's height change when it renders. A fixed value rather than one sized from the answer's
+   rendered blocks, which came out further off and was not repeatable
+   (notes/runs/2026-11-30-placeholder-height/report.md). */
 html:not([data-butter-off~='cv'])
   [data-markdown-text-style='assistant-message']
   > :not([data-dil-source-message-id]):not([data-wide-block]):not([class*='TableFrame-']),
@@ -34,7 +41,7 @@
   [data-markdown-text-style='assistant-message']
   [data-butter-dil-root]
   > :not([data-wide-block]):not([class*='TableFrame-']) {
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
 }
 html:not([data-butter-off~="cv"]) [data-turn-key][data-butter-seen],
 html:not([data-butter-off~="cv"]) [data-markdown-text-style="assistant-message"] > [data-butter-seen]:not([data-dil-source-message-id]):not([data-wide-block]):not([class*="TableFrame-"]),
[2026-12-09T01:22:21.309Z] exit=1
[2026-12-09T01:22:21.311Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js	2026-12-08 19:46:57.000000000 -0500
@@ -6,7 +6,7 @@
 // blocks progressively, so late blocks would be skipped before they were ever measured.)
 // Blocks of an answer still streaming are skipped before they are marked (containment.css). ChatGPT
 // does not scroll with the stream, so most of a long answer arrives below the fold and is skipped
-// before it ever renders: its size is then only the 120px placeholder. Such a block is not marked;
+// before it ever renders: its size is then only the 34px placeholder. Such a block is not marked;
 // at the flush it gets data-butter-unrendered instead, which keeps it skipped after the answer
 // completes (containment.css). It is marked once it has rendered, when it comes into view.
 // The attribute must be in place before completion: ChatGPT lays out every block that is no longer
[2026-12-09T01:22:21.333Z] exit=1
[2026-12-09T01:22:21.335Z] start python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/verify-delta.py ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
The two JavaScript changes are line comments. The only CSS change outside comments is auto 120px to auto 34px.
[2026-12-09T01:22:21.379Z] exit=0
[2026-12-09T01:22:21.380Z] start sha256sum ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
88bb1141889f53f7e67ea19eb3ceacf1d30f3fda58180c50e4d5908b315e39c9  ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css
7170e976450bcfee6ede0fd743a5ba9af85874a9044f7452ca8f5778ff56f490  ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
[2026-12-09T01:22:21.404Z] exit=0
[2026-12-09T01:22:21.405Z] start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner ph131-acc3 --wait 1800 --perf --needs-fixture ats12
2
[2026-12-09T01:48:59.752Z] exit=0
[2026-12-09T01:48:59.756Z] 35-minute wall-clock budget started at 2026-12-09T01:48:59.753Z
[2026-12-09T01:48:59.757Z] start python3 -u "$R/stream-cause-private/load.py" "$LAB_ID" "$W" > "$W/load.jsonl"
[2026-12-09T01:48:59.758Z] start sleep 20 (idle baseline)
[2026-12-09T01:49:19.761Z] start main-drag-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension LABEL=main-drag-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-1.raw.log 2>&1
[2026-12-09T01:53:42.918Z] exit=0 main-drag-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":352,"blockingMs":28946.9,"longestMs":937.4}, after {"frames":1,"blockingMs":6.9,"longestMs":334.7}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-drag-1: 0 FAILs
[2026-12-09T01:53:42.961Z] start fixed34-drag-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension LABEL=fixed34-drag-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-1.raw.log 2>&1
[2026-12-09T01:58:15.156Z] exit=0 fixed34-drag-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":346,"blockingMs":28867.5,"longestMs":774.1}, after {"frames":1,"blockingMs":5.8,"longestMs":370.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-drag-1: 0 FAILs
[2026-12-09T01:58:15.195Z] start fixed34-drag-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension LABEL=fixed34-drag-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-2.raw.log 2>&1
[2026-12-09T02:02:37.361Z] exit=0 fixed34-drag-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":355,"blockingMs":28413.7,"longestMs":777.3}, after {"frames":2,"blockingMs":0.6,"longestMs":338.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-drag-2: 0 FAILs
[2026-12-09T02:02:37.404Z] start main-drag-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension LABEL=main-drag-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-2.raw.log 2>&1
[2026-12-09T02:07:00.245Z] exit=0 main-drag-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":355,"blockingMs":28727.7,"longestMs":797.6}, after {"frames":1,"blockingMs":0,"longestMs":319.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-drag-2: 0 FAILs
[2026-12-09T02:07:00.284Z] start main-drag-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension LABEL=main-drag-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/main-drag-3.raw.log 2>&1
[2026-12-09T02:11:23.018Z] exit=0 main-drag-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":352,"blockingMs":27903.1,"longestMs":772.8}, after {"frames":1,"blockingMs":0,"longestMs":325.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-drag-3: 0 FAILs
[2026-12-09T02:11:23.056Z] start fixed34-drag-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension LABEL=fixed34-drag-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage2/fixed34-drag-3.raw.log 2>&1
[2026-12-09T02:15:43.905Z] exit=0 fixed34-drag-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":356,"blockingMs":28428.8,"longestMs":917.4}, after {"frames":1,"blockingMs":0,"longestMs":350.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-drag-3: 0 FAILs
[2026-12-09T02:15:43.944Z] start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-acc3
restore lab 2: restarting browser (now {"pid":1782477,"extensions":["~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 1791947)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":1791947,"extensions":[],"flags":[]},"at":"2026-12-09T02:15:54.605Z","ok":true}
[2026-12-09T02:15:54.647Z] exit=0
[2026-12-09T02:15:54.649Z] start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-acc3
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-09T02:15:54.722Z] exit=0
[2026-12-09T02:15:54.723Z] lock held for 1615 seconds
[2026-12-09T02:15:54.724Z] start kill -TERM <sampler-pid>; wait <sampler-pid>
[2026-12-09T02:15:54.726Z] exit=143 load sampler
[2026-12-09T02:15:54.731Z] start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": true, "owner": "ask-in-branch-125-stage2"}
{"lab": "perf", "held": true, "owner": "ask-in-branch-125-stage2"}
[2026-12-09T02:15:54.808Z] exit=0
[2026-12-09T02:15:54.810Z] exit=0 sequence
```

### Stage 2 report generation

```sh
A=notes/runs/2026-12-06-placeholder-34/acceptance-2
python3 -m py_compile "$W/analyze.py"
python3 "$W/analyze.py" "$R/acceptance-2-private" "$T/$A" > "$W/acceptance-2-replay.txt"
sed -n '/^FAIL 4\./p; /^### Direct$/,/^### After wheel$/{ /^### After wheel$/!p; }' "$T/$A/report.md" > "$W/acceptance-2-expected.txt"
diff -u "$W/acceptance-2-expected.txt" "$W/acceptance-2-replay.txt"
bash "$W/assemble.sh"
```

The first comparison included one extra blank line in the expected-output extraction. The command shown above corrected it and `diff -u` exited 0 with no output. The summarizer reproduced the historical Direct tables and verdict byte for byte. The syntax check and assembly exited 0.

The privacy scan used `rg -qi` on the delivery folder for URLs, absolute home paths, UUIDs, project and extension IDs, and email addresses. It exited 1 with no matches.

```sh
cd "$T"
python3 scripts/review-tier.py c161cef
git diff --check
git add "$P/commands.md" "$P/stage-2.md" "$P/"*-drag-*.log
git diff --cached --check
git diff --cached --stat
```

The report-only delta was tier 0. Both diff checks exited 0 with no output.

## Stage 3

```sh
cd ~/Dev/butter
R=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
V="$R/acceptance-3-private"
W="$V/stage3"
T=~/Dev/butter-wt-acc3-stage3
P=notes/runs/2026-12-06-placeholder-34
umask 077
mkdir "$W"
cp "$V/stage2/"{clock-command.sh,clock-lines.py,verify-delta.py} "$W/"
bash -n "$W/run.sh"
bash -n "$W/clock-command.sh"
bash "$W/run.sh" > "$W/sequence.log" 2>&1
git worktree add --detach "$T" origin/t3/stream-block-placeholder-height
```

The setup and syntax checks exited 0 with no output. The separate worktree command printed the following.

```text
Preparing worktree (detached HEAD 6a6c0646)
HEAD is now at 6a6c0646 Lab (#131): acceptance-3 stage 2, direct drag on main 07c2e31 vs 34 px 1acf95e
```

The stage 2 runner was adapted to the acceptance-2 jump and native environments. Archive verification extracted each pinned extension into a fresh temporary directory and ran `diff -qr` against the unpacked build. After taking the lab and performance locks, the runner started the existing load sampler and waited 20 seconds for the idle baseline. The run limits were seven replays and 35 minutes after acquisition. The per-run cap was 600 seconds for jumps and 900 seconds for native, subject to the remaining stage budget.

The first acquisition used `--wait 1800` and exited 75 at 02:48:10 UTC with both locks held by `butter-218-verify`. No replay started. The retry used the same verified trees and command with `--wait 3600`. The wrapper recognizes native exit 1 when the sole FAIL is `veil-none-rendered`, including the harness's diagnostic suffix.

### Stage 3 retry sequence output

```text
[2026-12-09T02:48:43.943Z] start git fetch origin
[2026-12-09T02:48:44.194Z] exit=0
[2026-12-09T02:48:44.195Z] start git status --short
[2026-12-09T02:48:44.224Z] exit=0
[2026-12-09T02:48:44.226Z] start git branch --show-current
main
[2026-12-09T02:48:44.249Z] exit=0
[2026-12-09T02:48:44.251Z] start git merge --ff-only origin/main
Already up to date.
[2026-12-09T02:48:44.275Z] exit=0
[2026-12-09T02:48:44.277Z] start git rev-parse HEAD origin/main origin/t3/stream-block-placeholder-height
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
6a6c0646955931e8b0696209ec27fac5cdfef11b
[2026-12-09T02:48:44.300Z] exit=0
[2026-12-09T02:48:44.301Z] start git diff --exit-code 1ca7216 HEAD -- lab/harness
[2026-12-09T02:48:44.325Z] exit=0
[2026-12-09T02:48:44.328Z] start verify_extension 07c2e31 main
Complete extension tree matches 07c2e31.
[2026-12-09T02:48:44.363Z] exit=0
[2026-12-09T02:48:44.365Z] start verify_extension 1acf95e fixed34
Complete extension tree matches 1acf95e.
[2026-12-09T02:48:44.407Z] exit=0
[2026-12-09T02:48:44.408Z] start diff -qr ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js differ
[2026-12-09T02:48:44.434Z] exit=1
[2026-12-09T02:48:44.435Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js	2026-12-08 19:46:57.000000000 -0500
@@ -218,8 +218,8 @@
     return top === Infinity ? r : { top, left, width: right - left, height: bottom - top };
   };
   const boxless = (el) => !!el.getClientRects && el.getClientRects().length === 0;
-  // A block skipped by the streaming rule before it ever rendered is its placeholder size (120px:
-  // a display formula read as 152 px) until stream/offscreen.js marks it data-butter-seen; one held
+  // A block skipped by the streaming rule before it ever rendered is its placeholder size (34px:
+  // a display formula reads as 66 px) until stream/offscreen.js marks it data-butter-seen; one held
   // back (data-butter-unrendered) stays so. A restored one is real only if `sized`, in its layout.
   const placeholder = (b, sized) => {
     if (!skipped.has(b) || b.hasAttribute?.('data-butter-seen')) return false;
[2026-12-09T02:48:44.460Z] exit=1
[2026-12-09T02:48:44.461Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css	2026-12-08 19:46:57.000000000 -0500
@@ -27,6 +27,13 @@
   contain-intrinsic-size: auto 1500px;
   overflow-clip-margin: 8px;
 }
+/* An answer block skipped before it ever rendered keeps this placeholder until it comes into view,
+   and it sizes the content box: a display formula (32px of padding) is held at 66px. 34px is near
+   the median real block's content height (26px) with that padding counted, and no surveyed block
+   has a content height of 34px, so the veil's height watch (stream/offscreen.js) still sees a held
+   block's height change when it renders. A fixed value rather than one sized from the answer's
+   rendered blocks, which came out further off and was not repeatable
+   (notes/runs/2026-11-30-placeholder-height/report.md). */
 html:not([data-butter-off~='cv'])
   [data-markdown-text-style='assistant-message']
   > :not([data-dil-source-message-id]):not([data-wide-block]):not([class*='TableFrame-']),
@@ -34,7 +41,7 @@
   [data-markdown-text-style='assistant-message']
   [data-butter-dil-root]
   > :not([data-wide-block]):not([class*='TableFrame-']) {
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
 }
 html:not([data-butter-off~="cv"]) [data-turn-key][data-butter-seen],
 html:not([data-butter-off~="cv"]) [data-markdown-text-style="assistant-message"] > [data-butter-seen]:not([data-dil-source-message-id]):not([data-wide-block]):not([class*="TableFrame-"]),
[2026-12-09T02:48:44.485Z] exit=1
[2026-12-09T02:48:44.486Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js	2026-12-08 19:46:57.000000000 -0500
@@ -6,7 +6,7 @@
 // blocks progressively, so late blocks would be skipped before they were ever measured.)
 // Blocks of an answer still streaming are skipped before they are marked (containment.css). ChatGPT
 // does not scroll with the stream, so most of a long answer arrives below the fold and is skipped
-// before it ever renders: its size is then only the 120px placeholder. Such a block is not marked;
+// before it ever renders: its size is then only the 34px placeholder. Such a block is not marked;
 // at the flush it gets data-butter-unrendered instead, which keeps it skipped after the answer
 // completes (containment.css). It is marked once it has rendered, when it comes into view.
 // The attribute must be in place before completion: ChatGPT lays out every block that is no longer
[2026-12-09T02:48:44.509Z] exit=1
[2026-12-09T02:48:44.510Z] start python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/verify-delta.py ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
The two JavaScript changes are line comments. The only CSS change outside comments is auto 120px to auto 34px.
[2026-12-09T02:48:44.554Z] exit=0
[2026-12-09T02:48:44.555Z] start sha256sum ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
88bb1141889f53f7e67ea19eb3ceacf1d30f3fda58180c50e4d5908b315e39c9  ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css
7170e976450bcfee6ede0fd743a5ba9af85874a9044f7452ca8f5778ff56f490  ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
[2026-12-09T02:48:44.578Z] exit=0
[2026-12-09T02:48:44.580Z] start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner ph131-acc3 --wait 3600 --perf --needs-fixture ats12
2
[2026-12-09T03:06:47.852Z] exit=0
[2026-12-09T03:06:47.856Z] 35-minute wall-clock budget started at 2026-12-09T03:06:47.853Z
[2026-12-09T03:06:47.857Z] start python3 -u "$R/stream-cause-private/load.py" "$LAB_ID" "$W" > "$W/load.jsonl"
[2026-12-09T03:06:47.858Z] start sleep 20 (idle baseline)
[2026-12-09T03:07:07.861Z] start main-jump-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 LABEL=main-jump-1 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-1.raw.log 2>&1
[2026-12-09T03:10:35.277Z] exit=0 main-jump-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":357,"blockingMs":28474.4,"longestMs":943.9}, after {"frames":10,"blockingMs":265.4,"longestMs":335.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-jump-1: 0 FAILs
[2026-12-09T03:10:35.317Z] start fixed34-jump-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 LABEL=fixed34-jump-1 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-1.raw.log 2>&1
[2026-12-09T03:14:04.539Z] exit=0 fixed34-jump-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":354,"blockingMs":29059.8,"longestMs":951.1}, after {"frames":12,"blockingMs":388.1,"longestMs":332.1}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-jump-1: 0 FAILs
[2026-12-09T03:14:04.578Z] start fixed34-jump-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 LABEL=fixed34-jump-2 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-2.raw.log 2>&1
[2026-12-09T03:17:31.013Z] exit=0 fixed34-jump-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":358,"blockingMs":28802.7,"longestMs":764.4}, after {"frames":14,"blockingMs":375.1,"longestMs":343.6}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-jump-2: 0 FAILs
[2026-12-09T03:17:31.052Z] start main-jump-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 LABEL=main-jump-2 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-2.raw.log 2>&1
[2026-12-09T03:20:56.812Z] exit=0 main-jump-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":361,"blockingMs":28425.6,"longestMs":770.9}, after {"frames":14,"blockingMs":287.1,"longestMs":366.3}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-jump-2: 0 FAILs
[2026-12-09T03:20:56.851Z] Running native before pair 3: 1241s remaining, 900s native cap, 445s estimated pair.
[2026-12-09T03:20:56.853Z] start native-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/native-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 900s env EXT= READER=heights\,wheel\,drag VEILPROBE=1 LABEL=native-reader-1 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/native-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/native-reader-1.raw.log 2>&1
[2026-12-09T03:27:23.450Z] exit=1 native-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":270,"blockingMs":79289,"longestMs":3139.5}, after {"frames":2,"blockingMs":0,"longestMs":311.2}
PASS replay-streams
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 100 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 739 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS no-escape
PASS server-unchanged
SUMMARY native-reader-1: 1 FAIL
[2026-12-09T03:27:23.490Z] Native exit 1 is expected. Its sole FAIL is veil-none-rendered.
[2026-12-09T03:27:23.491Z] start main-jump-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 LABEL=main-jump-3 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/main-jump-3.raw.log 2>&1
[2026-12-09T03:30:51.768Z] exit=0 main-jump-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":355,"blockingMs":28044.4,"longestMs":942.8}, after {"frames":15,"blockingMs":337.6,"longestMs":374.2}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-jump-3: 0 FAILs
[2026-12-09T03:30:51.807Z] start fixed34-jump-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 LABEL=fixed34-jump-3 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage3/fixed34-jump-3.raw.log 2>&1
[2026-12-09T03:34:20.214Z] exit=0 fixed34-jump-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":361,"blockingMs":28327.7,"longestMs":767.9}, after {"frames":8,"blockingMs":379.9,"longestMs":340.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-jump-3: 0 FAILs
[2026-12-09T03:34:20.255Z] start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-acc3
restore lab 2: restarting browser (now {"pid":1958175,"extensions":["~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 1965707)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":1965707,"extensions":[],"flags":[]},"at":"2026-12-09T03:34:30.712Z","ok":true}
[2026-12-09T03:34:30.754Z] exit=0
[2026-12-09T03:34:30.755Z] start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-acc3
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-09T03:34:30.830Z] exit=0
[2026-12-09T03:34:30.831Z] lock held for 1663 seconds
[2026-12-09T03:34:30.832Z] start kill -TERM <sampler-pid>; wait <sampler-pid>
[2026-12-09T03:34:30.834Z] exit=143 load sampler
[2026-12-09T03:34:30.835Z] start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-09T03:34:30.911Z] exit=0
[2026-12-09T03:34:30.912Z] exit=0 sequence
```

### Stage 3 report generation

```sh
python3 -m py_compile "$W/analyze.py" "$W/acceptance-2-reference.py"
python3 "$W/analyze.py" "$T/$P" "$T/$P/acceptance-2/report.md" --reproduce > "$W/acceptance-2-replay.txt"
python3 "$W/acceptance-2-reference.py" "$T/$P/acceptance-2/report.md" > "$W/acceptance-2-expected.txt"
diff -u "$W/acceptance-2-expected.txt" "$W/acceptance-2-replay.txt"
bash "$W/assemble.sh"
```

The initial historical comparison exposed a reader-row parser that also accepted similarly named rows in the later send-guard table. The parser was restricted to the Reader and timing section. The final comparison exited 0 with no output and reproduced the C2 and completion height verdicts, the C2 table and the native row byte for byte. The syntax and assembly checks exited 0.

The privacy scan used `rg -qi` on the delivery folder for URLs, absolute home paths, UUIDs, project and extension IDs, and email addresses. It exited 1 with no matches.

```sh
cd "$T"
A="$P/acceptance-3"
python3 scripts/review-tier.py 6a6c064
git diff --check
git add "$A/commands.md" "$A/stage-3.md" "$A/"*-jump-*.log "$A/native-reader-1.log"
git diff --cached --check
git diff --cached --stat
```

The stage-only delta was tier 0. Both diff checks exited 0 with no output. The seven sanitized logs passed the summary and safety-verdict checks, with one expected native FAIL.

## Stage 4

```sh
R=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
V="$R/acceptance-3-private"
W="$V/stage4"
T=~/Dev/butter-wt-acc3-stage4
P=notes/runs/2026-12-06-placeholder-34
umask 077
mkdir "$W"
cp "$V/stage3/"{clock-command.sh,clock-lines.py,verify-delta.py} "$W/"
bash -n "$W/run.sh"
bash -n "$W/clock-command.sh"
bash "$W/run.sh" > "$W/sequence.log" 2>&1
git worktree add --detach "$T" origin/t3/stream-block-placeholder-height
```

The setup and syntax checks exited 0 with no output. The Stage 3 runner was adapted to the acceptance-2 find environment. The separate worktree command printed the following.

```text
Preparing worktree (detached HEAD da9af3c8)
HEAD is now at da9af3c8 Lab (#131): acceptance-3 stage 3, C2 jump and native on main 07c2e31 vs 34 px 1acf95e
```

The runner verified each unpacked extension against a fresh Git archive with `diff -qr`. After taking both locks it started the existing load sampler and waited 20 seconds for the idle baseline. Six replay slots and a 35-minute wall-clock limit covered the lab session. The per-replay timeout was capped at 600 seconds and shortened if necessary to fit the remaining stage budget.

### Stage 4 sequence output

```text
[2026-12-09T03:36:32.469Z] start git fetch origin
[2026-12-09T03:36:32.761Z] exit=0
[2026-12-09T03:36:32.762Z] start git status --short
[2026-12-09T03:36:32.790Z] exit=0
[2026-12-09T03:36:32.791Z] start git branch --show-current
main
[2026-12-09T03:36:32.813Z] exit=0
[2026-12-09T03:36:32.815Z] start git merge --ff-only origin/main
Already up to date.
[2026-12-09T03:36:32.838Z] exit=0
[2026-12-09T03:36:32.839Z] start git rev-parse HEAD origin/main origin/t3/stream-block-placeholder-height
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
07c2e31e4ca8e19cfd7333cdeca91d998f099bfe
da9af3c8ab9afca0109f3abb85fa4fce1e563fe4
[2026-12-09T03:36:32.862Z] exit=0
[2026-12-09T03:36:32.863Z] start git diff --exit-code 1ca7216 HEAD -- lab/harness
[2026-12-09T03:36:32.887Z] exit=0
[2026-12-09T03:36:32.889Z] start verify_extension 07c2e31 main
Complete extension tree matches 07c2e31.
[2026-12-09T03:36:32.924Z] exit=0
[2026-12-09T03:36:32.925Z] start verify_extension 1acf95e fixed34
Complete extension tree matches 1acf95e.
[2026-12-09T03:36:32.961Z] exit=0
[2026-12-09T03:36:32.962Z] start diff -qr ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css differ
Files ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js and ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js differ
[2026-12-09T03:36:32.985Z] exit=1
[2026-12-09T03:36:32.987Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/seek/layout-cache-main.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/seek/layout-cache-main.js	2026-12-08 19:46:57.000000000 -0500
@@ -218,8 +218,8 @@
     return top === Infinity ? r : { top, left, width: right - left, height: bottom - top };
   };
   const boxless = (el) => !!el.getClientRects && el.getClientRects().length === 0;
-  // A block skipped by the streaming rule before it ever rendered is its placeholder size (120px:
-  // a display formula read as 152 px) until stream/offscreen.js marks it data-butter-seen; one held
+  // A block skipped by the streaming rule before it ever rendered is its placeholder size (34px:
+  // a display formula reads as 66 px) until stream/offscreen.js marks it data-butter-seen; one held
   // back (data-butter-unrendered) stays so. A restored one is real only if `sized`, in its layout.
   const placeholder = (b, sized) => {
     if (!skipped.has(b) || b.hasAttribute?.('data-butter-seen')) return false;
[2026-12-09T03:36:33.009Z] exit=1
[2026-12-09T03:36:33.011Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css	2026-12-08 19:46:57.000000000 -0500
@@ -27,6 +27,13 @@
   contain-intrinsic-size: auto 1500px;
   overflow-clip-margin: 8px;
 }
+/* An answer block skipped before it ever rendered keeps this placeholder until it comes into view,
+   and it sizes the content box: a display formula (32px of padding) is held at 66px. 34px is near
+   the median real block's content height (26px) with that padding counted, and no surveyed block
+   has a content height of 34px, so the veil's height watch (stream/offscreen.js) still sees a held
+   block's height change when it renders. A fixed value rather than one sized from the answer's
+   rendered blocks, which came out further off and was not repeatable
+   (notes/runs/2026-11-30-placeholder-height/report.md). */
 html:not([data-butter-off~='cv'])
   [data-markdown-text-style='assistant-message']
   > :not([data-dil-source-message-id]):not([data-wide-block]):not([class*='TableFrame-']),
@@ -34,7 +41,7 @@
   [data-markdown-text-style='assistant-message']
   [data-butter-dil-root]
   > :not([data-wide-block]):not([class*='TableFrame-']) {
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
 }
 html:not([data-butter-off~="cv"]) [data-turn-key][data-butter-seen],
 html:not([data-butter-off~="cv"]) [data-markdown-text-style="assistant-message"] > [data-butter-seen]:not([data-dil-source-message-id]):not([data-wide-block]):not([class*="TableFrame-"]),
[2026-12-09T03:36:33.033Z] exit=1
[2026-12-09T03:36:33.034Z] start diff -u ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js
--- ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/offscreen.js	2026-12-08 19:38:57.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/offscreen.js	2026-12-08 19:46:57.000000000 -0500
@@ -6,7 +6,7 @@
 // blocks progressively, so late blocks would be skipped before they were ever measured.)
 // Blocks of an answer still streaming are skipped before they are marked (containment.css). ChatGPT
 // does not scroll with the stream, so most of a long answer arrives below the fold and is skipped
-// before it ever renders: its size is then only the 120px placeholder. Such a block is not marked;
+// before it ever renders: its size is then only the 34px placeholder. Such a block is not marked;
 // at the flush it gets data-butter-unrendered instead, which keeps it skipped after the answer
 // completes (containment.css). It is marked once it has rendered, when it comes into view.
 // The attribute must be in place before completion: ChatGPT lays out every block that is no longer
[2026-12-09T03:36:33.056Z] exit=1
[2026-12-09T03:36:33.057Z] start python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/verify-delta.py ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension
The two JavaScript changes are line comments. The only CSS change outside comments is auto 120px to auto 34px.
[2026-12-09T03:36:33.099Z] exit=0
[2026-12-09T03:36:33.100Z] start sha256sum ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
88bb1141889f53f7e67ea19eb3ceacf1d30f3fda58180c50e4d5908b315e39c9  ~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension/stream/containment.css
7170e976450bcfee6ede0fd743a5ba9af85874a9044f7452ca8f5778ff56f490  ~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension/stream/containment.css
[2026-12-09T03:36:33.123Z] exit=0
[2026-12-09T03:36:33.124Z] start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner ph131-acc3 --wait 3600 --perf --needs-fixture ats12
2
[2026-12-09T03:36:33.209Z] exit=0
[2026-12-09T03:36:33.212Z] 35-minute wall-clock budget started at 2026-12-09T03:36:33.210Z
[2026-12-09T03:36:33.213Z] start python3 -u "$R/stream-cause-private/load.py" "$LAB_ID" "$W" > "$W/load.jsonl"
[2026-12-09T03:36:33.214Z] start sleep 20 (idle baseline)
[2026-12-09T03:36:53.217Z] start main-find-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 LABEL=main-find-1 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-1.raw.log 2>&1
[2026-12-09T03:40:27.315Z] exit=0 main-find-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":355,"blockingMs":28350.9,"longestMs":775.6}, after {"frames":18,"blockingMs":18.9,"longestMs":344.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-find-1: 0 FAILs
[2026-12-09T03:40:27.354Z] start fixed34-find-1: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 LABEL=fixed34-find-1 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-1.raw.log 2>&1
[2026-12-09T03:43:59.443Z] exit=0 fixed34-find-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":353,"blockingMs":28831.5,"longestMs":933.7}, after {"frames":13,"blockingMs":13.8,"longestMs":349.3}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-find-1: 0 FAILs
[2026-12-09T03:43:59.481Z] start fixed34-find-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 LABEL=fixed34-find-2 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-2.raw.log 2>&1
[2026-12-09T03:47:34.571Z] exit=0 fixed34-find-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":359,"blockingMs":28763.4,"longestMs":778.3}, after {"frames":10,"blockingMs":10.6,"longestMs":324.5}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-find-2: 0 FAILs
[2026-12-09T03:47:34.610Z] start main-find-2: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 LABEL=main-find-2 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-2.raw.log 2>&1
[2026-12-09T03:51:10.495Z] exit=0 main-find-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":357,"blockingMs":29138.4,"longestMs":914.5}, after {"frames":13,"blockingMs":13.3,"longestMs":336.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-find-2: 0 FAILs
[2026-12-09T03:51:10.535Z] start main-find-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/main/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 LABEL=main-find-3 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/main-find-3.raw.log 2>&1
[2026-12-09T03:54:44.747Z] exit=0 main-find-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":359,"blockingMs":27812.6,"longestMs":766.4}, after {"frames":11,"blockingMs":28.6,"longestMs":342.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-find-3: 0 FAILs
[2026-12-09T03:54:44.788Z] start fixed34-find-3: LAB_ID=2 LAB_OWNER=ph131-acc3 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 LABEL=fixed34-find-3 FIXTURE=ats12 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-3-private/stage4/fixed34-find-3.raw.log 2>&1
[2026-12-09T03:58:19.075Z] exit=0 fixed34-find-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":354,"blockingMs":29018.9,"longestMs":818.1}, after {"frames":14,"blockingMs":20.8,"longestMs":338.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-find-3: 0 FAILs
[2026-12-09T03:58:19.120Z] start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-acc3
restore lab 2: restarting browser (now {"pid":2011582,"extensions":["~/snap/chromium/common/ph131/acceptance-3b/fixed34/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 2019358)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":2019358,"extensions":[],"flags":[]},"at":"2026-12-09T03:58:29.663Z","ok":true}
[2026-12-09T03:58:29.702Z] exit=0
[2026-12-09T03:58:29.703Z] start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-acc3
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-09T03:58:29.778Z] exit=0
[2026-12-09T03:58:29.779Z] lock held for 1316 seconds
[2026-12-09T03:58:29.780Z] start kill -TERM <sampler-pid>; wait <sampler-pid>
[2026-12-09T03:58:29.782Z] exit=143 load sampler
[2026-12-09T03:58:29.783Z] start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-09T03:58:29.855Z] exit=0
[2026-12-09T03:58:29.856Z] exit=0 sequence
```

### Stage 4 report generation

```sh
python3 -m py_compile "$W/analyze.py"
python3 "$W/analyze.py" "$T/$P" --reproduce
bash -n "$W/assemble.sh"
bash "$W/assemble.sh"
```

The historical extraction was checked against the published acceptance-2 D find table and verdict line 6 byte for byte. The analyzer reused acceptance-2's extractor, metric calculations and verdict rule. It cross-checked current find call times and Select All lengths against each replay log. The historical check exited 0 and printed the following.

```text
PASS 6. D find ms 83.4 [82.2–97.4] vs 83.3 [80.5–93.1], limit 233.4 ms. Select-all chars 35863 / 35863 / 35863 vs 35863 / 35863 / 35863.

| Run | Find call times ms | Matching selections | Select-all chars |
| --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 97.4 / 82.3 / 82.2 | 3 | 35863 |
| [fixed34-find-1](fixed34-find-1.log) | 90.2 / 80.9 / 84 | 3 | 35863 |
| [fixed34-find-2](fixed34-find-2.log) | 93.1 / 80.5 / 83.3 | 3 | 35863 |
| [main-find-2](main-find-2.log) | 89.8 / 84.9 / 82.4 | 3 | 35863 |
| [main-find-3](main-find-3.log) | 91.1 / 83.4 / 83.4 | 3 | 35863 |
| [fixed34-find-3](fixed34-find-3.log) | 92.6 / 81.8 / 82.6 | 3 | 35863 |

```

The syntax and assembly checks exited 0. The six committed find logs contain only sanitized harness reports, verdicts and summaries. The captures and sampler output remain local.

### Stage 4 delivery checks

```sh
bash -n "$W/verify.sh"
printf '/node_modules\n' > "$W/dependency-symlink.exclude"
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.excludesFile \
  GIT_CONFIG_VALUE_0="$W/dependency-symlink.exclude" bash "$W/verify.sh"
```

The temporary exclusion scoped the tier check to the delivery files while the check worktree reused the main checkout's npm dependencies. The link and verdict checks read the generated files. The privacy scan found zero matches. The earlier stage reports matched `da9af3c8` and the final staged diff passed `git diff --cached --check`.

```text
Privacy scan exit 1
Review tier: 0
Report links, verdicts and send-guard counts verified.
## main...origin/main
```
