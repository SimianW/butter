# Stream-cause command log

Times are UTC. Read-only commands with related output are grouped. The lab command log preserves the timestamps emitted by the runner.

```sh
B=~/.local/share/chatgpt-lab/bin
C=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
W=$C/stream-cause-private
T=$C/tree3
D=$T/notes/runs/2026-12-06-placeholder-34/stream-cause
X=~/snap/chromium/common/ph131/acceptance-2026-12-06
```

## Before 2026-12-07T00:44:47Z · Setup and verification

```sh
cat ~/.agents/machine.md
cat lab/README.md notes/runs/README.md
git rev-parse --show-toplevel --git-common-dir
git branch --show-current
git status --short
git -C ~/Dev/butter fetch origin
git -C ~/Dev/butter branch --show-current
GIT_OPTIONAL_LOCKS=0 git -C ~/Dev/butter status --short
git -C ~/Dev/butter rev-parse --short HEAD
git ls-remote origin lab/131-placeholder-34-acceptance
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/report.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/commands.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/stream-blocking/report.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/stream-blocking/commands.md
sed -n '1,100p' notes/runs/2026-11-30-placeholder-height/stage-7-slow-stretch/commands.md
sed -n '1,42p' notes/runs/2026-11-30-placeholder-height/stage-7-slow-stretch/summary.md
diff -qr "$X/main" "$X/fixed34"
diff -u "$X"/{main,fixed34}/butter/extension/stream/containment.css
git diff --numstat ca05c88 9842bdf -- extension
git show ca05c88:extension/stream/containment.css | sha256sum
git show 9842bdf:extension/stream/containment.css | sha256sum
sha256sum "$X"/{main,fixed34}/butter/extension/stream/containment.css
"$B/lab-lock" status
node --check "$W/stream-replay-live.mjs"
node --check "$W/visibility-probe.mjs"
python3 -m py_compile "$W/load.py"
bash -n "$W/run.sh"
```

```text
T3 worktree branch: chore/ph131-stream-blocking-cause (status empty)
Actual lab harness checkout: main at f742d9c (status empty)
Initial lab report branch: c4ef0777f6ee8a01e44d6a984b8de240fbabdbc3
Prior acceptance median LoAF blocking: 1626.7 main, 1899.8 fixed34
Prior Stage 7 load: per-second busy CPU and the three hottest process names
Lab config read without printing private fields: lab 1 has no ats12; lab 2 has ats12
Recursive diff exit 1: only butter/extension/stream/containment.css differs
-  contain-intrinsic-size: auto 120px;
+  contain-intrinsic-size: auto 34px;
1	1	extension/stream/containment.css
07275b259cd1dff47fa9d43c61ad2644ecad6b70ce914611ff78b450b18ecf1b  ca05c88 and main copy
fc9c47d795af10b23638acd40f1fd5a4dbd816c8a876909295b29220589498d5  9842bdf and 34 px copy
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
All syntax checks exited 0.
```

Read the private lab README with private connection details omitted from output, inspected the replay and LoAF helpers and copied the harness into `$W`. The copy changes helper import resolution, registers a separate page init script, and reads its aggregate result after the usual LoAF collection. Created the shell runner and CPU sampler in the same private directory. The exact replay and cleanup commands follow.

## 2026-12-07T00:44:47Z · `bash "$W/run.sh"`

