# Acceptance rerun command log

Times are UTC. The harness ran from the lab's main checkout. Per-run logs hold stripped harness output. Raw captures stay local.

```sh
cd ~/Dev/butter
B=~/.local/share/chatgpt-lab/bin
R=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
W="$R/acceptance-2-private"
T="$R/tree5"
P=notes/runs/2026-12-06-placeholder-34/acceptance-2
O="$T/$P"
E=~/snap/chromium/common/ph131/acceptance-2026-12-06
export GIT_OPTIONAL_LOCKS=0
git fetch origin
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/report.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/commands.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/stream-blocking/report.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/stream-cause/report.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/baseline-check/report.md
bash -n "$W/run.sh" "$W/clock-command.sh"
bash "$W/run.sh" > "$W/sequence.log" 2>&1
```

Initial fetch and shell syntax checks exited 0 with no output. The archive comparison extracted each named revision's extension to a private temporary directory, then ran `diff -qr` against its existing copy. The clock wrapper piped harness output through a timestamp writer for three existing log markers. The two GIF replays used the first acceptance's X11 recorder. The command log and stripped harness output follow.

```text
[2026-12-07T01:54:52.108Z] start git status --short
[2026-12-07T01:54:52.137Z] exit=0
[2026-12-07T01:54:52.138Z] start git branch --show-current
main
[2026-12-07T01:54:52.162Z] exit=0
[2026-12-07T01:54:52.163Z] start git rev-parse HEAD origin/lab/131-placeholder-34-acceptance
1ca72166927eb011f9dee60102268d3578e67707
241fa3f6d7d0dea76c3ac1ff3f5a6492bd34da8b
[2026-12-07T01:54:52.186Z] exit=0
[2026-12-07T01:54:52.187Z] start git diff --exit-code ca05c88 HEAD -- lab/harness
[2026-12-07T01:54:52.210Z] exit=0
[2026-12-07T01:54:52.212Z] start verify_extension ca05c88 main
Complete extension tree matches ca05c88.
[2026-12-07T01:54:52.251Z] exit=0
[2026-12-07T01:54:52.253Z] start verify_extension 9842bdf fixed34
Complete extension tree matches 9842bdf.
[2026-12-07T01:54:52.292Z] exit=0
[2026-12-07T01:54:52.293Z] start diff -qr ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css differ
[2026-12-07T01:54:52.317Z] exit=1
[2026-12-07T01:54:52.319Z] start diff -u ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css
--- ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css	2026-12-05 00:27:30.000000000 -0500
+++ ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css	2026-12-06 01:13:03.000000000 -0500
@@ -27,7 +27,7 @@
   [data-markdown-text-style='assistant-message']
   [class*='DilResponseRoot']
   > :not([data-wide-block]):not([class*='TableFrame-']) {
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
 }
 html:not([data-butter-off~="cv"]) [data-turn-key][data-butter-seen],
 html:not([data-butter-off~="cv"]) [data-markdown-text-style="assistant-message"] > [data-butter-seen]:not([data-dil-source-message-id]):not([data-wide-block]):not([class*="TableFrame-"]),
[2026-12-07T01:54:52.341Z] exit=1
[2026-12-07T01:54:52.342Z] start sha256sum ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css
07275b259cd1dff47fa9d43c61ad2644ecad6b70ce914611ff78b450b18ecf1b  ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css
fc9c47d795af10b23638acd40f1fd5a4dbd816c8a876909295b29220589498d5  ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css
[2026-12-07T01:54:52.365Z] exit=0
[2026-12-07T01:54:52.366Z] start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner ph131-acc2 --wait 1800 --perf --needs-fixture ats12
2
[2026-12-07T01:54:52.442Z] exit=0
[2026-12-07T01:54:52.444Z] start python3 -u "$R/stream-cause-private/load.py" "$LAB_ID" "$W" > "$W/load.jsonl"
[2026-12-07T01:54:52.445Z] start sleep 20 (idle baseline)
[2026-12-07T01:55:12.448Z] start native-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/native-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 900s env EXT= LABEL=native-reader-1 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/native-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/native-reader-1.raw.log 2>&1
[2026-12-07T02:01:47.555Z] exit=1 native-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":267,"blockingMs":76430.6,"longestMs":3369.2}, after {"frames":2,"blockingMs":0,"longestMs":303.6}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY native-reader-1: 1 FAIL
[2026-12-07T02:01:47.592Z] start main-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-reader-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-1.raw.log 2>&1
[2026-12-07T02:06:26.745Z] exit=0 main-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":346,"blockingMs":30307.5,"longestMs":957.3}, after {"frames":2,"blockingMs":0,"longestMs":348.1}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-1: 0 FAILs
[2026-12-07T02:06:26.785Z] start fixed34-reader-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-reader-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-1.raw.log 2>&1
[2026-12-07T02:11:07.818Z] exit=0 fixed34-reader-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":347,"blockingMs":28915.1,"longestMs":796.5}, after {"frames":1,"blockingMs":0,"longestMs":327.7}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-1: 0 FAILs
[2026-12-07T02:11:07.861Z] start main-jump-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-jump-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-1.raw.log 2>&1
[2026-12-07T02:14:43.051Z] exit=0 main-jump-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":358,"blockingMs":28561.3,"longestMs":740.1}, after {"frames":16,"blockingMs":294.8,"longestMs":337.1}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-jump-1: 0 FAILs
[2026-12-07T02:14:43.092Z] start fixed34-jump-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-jump-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-1.raw.log 2>&1
[2026-12-07T02:18:18.211Z] exit=0 fixed34-jump-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":357,"blockingMs":28788.1,"longestMs":903.9}, after {"frames":11,"blockingMs":357.2,"longestMs":320.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-jump-1: 0 FAILs
[2026-12-07T02:18:18.252Z] start main-find-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-find-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-1.raw.log 2>&1
[2026-12-07T02:22:00.385Z] exit=0 main-find-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":358,"blockingMs":28552.6,"longestMs":734.2}, after {"frames":14,"blockingMs":22.1,"longestMs":329.5}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-find-1: 0 FAILs
[2026-12-07T02:22:00.426Z] start fixed34-find-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-find-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-1.raw.log 2>&1
[2026-12-07T02:25:41.208Z] exit=0 fixed34-find-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":349,"blockingMs":28890.7,"longestMs":744.6}, after {"frames":9,"blockingMs":10.6,"longestMs":319.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-find-1: 0 FAILs
[2026-12-07T02:25:41.246Z] start fixed34-reader-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-reader-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-2.raw.log 2>&1
[2026-12-07T02:30:21.663Z] exit=0 fixed34-reader-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":346,"blockingMs":28835.4,"longestMs":893.9}, after {"frames":1,"blockingMs":0,"longestMs":311.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-2: 0 FAILs
[2026-12-07T02:30:21.706Z] start main-reader-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-reader-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-2.raw.log 2>&1
[2026-12-07T02:35:02.158Z] exit=0 main-reader-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":348,"blockingMs":28090.3,"longestMs":738.8}, after {"frames":1,"blockingMs":0,"longestMs":334.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-2: 0 FAILs
[2026-12-07T02:35:02.298Z] start fixed34-jump-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-jump-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-2.raw.log 2>&1
[2026-12-07T02:38:44.123Z] exit=0 fixed34-jump-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":357,"blockingMs":28394,"longestMs":769.1}, after {"frames":13,"blockingMs":406.3,"longestMs":326.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-jump-2: 0 FAILs
[2026-12-07T02:38:44.161Z] start main-jump-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-jump-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-2.raw.log 2>&1
[2026-12-07T02:42:20.511Z] exit=0 main-jump-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":353,"blockingMs":28400,"longestMs":766.5}, after {"frames":10,"blockingMs":286.7,"longestMs":331.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-jump-2: 0 FAILs
[2026-12-07T02:42:20.553Z] start fixed34-find-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-find-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-2.raw.log 2>&1
[2026-12-07T02:46:03.556Z] exit=0 fixed34-find-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":355,"blockingMs":28675.3,"longestMs":713}, after {"frames":11,"blockingMs":11.9,"longestMs":319.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-find-2: 0 FAILs
[2026-12-07T02:46:03.608Z] start main-find-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-find-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-2.raw.log 2>&1
[2026-12-07T02:49:45.968Z] exit=0 main-find-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":360,"blockingMs":28657.6,"longestMs":730.4}, after {"frames":11,"blockingMs":14.9,"longestMs":323.1}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-find-2: 0 FAILs
[2026-12-07T02:49:46.012Z] start main-reader-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-reader-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-reader-3.raw.log 2>&1
[2026-12-07T02:54:22.467Z] exit=0 main-reader-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":352,"blockingMs":27874.6,"longestMs":733.2}, after {"frames":2,"blockingMs":0,"longestMs":305.7}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-reader-3: 0 FAILs
[2026-12-07T02:54:22.533Z] start fixed34-reader-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-reader-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,wheel\,drag VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-reader-3.raw.log 2>&1
[2026-12-07T02:59:01.807Z] exit=0 fixed34-reader-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":346,"blockingMs":28824,"longestMs":729.2}, after {"frames":1,"blockingMs":0,"longestMs":349.8}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-reader-3: 0 FAILs
[2026-12-07T02:59:01.846Z] start main-jump-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-jump-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-jump-3.raw.log 2>&1
[2026-12-07T03:02:38.344Z] exit=0 main-jump-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":354,"blockingMs":28522.1,"longestMs":734.8}, after {"frames":8,"blockingMs":257.1,"longestMs":336.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-jump-3: 0 FAILs
[2026-12-07T03:02:38.384Z] start fixed34-jump-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-jump-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u2 U2_BLOCK=306 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-jump-3.raw.log 2>&1
[2026-12-07T03:06:13.116Z] exit=0 fixed34-jump-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":354,"blockingMs":29632.6,"longestMs":880.7}, after {"frames":11,"blockingMs":366.7,"longestMs":327.3}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-jump-3: 0 FAILs
[2026-12-07T03:06:13.160Z] start main-find-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-find-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-find-3.raw.log 2>&1
[2026-12-07T03:09:54.771Z] exit=0 main-find-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":356,"blockingMs":28490.4,"longestMs":866.2}, after {"frames":19,"blockingMs":14.9,"longestMs":333.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-find-3: 0 FAILs
[2026-12-07T03:09:54.812Z] start fixed34-find-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-find-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} PHASES=stream UX=u4 U4_FINDS=3 OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-find-3.raw.log 2>&1
[2026-12-07T03:13:36.478Z] exit=0 fixed34-find-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":354,"blockingMs":28673.2,"longestMs":893.5}, after {"frames":9,"blockingMs":14.6,"longestMs":324.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-find-3: 0 FAILs
[2026-12-07T03:13:36.525Z] start main-drag-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-drag-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-1.raw.log 2>&1
[2026-12-07T03:13:36.527Z] record wrapper: python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/record.py ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private main-drag-1
ffmpeg -hide_banner -loglevel warning -y -f x11grab -draw_mouse 0 -framerate 30 -video_size 1020x912 -i :98+580,88 -vf crop=1020:912:0:0 -t 12 -c:v libx264 -threads 2 -preset ultrafast -crf 14 -pix_fmt yuv420p ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-1.private.mp4
X11 recording exit 0
[2026-12-07T03:18:09.536Z] exit=0 main-drag-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":341,"blockingMs":28592.4,"longestMs":885.4}, after {"frames":1,"blockingMs":0,"longestMs":348.4}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-drag-1: 0 FAILs
[2026-12-07T03:18:09.575Z] start fixed34-drag-1: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-1.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-drag-1 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-1.raw.log 2>&1
[2026-12-07T03:18:09.577Z] record wrapper: python3 ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/record.py ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private fixed34-drag-1
ffmpeg -hide_banner -loglevel warning -y -f x11grab -draw_mouse 0 -framerate 30 -video_size 1020x912 -i :98+580,88 -vf crop=1020:912:0:0 -t 12 -c:v libx264 -threads 2 -preset ultrafast -crf 14 -pix_fmt yuv420p ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-1.private.mp4
X11 recording exit 0
[2026-12-07T03:22:38.668Z] exit=0 fixed34-drag-1
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":346,"blockingMs":28287.1,"longestMs":851.8}, after {"frames":1,"blockingMs":0,"longestMs":331.3}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-drag-1: 0 FAILs
[2026-12-07T03:22:38.707Z] start fixed34-drag-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-drag-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-2.raw.log 2>&1
[2026-12-07T03:27:08.073Z] exit=0 fixed34-drag-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":347,"blockingMs":29019.6,"longestMs":761}, after {"frames":1,"blockingMs":0,"longestMs":311.5}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-drag-2: 0 FAILs
[2026-12-07T03:27:08.113Z] start main-drag-2: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-2.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-drag-2 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-2.raw.log 2>&1
[2026-12-07T03:31:38.510Z] exit=0 main-drag-2
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":345,"blockingMs":29202.2,"longestMs":872.7}, after {"frames":2,"blockingMs":0,"longestMs":331.7}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-drag-2: 0 FAILs
[2026-12-07T03:31:38.549Z] start main-drag-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=main-drag-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/main-drag-3.raw.log 2>&1
[2026-12-07T03:36:08.130Z] exit=0 main-drag-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":341,"blockingMs":28294.1,"longestMs":734.3}, after {"frames":1,"blockingMs":0,"longestMs":321.9}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY main-drag-3: 0 FAILs
[2026-12-07T03:36:08.172Z] start fixed34-drag-3: LAB_ID=2 LAB_OWNER=ph131-acc2 bash ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-command.sh ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-3.clock ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/clock-lines.py timeout --kill-after=10s 600s env EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=fixed34-drag-3 FIXTURE=ats12 OPTS=\{\"rail\":true\,\"bookmark\":true\} READER=heights\,dragfirst OUT=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34/acceptance-2-private/fixed34-drag-3.raw.log 2>&1
[2026-12-07T03:40:37.514Z] exit=0 fixed34-drag-3
PASS replay-hook
REPORT laf totals: before in_progress gone {"frames":348,"blockingMs":28668.8,"longestMs":887.6}, after {"frames":2,"blockingMs":0,"longestMs":192.2}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY fixed34-drag-3: 0 FAILs
[2026-12-07T03:40:37.555Z] start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-acc2
restore lab 2: restarting browser (now {"pid":168665,"extensions":["~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 178553)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":178553,"extensions":[],"flags":[]},"at":"2026-12-07T03:40:47.901Z","ok":true}
[2026-12-07T03:40:47.943Z] exit=0
[2026-12-07T03:40:47.945Z] start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-acc2
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-07T03:40:48.023Z] exit=0
[2026-12-07T03:40:48.024Z] start kill -TERM <sampler-pid>; wait <sampler-pid>
[2026-12-07T03:40:48.027Z] exit=143 load sampler
[2026-12-07T03:40:48.028Z] start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-07T03:40:48.101Z] exit=0
[2026-12-07T03:40:48.102Z] exit=0 sequence
```

