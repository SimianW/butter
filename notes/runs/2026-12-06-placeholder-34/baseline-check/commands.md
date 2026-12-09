# Baseline check command log

Times are UTC. The harness working directory was the lab's main checkout. Raw captures stay local.

```sh
cd ~/Dev/butter
B=~/.local/share/chatgpt-lab/bin
D=~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34
W="$D/baseline-check-private"
T="$D/tree4"
O="$T/notes/runs/2026-12-06-placeholder-34/baseline-check"
```

## Checkout and inputs

Read the acceptance, stream-blocking and stream-cause reports and command logs via
`git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/<file>`.
The initial `git fetch origin` exited 0 with no output. The read-only provenance check also ran during the first replay.

```text
[2026-12-07T01:41:49Z] env GIT_OPTIONAL_LOCKS=0 git status --short
exit 0

[2026-12-07T01:41:49Z] git branch --show-current
main
exit 0

[2026-12-07T01:41:49Z] git rev-parse HEAD origin/lab/131-placeholder-34-acceptance
1ca72166927eb011f9dee60102268d3578e67707
d905fc68138060412c90443cad167ed5f516e8c4
exit 0

[2026-12-07T01:41:49Z] git diff --exit-code ca05c88 HEAD -- lab/harness
exit 0

[2026-12-07T01:41:49Z] git rev-parse ca05c88:lab/harness/stream-replay-live.mjs HEAD:lab/harness/stream-replay-live.mjs
fb333d022ed7773b17dc68575dbd5e330a5dce71
fb333d022ed7773b17dc68575dbd5e330a5dce71
exit 0

[2026-12-07T01:41:49Z] diff -qr ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension
Files ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css and ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css differ
exit 1

[2026-12-07T01:41:49Z] diff -u ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css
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
exit 1

[2026-12-07T01:41:49Z] sha256sum ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css
07275b259cd1dff47fa9d43c61ad2644ecad6b70ce914611ff78b450b18ecf1b  ~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension/stream/containment.css
fc9c47d795af10b23638acd40f1fd5a4dbd816c8a876909295b29220589498d5  ~/snap/chromium/common/ph131/acceptance-2026-12-06/fixed34/butter/extension/stream/containment.css
exit 0

[2026-12-07T01:41:49Z] git show ca05c88:extension/stream/containment.css | sha256sum
07275b259cd1dff47fa9d43c61ad2644ecad6b70ce914611ff78b450b18ecf1b  -
exit 0 0

[2026-12-07T01:41:49Z] git show 9842bdf:extension/stream/containment.css | sha256sum
fc9c47d795af10b23638acd40f1fd5a4dbd816c8a876909295b29220589498d5  -
exit 0 0

[2026-12-07T01:41:49Z] jq -r .labs\[\]\ \|\ \[.id\,\ \(.fixtures\ \|\ has\(\"ats12\"\)\)\,\ .display\]\ \|\ @tsv ~/.local/share/chatgpt-lab/labs.json
1	false	:99
2	true	:98
exit 0

[2026-12-07T01:41:49Z] env TZ=UTC stat -c %y\ %N /snap/chromium/current ~/.local/share/chatgpt-lab/bin/lab ~/.local/share/chatgpt-lab/labs.json
2026-11-19 14:51:51.908855455 +0000 '/snap/chromium/current' -> '3593'
2026-11-04 05:25:46.715467724 +0000 '~/.local/share/chatgpt-lab/bin/lab'
2026-11-30 01:14:15.703090014 +0000 '~/.local/share/chatgpt-lab/labs.json'
exit 0

[2026-12-07T01:41:49Z] node --version
v24.17.0
exit 0
```

## Replay and cleanup

`bash "$W/run.sh"` ran the commands below. Each replay's stripped output is in its own log.