```text
[2026-12-07T00:44:47.215Z] start $B/lab-lock acquire --lab auto --owner ph131-cause --wait 1800 --perf --needs-fixture ats12
[2026-12-07T00:44:47.273Z] exit=0 acquire; lab=2
[2026-12-07T00:44:47.274Z] start python3 -u "$W/load.py" "$lab" "$W" > "$W/load.jsonl"
[2026-12-07T00:44:47.275Z] start sleep 20 (idle baseline before browser restart)
[2026-12-07T00:45:07.277Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=r01-main FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r01-main.json node $W/stream-replay-live.mjs > $W/r01-main.raw.log 2>&1
[2026-12-07T00:49:43.011Z] exit=0 r01-main
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 89.4, first chunk 477.8, last chunk 107468.2, in_progress on 2626.9, in_progress gone 105757.5, observed until 112700.9; in_progress transitions 2; butter mark batches 65 (seen +24, unrendered +571)
REPORT stream-block visibility {"enterUtcMs":1796604351745,"uniqueRendered":25,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":25,"trueEvents":614,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":25},{"seconds":60,"observedMs":60129,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":25},{"seconds":76,"observedMs":76163,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":25},{"seconds":77,"observedMs":77224,"activeTurns":1,"rendered":23,"skipped":414,"unknown":2,"uniqueRendered":25},{"seconds":100,"observedMs":100197,"activeTurns":1,"rendered":23,"skipped":574,"unknown":2,"uniqueRendered":25}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r01-main: 0 FAILs
[2026-12-07T00:49:43.023Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=r02-fixed34 FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r02-fixed34.json node $W/stream-replay-live.mjs > $W/r02-fixed34.raw.log 2>&1
[2026-12-07T00:54:23.165Z] exit=0 r02-fixed34
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 79.6, first chunk 472.9, last chunk 107441.5, in_progress on 2604.1, in_progress gone 105779.6, observed until 112697.7; in_progress transitions 2; butter mark batches 66 (seen +24, unrendered +570)
REPORT stream-block visibility {"enterUtcMs":1796604627931,"uniqueRendered":25,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":25,"trueEvents":616,"samples":[{"seconds":30,"observedMs":30001,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":25},{"seconds":60,"observedMs":60102,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":25},{"seconds":76,"observedMs":76000,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":25},{"seconds":77,"observedMs":77430,"activeTurns":1,"rendered":23,"skipped":414,"unknown":3,"uniqueRendered":25},{"seconds":100,"observedMs":100202,"activeTurns":1,"rendered":23,"skipped":573,"unknown":2,"uniqueRendered":25}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r02-fixed34: 0 FAILs
[2026-12-07T00:54:23.177Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=r03-fixed34 FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r03-fixed34.json node $W/stream-replay-live.mjs > $W/r03-fixed34.raw.log 2>&1
[2026-12-07T00:59:02.606Z] exit=0 r03-fixed34
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 112.2, first chunk 644.9, last chunk 107475.1, in_progress on 2633.1, in_progress gone 105866.7, observed until 112641.2; in_progress transitions 2; butter mark batches 65 (seen +24, unrendered +571)
REPORT stream-block visibility {"enterUtcMs":1796604908309,"uniqueRendered":26,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":26,"trueEvents":618,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":26},{"seconds":60,"observedMs":60107,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":26},{"seconds":76,"observedMs":76000,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":26},{"seconds":77,"observedMs":77443,"activeTurns":1,"rendered":23,"skipped":413,"unknown":4,"uniqueRendered":26},{"seconds":100,"observedMs":100303,"activeTurns":1,"rendered":23,"skipped":568,"unknown":9,"uniqueRendered":26}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r03-fixed34: 0 FAILs
[2026-12-07T00:59:02.618Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=r04-main FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r04-main.json node $W/stream-replay-live.mjs > $W/r04-main.raw.log 2>&1
[2026-12-07T01:03:36.513Z] exit=0 r04-main
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 78.7, first chunk 618.7, last chunk 107445.3, in_progress on 2601.8, in_progress gone 105841.4, observed until 112728.4; in_progress transitions 2; butter mark batches 65 (seen +30, unrendered +563)
REPORT stream-block visibility {"enterUtcMs":1796605187752,"uniqueRendered":25,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":25,"trueEvents":607,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":25},{"seconds":60,"observedMs":60284,"activeTurns":1,"rendered":23,"skipped":328,"unknown":1,"uniqueRendered":25},{"seconds":76,"observedMs":76000,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":25},{"seconds":77,"observedMs":77436,"activeTurns":1,"rendered":23,"skipped":414,"unknown":3,"uniqueRendered":25},{"seconds":100,"observedMs":100185,"activeTurns":1,"rendered":23,"skipped":574,"unknown":2,"uniqueRendered":25}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r04-main: 0 FAILs
[2026-12-07T01:03:36.525Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=r05-main FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r05-main.json node $W/stream-replay-live.mjs > $W/r05-main.raw.log 2>&1
[2026-12-07T01:08:13.783Z] exit=0 r05-main
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 77.6, first chunk 613.1, last chunk 107441.3, in_progress on 2599, in_progress gone 105576.8, observed until 112589.5; in_progress transitions 2; butter mark batches 65 (seen +24, unrendered +571)
REPORT stream-block visibility {"enterUtcMs":1796605461984,"uniqueRendered":25,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":25,"trueEvents":618,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":25},{"seconds":60,"observedMs":60000,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":25},{"seconds":76,"observedMs":76089,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":25},{"seconds":77,"observedMs":77363,"activeTurns":1,"rendered":23,"skipped":413,"unknown":3,"uniqueRendered":25},{"seconds":100,"observedMs":100321,"activeTurns":1,"rendered":23,"skipped":572,"unknown":5,"uniqueRendered":25}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r05-main: 0 FAILs
[2026-12-07T01:08:13.794Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=r06-fixed34 FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r06-fixed34.json node $W/stream-replay-live.mjs > $W/r06-fixed34.raw.log 2>&1
[2026-12-07T01:12:54.485Z] exit=0 r06-fixed34
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 78, first chunk 650.2, last chunk 107441.9, in_progress on 2599.3, in_progress gone 105820.8, observed until 112816.3; in_progress transitions 2; butter mark batches 65 (seen +24, unrendered +572)
REPORT stream-block visibility {"enterUtcMs":1796605738424,"uniqueRendered":25,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":25,"trueEvents":616,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":25},{"seconds":60,"observedMs":60179,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":25},{"seconds":76,"observedMs":76006,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":25},{"seconds":77,"observedMs":77294,"activeTurns":1,"rendered":23,"skipped":413,"unknown":3,"uniqueRendered":25},{"seconds":100,"observedMs":100241,"activeTurns":1,"rendered":23,"skipped":574,"unknown":2,"uniqueRendered":25}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r06-fixed34: 0 FAILs
[2026-12-07T01:12:54.504Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension LABEL=r07-fixed34 FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r07-fixed34.json node $W/stream-replay-live.mjs > $W/r07-fixed34.raw.log 2>&1
[2026-12-07T01:17:34.405Z] exit=0 r07-fixed34
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 80, first chunk 672.4, last chunk 107475.2, in_progress on 2603.7, in_progress gone 106009.4, observed until 112575.9; in_progress transitions 2; butter mark batches 66 (seen +30, unrendered +564)
REPORT stream-block visibility {"enterUtcMs":1796606019736,"uniqueRendered":27,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":27,"trueEvents":610,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":27},{"seconds":60,"observedMs":60115,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":27},{"seconds":76,"observedMs":76000,"activeTurns":1,"rendered":23,"skipped":413,"unknown":0,"uniqueRendered":27},{"seconds":77,"observedMs":77273,"activeTurns":1,"rendered":23,"skipped":413,"unknown":3,"uniqueRendered":27},{"seconds":100,"observedMs":100086,"activeTurns":1,"rendered":23,"skipped":573,"unknown":2,"uniqueRendered":27}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r07-fixed34: 0 FAILs
[2026-12-07T01:17:34.418Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-cause EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=r08-main FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/r08-main.json node $W/stream-replay-live.mjs > $W/r08-main.raw.log 2>&1
[2026-12-07T01:22:10.554Z] exit=0 r08-main
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 79.6, first chunk 456.1, last chunk 107452.4, in_progress on 2604.3, in_progress gone 105626.7, observed until 112631.5; in_progress transitions 2; butter mark batches 64 (seen +30, unrendered +567)
REPORT stream-block visibility {"enterUtcMs":1796606299877,"uniqueRendered":25,"uniqueRenderedStillMounted":24,"trackedTurns":1,"falseEvents":25,"trueEvents":615,"samples":[{"seconds":30,"observedMs":30000,"activeTurns":1,"rendered":24,"skipped":145,"unknown":0,"uniqueRendered":25},{"seconds":60,"observedMs":60000,"activeTurns":1,"rendered":23,"skipped":328,"unknown":0,"uniqueRendered":25},{"seconds":76,"observedMs":76142,"activeTurns":1,"rendered":23,"skipped":414,"unknown":0,"uniqueRendered":25},{"seconds":77,"observedMs":77531,"activeTurns":1,"rendered":23,"skipped":414,"unknown":3,"uniqueRendered":25},{"seconds":100,"observedMs":100268,"activeTurns":1,"rendered":23,"skipped":572,"unknown":4,"uniqueRendered":25}]}
PASS replay-streams
PASS no-escape
PASS server-unchanged
SUMMARY r08-main: 0 FAILs
[2026-12-07T01:22:10.566Z] start $B/lab-restore --lab 2 --owner ph131-cause
restore lab 2: restarting browser (now {"pid":4052335,"extensions":["~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 4062692)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":4062692,"extensions":[],"flags":[]},"at":"2026-12-07T01:22:21.060Z","ok":true}
[2026-12-07T01:22:21.081Z] exit=0 restore
[2026-12-07T01:22:21.082Z] start $B/lab-lock release --lab 2 --owner ph131-cause
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-07T01:22:21.141Z] exit=0 release
[2026-12-07T01:22:21.142Z] exit=143 load sampler (terminated after cleanup)
[2026-12-07T01:22:21.143Z] start $B/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-07T01:22:21.207Z] exit=0 status
[2026-12-07T01:22:21.208Z] exit=0 sequence
```

