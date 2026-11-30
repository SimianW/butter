# Stage 5 command log

Times are UTC. Replay output is in the stripped per-run logs. Raw captures stay in the lab captures directory. Each timed invocation allows a 10 s termination grace period.

```text

[2026-11-30T06:01:55Z] ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner ph131-s5 --wait 1800 --perf
[2026-11-30T06:23:17Z] exit 0
2

[2026-11-30T06:23:17Z] LAB_ID=2 LAB_OWNER=ph131-s5 timeout --kill-after=10s 330s env EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-w1 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/fixed34-w1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/fixed34-w1.raw.log 2>&1
[2026-11-30T06:27:17Z] exit 0

[2026-11-30T06:27:17Z] LAB_ID=2 LAB_OWNER=ph131-s5 timeout --kill-after=10s 330s env EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-w2 FIXTURE=ats12 READER=heights\,wheel\,drag VEILPROBE=1 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/fixed34-w2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/fixed34-w2.raw.log 2>&1
[2026-11-30T06:31:21Z] exit 0

[2026-11-30T06:31:21Z] LAB_ID=2 LAB_OWNER=ph131-s5 timeout --kill-after=10s 300s env EXT= LABEL=t09-native FIXTURE=math9 PHASES=stream REC=~/Dev/butter/lab/harness/recordings/t09.json OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/t09-native.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/t09-native.raw.log 2>&1
[2026-11-30T06:34:59Z] exit 1

[2026-11-30T06:34:59Z] LAB_ID=2 LAB_OWNER=ph131-s5 timeout --kill-after=10s 300s env EXT=~/snap/chromium/common/ph131/leave/butter LABEL=t09-leave FIXTURE=math9 PHASES=stream REC=~/Dev/butter/lab/harness/recordings/t09.json OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/t09-leave.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/t09-leave.raw.log 2>&1
[2026-11-30T06:38:28Z] exit 1

[2026-11-30T06:38:28Z] LAB_ID=2 LAB_OWNER=ph131-s5 timeout --kill-after=10s 300s env EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=t09-fixed34 FIXTURE=math9 PHASES=stream REC=~/Dev/butter/lab/harness/recordings/t09.json OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/t09-fixed34.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/t09-fixed34.raw.log 2>&1
[2026-11-30T06:42:02Z] exit 0

[2026-11-30T06:42:02Z] ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-s5
[2026-11-30T06:42:13Z] exit 0
restore lab 2: restarting browser (now {"pid":3805342,"extensions":["~/snap/chromium/common/ph131/fixed34/butter"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 3812951)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3812951,"extensions":[],"flags":[]},"at":"2026-11-30T06:42:13.072Z","ok":true}

[2026-11-30T06:42:13Z] ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-s5
[2026-11-30T06:42:13Z] exit 0
{"lab": 2, "lab_released": true, "perf_released": true}

[2026-11-30T06:42:13Z] ~/.local/share/chatgpt-lab/bin/lab-lock status
[2026-11-30T06:42:13Z] exit 0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

## Final checks

```text
[2026-11-30T06:42:25Z] python3 ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-5/report.py
[2026-11-30T06:42:25Z] exit 0

[2026-11-30T06:42:25Z] git status --short extension/ lab/
[2026-11-30T06:42:25Z] exit 0

[2026-11-30T06:42:25Z] grep -rnE with the requested privacy pattern against notes/runs/2026-11-30-placeholder-height/stage-5-fixed34/
[2026-11-30T06:42:25Z] exit 1
```