```text
[2026-12-07T01:39:15.607Z] start $B/lab-lock acquire --lab auto --owner ph131-base --wait 1800 --perf --needs-fixture ats12
[2026-12-07T01:39:15.661Z] exit=0 acquire; lab=2
[2026-12-07T01:39:15.662Z] start python3 -u "$D/stream-cause-private/load.py" "$lab" "$W" > "$W/load.jsonl"
[2026-12-07T01:39:15.663Z] start sleep 20 (idle before first restart, matching stream-cause)
[2026-12-07T01:39:35.665Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-base EXT=~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension LABEL=a-main FIXTURE=ats12 OPTS='{"rail":true,"bookmark":true}' READER=heights,wheel,drag VEILPROBE=1 OUT=$W/a-main.json node lab/harness/stream-replay-live.mjs > $W/a-main.raw.log 2>&1
[2026-12-07T01:44:12.800Z] exit=0 a-main
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 78.2, first chunk 607, last chunk 107441.7, in_progress on 2598.3, in_progress gone 105797.3, observed until 112727.3; in_progress transitions 2; butter mark batches 68 (seen +24, unrendered +571)
REPORT laf totals: before in_progress gone {"frames":354,"blockingMs":28496.2,"longestMs":757.4}, after {"frames":2,"blockingMs":6.7,"longestMs":328.7}
PASS replay-streams
PASS no-escape
REPORT network: guard-blocked non-GET 11 [["POST /v1/sdk_exception",1],["POST /ces/v1/rgstr",6],["POST /backend-api/codex/notification/subscriptions",1],["POST /backend-api/ads-manager/sidebar/opportunity",1],["POST /backend-api/amphora/<id>",1],["POST /cdn-cgi/challenge-platform/h/g/jsd/oneshot/<id>",1]], WebSockets closed 44
PASS server-unchanged
SUMMARY a-main: 0 FAILs
[2026-12-07T01:44:12.835Z] main at 28496.2 ms; acceptance baseline not restored
[2026-12-07T01:44:12.836Z] start node "$W/environment.mjs" "$lab" (main environment)
[2026-12-07T01:44:13.072Z] exit=0 main environment
[2026-12-07T01:44:13.073Z] start timeout --kill-after=10s 330s env LAB_ID=2 LAB_OWNER=ph131-base EXT= LABEL=a-native FIXTURE=ats12  READER=heights,wheel,drag VEILPROBE=1 OUT=$W/a-native.json node lab/harness/stream-replay-live.mjs > $W/a-native.raw.log 2>&1
[2026-12-07T01:50:47.247Z] exit=124 a-native
PASS replay-hook
REPORT laf marks (ms after Enter): replay POST 159.8, first chunk 868.4, last chunk 107856.5, in_progress on 2739.1, in_progress gone 107410.1, observed until 113166.2; in_progress transitions 2; butter mark batches 0 (seen +0, unrendered +0)
REPORT laf totals: before in_progress gone {"frames":272,"blockingMs":75623,"longestMs":3206.5}, after {"frames":2,"blockingMs":0,"longestMs":309.1}
PASS replay-streams
PASS no-escape
REPORT network: guard-blocked non-GET 6 [["POST /v1/sdk_exception",1],["POST /ces/v1/rgstr",2],["POST /backend-api/codex/notification/subscriptions",1],["POST /backend-api/ads-manager/sidebar/opportunity",1],["POST /cdn-cgi/challenge-platform/h/g/jsd/oneshot/<id>",1]], WebSockets closed 48
PASS server-unchanged
SUMMARY a-native: 1 FAIL
[2026-12-07T01:50:47.258Z] start $B/lab-restore --lab 2 --owner ph131-base
restored {"lab":2,"restarted":false,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":4112505,"extensions":[],"flags":[]},"at":"2026-12-07T01:50:51.713Z","ok":true}
[2026-12-07T01:50:51.734Z] exit=0 restore
[2026-12-07T01:50:51.735Z] start $B/lab-lock release --lab 2 --owner ph131-base
{"lab": 2, "lab_released": true, "perf_released": true}
[2026-12-07T01:50:51.785Z] exit=0 release
[2026-12-07T01:50:51.787Z] exit=143 load sampler (terminated after cleanup)
[2026-12-07T01:50:51.788Z] start $B/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
[2026-12-07T01:50:51.852Z] exit=0 status
[2026-12-07T01:50:51.853Z] exit=1 sequence
```

A separate process, `python3 -u "$W/log-clock.py" "$W" > "$W/log-clock.log"`, watched file timestamps
for two harness milestones per run and exited 0 when the sequence finished.

```text
2026-12-07T01:40:20.738+00:00 a-main.raw.log PASS replay-hook
2026-12-07T01:42:13.658+00:00 a-main.raw.log REPORT long animation frames,
2026-12-07T01:44:57.559+00:00 a-native.raw.log PASS replay-hook
2026-12-07T01:46:50.857+00:00 a-native.raw.log REPORT long animation frames,
```

