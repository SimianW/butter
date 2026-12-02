# Stage 7 lab commands (#131)

Commands ran from the worktree at `a7026db`. Times are UTC. `C` is the private stage 7 capture directory. `B` is the lab bin directory. The unchanged harness loaded the default read-only recording. Each replay reserved 225 s to start, with 25 s plus the 3 s timeout grace reserved for cleanup. Raw replay logs and JSON stayed in the private capture directory.

```bash
B=~/.local/share/chatgpt-lab/bin
C=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-7
D=notes/runs/2026-11-30-placeholder-height/stage-7-slow-stretch
```

## Logger dry run

```text
2026-11-30T07:36:05.671Z start /usr/bin/time -f "logger user=%Us sys=%Ss elapsed=%es cpu=%P" python3 "$C/ph131-s7-load.py" 5
2026-11-30T07:36:06.707Z 1.17 1.59 node-MainThread:6.0 plymouthd:3.0 python3:2.0
2026-11-30T07:36:07.707Z 1.17 2.85 MainThread:6.0 node-MainThread:5.0 plymouthd:3.0
2026-11-30T07:36:08.706Z 1.17 2.43 node-MainThread:4.0 plymouthd:3.0 claude:2.0
2026-11-30T07:36:09.707Z 1.07 2.26 node-MainThread:4.0 plymouthd:3.0 tailscaled:2.0
2026-11-30T07:36:10.707Z 1.07 8.46 node-MainThread:49.0 MainThread:34.0 plymouthd:3.0
logger user=0.05s sys=0.04s elapsed=5.03s cpu=1%
2026-11-30T07:36:10.712Z exit=0 logger dry run
2026-11-30T07:36:10.713Z start $B/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
2026-11-30T07:36:10.762Z exit=0 status
2026-11-30T07:36:10.763Z sequence exit=0
```

## Acquire, replay, restore, release and status

```text
2026-11-30T07:36:19.467Z start LAB=$($B/lab-lock acquire --lab 2 --owner ph131-s7 --wait 1800 --perf)
2
2026-11-30T07:36:19.521Z exit=0 acquire-1
2026-11-30T07:36:19.522Z start python3 "$C/ph131-s7-load.py" > "$C/load.log" 2> "$C/logger.stderr" &
2026-11-30T07:36:19.523Z logger pid=4027077
2026-11-30T07:36:19.524Z start timeout --kill-after=3s 1772s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-4 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/fixed34-u2-4.json node lab/harness/stream-replay-live.mjs > $C/fixed34-u2-4.raw.log 2>&1
2026-11-30T07:39:52.167Z exit=0 fixed34-u2-4
2026-11-30T07:39:52.171Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T07:39:52.172Z start timeout --kill-after=3s 1559s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-4 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/leave-u2-4.json node lab/harness/stream-replay-live.mjs > $C/leave-u2-4.raw.log 2>&1
2026-11-30T07:43:25.418Z exit=0 leave-u2-4
2026-11-30T07:43:25.424Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T07:43:25.425Z start timeout --kill-after=3s 1346s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-5 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/fixed34-u2-5.json node lab/harness/stream-replay-live.mjs > $C/fixed34-u2-5.raw.log 2>&1
2026-11-30T07:47:03.231Z exit=0 fixed34-u2-5
2026-11-30T07:47:03.234Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T07:47:03.235Z start timeout --kill-after=3s 1128s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-5 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/leave-u2-5.json node lab/harness/stream-replay-live.mjs > $C/leave-u2-5.raw.log 2>&1
2026-11-30T07:50:23.297Z exit=0 leave-u2-5
2026-11-30T07:50:23.302Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T07:50:23.302Z start timeout --kill-after=3s 928s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-6 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/fixed34-u2-6.json node lab/harness/stream-replay-live.mjs > $C/fixed34-u2-6.raw.log 2>&1
2026-11-30T07:53:48.860Z exit=0 fixed34-u2-6
2026-11-30T07:53:48.864Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T07:53:48.865Z start timeout --kill-after=3s 723s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-6 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/leave-u2-6.json node lab/harness/stream-replay-live.mjs > $C/leave-u2-6.raw.log 2>&1
2026-11-30T07:57:20.110Z exit=0 leave-u2-6
2026-11-30T07:57:20.114Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T07:57:20.115Z start timeout --kill-after=3s 511s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-7 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/fixed34-u2-7.json node lab/harness/stream-replay-live.mjs > $C/fixed34-u2-7.raw.log 2>&1
2026-11-30T08:00:43.638Z exit=0 fixed34-u2-7
2026-11-30T08:00:43.642Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T08:00:43.643Z start timeout --kill-after=3s 308s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s7 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-7 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS='{"rail":true,"bookmark":true}' OUT=$C/leave-u2-7.json node lab/harness/stream-replay-live.mjs > $C/leave-u2-7.raw.log 2>&1
2026-11-30T08:04:08.939Z exit=0 leave-u2-7
2026-11-30T08:04:08.943Z guard verdict grep exits fail/passes=1/0/0
2026-11-30T08:04:08.944Z start kill -TERM 4027077 (load logger)
2026-11-30T08:04:08.945Z exit=0 kill load logger
2026-11-30T08:04:08.946Z start wait 4027077 (load logger)
2026-11-30T08:04:08.947Z exit=143 wait load logger
2026-11-30T08:04:08.948Z start $B/lab-restore --lab 2 --owner ph131-s7
restore lab 2: restarting browser (now {"pid":4119790,"extensions":["~/snap/chromium/common/ph131/leave/butter"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 4128712)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":4128712,"extensions":[],"flags":[]},"at":"2026-11-30T08:04:19.331Z","ok":true}
2026-11-30T08:04:19.349Z exit=0 restore
2026-11-30T08:04:19.350Z start $B/lab-lock release --lab 2 --owner ph131-s7
{"lab": 2, "lab_released": true, "perf_released": true}
2026-11-30T08:04:19.408Z exit=0 release
2026-11-30T08:04:19.409Z lock elapsed=1680s runs=8
2026-11-30T08:04:19.410Z start $B/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
2026-11-30T08:04:19.464Z exit=0 status
2026-11-30T08:04:19.465Z sequence exit=0
```

