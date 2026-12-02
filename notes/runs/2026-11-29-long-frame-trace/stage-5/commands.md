# Stage 5 command log

All times UTC. Private browser URLs and identifiers are masked.

## Run options at 2026-11-30T05:39:30Z

    M_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":false,"cv":false,"throttle":false,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    MR_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":false,"cv":false,"throttle":false,"older":true,"rail":false,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    MS_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":false,"cv":false,"throttle":false,"older":false,"rail":true,"seek":false,"layout":true,"branch":true,"bookmark":true}}
    MB_OPTS={"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":false,"cv":false,"throttle":false,"older":true,"rail":true,"seek":true,"layout":true,"branch":false,"bookmark":false}}
    X_OPTS={"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    All five values parsed as JSON.

## Acquire attempt 1 at 2026-11-30T05:39:30Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s5 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T05:58:45Z

## M-2 at 2026-11-30T05:58:45Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/M-2.pipe 
    exit=0
    timeout --kill-after=5s 1675s env LAB_ID=2 LAB_OWNER=lf195-s5 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion\,reload LABEL=M-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/M-2 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/M-2.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/M-2.raw.log
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31236.3: 3526.8 (TRACER START) #document.onanimationend chatgpt:226913.99983a135b.js forced 0 | -1569.6: 1811.1 TimerHandler:setTimeout other forced 1080.3 | -27551.8: 1335 TimerHandler:setTimeout other forced 353.8 | -106865.7: 882.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 519 | -2886.6: 630.8 TimerHandler:setTimeout other forced 0
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 3501.3: 3399.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | -2357.3: 2598 #document.onDOMContentLoaded chatgpt:main.js forced 0.2 | 10147.3: 2521.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | -4297.3: 1508.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 35 | 7977.4: 1280 ResizeObserverCallback chatgpt:76629.4fb0f7ea7a.js forced 107.8
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY M-2: 0 FAILs, run 260 s, output in the run directory M-2
    exit=0 wall=260s PASS=16 at 2026-11-30T06:03:05Z
    Options expected off: container cv throttle
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false},"layoutConsent":"granted"}; off "container cv throttle"
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/M-2.pipe 
    exit=0

## MR-1 at 2026-11-30T06:03:05Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MR-1.pipe 
    exit=0
    timeout --kill-after=5s 1415s env LAB_ID=2 LAB_OWNER=lf195-s5 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":false\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion\,reload LABEL=MR-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MR-1 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MR-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MR-1.raw.log
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30943.1: 3102.6 (TRACER START) #document.onanimationiteration chatgpt:226913.99983a135b.js forced 0 | -1672: 1941.8 TimerHandler:setTimeout other forced 1172.6 | -27696.9: 1416.8 TimerHandler:setTimeout other forced 353.4 | -106824.2: 810 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 525.5 | -31623.4: 535 TimerHandler:setTimeout other forced 86.5
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2116.2: 3517.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11699.6: 3131.3 import.then chatgpt:633146.53d5540fd8.js forced 0 | -2211.9: 2461.4 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 1048.8 | -4236.9: 1582 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 36.2 | 6722.6: 1292.2 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY MR-1: 0 FAILs, run 257 s, output in the run directory MR-1
    exit=0 wall=258s PASS=16 at 2026-11-30T06:07:23Z
    Options expected off: container cv throttle rail
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":false,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":false,"seek":true,"throttle":false},"layoutConsent":"granted"}; off "container cv throttle rail"
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MR-1.pipe 
    exit=0