## Analysis and privacy

```text
[2026-12-07T03:41:09.320Z] python3 "$W/gif.py" main preview
Cropping main-drag-1 from 3.623s for 8.759s at 20 fps, scrollbar centered at X11 x=1594
[2026-12-07T03:41:10.608Z] exit=0
[2026-12-07T03:41:09.320Z] python3 "$W/gif.py" fixed34 preview
Cropping fixed34-drag-1 from 3.595s for 9.142s at 20 fps, scrollbar centered at X11 x=1594
[2026-12-07T03:41:10.613Z] exit=0
After generating previews and before encoding, visually inspected five filtered samples per recording before encoding. Samples contained only luminance bands and the scrollbar.
[2026-12-07T03:41:29.543Z] python3 "$W/gif.py" main encode
Cropping main-drag-1 from 3.623s for 8.759s at 20 fps, scrollbar centered at X11 x=1594
before.gif: 144×800, 141 frames, 8.40 s, 533814 bytes
[2026-12-07T03:41:31.971Z] exit=0
[2026-12-07T03:41:29.544Z] python3 "$W/gif.py" fixed34 encode
Cropping fixed34-drag-1 from 3.595s for 9.142s at 20 fps, scrollbar centered at X11 x=1594
after.gif: 144×800, 145 frames, 8.40 s, 500093 bytes
[2026-12-07T03:41:31.959Z] exit=0
[2026-12-07T03:41:45.854Z] python3 "$W/check-gifs.py" "$W/before.gif" "$W/after.gif"
before.gif 144×800, 141 frames, 8.40 s. The answer strip is horizontally uniform in every frame.
after.gif 144×800, 145 frames, 8.40 s. The answer strip is horizontally uniform in every frame.
[2026-12-07T03:41:46.155Z] exit=0
[2026-12-07T03:41:46.157Z] cp "$W/before.gif" "$W/after.gif" "$O/"
[2026-12-07T03:41:46.160Z] exit=0
[2026-12-07T03:41:46.161Z] node "$R/../2026-11-30-placeholder-height/stage-6/check-paint.mjs" "$W"/*-find-*.json
{"label":"fixed34-find-1","paints":["never in 90 / — / 0 of 1","never in 30 / — / 0 of 1","never in 30 / — / 0 of 1","0 (the act's own frame) / - → 8 / 0 of 1"]}
{"label":"fixed34-find-2","paints":["never in 90 / — / 0 of 1","never in 30 / — / 0 of 1","never in 30 / — / 0 of 1","0 (the act's own frame) / - → 8 / 0 of 1"]}
{"label":"fixed34-find-3","paints":["never in 90 / — / 0 of 1","never in 30 / — / 0 of 1","never in 30 / — / 0 of 1","0 (the act's own frame) / - → 8 / 0 of 1"]}
{"label":"main-find-1","paints":["never in 90 / — / 0 of 1","never in 30 / — / 0 of 1","never in 30 / — / 0 of 1","0 (the act's own frame) / - → 8 / 0 of 1"]}
{"label":"main-find-2","paints":["never in 90 / — / 0 of 1","never in 30 / — / 0 of 1","never in 30 / — / 0 of 1","0 (the act's own frame) / - → 8 / 0 of 1"]}
{"label":"main-find-3","paints":["never in 90 / — / 0 of 1","never in 30 / — / 0 of 1","never in 30 / — / 0 of 1","0 (the act's own frame) / - → 8 / 0 of 1"]}
[2026-12-07T03:41:46.219Z] exit=0
[2026-12-07T03:41:46.220Z] python3 "$W/analyze.py" > "$O/report.md"
[2026-12-07T03:41:46.738Z] exit=0
[2026-12-07T03:41:46.739Z] python3 "$W/log-report.py"
[2026-12-07T03:41:46.769Z] exit=0
[2026-12-07T03:41:46.771Z] python3 "$W/privacy.py"
Acceptance privacy grep exit 1 (no matches)
[2026-12-07T03:41:46.828Z] exit=0
```

## Delivery and verification

```sh
git fetch origin
export GIT_INDEX_FILE="<index in a private temporary directory>"
git read-tree origin/lab/131-placeholder-34-acceptance
git --work-tree="$T" add "$P"
git diff --cached --check origin/lab/131-placeholder-34-acceptance
git diff --cached --name-only origin/lab/131-placeholder-34-acceptance
C=$(git commit-tree "$(git write-tree)" -p origin/lab/131-placeholder-34-acceptance -m "Lab: the 34 px placeholder's acceptance rerun on ChatGPT's new front end (#131)")
unset GIT_INDEX_FILE
git push origin "$C:refs/heads/lab/131-placeholder-34-acceptance"
git ls-remote origin lab/131-placeholder-34-acceptance
git show --stat "$C"
GIT_OPTIONAL_LOCKS=0 git status --short
git branch --show-current
"$B/lab-lock" status
```

The resulting SHA and actual delivery output are in the local capture at `$W/delivery.log`. Recording that output in the committed log would change the SHA.