## Enter timestamp observer

```text
2026-11-30T07:37:00.352Z start python3 "$C/ph131-s7-enter.py" > "$C/enter.tsv"
2026-11-30T08:04:19.928Z exit=0 Enter timestamp observer
fixed34-u2-4 2026-11-30T07:37:02.224+00:00
leave-u2-4 2026-11-30T07:40:30.557+00:00
fixed34-u2-5 2026-11-30T07:44:13.987+00:00
leave-u2-5 2026-11-30T07:47:40.328+00:00
fixed34-u2-6 2026-11-30T07:51:06.251+00:00
leave-u2-6 2026-11-30T07:54:26.103+00:00
fixed34-u2-7 2026-11-30T07:58:01.096+00:00
leave-u2-7 2026-11-30T08:01:26.310+00:00
```

## Journal and report generation

```text
2026-11-30T08:04:42.597Z start journalctl --user --since '2026-11-30 02:00:00' --until '2026-11-30 02:31:00' -o short-precise --no-pager | grep -E 'Finished|Started' | awk '(extract local time, event and unit name)' > $C/journal-units.tsv
2026-11-30T08:04:42.613Z exit=0 0 0 journalctl, grep, awk
02:00:00.779091 Finished life-os-watchdog.service
02:00:28.164722 Finished bili-album-update.service
02:03:29.728915 Finished bili-album-update.service
02:05:00.782974 Finished life-os-watchdog.service
02:05:25.019584 Finished agents-sync.service
02:06:29.883198 Finished bili-album-update.service
02:09:37.962139 Finished bili-album-update.service
02:10:00.778237 Finished life-os-watchdog.service
02:12:38.074260 Finished bili-album-update.service
02:15:00.130712 Finished life-os-watchdog.service
02:15:25.359978 Finished agents-sync.service
02:15:38.199285 Finished bili-album-update.service
02:18:46.926791 Finished bili-album-update.service
02:20:00.383732 Finished life-os-watchdog.service
02:21:47.402578 Finished bili-album-update.service
02:24:47.643850 Finished bili-album-update.service
02:25:00.128350 Finished life-os-watchdog.service
02:25:25.601948 Finished agents-sync.service
02:27:47.973485 Finished bili-album-update.service
02:30:00.133431 Finished life-os-watchdog.service
02:30:57.935642 Finished bili-album-update.service
2026-11-30T08:04:42.615Z start python3 "$C/report.py" "$D" > "$C/summary.md"
2026-11-30T08:04:42.902Z exit=0 create report and per-run logs
2026-11-30T08:04:42.905Z start install -m 644 "$C/summary.md" "$D/summary.md"
2026-11-30T08:04:42.909Z exit=0 install summary
2026-11-30T08:05:17.243Z start python3 "$C/report.py" "$D" > "$C/summary.md" (add callback span and sample counts)
2026-11-30T08:05:17.479Z exit=0 regenerate report and per-run logs
2026-11-30T08:05:17.482Z exit=1 summary privacy grep
2026-11-30T08:05:17.483Z start install -m 644 "$C/summary.md" "$D/summary.md"
2026-11-30T08:05:17.485Z exit=0 install summary
2026-11-30T08:05:45.248Z start python3 "$C/report.py" "$D" > "$C/summary.md"
2026-11-30T08:05:45.489Z exit=0 regenerate summary
2026-11-30T08:05:45.491Z exit=0 install -m 644 "$C/summary.md" "$D/summary.md"
```

