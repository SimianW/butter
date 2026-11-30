# Stage 3 command log

All times UTC. Private browser URLs and identifiers are masked.

## Option JSON validation at 2026-11-30T03:14:04Z

    C_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":false,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    C_OPTS ok
    S_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":false,"rail":true,"seek":false,"layout":true,"branch":true,"bookmark":true}}
    S_OPTS ok
    L_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"pending","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":false,"branch":true,"bookmark":true}}
    L_OPTS ok
    T_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":false,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    T_OPTS ok
    K_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":false,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    K_OPTS ok

## Acquire attempt 1 at 2026-11-30T03:14:04Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s3 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T03:27:18Z

## C-1 at 2026-11-30T03:27:18Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/C-1.pipe 
    exit=0
    timeout --foreground --kill-after=5s 1675s env LAB_ID=2 LAB_OWNER=lf195-s3 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":false\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=C-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/C-1 node lab/harness/long-frame-live.mjs 
    output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/C-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/C-1.raw.log
    REPORT analyze renderer-thread sweep-up PASS
    REPORT analyze profile-sample-alignment sweep-up PASS
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY C-1: 0 FAILs, run 327 s, output in the run directory C-1
    exit=0 wall=327s PASS=20 at 2026-11-30T03:32:45Z
    options expected off: cv; harness reported off: cv
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/C-1.pipe 
    exit=0

## S-1 at 2026-11-30T03:32:45Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/S-1.pipe 
    exit=0
    timeout --foreground --kill-after=5s 1348s env LAB_ID=2 LAB_OWNER=lf195-s3 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":false\,\"rail\":true\,\"seek\":false\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=S-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/S-1 node lab/harness/long-frame-live.mjs 
    output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/S-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/S-1.raw.log
    REPORT analyze renderer-thread sweep-up PASS
    REPORT analyze profile-sample-alignment sweep-up PASS
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY S-1: 0 FAILs, run 303 s, output in the run directory S-1
    exit=0 wall=303s PASS=20 at 2026-11-30T03:37:48Z
    options expected off: older seek; harness reported off: older seek
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/S-1.pipe 
    exit=0

## L-1 at 2026-11-30T03:37:48Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/L-1.pipe 
    exit=0
    timeout --foreground --kill-after=5s 1045s env LAB_ID=2 LAB_OWNER=lf195-s3 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"pending\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":false\,\"branch\":true\,\"bookmark\":true\}\} LABEL=L-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/L-1 node lab/harness/long-frame-live.mjs 
    output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/L-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/L-1.raw.log
    REPORT analyze renderer-thread sweep-up PASS
    REPORT analyze profile-sample-alignment sweep-up PASS
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY L-1: 0 FAILs, run 314 s, output in the run directory L-1
    exit=0 wall=314s PASS=20 at 2026-11-30T03:43:02Z
    options expected off: layout; harness reported off: layout
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/L-1.pipe 
    exit=0

## T-1 at 2026-11-30T03:43:02Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/T-1.pipe 
    exit=0
    timeout --foreground --kill-after=5s 731s env LAB_ID=2 LAB_OWNER=lf195-s3 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=T-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/T-1 node lab/harness/long-frame-live.mjs 
    output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/T-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/T-1.raw.log
    REPORT analyze renderer-thread sweep-up PASS
    REPORT analyze profile-sample-alignment sweep-up PASS
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY T-1: 0 FAILs, run 316 s, output in the run directory T-1
    exit=0 wall=316s PASS=20 at 2026-11-30T03:48:18Z
    options expected off: throttle; harness reported off: throttle
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/T-1.pipe 
    exit=0

## K-1 at 2026-11-30T03:48:18Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/K-1.pipe 
    exit=0
    timeout --foreground --kill-after=5s 415s env LAB_ID=2 LAB_OWNER=lf195-s3 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=K-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/K-1 node lab/harness/long-frame-live.mjs 
    output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/K-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/K-1.raw.log
    REPORT analyze renderer-thread sweep-up PASS
    REPORT analyze profile-sample-alignment sweep-up PASS
    REPORT analyze trace-schema sweep-down PASS
    REPORT analyze phase-clock sweep-down PASS
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY K-1: 0 FAILs, run 332 s, output in the run directory K-1
    exit=0 wall=332s PASS=20 at 2026-11-30T03:53:50Z
    options expected off: container; harness reported off: container
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/K-1.pipe 
    exit=0

