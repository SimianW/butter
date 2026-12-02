# Stage 2 command log

All times UTC. Browser URLs and chat IDs in command output are masked.

## Acquire attempt 1 at 2026-11-30T02:26:13Z
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s2 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T02:40:38Z

## N-1 at 2026-11-30T02:40:38Z
    timeout --kill-after=5s 1675s env -u OPTS EXT= LAB_ID=2 LAB_OWNER=lf195-s2 FIXTURE=hunt18 LABEL=N-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-1 node lab/harness/long-frame-live.mjs 
    output > /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-1.raw.log 2>&1
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized FAIL: 2 unsafe tokens (<masked>)
    SUMMARY N-1: 0 FAILs, run 297 s, output in the run directory N-1
    exit=0 wall=297s PASS=17 at 2026-11-30T02:45:35Z
Masked URLs or ID-like tokens on 1 line(s) in N-1.log.

## A-2 at 2026-11-30T02:45:35Z
    timeout --kill-after=5s 1378s env EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LAB_ID=2 LAB_OWNER=lf195-s2 FIXTURE=hunt18 LABEL=A-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-2 node lab/harness/long-frame-live.mjs 
    output > /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-2.raw.log 2>&1
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY A-2: 0 FAILs, run 318 s, output in the run directory A-2
    exit=0 wall=318s PASS=20 at 2026-11-30T02:50:53Z

## N-2 at 2026-11-30T02:50:53Z
    timeout --kill-after=5s 1060s env -u OPTS EXT= LAB_ID=2 LAB_OWNER=lf195-s2 FIXTURE=hunt18 LABEL=N-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-2 node lab/harness/long-frame-live.mjs 
    output > /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-2.raw.log 2>&1
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY N-2: 0 FAILs, run 303 s, output in the run directory N-2
    exit=0 wall=303s PASS=17 at 2026-11-30T02:55:56Z

## A-3 at 2026-11-30T02:55:56Z
    timeout --kill-after=5s 757s env EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LAB_ID=2 LAB_OWNER=lf195-s2 FIXTURE=hunt18 LABEL=A-3 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-3 node lab/harness/long-frame-live.mjs 
    output > /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-3.raw.log 2>&1
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY A-3: 0 FAILs, run 316 s, output in the run directory A-3
    exit=0 wall=317s PASS=20 at 2026-11-30T03:01:13Z

## D-1 at 2026-11-30T03:01:13Z
    timeout --kill-after=5s 440s env EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\} LAB_ID=2 LAB_OWNER=lf195-s2 FIXTURE=hunt18 LABEL=D-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/D-1 node lab/harness/long-frame-live.mjs 
    output > /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/D-1.raw.log 2>&1
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized FAIL: 2 unsafe tokens (<masked>)
    SUMMARY D-1: 0 FAILs, run 302 s, output in the run directory D-1
    exit=0 wall=301s PASS=20 at 2026-11-30T03:06:14Z
Masked URLs or ID-like tokens on 1 line(s) in D-1.log.