Output of the environment check above, taken after main and before native.

```text
Chromium Chrome/157.0.8103.50 CDP protocol 1.3
Snap revision 3593
Lab 2 display :98 profile ~/snap/chromium/common/chatgpt-lab2-profile
Selected launch flags ["--disable-features=TFLiteLanguageDetectionEnabled","--no-first-run","--no-default-browser-check","--window-position=0,0","--window-size=1600,1000"]
Extra flags []
Unpacked extensions ["~/snap/chromium/common/ph131/acceptance-2026-12-06/main/butter/extension"]
GPU devices [{"vendorId":32902,"deviceId":39880,"vendorString":"Google Inc. (Mesa)","deviceString":"ANGLE (Mesa, llvmpipe (LLVM 21.1.8 256 bits), OpenGL 4.5 (Core Profile) Mesa 26.0.3-1ubuntu1)"}]
GPU renderer {"glRenderer":"ANGLE (Mesa, llvmpipe (LLVM 21.1.8 256 bits), OpenGL 4.5 (Core Profile) Mesa 26.0.3-1ubuntu1)","glVendor":"Google Inc. (Mesa)","glImplementationParts":"(gl=egl-angle,angle=opengl)","displayType":"ANGLE_OPENGL"}
GPU/compositing status {"2d_canvas":"disabled_software","direct_rendering_display_compositor":"disabled_off_ok","gpu_compositing":"disabled_software","multiple_raster_threads":"disabled_off","rasterization":"disabled_software","webgl":"disabled_off","webgpu":"disabled_off","webgpu_on_vk_via_gl_interop":"disabled_off"}
Extension targets ["service_worker"]
Window bounds {"left":0,"top":0,"width":1599,"height":999,"windowState":"normal"}
Page geometry and build meta {"viewport":{"width":1599,"height":912,"devicePixelRatio":1},"screen":{"width":1600,"height":1000},"scrollPortHeight":912,"buildMeta":[]}
```

The native replay was still in the reader phase near its 330-second wrapper limit. After stream measurements finished, suspended only the outer monitor and watched its child until harness exit or a 185-second deadline. The monitor was then resumed. The replay kept the original page, send guards and invocation.

```text
[2026-12-07T01:49:11.648Z] kill -STOP 4112479 (native timeout monitor, replay child 4112480)
[2026-12-07T01:50:47.244Z] Native harness exited (state Z).
[2026-12-07T01:50:47.245Z] kill -CONT 4112479 (resume timeout monitor)
```

## Analysis and privacy

```text
[2026-12-07T01:51:15+00:00] python3 "$W/analyze.py" "$D" "$O"
Validated 2/2 new captures and 15 historical captures against their recorded LoAF and turn totals.
a-main: 28496.2 ms, 354 LoAFs, 95.35 ms median style/layout to end, safety PASS, load flags 2/2.
a-native: 75623.0 ms, 272 LoAFs, 94.35 ms median style/layout to end, safety PASS, load flags 0/0.

[2026-12-07T01:51:15+00:00] python3 "$W/privacy.py" "$D" "$O"
Acceptance privacy grep exit 1 (no matches)
```

The privacy scan reads the acceptance pattern from its original publish script and runs
`grep -rnE` against the complete delivery directory. The wrapper succeeds when grep exits 1.

## Delivery and done-check

```sh
git fetch origin
parent=$(git rev-parse origin/lab/131-placeholder-34-acceptance)
export GIT_INDEX_FILE="<index in a private temporary directory>"
git read-tree "$parent"
git --work-tree="$T" add notes/runs/2026-12-06-placeholder-34/baseline-check
git diff --cached --check "$parent"
git diff --cached --name-status "$parent"
C=$(git commit-tree "$(git write-tree)" -p "$parent" -m "Lab: why the stream-cause round's baseline moved, and the 34 px gap remeasured (#131)")
unset GIT_INDEX_FILE
git push origin "$C:refs/heads/lab/131-placeholder-34-acceptance"
git ls-remote origin lab/131-placeholder-34-acceptance
git show --stat "$C"
GIT_OPTIONAL_LOCKS=0 git status --short
git branch --show-current
"$B/lab-lock" status
```

Actual delivery output is in the local capture at `$W/delivery.log`. It is outside this commit so it can record the resulting SHA.