## Restore at 2026-11-30T03:53:50Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s3 
    restore lab 2: restarting browser (now {"pid":3439302,"extensions":["/home/simon/snap/chromium/common/long-frame-195/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3450812)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3450812,"extensions":[],"flags":[]},"at":"2026-11-30T03:54:00.752Z","ok":true}
    exit=0 at 2026-11-30T03:54:00Z

## Release at 2026-11-30T03:54:00Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s3 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T03:54:00Z

## Lock status at 2026-11-30T03:54:00Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0 at 2026-11-30T03:54:00Z

## Privacy checks, summary copies and full Butter attribution at 2026-11-30T03:54:04Z

    node /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/analyze-captures.mjs /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3 notes/runs/2026-11-29-long-frame-trace/stage-3 C-1 S-1 L-1 T-1 K-1 
    C-1: copied log, masked 0 line(s)
    C-1: summary.json privacy check clean, copied verbatim
    C-1: 1 Butter-attributed task(s) at or above 200 ms
    S-1: copied log, masked 0 line(s)
    S-1: summary.json privacy check clean, copied verbatim
    S-1: 1 Butter-attributed task(s) at or above 200 ms
    L-1: copied log, masked 0 line(s)
    L-1: summary.json privacy check clean, copied verbatim
    L-1: 1 Butter-attributed task(s) at or above 200 ms
    T-1: copied log, masked 0 line(s)
    T-1: summary.json privacy check clean, copied verbatim
    T-1: 1 Butter-attributed task(s) at or above 200 ms
    K-1: copied log, masked 0 line(s)
    K-1: summary.json privacy check clean, copied verbatim
    K-1: 1 Butter-attributed task(s) at or above 200 ms
    exit=0

## Stage 3 analyzer table at 2026-11-30T03:54:23Z

    node lab/harness/long-frame-analyze.mjs --table /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/C-1 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/S-1 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/L-1 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/T-1 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/K-1 
    | Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |
    |---|---|---|---|---|---|---|---|
    | completion | butter 0.1.0-alpha.23 off:container | 1 | 883.5 | 883.5 | 883.5–883.5 | 2 / 0 / 0 | 229.5 |
    | completion | butter 0.1.0-alpha.23 off:cv | 1 | 1600.1 | 1600.1 | 1600.1–1600.1 | 2 / 1 / 0 | 1043.5 |
    | completion | butter 0.1.0-alpha.23 off:layout | 1 | 912.2 | 912.2 | 912.2–912.2 | 2 / 0 / 0 | 116.4 |
    | completion | butter 0.1.0-alpha.23 off:older,seek | 1 | 807.3 | 807.3 | 807.3–807.3 | 2 / 0 / 0 | 97.2 |
    | completion | butter 0.1.0-alpha.23 off:throttle | 1 | 775.1 | 775.1 | 775.1–775.1 | 2 / 0 / 0 | 228.6 |
    | sweep-up | butter 0.1.0-alpha.23 off:container | 1 | 4102.4 | 4102.4 | 4102.4–4102.4 | 1 / 1 / 1 | 3284.1 |
    | sweep-up | butter 0.1.0-alpha.23 off:cv | 1 | 4445.1 | 4445.1 | 4445.1–4445.1 | 3 / 3 / 3 | 3554.8 |
    | sweep-up | butter 0.1.0-alpha.23 off:layout | 1 | 4412.1 | 4412.1 | 4412.1–4412.1 | 1 / 1 / 1 | 3499.9 |
    | sweep-up | butter 0.1.0-alpha.23 off:older,seek | 1 | 4313.2 | 4313.2 | 4313.2–4313.2 | 1 / 1 / 1 | 3427.5 |
    | sweep-up | butter 0.1.0-alpha.23 off:throttle | 1 | 4485.6 | 4485.6 | 4485.6–4485.6 | 1 / 1 / 1 | 3589 |
    | sweep-down | butter 0.1.0-alpha.23 off:container | 1 | 1667.8 | 1667.8 | 1667.8–1667.8 | 2 / 1 / 0 | 1323.8 |
    | sweep-down | butter 0.1.0-alpha.23 off:cv | 1 | 1716.4 | 1716.4 | 1716.4–1716.4 | 2 / 2 / 0 | 1376.4 |
    | sweep-down | butter 0.1.0-alpha.23 off:layout | 1 | 1663.2 | 1663.2 | 1663.2–1663.2 | 2 / 1 / 0 | 1318.7 |
    | sweep-down | butter 0.1.0-alpha.23 off:older,seek | 1 | 1590.7 | 1590.7 | 1590.7–1590.7 | 2 / 1 / 0 | 1246 |
    | sweep-down | butter 0.1.0-alpha.23 off:throttle | 1 | 1643.8 | 1643.8 | 1643.8–1643.8 | 2 / 1 / 0 | 1290.1 |
    | reload-nav | butter 0.1.0-alpha.23 off:container | 1 | 2319.8 | 2319.8 | 2319.8–2319.8 | 3 / 1 / 1 | 1121.4 |
    | reload-nav | butter 0.1.0-alpha.23 off:cv | 1 | 2140.4 | 2140.4 | 2140.4–2140.4 | 5 / 3 / 1 | 972.1 |
    | reload-nav | butter 0.1.0-alpha.23 off:layout | 1 | 2157.2 | 2157.2 | 2157.2–2157.2 | 3 / 1 / 1 | 974.1 |
    | reload-nav | butter 0.1.0-alpha.23 off:older,seek | 1 | 2228.1 | 2228.1 | 2228.1–2228.1 | 3 / 1 / 1 | 973.4 |
    | reload-nav | butter 0.1.0-alpha.23 off:throttle | 1 | 2252.9 | 2252.9 | 2252.9–2252.9 | 3 / 1 / 1 | 1077.7 |
    | reload-ready | butter 0.1.0-alpha.23 off:container | 1 | 2459.5 | 2459.5 | 2459.5–2459.5 | 4 / 2 / 1 | 2399 |
    | reload-ready | butter 0.1.0-alpha.23 off:cv | 1 | 3553.6 | 3553.6 | 3553.6–3553.6 | 2 / 2 / 1 | 3163.1 |
    | reload-ready | butter 0.1.0-alpha.23 off:layout | 1 | 3121.3 | 3121.3 | 3121.3–3121.3 | 3 / 1 / 1 | 2723.4 |
    | reload-ready | butter 0.1.0-alpha.23 off:older,seek | 1 | 3091.7 | 3091.7 | 3091.7–3091.7 | 2 / 1 / 1 | 2684.4 |
    | reload-ready | butter 0.1.0-alpha.23 off:throttle | 1 | 2502.1 | 2502.1 | 2502.1–2502.1 | 3 / 1 / 1 | 2434.9 |
    exit=0

## Stage 2 analyzer table at 2026-11-30T03:54:23Z

    node lab/harness/long-frame-analyze.mjs --table /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-1 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-2 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/N-2 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/A-3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s2/D-1 
    | Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |
    |---|---|---|---|---|---|---|---|
    | completion | butter 0.1.0-alpha.23 all-on | 2 | 795, 791.5 | 793.3 | 791.5–795 | 4 / 0 / 0 | 90.1, 241.2 |
    | completion | butter 0.1.0-alpha.23 off:layout,older,seek | 1 | 756.1 | 756.1 | 756.1–756.1 | 2 / 0 / 0 | 93 |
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

## Per-run report at 2026-11-30T03:54:23Z

    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s3/report.py 
    exit=0, saved notes/runs/2026-11-29-long-frame-trace/stage-3/report.md

## Done-check at 2026-11-30T03:54:23Z

    ls notes/runs/2026-11-29-long-frame-trace/stage-3 
    C-1.log
    C-1.summary.json
    K-1.log
    K-1.summary.json
    L-1.log
    L-1.summary.json
    S-1.log
    S-1.summary.json
    T-1.log
    T-1.summary.json
    commands.md
    report.md
    table.md
    exit=0
    git status --short 
    ?? notes/runs/2026-11-29-long-frame-trace/stage-3/
    exit=0
    git diff --exit-code -- extension lab/harness 
    exit=0
    grep -rnE https\?://\|\[0-9a-f\]\{8\}-\[0-9a-f\]\{4\}- notes/runs/2026-11-29-long-frame-trace/ 
    exit=1, no matches