## Restore at 2026-11-30T03:06:15Z
    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s2 
    restore lab 2: restarting browser (now {"pid":3334461,"extensions":["/home/simon/snap/chromium/common/long-frame-195/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3345587)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3345587,"extensions":[],"flags":[]},"at":"2026-11-30T03:06:25.369Z","ok":true}
    exit=0 at 2026-11-30T03:06:25Z

## Release at 2026-11-30T03:06:25Z
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s2 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T03:06:25Z

## Lock status at 2026-11-30T03:06:25Z
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0

## Offline summary recovery at 2026-11-30T03:06:29Z
    node /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/recover-summary.mjs /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2 notes/runs/2026-11-29-long-frame-trace/stage-2 
    D-1: recovered numeric summary, masked 2 field(s) [samplers.reload.top[4].scripts[0].src, segments.reload.sampler.top[4].scripts[0].src], privacy scan clean
    N-1: recovered numeric summary, masked 2 field(s) [samplers.reload.top[4].scripts[0].src, segments.reload.sampler.top[4].scripts[0].src], privacy scan clean
    exit=0

## Analyzer arm table at 2026-11-30T03:06:37Z
    node lab/harness/long-frame-analyze.mjs --table /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-1 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-2 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-2 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/D-1 
    | Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |
    |---|---|---|---|---|---|---|---|
    | completion | butter 0.1.0-alpha.23 all-on | 2 | 3264.9, 3120.4 | 3192.7 | 3120.4–3264.9 | 6 / 2 / 2 | 0, 0 |
    | completion | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 2854.7 | 2854.7 | 2854.7–2854.7 | 3 / 1 / 1 | 0 |
    | completion | none | 2 | 1022.1, 974.7 | 998.4 | 974.7–1022.1 | 4 / 1 / 0 | 336.9, 330.5 |
    | sweep-up | butter 0.1.0-alpha.23 all-on | 2 | 4346.5, 4556.7 | 4451.6 | 4346.5–4556.7 | 2 / 2 / 2 | 3438.4, 3672.9 |
    | sweep-up | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 4372.9 | 4372.9 | 4372.9–4372.9 | 1 / 1 / 1 | 3455.8 |
    | sweep-up | none | 2 | 4511.1, 4118.6 | 4314.9 | 4118.6–4511.1 | 8 / 8 / 8 | 3587.7, 3230.1 |
    | sweep-down | butter 0.1.0-alpha.23 all-on | 2 | 1625.4, 1739.1 | 1682.3 | 1625.4–1739.1 | 4 / 3 / 0 | 1273.9, 1358.9 |
    | sweep-down | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 1609.1 | 1609.1 | 1609.1–1609.1 | 2 / 1 / 0 | 1247.8 |
    | sweep-down | none | 2 | 1655.9, 1654.9 | 1655.4 | 1654.9–1655.9 | 4 / 3 / 0 | 1335.6, 1343.9 |
    | reload-nav | butter 0.1.0-alpha.23 all-on | 2 | 2356.3, 2194.6 | 2275.5 | 2194.6–2356.3 | 6 / 2 / 2 | 969.9, 973.7 |
    | reload-nav | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 2130 | 2130 | 2130–2130 | 3 / 1 / 1 | 966.8 |
    | reload-nav | none | 2 | 2206.8, 2067.5 | 2137.2 | 2067.5–2206.8 | 8 / 4 / 2 | 968.5, 890.1 |
    | reload-ready | butter 0.1.0-alpha.23 all-on | 2 | 3033, 3413.8 | 3223.4 | 3033–3413.8 | 5 / 2 / 2 | 2638.6, 3004.5 |
    | reload-ready | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 3190.5 | 3190.5 | 3190.5–3190.5 | 3 / 1 / 1 | 2800.1 |
    | reload-ready | none | 2 | 3395.3, 3254.9 | 3325.1 | 3254.9–3395.3 | 7 / 5 / 3 | 3079, 2941.8 |
    exit=0

## Per-run report at 2026-11-30T03:06:37Z
    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/report.py 
    exit=0. Report saved to stage-2/report.md.

## Verification at 2026-11-30T03:06:37Z
    ls notes/runs/2026-11-29-long-frame-trace/stage-2 
    A-2.log
    A-2.summary.json
    A-3.log
    A-3.summary.json
    D-1.log
    D-1.summary.json
    N-1.log
    N-1.summary.json
    N-2.log
    N-2.summary.json
    commands.md
    report.md
    table.md
    git diff --exit-code -- lab/harness/long-frame-\*.mjs test/long-frame-trace-model.test.mjs extension 
    exit=0, no output
    git status --short 
    ?? notes/runs/2026-11-29-long-frame-trace/stage-2/
    grep -rnE https\?://\|\[0-9a-f\]\{8\}-\[0-9a-f\]\{4\}- notes/runs/2026-11-29-long-frame-trace/ 
    exit=1, no matches
