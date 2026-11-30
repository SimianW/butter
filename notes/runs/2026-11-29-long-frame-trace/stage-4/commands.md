# Stage 4 command log

All times UTC. Private browser URLs and identifiers are masked.

## Run options at 2026-11-30T05:08:14Z

    A_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    M_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":false,"cv":false,"throttle":false,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}

## Acquire attempt 1 at 2026-11-30T05:08:14Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s4 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T05:08:14Z

## A-L at 2026-11-30T05:08:14Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-L.pipe 
    exit=0
    timeout --kill-after=5s 1675s env LAB_ID=2 LAB_OWNER=lf195-s4 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} SAMPLER=layout LABEL=A-L OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-L node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-L.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-L.raw.log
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
    SUMMARY A-L: 0 FAILs, run 313 s, output in the run directory A-L
    exit=0 wall=313s PASS=20 at 2026-11-30T05:13:27Z
    Options expected off: <none>
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off ""
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-L.pipe 
    exit=0

## N-L at 2026-11-30T05:13:27Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-L.pipe 
    exit=0
    timeout --kill-after=5s 1362s env LAB_ID=2 LAB_OWNER=lf195-s4 FIXTURE=hunt18 EXT= SAMPLER=layout LABEL=N-L OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-L node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-L.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-L.raw.log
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
    SUMMARY N-L: 0 FAILs, run 305 s, output in the run directory N-L
    exit=0 wall=305s PASS=17 at 2026-11-30T05:18:32Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-L.pipe 
    exit=0

## M-1 at 2026-11-30T05:18:32Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/M-1.pipe 
    exit=0
    timeout --kill-after=5s 1057s env LAB_ID=2 LAB_OWNER=lf195-s4 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=M-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/M-1 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/M-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/M-1.raw.log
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
    SUMMARY M-1: 0 FAILs, run 331 s, output in the run directory M-1
    exit=0 wall=330s PASS=20 at 2026-11-30T05:24:02Z
    Options expected off: container cv throttle
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false},"layoutConsent":"granted"}; off "container cv throttle"
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/M-1.pipe 
    exit=0

## N-0 at 2026-11-30T05:24:02Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-0.pipe 
    exit=0
    timeout --kill-after=5s 727s env LAB_ID=2 LAB_OWNER=lf195-s4 FIXTURE=hunt18 EXT= TRACE=0 LABEL=N-0 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-0 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-0.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-0.raw.log
    REPORT reload phase 25 s
    PASS no-escape
    REPORT WebSockets closed 52
    PASS server-unchanged
    REPORT profile-coverage: not judged (TRACE=0)
    REPORT options-put-back: not judged (no extension)
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -29791.1: 1100.1 TimerHandler:setTimeout other forced 283.3 | -629.9: 840.6 TimerHandler:setTimeout other forced 213.8 | -106039.5: 826.2 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 521.4 | -2380.4: 650.1 TimerHandler:setTimeout chatgpt:7078.e9c1adaf84.js forced 0 | -31190.3: 558.8 TimerHandler:setTimeout chatgpt:7078.e9c1adaf84.js forced 0
    REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12687.5: 3970.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2975 | 24401: 2485.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 18261.3: 2434.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 20939: 2365.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 27139.1: 755.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 516.4
    REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 11067.6: 1458.2 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1132 | 4135.4: 957.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 705.3 | 3167.5: 289 IntersectionObserverCallback chatgpt:473403.d5cb40d3e7.js forced 139.5 | 5291.8: 244 DOMWindow.onscroll chatgpt:737762.ff197d6ff4.js forced 147.5 | 5998.2: 240.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2285: 3285.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2566.7 | 11656.4: 3001.4 FrameRequestCallback other forced 0 | 7188.8: 2290.1 TimerHandler:setTimeout chatgpt:226913.99983a135b.js forced 0 | -1649.6: 1876 import.then chatgpt:633146.53d5540fd8.js forced 16.5 | 5593.6: 1200.5 ResizeObserverCallback chatgpt:76629.4fb0f7ea7a.js forced 90.9
    REPORT analyze summary-sanitized PASS
    SUMMARY N-0: 0 FAILs, run 263 s, output in the run directory N-0
    exit=0 wall=263s PASS=12 at 2026-11-30T05:28:25Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-0.pipe 
    exit=0

