# Stage 4 command log

Times are UTC. Replay output is in the stripped per-run logs. The fixed34 diff includes manifest whitespace, the version name, and the single containment rule with its lab comment.

```text
[2026-11-30T05:09:13Z] git diff --name-only --exit-code 7f31108 HEAD -- extension/ 
[2026-11-30T05:09:13Z] exit 0

[2026-11-30T05:09:13Z] jq -r .version_name ~/snap/chromium/common/ph131/leave/butter/manifest.json 
[2026-11-30T05:09:13Z] exit 0
0.1.0-alpha.23+ph.leave

[2026-11-30T05:09:13Z] jq -r .version_name ~/snap/chromium/common/ph131/fixed34/butter/manifest.json 
[2026-11-30T05:09:13Z] exit 0
0.1.0-alpha.23+ph.fixed34

[2026-11-30T05:09:13Z] jq -r .version_name ~/snap/chromium/common/ph131/adaptive/butter/manifest.json 
[2026-11-30T05:09:13Z] exit 0
0.1.0-alpha.23+ph.adaptive

[2026-11-30T05:09:13Z] diff -r extension ~/snap/chromium/common/ph131/fixed34/butter 
[2026-11-30T05:09:13Z] exit 1
diff -r extension/manifest.json ~/snap/chromium/common/ph131/fixed34/butter/manifest.json
5c5
<   "version_name": "0.1.0-alpha.23",
---
>   "version_name": "0.1.0-alpha.23+ph.fixed34",
15,16c15,20
<       "matches": ["<url>"],
<       "css": ["stream/containment.css"],
---
>       "matches": [
>         "<url>"
>       ],
>       "css": [
>         "stream/containment.css"
>       ],
57c61,63
<       "matches": ["<url>"],
---
>       "matches": [
>         "<url>"
>       ],
81c87,90
<   "permissions": ["storage", "unlimitedStorage"],
---
>   "permissions": [
>     "storage",
>     "unlimitedStorage"
>   ],
84c93,96
<       "suggested_key": { "default": "Alt+Shift+M", "mac": "Alt+Shift+M" },
---
>       "suggested_key": {
>         "default": "Alt+Shift+M",
>         "mac": "Alt+Shift+M"
>       },
88c100,103
<       "suggested_key": { "default": "Alt+Shift+Q", "mac": "Alt+Shift+Q" },
---
>       "suggested_key": {
>         "default": "Alt+Shift+Q",
>         "mac": "Alt+Shift+Q"
>       },
92c107,110
<       "suggested_key": { "default": "Alt+Shift+O", "mac": "Alt+Shift+O" },
---
>       "suggested_key": {
>         "default": "Alt+Shift+O",
>         "mac": "Alt+Shift+O"
>       },
108,109c126,131
<       "resources": ["popup/fonts/nunito-latin.woff2"],
<       "matches": ["<url>"],
---
>       "resources": [
>         "popup/fonts/nunito-latin.woff2"
>       ],
>       "matches": [
>         "<url>"
>       ],
diff -r extension/stream/containment.css ~/snap/chromium/common/ph131/fixed34/butter/stream/containment.css
30c30,32
<   contain-intrinsic-size: auto 120px;
---
>   /* Lab variant (lab/variants/placeholder/fixed.patch, #131): a never-rendered block's placeholder
>      nearer the real blocks' heights; the half pixel keeps it off the heights real blocks have. */
>   contain-intrinsic-size: auto 34px;

[2026-11-30T05:09:13Z] ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner ph131-held --wait 1800 --perf 
[2026-11-30T05:11:01Z]
diff -u <(jq -S 'del(.version_name)' extension/manifest.json) <(jq -S 'del(.version_name)' ~/snap/chromium/common/ph131/fixed34/butter/manifest.json)
[2026-11-30T05:11:01Z] exit 0
[2026-11-30T05:15:53Z]
~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": true, "owner": "lf195-s4"}
{"lab": "perf", "held": true, "owner": "lf195-s4"}
[2026-11-30T05:15:53Z] exit 0
[2026-11-30T05:33:07Z] exit 0
2

[2026-11-30T05:33:07Z] timeout --kill-after=10s 320s env -u PROBE -u PHASES -u REC -u NOSEND -u OPTS -u DOWN_STEPS -u ARROW LAB_ID=2 LAB_OWNER=ph131-held EXT= LABEL=native-d1 FIXTURE=ats12 READER=heights\,down\,dragfirst VEILPROBE=1 OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/native-d1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/native-d1.raw.log 2>&1
[2026-11-30T05:37:45Z] exit 1

[2026-11-30T05:37:45Z] rg \^REPORT\ reader\ \(read-down\|drag-first\) ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/native-d1.raw.log 
[2026-11-30T05:37:45Z] exit 0
REPORT reader read-down: 30 wheel steps of 700 px down from the view after completion (DOWN_STEPS 30); scrollTop 9722 → 30722, scrollHeight 47381 → 47381, held 0 → 0; after drawing, 150 frames sampled, 150 with an element tracked in both samples; backward frames (> 4 px against the motion) 0 (sum 0 px, largest 0 px; first -); overshoot frames (more than one step + 4 px) 0 (largest 0 px); in-view reflow frames (tracked elements moved > 4 px apart) 0 (largest 0 px); frames with a tested point on a block whose content was skipped (blank under the reader's eye) 0 (longest run 0 frames), on a held block 0 (longest run 0 frames); per step (30 steps, 30 block-tracked): net content motion against the step > 4 px in 0 (median 0, largest 0 px), scrollTop beyond the step > 4 px in 0 (median 0, largest 0 px)
REPORT reader read-down frame-start (can show a state never drawn): 150 frames sampled, 150 with an element tracked in both samples; backward frames (> 4 px against the motion) 0 (sum 0 px, largest 0 px; first -); overshoot frames (more than one step + 4 px) 0 (largest 0 px); in-view reflow frames (tracked elements moved > 4 px apart) 0 (largest 0 px); frames with a tested point on a block whose content was skipped (blank under the reader's eye) 0 (longest run 0 frames), on a held block 0 (longest run 0 frames)
REPORT reader drag-first: thumb pressed 18 px above the track's end, 40 moves of 5 px; scrollHeight 47381 at the start, 47381 at the end; scrollTop 46469 → 35798; after drawing, 136 frames sampled, 136 with an element tracked in both samples; backward frames (> 4 px against the motion) 0 (sum 0 px, largest 0 px; first -); in-view reflow frames (tracked elements moved > 4 px apart) 0 (largest 0 px); frame-start backward 0, reflow 0; scrollTop against the thumb's position: gap > 4 px in 7/40 moves, largest 5.3 px at move 39 (reached 36066, implied 36060.7) with the usable track measured before the drag (870.6 px); gap > 4 px in 39/40 moves, largest 110.7 px at move 40 (reached 35798, implied 35687.3) with the track from ARROW=15 (862 px); held 0 at the drag's start, 0 at its end; the press-point search made 1 test drag of 16 px and scrolled at most 854 px up from the end
[2026-11-30T05:37:45Z] Waiting for native phase validation
[2026-11-30T05:37:45Z] Native phase validation complete

[2026-11-30T05:37:45Z] timeout --kill-after=10s 320s env -u PROBE -u PHASES -u REC -u NOSEND -u OPTS -u DOWN_STEPS -u ARROW LAB_ID=2 LAB_OWNER=ph131-held EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-d1 FIXTURE=ats12 READER=heights\,down\,dragfirst VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/leave-d1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/leave-d1.raw.log 2>&1
[2026-11-30T05:42:01Z] exit 0

[2026-11-30T05:42:01Z] timeout --kill-after=10s 320s env -u PROBE -u PHASES -u REC -u NOSEND -u OPTS -u DOWN_STEPS -u ARROW LAB_ID=2 LAB_OWNER=ph131-held EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-d1 FIXTURE=ats12 READER=heights\,down\,dragfirst VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/fixed34-d1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/fixed34-d1.raw.log 2>&1
[2026-11-30T05:46:10Z] exit 0

[2026-11-30T05:46:10Z] timeout --kill-after=10s 320s env -u PROBE -u PHASES -u REC -u NOSEND -u OPTS -u DOWN_STEPS -u ARROW LAB_ID=2 LAB_OWNER=ph131-held EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-d2 FIXTURE=ats12 READER=heights\,down\,dragfirst VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/leave-d2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/leave-d2.raw.log 2>&1
[2026-11-30T05:50:25Z] exit 0

[2026-11-30T05:50:25Z] timeout --kill-after=10s 320s env -u PROBE -u PHASES -u REC -u NOSEND -u OPTS -u DOWN_STEPS -u ARROW LAB_ID=2 LAB_OWNER=ph131-held EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-d2 FIXTURE=ats12 READER=heights\,down\,dragfirst VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/fixed34-d2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/fixed34-d2.raw.log 2>&1
[2026-11-30T05:54:30Z] exit 0

[2026-11-30T05:54:30Z] timeout --kill-after=10s 320s env -u PROBE -u PHASES -u REC -u NOSEND -u OPTS -u DOWN_STEPS -u ARROW LAB_ID=2 LAB_OWNER=ph131-held EXT=~/snap/chromium/common/ph131/adaptive/butter LABEL=adaptive-d1 FIXTURE=ats12 READER=heights\,down\,dragfirst VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/adaptive-d1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-4/adaptive-d1.raw.log 2>&1
[2026-11-30T05:58:35Z] exit 0
[2026-11-30T05:58:35Z] Finishing after 1528 s under the lab and perf locks

[2026-11-30T05:58:35Z] ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-held 
[2026-11-30T05:58:45Z] exit 0
restore lab 2: restarting browser (now {"pid":3707912,"extensions":["~/snap/chromium/common/ph131/adaptive/butter"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 3716958)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3716958,"extensions":[],"flags":[]},"at":"2026-11-30T05:58:45.455Z","ok":true}

[2026-11-30T05:58:45Z] ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-held 
[2026-11-30T05:58:45Z] exit 0
{"lab": 2, "lab_released": true, "perf_released": true}

[2026-11-30T05:58:45Z] ~/.local/share/chatgpt-lab/bin/lab-lock status 
[2026-11-30T05:58:45Z] exit 0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

## Final checks

```text
[2026-11-30T05:59:29Z] git status --short extension/
[2026-11-30T05:59:29Z] exit 0

[2026-11-30T05:59:29Z] git diff --exit-code HEAD -- lab/harness/stream-reader-probe.mjs
[2026-11-30T05:59:29Z] exit 0

[2026-11-30T05:59:29Z] grep -rnE "$privacy_pattern" notes/runs/2026-11-30-placeholder-height/stage-4-held
[2026-11-30T05:59:29Z] exit 1
```