## MS-1 at 2026-11-30T06:07:23Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MS-1.pipe 
    exit=0
    timeout --kill-after=5s 1157s env LAB_ID=2 LAB_OWNER=lf195-s5 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":false\,\"rail\":true\,\"seek\":false\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion\,reload LABEL=MS-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MS-1 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MS-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MS-1.raw.log
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30847.9: 2855 (TRACER START) BODY.onanimationiteration chatgpt:226913.99983a135b.js forced 0 | -1591.3: 1823.7 TimerHandler:setTimeout other forced 1084.9 | -27979.8: 1229.3 TimerHandler:setTimeout other forced 339.4 | -106745.9: 821.9 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 523.5 | -2753.6: 644.1 TimerHandler:setTimeout other forced 0
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 14855.3: 3616.9 import.then chatgpt:633146.53d5540fd8.js forced 0 | 2151.7: 3372.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 7973.7: 3159.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11520.6: 3158.4 import.then chatgpt:633146.53d5540fd8.js forced 0 | -2210.9: 2452.6 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 1036.9
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY MS-1: 0 FAILs, run 237 s, output in the run directory MS-1
    exit=0 wall=237s PASS=16 at 2026-11-30T06:11:20Z
    Options expected off: container cv throttle older seek
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":false,"rail":true,"seek":false,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":false,"rail":true,"seek":false,"throttle":false},"layoutConsent":"granted"}; off "container cv throttle older seek"
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MS-1.pipe 
    exit=0

## MB-1 at 2026-11-30T06:11:20Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MB-1.pipe 
    exit=0
    timeout --kill-after=5s 920s env LAB_ID=2 LAB_OWNER=lf195-s5 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":false\,\"bookmark\":false\}\} PHASES=completion\,reload LABEL=MB-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MB-1 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MB-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MB-1.raw.log
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31241.9: 3200 (TRACER START) FrameRequestCallback chatgpt:681678.2cc0ada22c.js forced 0.4 | -1574.9: 1815.3 TimerHandler:setTimeout other forced 1088.3 | -28032.9: 1394.5 TimerHandler:setTimeout other forced 340 | -106857.7: 802.2 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 517.6 | -2639.8: 544.7 TimerHandler:setTimeout other forced 0
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2747.3: 3981 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3013.9 | -2318.6: 2547.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 8695.8: 2441 no script | -4248.6: 1426.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 6756.3: 1367.7 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY MB-1: 0 FAILs, run 255 s, output in the run directory MB-1
    exit=0 wall=255s PASS=16 at 2026-11-30T06:15:35Z
    Options expected off: container cv throttle branch bookmark
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":false,"branch":false,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":false,"branch":false,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false},"layoutConsent":"granted"}; off "container cv throttle branch bookmark"
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/MB-1.pipe 
    exit=0

## X-1 at 2026-11-30T06:15:35Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/X-1.pipe 
    exit=0
    timeout --kill-after=5s 665s env LAB_ID=2 LAB_OWNER=lf195-s5 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion\,reload LABEL=X-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/X-1 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/X-1.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/X-1.raw.log
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31235.9: 2725.3 (TRACER START) #document.onanimationstart chatgpt:226913.99983a135b.js forced 0 | -1547.6: 1785 TimerHandler:setTimeout other forced 1067.9 | -28363.7: 1294.6 TimerHandler:setTimeout other forced 362.3 | -106702.7: 831.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 526.9 | -2752: 674.3 TimerHandler:setTimeout other forced 0
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2019.1: 3568.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11643.9: 3264.4 import.then chatgpt:633146.53d5540fd8.js forced 0 | -2382.4: 2625.4 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 0 | -4340.4: 1530.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 6701.8: 1393.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY X-1: 0 FAILs, run 235 s, output in the run directory X-1
    exit=0 wall=236s PASS=16 at 2026-11-30T06:19:31Z
    Options expected off: container cv throttle older rail seek layout branch bookmark
    REPORT options stored {"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":false,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off "container cv throttle older rail seek layout branch bookmark"
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/X-1.pipe 
    exit=0

## N-3 at 2026-11-30T06:19:31Z

    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/N-3.pipe 
    exit=0
    timeout --kill-after=5s 429s env LAB_ID=2 LAB_OWNER=lf195-s5 FIXTURE=hunt18 EXT= PHASES=completion\,reload LABEL=N-3 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/N-3 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/N-3.pipe to /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/N-3.raw.log
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30270.4: 2905.4 (TRACER START) #document.onanimationend chatgpt:226913.99983a135b.js forced 0 | -27117.4: 1131.7 TimerHandler:setTimeout other forced 325.4 | -708.7: 938 TimerHandler:setTimeout other forced 245.1 | -105919.9: 858.5 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 534.8 | -1983.8: 608 TimerHandler:setTimeout other forced 0
    REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2259.1: 3746.7 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 12168.6: 3177.9 no script | -2115.5: 2365.1 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 940.4 | -3972.9: 1417.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 30 | 6034.3: 1400 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY N-3: 0 FAILs, run 221 s, output in the run directory N-3
    exit=0 wall=221s PASS=13 at 2026-11-30T06:23:12Z
    Options expected off: no extension loaded
    REPORT extension-build: not judged (no extension)
    REPORT effective-options: not judged (no extension)
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/N-3.pipe 
    exit=0

## Restore at 2026-11-30T06:23:12Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s5 
    restored {"lab":2,"restarted":false,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3763329,"extensions":[],"flags":[]},"at":"2026-11-30T06:23:16.490Z","ok":true}
    exit=0 at 2026-11-30T06:23:16Z