## A-0 at 2026-11-30T05:28:25Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-0.pipe 
    exit=0
    timeout --kill-after=5s 464s env LAB_ID=2 LAB_OWNER=lf195-s4 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} TRACE=0 LABEL=A-0 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-0 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-0.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-0.raw.log
    REPORT reload phase 19 s
    PASS no-escape
    REPORT WebSockets closed 55
    PASS server-unchanged
    REPORT profile-coverage: not judged (TRACE=0)
    PASS options-put-back
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -105631.7: 766.5 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 487.5 | -603.6: 702.7 TimerHandler:setTimeout other forced 203.6 | -29402.6: 682 TimerHandler:setTimeout other forced 73.4 | -102127.3: 407.6 TimerHandler:setTimeout other forced 6.7 | -2105.3: 342.5 TimerHandler:setTimeout other forced 0
    REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12847.3: 3703.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2787.5 | 17873.4: 622.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 345.1 | 19012.8: 319.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 229.7 | 18600.7: 299.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 17554: 181.3 no script
    REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 10093.8: 1457.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1097.2 | 3807.7: 776 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 596.1 | 5032.7: 235.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11586.5: 205.7 FrameRequestCallback other forced 0 | 2565: 161.8 DIV.onscroll chatgpt:473403.d5cb40d3e7.js forced 59.6
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2026.6: 2809.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2429.5 | -1655.8: 1890 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 824 | -3173.6: 1061.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 28.7 | 10065.9: 964.4 import.then chatgpt:633146.53d5540fd8.js forced 0 | 11317.1: 754.7 no script
    REPORT analyze summary-sanitized PASS
    SUMMARY A-0: 0 FAILs, run 271 s, output in the run directory A-0
    exit=0 wall=271s PASS=15 at 2026-11-30T05:32:56Z
    Options expected off: <none>
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off ""
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-0.pipe 
    exit=0