## 2026-12-07T01:22:23Z · Read results and check privacy

```sh
python3 "$W/analyze.py" "$W" "$D" > "$W/tables.md"
python3 "$W/metrics.py" "$W" > "$W/metrics.txt"
grep -rnE "$patterns" "$D" > "$W/privacy.raw.log"
```

The analysis scripts exited 0. Eight JSONs match the LoAF sums, fixture, lab and reader options. All eight have zero network escapes, the same five persisted turns after reload, one observed streaming turn and snapshots bracketing the 76 s timer. The findings are in [report.md](report.md). The acceptance privacy pattern was applied to the complete delivery directory.

## Delivery and done-check

```sh
cd ~/Dev/butter
git fetch origin
export GIT_INDEX_FILE=$(mktemp -u)
git read-tree origin/lab/131-placeholder-34-acceptance
git --work-tree="$T" add notes/runs/2026-12-06-placeholder-34/stream-cause
git diff --cached --check origin/lab/131-placeholder-34-acceptance
commit=$(git commit-tree "$(git write-tree)" -p origin/lab/131-placeholder-34-acceptance -m "Lab: whether the 34 px placeholder's extra stream blocking is its own, and why (#131)")
unset GIT_INDEX_FILE
git push origin "$commit:refs/heads/lab/131-placeholder-34-acceptance"
git ls-remote origin lab/131-placeholder-34-acceptance
git show --stat "$commit"
GIT_OPTIONAL_LOCKS=0 git status --short
git branch --show-current
"$B/lab-lock" status
```

Delivery output is kept in `$W/delivery.log`. Recording it here would change the commit it verifies.

[2026-12-07T01:23:00.931Z] Acceptance privacy grep exit 1 (no matches).