Each replay’s sanitized output is in its run log. The sequence checked for either safety failure and for the two required passes after each replay. The three grep exit codes are in failure/passes order.

## Load logger

One process sample per second. Process CPU is calculated from ticks over the interval, and names come from `comm`. Punctuation outside the permitted name characters is replaced with underscores. CPU busy is 100% minus idle and I/O wait. Kernel process exits between samples contribute to system CPU and may be absent from the process ranks.

```python
"""Sample host CPU and the three busiest process names once per second."""
import datetime as dt
import os
import re
import sys
import time

HZ = os.sysconf("SC_CLK_TCK")


def snapshot():
    start = time.monotonic()
    with open("/proc/stat") as file:
        counts = list(map(int, file.readline().split()[1:9]))
    with open("/proc/loadavg") as file:
        load = float(file.readline().split()[0])
    procs = {}
    with os.scandir("/proc") as entries:
        for entry in entries:
            if not entry.name.isascii() or not entry.name.isdigit():
                continue
            try:
                with open(f"{entry.path}/stat", "rb") as file:
                    stat = file.read()
                opening = stat.index(b"(")
                closing = stat.rindex(b")")
                comm = re.sub(rb"[^a-zA-Z0-9_.+-]", b"_", stat[opening + 1:closing]).decode()
                fields = stat[closing + 2:].split()
                procs[(entry.name, fields[19])] = (comm, int(fields[11]) + int(fields[12]))
            except (OSError, IndexError, ValueError):
                continue
    wall = dt.datetime.now(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    return start, wall, load, sum(counts), counts[3] + counts[4], procs


samples = int(sys.argv[1]) if len(sys.argv) > 1 else None
previous = snapshot()
emitted = 0
while samples is None or emitted < samples:
    time.sleep(max(0, previous[0] + 1 - time.monotonic()))
    current = snapshot()
    tick, wall, load, total, idle, procs = current
    prev_tick, _, _, prev_total, prev_idle, prev_procs = previous
    total_delta = total - prev_total
    busy = 100 * (1 - (idle - prev_idle) / total_delta) if total_delta else 0
    scale = 100 / (HZ * (tick - prev_tick))
    ranked = sorted(((ticks - prev_procs.get(key, (None, 0))[1], comm)
                     for key, (comm, ticks) in procs.items()), reverse=True)
    top = " ".join(f"{comm}:{ticks * scale:.1f}" for ticks, comm in ranked[:3])
    print(f"{wall} {load:.2f} {busy:.2f} {top}", flush=True)
    previous = current
    emitted += 1
```

## Final verification

```text
2026-11-30T08:05:45.536Z start python3 "$C/verify.py" "$D"
8/8 verdict lists and exit codes match the raw logs
8/8 guard passes confirmed in JSON, with restored options
1669 load rows in the run intervals, all with three comm-only CPU ranks
8/8 summary sections found
2026-11-30T08:05:45.629Z exit=0 verify artifacts
2026-11-30T08:05:45.630Z start grep -rnE "$PRIVACY_PATTERN" "$D" (exact pattern from the brief)
(no output)
2026-11-30T08:05:45.643Z exit=1 privacy grep
2026-11-30T08:05:45.643Z start pgrep -af '[p]h131-s7-(load|enter)\.py'
(no output)
2026-11-30T08:05:45.672Z exit=1 logger and timestamp observer process check
2026-11-30T08:05:45.673Z start git status --short extension/ lab/
(no output)
2026-11-30T08:05:45.677Z exit=0 git status
```