## Restore at 2026-11-30T05:32:56Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s4 
    restore lab 2: restarting browser (now {"pid":3650297,"extensions":["/home/simon/snap/chromium/common/long-frame-195/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3660222)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3660222,"extensions":[],"flags":[]},"at":"2026-11-30T05:33:06.478Z","ok":true}
    exit=0 at 2026-11-30T05:33:06Z

## Release at 2026-11-30T05:33:06Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s4 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T05:33:06Z

## Lock status at 2026-11-30T05:33:06Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0 at 2026-11-30T05:33:06Z

## Privacy filtering and attribution at 2026-11-30T05:33:35Z

    node /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/extract.mjs /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4 notes/runs/2026-11-29-long-frame-trace/stage-4
    commands.md: masked 1 line(s)
    A-L.log: masked 0 line(s)
    A-L.summary.json: copied verbatim
    N-L.log: masked 0 line(s)
    N-L.summary.json: copied verbatim
    M-1.log: masked 0 line(s)
    M-1.summary.json: copied verbatim
    N-0.log: masked 0 line(s)
    N-0.summary.json: copied verbatim
    A-0.log: masked 0 line(s)
    A-0.summary.json: copied verbatim
    M-1: 1 Butter-attributed task(s) at or above 200 ms
    A-2: 1 Butter-attributed task(s) at or above 200 ms
    A-3: 1 Butter-attributed task(s) at or above 200 ms
    C-1: 1 Butter-attributed task(s) at or above 200 ms
    N-0: scanned 543 completion LoAFs; 0 at or above 2800 ms in the start-stall band
    A-0: scanned 354 completion LoAFs; 0 at or above 2800 ms in the start-stall band
    exit=0

## Stage 4 analyzer table at 2026-11-30T05:33:35Z

    node lab/harness/long-frame-analyze.mjs --table /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/A-L /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/N-L /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/M-1 
    | Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |
    |---|---|---|---|---|---|---|---|
    | completion | butter 0.1.0-alpha.23 all-on | 1 | 770.9 | 770.9 | 770.9–770.9 | 2 / 0 / 0 | 238.2 |
    | completion | butter 0.1.0-alpha.23 off:container,cv,throttle | 1 | 1678.9 | 1678.9 | 1678.9–1678.9 | 2 / 2 / 0 | 1115.6 |
    | completion | none | 1 | 1039.5 | 1039.5 | 1039.5–1039.5 | 2 / 1 / 0 | 355.2 |
    | sweep-up | butter 0.1.0-alpha.23 all-on | 1 | 4246.6 | 4246.6 | 4246.6–4246.6 | 2 / 1 / 1 | 3368 |
    | sweep-up | butter 0.1.0-alpha.23 off:container,cv,throttle | 1 | 4476.2 | 4476.2 | 4476.2–4476.2 | 3 / 3 / 3 | 3579.9 |
    | sweep-up | none | 1 | 4201.3 | 4201.3 | 4201.3–4201.3 | 4 / 4 / 4 | 3330.3 |
    | sweep-down | butter 0.1.0-alpha.23 all-on | 1 | 1630.6 | 1630.6 | 1630.6–1630.6 | 2 / 1 / 0 | 1282.2 |
    | sweep-down | butter 0.1.0-alpha.23 off:container,cv,throttle | 1 | 1661.2 | 1661.2 | 1661.2–1661.2 | 2 / 2 / 0 | 1328.3 |
    | sweep-down | none | 1 | 1638.6 | 1638.6 | 1638.6–1638.6 | 2 / 1 / 0 | 1321.6 |
    | reload-nav | butter 0.1.0-alpha.23 all-on | 1 | 2198.1 | 2198.1 | 2198.1–2198.1 | 3 / 1 / 1 | 1026.6 |
    | reload-nav | butter 0.1.0-alpha.23 off:container,cv,throttle | 1 | 2360.4 | 2360.4 | 2360.4–2360.4 | 5 / 3 / 1 | 1077.6 |
    | reload-nav | none | 1 | 2058.1 | 2058.1 | 2058.1–2058.1 | 4 / 2 / 1 | 900.2 |
    | reload-ready | butter 0.1.0-alpha.23 all-on | 1 | 3248.4 | 3248.4 | 3248.4–3248.4 | 3 / 2 / 1 | 2814.4 |
    | reload-ready | butter 0.1.0-alpha.23 off:container,cv,throttle | 1 | 3334.2 | 3334.2 | 3334.2–3334.2 | 4 / 3 / 2 | 2949.6 |
    | reload-ready | none | 1 | 3128.1 | 3128.1 | 3128.1–3128.1 | 5 / 4 / 3 | 2809.2 |
    exit=0

## Per-run report at 2026-11-30T05:33:35Z

    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/report.py /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4 notes/runs/2026-11-29-long-frame-trace/stage-4 
    Saved notes/runs/2026-11-29-long-frame-trace/stage-4/report.md
    exit=0

## Done-check at 2026-11-30T05:33:35Z

    ls notes/runs/2026-11-29-long-frame-trace/stage-4 
    A-0.log
    A-0.summary.json
    A-L.log
    A-L.summary.json
    M-1.log
    M-1.summary.json
    N-0.log
    N-0.summary.json
    N-L.log
    N-L.summary.json
    commands.md
    report.md
    table.md
    exit=0
    git status --short 
    ?? notes/runs/2026-11-29-long-frame-trace/stage-4/
    ?? notes/runs/2026-11-29-long-frame-trace/tables.py
    exit=0
    git diff --exit-code -- extension lab/harness 
    exit=0
    grep -rnE https\?://\|\[0-9a-f\]\{8\}-\[0-9a-f\]\{4\}- notes/runs/2026-11-29-long-frame-trace/
    exit=1, no matches

## Report verification at 2026-11-30T05:34:02Z

    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/report.py /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4 notes/runs/2026-11-29-long-frame-trace/stage-4
    Saved notes/runs/2026-11-29-long-frame-trace/stage-4/report.md
    exit=0

## Archived wall times at 2026-11-30T05:34:16Z

    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/report.py /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4 notes/runs/2026-11-29-long-frame-trace/stage-4
    
    exit=1

## Archived wall times at 2026-11-30T05:34:33Z

    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4/report.py /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s4 notes/runs/2026-11-29-long-frame-trace/stage-4
    Saved notes/runs/2026-11-29-long-frame-trace/stage-4/report.md
    exit=0