## Release at 2026-11-30T06:23:16Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s5 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T06:23:16Z

## Lock status at 2026-11-30T06:23:16Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0 at 2026-11-30T06:23:16Z

## Privacy filtering and attribution at 2026-11-30T06:23:51Z

    node /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5/collect.mjs /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s5 notes/runs/2026-11-29-long-frame-trace/stage-5 
    commands.md: pre-mask grep matched 1 line(s), masked 1 line(s), post-mask grep matched none
    M-2.log: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    M-2: stored/effective options and reported off list match arm
    M-2.summary.json: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    M-2: checked reload-nav=6 reload-ready=11, Butter reload tasks at or above 200 ms=1
    MR-1.log: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    MR-1: stored/effective options and reported off list match arm
    MR-1.summary.json: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    MR-1: checked reload-nav=5 reload-ready=8, Butter reload tasks at or above 200 ms=0
    MS-1.log: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    MS-1: stored/effective options and reported off list match arm
    MS-1.summary.json: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    MS-1: checked reload-nav=6 reload-ready=8, Butter reload tasks at or above 200 ms=1
    MB-1.log: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    MB-1: stored/effective options and reported off list match arm
    MB-1.summary.json: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    MB-1: checked reload-nav=6 reload-ready=5, Butter reload tasks at or above 200 ms=1
    X-1.log: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    X-1: stored/effective options and reported off list match arm
    X-1.summary.json: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    X-1: checked reload-nav=5 reload-ready=8, Butter reload tasks at or above 200 ms=0
    N-3.log: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    N-3: no extension in REPORT
    N-3.summary.json: pre-mask grep matched 0 line(s), masked 0 line(s), post-mask grep matched none
    N-3: checked reload-nav=5 reload-ready=4, Butter reload tasks at or above 200 ms=0
    exit=0

## Done-check at 2026-11-30T06:23:51Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": true, "owner": "ph131-s5"}
    {"lab": "perf", "held": true, "owner": "ph131-s5"}
    exit=0

    ls notes/runs/2026-11-29-long-frame-trace/stage-5/ 
    M-2.log
    M-2.summary.json
    MB-1.log
    MB-1.summary.json
    MR-1.log
    MR-1.summary.json
    MS-1.log
    MS-1.summary.json
    N-3.log
    N-3.summary.json
    X-1.log
    X-1.summary.json
    commands.md
    exit=0

    git status --short 
    ?? notes/runs/2026-11-29-long-frame-trace/stage-5/
    exit=0

    grep -rnE https\?://\|\[0-9a-f\]\{8\}-\[0-9a-f\]\{4\}- notes/runs/2026-11-29-long-frame-trace/ 
    exit=1
