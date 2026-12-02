# Stage 3 command log

Times are UTC. Replay stdout is in the stripped per-run logs. The diff commands returned 1 for the listed differences. Raw captures stay in the lab captures directory.

```text

[2026-11-30T02:44:16Z] git diff --name-only --exit-code 7f31108 HEAD -- extension/ 
[2026-11-30T02:44:16Z] exit 0

[2026-11-30T02:44:16Z] jq -r .version_name ~/snap/chromium/common/ph131/leave/butter/manifest.json 
[2026-11-30T02:44:16Z] exit 0
0.1.0-alpha.23+ph.leave

[2026-11-30T02:44:16Z] diff -r extension ~/snap/chromium/common/ph131/leave/butter 
[2026-11-30T02:44:16Z] exit 1
manifest.json

[2026-11-30T02:44:16Z] jq -r .version_name ~/snap/chromium/common/ph131/fixed/butter/manifest.json 
[2026-11-30T02:44:16Z] exit 0
0.1.0-alpha.23+ph.fixed42.5

[2026-11-30T02:44:16Z] diff -r extension ~/snap/chromium/common/ph131/fixed/butter 
[2026-11-30T02:44:16Z] exit 1
manifest.json
stream/containment.css

[2026-11-30T02:44:16Z] jq -r .version_name ~/snap/chromium/common/ph131/adaptive/butter/manifest.json 
[2026-11-30T02:44:16Z] exit 0
0.1.0-alpha.23+ph.adaptive

[2026-11-30T02:44:16Z] diff -r extension ~/snap/chromium/common/ph131/adaptive/butter 
[2026-11-30T02:44:16Z] exit 1
manifest.json
stream/containment.css
stream/offscreen.js

[2026-11-30T02:44:16Z] python3 ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/validate-builds.py 
[2026-11-30T02:44:16Z] exit 0
leave: 0.1.0-alpha.23+ph.leave; manifest differs semantically only in version_name; files match the expected diffs
fixed: 0.1.0-alpha.23+ph.fixed42.5; manifest differs semantically only in version_name; files match the expected diffs
adaptive: 0.1.0-alpha.23+ph.adaptive; manifest differs semantically only in version_name; files match the expected diffs

[2026-11-30T02:44:16Z] ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner ph131-cand --wait 1800 --perf 

[2026-11-30T03:00:43Z] ~/.local/share/chatgpt-lab/bin/lab-lock status
[2026-11-30T03:00:43Z] exit 0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": true, "owner": "lf195-s2"}
{"lab": "perf", "held": true, "owner": "lf195-s2"}
[2026-11-30T03:06:25Z] exit 0
2

[2026-11-30T03:06:25Z] timeout --kill-after=10s 330s env -u PROBE -u PHASES -u REC -u NOSEND LAB_ID=2 LAB_OWNER=ph131-cand EXT=~/snap/chromium/common/ph131/fixed/butter LABEL=fixed-1 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/fixed-1.json node lab/harness/stream-replay-live.mjs 
[2026-11-30T03:10:35Z] exit 0

[2026-11-30T03:10:35Z] timeout --kill-after=10s 330s env -u PROBE -u PHASES -u REC -u NOSEND LAB_ID=2 LAB_OWNER=ph131-cand EXT=~/snap/chromium/common/ph131/adaptive/butter LABEL=adaptive-1 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/adaptive-1.json node lab/harness/stream-replay-live.mjs 
[2026-11-30T03:14:38Z] exit 0

[2026-11-30T03:14:38Z] jq -e .reader.heights.beforeEnd.turnH\ \|\ if\ type\ ==\ \"number\"\ then\ .\ else\ error\(\"missing\ turn\ height\"\)\ end ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/adaptive-1.json 
[2026-11-30T03:14:38Z] exit 0
47495.4

[2026-11-30T03:14:38Z] timeout --kill-after=10s 330s env -u PROBE -u PHASES -u REC -u NOSEND LAB_ID=2 LAB_OWNER=ph131-cand EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-4 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/leave-4.json node lab/harness/stream-replay-live.mjs 
[2026-11-30T03:18:54Z] exit 0

[2026-11-30T03:18:54Z] timeout --kill-after=10s 330s env -u PROBE -u PHASES -u REC -u NOSEND LAB_ID=2 LAB_OWNER=ph131-cand EXT=~/snap/chromium/common/ph131/adaptive/butter LABEL=adaptive-2 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/adaptive-2.json node lab/harness/stream-replay-live.mjs 
[2026-11-30T03:23:04Z] exit 0

[2026-11-30T03:23:04Z] timeout --kill-after=10s 330s env -u PROBE -u PHASES -u REC -u NOSEND LAB_ID=2 LAB_OWNER=ph131-cand EXT=~/snap/chromium/common/ph131/fixed/butter LABEL=fixed-2 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-3/fixed-2.json node lab/harness/stream-replay-live.mjs 
[2026-11-30T03:27:07Z] exit 0

[2026-11-30T03:27:07Z] ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-cand 
[2026-11-30T03:27:17Z] exit 0
restore lab 2: restarting browser (now {"pid":3383996,"extensions":["~/snap/chromium/common/ph131/fixed/butter"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 3392701)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3392701,"extensions":[],"flags":[]},"at":"2026-11-30T03:27:17.838Z","ok":true}

[2026-11-30T03:27:17Z] ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-cand 
[2026-11-30T03:27:17Z] exit 0
{"lab": 2, "lab_released": true, "perf_released": true}

[2026-11-30T03:27:17Z] ~/.local/share/chatgpt-lab/bin/lab-lock status 
[2026-11-30T03:27:17Z] exit 0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

## Final checks

~~~text
[2026-11-30T03:28:12Z] git status --short extension/ lab/
[2026-11-30T03:28:12Z] exit 0
[2026-11-30T03:28:12Z] grep -rnE with the requested privacy pattern against notes/runs/2026-11-30-placeholder-height/stage-3-candidates
[2026-11-30T03:28:12Z] exit 1
~~~
