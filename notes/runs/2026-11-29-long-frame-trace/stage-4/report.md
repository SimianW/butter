# Stage 4 long-frame measurements

[Commands and lock output](commands.md) · [Stage 4 analyzer table](table.md) · [Stage 2 clock-sampler table](../stage-2/table.md) · [Stage 3 measurements](../stage-3/report.md)

Lab 2, fixture `hunt18`, one local replay per run, harness at `63892bb`. The extension arms used Butter 0.1.0-alpha.23 from `7f31108`. The clock sampler records rAF timing and Long Animation Frame (LoAF) entries. The layout sampler also reads scroller and turn geometry in each rAF callback.

## Lock and run validity

### Acquire attempt 1 at 2026-11-30T05:08:14Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s4 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T05:08:14Z

### Restore at 2026-11-30T05:32:56Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s4 
    restore lab 2: restarting browser (now {"pid":3650297,"extensions":["/home/simon/snap/chromium/common/long-frame-195/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3660222)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3660222,"extensions":[],"flags":[]},"at":"2026-11-30T05:33:06.478Z","ok":true}
    exit=0 at 2026-11-30T05:33:06Z

### Release at 2026-11-30T05:33:06Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s4 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T05:33:06Z

### Lock status at 2026-11-30T05:33:06Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0 at 2026-11-30T05:33:06Z

| Run | Arm | Sampler | Trace | Exit | Wall (s) | PASS lines |
| --- | --- | --- | --- | --- | --- | --- |
| A-L | all on | layout | on | 0 | 313 | 20 |
| N-L | no extension | layout | on | 0 | 305 | 17 |
| M-1 | Smoother streaming off | clock | on | 0 | 330 | 20 |
| N-0 | no extension | clock | off | 0 | 263 | 12 |
| A-0 | all on | clock | off | 0 | 271 | 15 |

Every run passed `no-escape` and `server-unchanged`.

### A-L

No `FAIL` lines or setup errors.

### N-L

No `FAIL` lines or setup errors.

### M-1

No `FAIL` lines or setup errors.

### N-0

No `FAIL` lines or setup errors.

### A-0

No `FAIL` lines or setup errors.

```text
REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false},"layoutConsent":"granted"}; off "container cv throttle"
```

Untraced runs report the trace-captured and profile-coverage checks as `not judged`. The PASS count above counts lines beginning with `PASS `.

## Observer cost

All task times are in ms. The start is relative to `in-progress-gone` for completion, each leg’s start for the sweep, `reload-start` for navigation, and `fixture-ready` for reload-ready. The task comparisons use the analyzer’s scored tasks, which exclude the V8 profiler’s start stalls. The original Stage 2 table counted the 3264.9 and 3120.4 ms profiler stalls as the all-on completion peaks. The Stage 2 summaries and the Stage 2 reanalysis in the Stage 3 table give the corrected A-2 and A-3 task peaks of 795.0 and 791.5 ms. The other clock comparison rows agree with the original table. A clipped task crossed a trace capture boundary.

### A-L and the two clock runs

| Window | Run | Longest task | Start | Forced / lifecycle | Enclosing callback (trace event · DOM event · function · source) | Window forced | Tasks ≥500 / ≥1000 / ≥2000 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| completion | A-L | 770.9 | -711.1 | 238.2 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 2787.8 | 2 / 0 / 0 |
| completion | A-2 | 795 | -27402.7 | 90.1 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 2470.6 | 2 / 0 / 0 |
| completion | A-3 | 791.5 | -728 | 241.2 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 2602.5 | 2 / 0 / 0 |
| sweep-up | A-L | 4246.6 | 13106.3 | 3368 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 7910.8 | 2 / 1 / 1 |
| sweep-up | A-2 | 4346.5 | 12973 | 3438.4 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 4886.7 | 1 / 1 / 1 |
| sweep-up | A-3 | 4556.7 | 13047.1 | 3672.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 5122.1 | 1 / 1 / 1 |
| sweep-down | A-L | 1630.6 | 10194.4 | 1282.2 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 5015.3 | 2 / 1 / 0 |
| sweep-down | A-2 | 1625.4 | 10231.5 | 1273.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2177.8 | 2 / 1 / 0 |
| sweep-down | A-3 | 1739.1 | 10418.4 | 1358.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2362.9 | 2 / 2 / 0 |
| reload-nav | A-L | 2198.1 | 4679.4 | 1026.6 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1617.7 | 3 / 1 / 1 |
| reload-nav | A-2 | 2356.3 | 4814.5 | 969.9 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1406.4 | 3 / 1 / 1 |
| reload-nav | A-3 | 2194.6 | 4826.4 | 973.7 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1415.5 | 3 / 1 / 1 |
| reload-ready | A-L | 3248.4 | 2141.6 | 2814.4 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2876.7 | 3 / 2 / 1 |
| reload-ready | A-2 | 3033 | 2601.9 | 2638.6 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2714.5 | 3 / 1 / 1 |
| reload-ready | A-3 | 3413.8 | 2227.8 | 3004.5 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3057.1 | 2 / 1 / 1 |

The midpoint delta compares the layout run with the mean of the two clock runs. Distance outside the observed clock range gives a second comparison using the nearer clock result.

| Window | Clock spread (ms) | Layout minus clock midpoint (ms) | Magnitude > spread? | Distance outside clock range (ms) | Distance > spread? |
| --- | --- | --- | --- | --- | --- |
| completion | 3.5 | -22.4 | yes | 20.6 | yes |
| sweep-up | 210.2 | -205 | no | 99.9 | no |
| sweep-down | 113.7 | -51.7 | no | 0 | no |
| reload-nav | 161.7 | -77.3 | no | 0 | no |
| reload-ready | 380.8 | 25 | no | 0 | no |

### N-L and the two clock runs

| Window | Run | Longest task | Start | Forced / lifecycle | Enclosing callback (trace event · DOM event · function · source) | Window forced | Tasks ≥500 / ≥1000 / ≥2000 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| completion | N-L | 1039.5 | -26498.6 | 355.2 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 7945.2 | 2 / 1 / 0 |
| completion | N-1 | 1022.1 | -27193.2 | 336.9 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 8345.4 | 2 / 1 / 0 |
| completion | N-2 | 974.7 | -27009.8 | 330.5 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 8717.4 | 2 / 0 / 0 |
| sweep-up | N-L | 4201.3 | 12705.6 | 3330.3 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 9880.7 | 4 / 4 / 4 |
| sweep-up | N-1 | 4511.1 | 12658.9 | 3587.7 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 7365.1 | 4 / 4 / 4 |
| sweep-up | N-2 | 4118.6 | 12670.2 | 3230.1 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 6960.4 | 4 / 4 / 4 |
| sweep-down | N-L | 1638.6 | 10995.9 | 1321.6 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 5847.6 | 2 / 1 / 0 |
| sweep-down | N-1 | 1655.9 | 11203.1 | 1335.6 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3005.9 | 2 / 2 / 0 |
| sweep-down | N-2 | 1654.9 | 10942.3 | 1343.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2885.7 | 2 / 1 / 0 |
| reload-nav | N-L | 2058.1 | 5556.9 | 900.2 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1160.2 | 4 / 2 / 1 |
| reload-nav | N-1 | 2206.8 | 6054.8 | 968.5 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1128.4 | 4 / 2 / 1 |
| reload-nav | N-2 | 2067.5 | 5747.3 | 890.1 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1009.5 | 4 / 2 / 1 |
| reload-ready | N-L | 3128.1 | 2313.3 | 2809.2 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3062.3 | 5 / 4 / 3 |
| reload-ready | N-1 | 3395.3 | 2228.5 | 3079 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3372.1 | 3 / 2 / 1 |
| reload-ready | N-2 | 3254.9 | 2223.2 | 2941.8 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3206.3 | 4 / 3 / 2 |

The midpoint delta compares the layout run with the mean of the two clock runs. Distance outside the observed clock range gives a second comparison using the nearer clock result.

| Window | Clock spread (ms) | Layout minus clock midpoint (ms) | Magnitude > spread? | Distance outside clock range (ms) | Distance > spread? |
| --- | --- | --- | --- | --- | --- |
| completion | 47.4 | 41.1 | no | 17.4 | no |
| sweep-up | 392.5 | -113.6 | no | 0 | no |
| sweep-down | 1 | -16.8 | yes | 16.3 | yes |
| reload-nav | 139.3 | -79.1 | no | 9.4 | no |
| reload-ready | 140.4 | -197 | yes | 126.8 | no |

### Layout forced by the sampler in the five longest scored tasks per window

A task is listed when its highest-forced-time stack contains `lfLayoutReads`. Task forced time covers the entire task. Stack forced time is attributable to the sampler’s named stack in that task. These rows cover the top-five slice of each window, so the sums omit sampler work in other tasks and sampler stacks that ranked lower within a task.

| Run | Window | Rank / count | Start (ms) | Duration (ms) | Task forced (ms) | Stack forced (ms) | Top forced stack |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A-L | sweep-up | 5 | 18519.4 | 270.9 | 49.7 | 47.7 | lfLayoutReads@?:73:15 < loop@?:82:25 |
| **A-L total** | all windows | 1 | — | 270.9 | 49.7 | 47.7 | — |
| **N-L total** | all windows | 0 | — | 0 | 0 | 0 | — |

## Tracer cost

Scored max is the sampler summary’s `longestScoredMs`. Longest rAF gap and total LoAF blocking include any profiler start stall. Completion sampling begins just before Enter. Reload sampling covers the new document only. The Stage 2 top-frame lines are verbatim from the original run logs. The later Stage 2 summaries flag profiler stalls in those logs, as recorded in the stall table below.

### N-0 and the traced clock runs

| Window | Run | Scored max (ms) | Longest rAF gap (ms) | Frames | LoAF blocking (ms) | LoAF count |
| --- | --- | --- | --- | --- | --- | --- |
| completion | N-0 | 1100.1 | 1116.6 | 1437 | 62448 | 543 |
| completion | N-1 | 1276.2 | 2950 | 1403 | 63270.9 | 547 |
| completion | N-2 | 1234.9 | 2883.3 | 1391 | 63411.2 | 544 |
| sweep-up | N-0 | 3970.9 | 3966.6 | 955 | 11149.6 | 86 |
| sweep-up | N-1 | 4850.1 | 4849.8 | 914 | 13047.7 | 95 |
| sweep-up | N-2 | 4451.8 | 4466.5 | 916 | 12622.8 | 95 |
| sweep-down | N-0 | 1458.2 | 1449.9 | 1054 | 3757.8 | 71 |
| sweep-down | N-1 | 1716.6 | 1716.7 | 1039 | 4417.7 | 81 |
| sweep-down | N-2 | 1766.3 | 1766.5 | 1032 | 4257.9 | 85 |
| reload | N-0 | 3285.6 | 3283.2 | 246 | 13182.2 | 28 |
| reload | N-1 | 3898.4 | 3899.8 | 384 | 9864.2 | 25 |
| reload | N-2 | 3761.3 | 3749.9 | 394 | 12380.4 | 25 |

| Run | Trace | Completion (s) | Sweep (s) | Reload (s) | Full run (s) |
| --- | --- | --- | --- | --- | --- |
| N-0 | off | 113 | 65 | 25 | 263 |
| N-1 | on | 118 | 78 | 38 | 297 |
| N-2 | on | 118 | 77 | 45 | 303 |

#### N-0 top five sampler frames per window

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -29791.1: 1100.1 TimerHandler:setTimeout other forced 283.3 | -629.9: 840.6 TimerHandler:setTimeout other forced 213.8 | -106039.5: 826.2 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 521.4 | -2380.4: 650.1 TimerHandler:setTimeout chatgpt:7078.e9c1adaf84.js forced 0 | -31190.3: 558.8 TimerHandler:setTimeout chatgpt:7078.e9c1adaf84.js forced 0
REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12687.5: 3970.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2975 | 24401: 2485.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 18261.3: 2434.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 20939: 2365.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 27139.1: 755.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 516.4
REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 11067.6: 1458.2 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1132 | 4135.4: 957.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 705.3 | 3167.5: 289 IntersectionObserverCallback chatgpt:473403.d5cb40d3e7.js forced 139.5 | 5291.8: 244 DOMWindow.onscroll chatgpt:737762.ff197d6ff4.js forced 147.5 | 5998.2: 240.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2285: 3285.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2566.7 | 11656.4: 3001.4 FrameRequestCallback other forced 0 | 7188.8: 2290.1 TimerHandler:setTimeout chatgpt:226913.99983a135b.js forced 0 | -1649.6: 1876 import.then chatgpt:633146.53d5540fd8.js forced 16.5 | 5593.6: 1200.5 ResizeObserverCallback chatgpt:76629.4fb0f7ea7a.js forced 90.9
```

#### N-1 top five sampler frames per window

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30132.6: 2924.5 BODY.onanimationiteration chatgpt:226913.99983a135b.js forced 0 | -27195.3: 1276.2 TimerHandler:setTimeout other forced 335.1 | -775.1: 1026.7 TimerHandler:setTimeout other forced 275.8 | -105944.4: 790 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 501.7 | -2158.8: 630 TimerHandler:setTimeout other forced 0
REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12658.9: 4850.1 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3586.9 | 25999.2: 3626.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3295.3 | 19274.9: 2758.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 22182: 2683.1 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | -1414.6: 412.6 no script
REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 11203.1: 1716.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1335.2 | 4151.9: 1190.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 926.4 | -1345.7: 344.5 no script | 3072.5: 289.5 IntersectionObserverCallback chatgpt:473403.d5cb40d3e7.js forced 138.4 | 6120.5: 259.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2222.6: 3898.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | -2189.1: 2423.3 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 967.2 | -4176.7: 1564.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 39.8 | 6147.7: 1324.2 ResizeObserverCallback chatgpt:76629.4fb0f7ea7a.js forced 111.2 | -5474.9: 433.9 chatgpt:<id> chatgpt:<id> forced 0
```

#### N-2 top five sampler frames per window

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -29883.6: 2857.6 DIV.onanimationstart chatgpt:681678.2cc0ada22c.js forced 0 | -27011.5: 1234.9 TimerHandler:setTimeout other forced 329 | -709.2: 957.4 TimerHandler:setTimeout other forced 265.3 | -105824.4: 838.6 IDBRequest.onsuccess chatgpt:955979.056a737c2c.js forced 0 | -2085.2: 632 TimerHandler:setTimeout other forced 0
REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12670.1: 4451.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3229.3 | 25457.3: 3604.7 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3237.8 | 21621.9: 2656.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 18831.9: 2652 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | -1410.4: 408.6 no script
REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 10942.3: 1766.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1343.6 | 4050.9: 1011.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 806.5 | -1336.8: 335.8 no script | 3040.8: 285.4 IntersectionObserverCallback chatgpt:473403.d5cb40d3e7.js forced 134.7 | 5846.6: 269.7 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2207.6: 3761.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11935.2: 3105.8 import.then chatgpt:633146.53d5540fd8.js forced 0 | -2045.2: 2277.5 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 888.6 | -4047.2: 1467.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 5995.2: 1245.6 ResizeObserverCallback chatgpt:76629.4fb0f7ea7a.js forced 108.4
```

### A-0 and the traced clock runs

| Window | Run | Scored max (ms) | Longest rAF gap (ms) | Frames | LoAF blocking (ms) | LoAF count |
| --- | --- | --- | --- | --- | --- | --- |
| completion | A-0 | 766.5 | 766.6 | 4886 | 17920.4 | 354 |
| completion | A-2 | 876.2 | 3266.6 | 4610 | 21949.7 | 378 |
| completion | A-3 | 841.9 | 3116.5 | 4547 | 19041.9 | 394 |
| sweep-up | A-0 | 3703.6 | 3699.9 | 792 | 5526.8 | 44 |
| sweep-up | A-2 | 4601.7 | 4616.5 | 759 | 6727.6 | 80 |
| sweep-up | A-3 | 4799.8 | 4799.9 | 757 | 7464.3 | 74 |
| sweep-down | A-0 | 1457.9 | 1466.5 | 1037 | 3677.3 | 44 |
| sweep-down | A-2 | 1694.5 | 1700 | 1035 | 3908 | 40 |
| sweep-down | A-3 | 1809.3 | 1816.6 | 1049 | 3927.7 | 46 |
| reload | A-0 | 2809.9 | 2799.9 | 456 | 8100.3 | 23 |
| reload | A-2 | 3067 | 3049.8 | 405 | 10512.7 | 30 |
| reload | A-3 | 3446.6 | 3433.1 | 424 | 10163.5 | 27 |

| Run | Trace | Completion (s) | Sweep (s) | Reload (s) | Full run (s) |
| --- | --- | --- | --- | --- | --- |
| A-0 | off | 112 | 56 | 19 | 271 |
| A-2 | on | 119 | 70 | 40 | 318 |
| A-3 | on | 120 | 72 | 38 | 317 |

#### A-0 top five sampler frames per window

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -105631.7: 766.5 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 487.5 | -603.6: 702.7 TimerHandler:setTimeout other forced 203.6 | -29402.6: 682 TimerHandler:setTimeout other forced 73.4 | -102127.3: 407.6 TimerHandler:setTimeout other forced 6.7 | -2105.3: 342.5 TimerHandler:setTimeout other forced 0
REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12847.3: 3703.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2787.5 | 17873.4: 622.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 345.1 | 19012.8: 319.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 229.7 | 18600.7: 299.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 17554: 181.3 no script
REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 10093.8: 1457.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1097.2 | 3807.7: 776 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 596.1 | 5032.7: 235.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11586.5: 205.7 FrameRequestCallback other forced 0 | 2565: 161.8 DIV.onscroll chatgpt:473403.d5cb40d3e7.js forced 59.6
REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2026.6: 2809.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2429.5 | -1655.8: 1890 Response.text.then chatgpt:76629.4fb0f7ea7a.js forced 824 | -3173.6: 1061.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 28.7 | 10065.9: 964.4 import.then chatgpt:633146.53d5540fd8.js forced 0 | 11317.1: 754.7 no script
```

#### A-2 top five sampler frames per window

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30678.4: 3267.7 FrameRequestCallback other forced 0 | -27403.3: 876.2 TimerHandler:setTimeout other forced 88.6 | -710.7: 819.6 TimerHandler:setTimeout other forced 228.3 | -105735.9: 795.7 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 506.2 | -2211.1: 388 TimerHandler:setTimeout other forced 3.3
REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 12972.8: 4601.7 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3437.6 | 19159.7: 620.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 378.6 | -1384.3: 383.7 no script | 19960.9: 368.1 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 268.5 | 7768.4: 338.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 10231.4: 1694.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1273.5 | 3499: 1101 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 780.3 | -1354: 352.7 no script | 5127.1: 277.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11948.8: 144 no script
REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2601.8: 3067 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 2638.4 | -2351.1: 2581.8 import.then chatgpt:633146.53d5540fd8.js forced 0 | -4444.1: 1475.5 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 11815.8: 916.2 no script | 11001.2: 808.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0
```

#### A-3 top five sampler frames per window

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30704.3: 3128.6 no script | -730.2: 841.9 TimerHandler:setTimeout other forced 240.6 | -105757.8: 800.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 506.2 | -27513.9: 799.2 TimerHandler:setTimeout other forced 89.2 | -102243.2: 403 TimerHandler:setTimeout other forced 8.1
REPORT sampler sweep-up top frames (ms after sweep-up-start; duration; first script): 13047.1: 4799.8 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3672 | 19273.7: 653.1 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 406.3 | 20086.1: 385.2 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 20523: 385.1 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 274.1 | -1377.8: 377.1 no script
REPORT sampler sweep-down top frames (ms after sweep-down-start; duration; first script): 10418.5: 1809.3 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 1358.5 | 3788.2: 1066.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 799.3 | -1362.2: 361.3 no script | 5295: 280.4 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 0 | 2395.5: 167.9 DIV.onscroll chatgpt:473403.d5cb40d3e7.js forced 63.9
REPORT sampler reload top frames (ms after fixture-ready; duration; first script): 2227.9: 3446.6 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 3004.2 | -2168.7: 2427.2 import.then chatgpt:633146.53d5540fd8.js forced 0 | -4142.2: 1410.9 MessagePort.onmessage chatgpt:226913.99983a135b.js forced 34.8 | 12298.3: 981.9 FrameRequestCallback other forced 0 | 10999.4: 856.1 import.then chatgpt:633146.53d5540fd8.js forced 0
```

### Completion profiler start stall

The comparison band spans 34 to 27 seconds before `in-progress-gone` and covers all four traced controls’ flagged stalls. For each untraced run the scan used every completion LoAF in the private capture.

| Run | Trace | LoAFs in band | Start of listed frame (ms) | Frame duration (ms) | At least 2800 ms? |
| --- | --- | --- | --- | --- | --- |
| N-1 | on | — | -30132.6 | 2924.5 | yes (flagged tracer start) |
| N-2 | on | — | -29883.6 | 2857.6 | yes (flagged tracer start) |
| A-2 | on | — | -30678.4 | 3267.7 | yes (flagged tracer start) |
| A-3 | on | — | -30704.3 | 3128.6 | yes (flagged tracer start) |
| N-0 | off | 28 | -29791.1 | 1100.1 | no |
| A-0 | off | 16 | -29402.6 | 682 | no |

## Smoother streaming switched off

The popup switches `container`, `cv` and `throttle` off together. All other options and layout consent stayed on. `C-1` switched only `cv` off in Stage 3.

| Window | Run | Longest task | Start | Forced / lifecycle | Enclosing callback (trace event · DOM event · function · source) | Window forced | Tasks ≥500 / ≥1000 / ≥2000 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| completion | M-1 | 1678.9 | -1615.2 | 1115.6 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 10215.4 | 2 / 2 / 0 |
| completion | C-1 | 1600.1 | -1539.9 | 1043.5 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 2608.1 | 2 / 1 / 0 |
| completion | A-2 | 795 | -27402.7 | 90.1 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 2470.6 | 2 / 0 / 0 |
| completion | A-3 | 791.5 | -728 | 241.2 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 2602.5 | 2 / 0 / 0 |
| completion | N-1 | 1022.1 | -27193.2 | 336.9 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 8345.4 | 2 / 1 / 0 |
| completion | N-2 | 974.7 | -27009.8 | 330.5 / 0 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 8717.4 | 2 / 0 / 0 |
| sweep-up | M-1 | 4476.2 | 12711.9 | 3579.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 9781.3 | 3 / 3 / 3 |
| sweep-up | C-1 | 4445.1 | 12688.6 | 3554.8 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 9263 | 3 / 3 / 3 |
| sweep-up | A-2 | 4346.5 | 12973 | 3438.4 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 4886.7 | 1 / 1 / 1 |
| sweep-up | A-3 | 4556.7 | 13047.1 | 3672.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 5122.1 | 1 / 1 / 1 |
| sweep-up | N-1 | 4511.1 | 12658.9 | 3587.7 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 7365.1 | 4 / 4 / 4 |
| sweep-up | N-2 | 4118.6 | 12670.2 | 3230.1 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 6960.4 | 4 / 4 / 4 |
| sweep-down | M-1 | 1661.2 | 11337.2 | 1328.3 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2963.8 | 2 / 2 / 0 |
| sweep-down | C-1 | 1716.4 | 10734.6 | 1376.4 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2432.7 | 2 / 2 / 0 |
| sweep-down | A-2 | 1625.4 | 10231.5 | 1273.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2177.8 | 2 / 1 / 0 |
| sweep-down | A-3 | 1739.1 | 10418.4 | 1358.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2362.9 | 2 / 2 / 0 |
| sweep-down | N-1 | 1655.9 | 11203.1 | 1335.6 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3005.9 | 2 / 2 / 0 |
| sweep-down | N-2 | 1654.9 | 10942.3 | 1343.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2885.7 | 2 / 1 / 0 |
| reload-nav | M-1 | 2360.4 | 7339.5 | 1077.6 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 2771.8 | 5 / 3 / 1 |
| reload-nav | C-1 | 2140.4 | 7296.3 | 972.1 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 2704.2 | 5 / 3 / 1 |
| reload-nav | A-2 | 2356.3 | 4814.5 | 969.9 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1406.4 | 3 / 1 / 1 |
| reload-nav | A-3 | 2194.6 | 4826.4 | 973.7 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1415.5 | 3 / 1 / 1 |
| reload-nav | N-1 | 2206.8 | 6054.8 | 968.5 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1128.4 | 4 / 2 / 1 |
| reload-nav | N-2 | 2067.5 | 5747.3 | 890.1 / 0 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 1009.5 | 4 / 2 / 1 |
| reload-ready | M-1 | 3334.2 | 2668.2 | 2949.6 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3311.3 | 4 / 3 / 2 |
| reload-ready | C-1 | 3553.6 | 2258.3 | 3163.1 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3221.7 | 2 / 2 / 1 |
| reload-ready | A-2 | 3033 | 2601.9 | 2638.6 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 2714.5 | 3 / 1 / 1 |
| reload-ready | A-3 | 3413.8 | 2227.8 | 3004.5 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3057.1 | 2 / 1 / 1 |
| reload-ready | N-1 | 3395.3 | 2228.5 | 3079 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3372.1 | 3 / 2 / 1 |
| reload-ready | N-2 | 3254.9 | 2223.2 | 2941.8 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | 3206.3 | 4 / 3 / 2 |

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30770.2: 2921.1 (TRACER START) #document.onanimationstart chatgpt:226913.99983a135b.js forced 0 | -1615.5: 1867.4 TimerHandler:setTimeout other forced 1114.8 | -27834.6: 1330.7 TimerHandler:setTimeout other forced 359.1 | -106709.4: 823.5 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 536.2 | -3153.6: 606.1 TimerHandler:setTimeout other forced 0
```

### Tasks of 200 ms or more with a Butter callback or top forced stack

The task counts were checked against the analyzer’s threshold counts in each window. The attribution includes the enclosing callback and frames in the stack with the highest forced time. The EventDispatch type is the DOM event reported by the trace.

| Run | Window | Start (ms) | Duration (ms) | Forced (ms) | Callback | Butter frames in top forced stack |
| --- | --- | --- | --- | --- | --- | --- |
| M-1 | reload-nav | 1895.9 | 1650.6 | 1555.2 | EventDispatch · visibilitychange · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| A-2 | reload-nav | 509.6 | 415.8 | 313.3 | EventDispatch · visibilitychange · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| A-3 | reload-nav | 517.9 | 405.5 | 308.9 | EventDispatch · visibilitychange · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| C-1 | reload-nav | 1854.5 | 1670.4 | 1569.9 | EventDispatch · visibilitychange · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |

### M-1 five longest sweep-up tasks

| Rank | Start (ms) | Duration (ms) | Forced / lifecycle (ms) | Enclosing callback | Top forced stack |
| --- | --- | --- | --- | --- | --- |
| 1 | 12711.9 | 4476.2 | 3579.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | (anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308 |
| 2 | 19582.5 | 2981.1 | 2913.8 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 < (anonymous)@chatgpt:589297.8ed442efc3.js:1:5166 < (anonymous)@chatgpt:589297.8ed442efc3.js:1:5395 < (anonymous)@chatgpt:226913.99983a135b.js:3:115220 |
| 3 | 22981.3 | 2895.5 | 2828.9 / 0 | FunctionCall · D · chatgpt:226913.99983a135b.js | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 < (anonymous)@chatgpt:589297.8ed442efc3.js:1:5166 < (anonymous)@chatgpt:589297.8ed442efc3.js:1:5395 < (anonymous)@chatgpt:226913.99983a135b.js:3:115220 |
| 4 | 17188.2 | 392.1 | 0.2 / 109.9 | FunctionCall · (anonymous) · chatgpt:882.6f27614b3b.js | (anonymous)@chatgpt:882.6f27614b3b.js:8:22192 |
| 5 | 22586.8 | 274.9 | 148.4 / 90.4 | FunctionCall · callback · chatgpt:76629.4fb0f7ea7a.js | (anonymous)@chatgpt:76629.4fb0f7ea7a.js:1:265927 < ah@chatgpt:76629.4fb0f7ea7a.js:1:263662 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aj@chatgpt:76629.4fb0f7ea7a.js:1:264618 |

## Fixture, sweep, reload and trace facts

Heights and scroll positions are in pixels. The preparation, sweep entry and reload entry snapshots were taken outside the scored windows. The sweep followed the harness’s default wheel-leg size.

### A-L

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694785 of 695697 (fromEnd 0), 15773 nodes, data-butter-off null, rail true
REPORT trace completion: 6104024 gzip bytes, 244874 events, data loss false, nodes described 1/1
REPORT completion phase 120 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776933 of 777845, 45891 nodes
REPORT trace sweep-up: 5874392 gzip bytes, 242068 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 158 max 4599 ms; end: scrollTop 661172 of 744892, mounted [16], 81719 nodes
REPORT trace sweep-down: 4625457 gzip bytes, 207629 events, data loss false, nodes described 1/1
REPORT sweep down: 130 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1867 ms; end: scrollTop 743980 of 744892, mounted [17,18], 45891 nodes
REPORT sweep reach: up leg 115761 px above its start, 661172 px from the top; down leg ended 0 px from the end
REPORT sweep phase 71 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743980 of 744892, 45891 nodes
REPORT trace reload: 7935462 gzip bytes, 246511 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1302, load 1841, fixture-ready 6827.3 (by last-saved), reload-settle 19724.6; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98752 nodes
REPORT reload phase 37 s
```

Down leg moved 82808 px from its start.

### N-L

```text
REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 712609 of 713521 (fromEnd 0), 15766 nodes, data-butter-off null, rail false
REPORT trace completion: 4289621 gzip bytes, 173221 events, data loss false, nodes described 1/1
REPORT completion phase 118 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 749532 of 750444, 45884 nodes
REPORT trace sweep-up: 5058085 gzip bytes, 208994 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 157 max 4748 ms; end: scrollTop 665530 of 750530, mounted [16], 81716 nodes
REPORT trace sweep-down: 4390601 gzip bytes, 185469 events, data loss false, nodes described 1/1
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1943 ms; end: scrollTop 749618 of 750530, mounted [17,18], 45888 nodes
REPORT sweep reach: up leg 84002 px above its start, 665530 px from the top; down leg ended 0 px from the end
REPORT sweep phase 77 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 749618 of 750530, 45888 nodes
REPORT trace reload: 7972591 gzip bytes, 250506 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 2213, load 2866, fixture-ready 7576 (by last-saved), reload-settle 22482.9; after: 5 turns, mounted [2,3,4], scrollTop 199180 of 200092, 98751 nodes
REPORT reload phase 44 s
```

Down leg moved 84088 px from its start.

### M-1

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 712623 of 713535 (fromEnd 0), 15773 nodes, data-butter-off "container cv throttle", rail true
REPORT trace completion: 4520628 gzip bytes, 202987 events, data loss false, nodes described 1/1
REPORT completion phase 119 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 749546 of 750458, 45891 nodes
REPORT trace sweep-up: 4860810 gzip bytes, 201216 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 141 max 5073 ms; end: scrollTop 665544 of 750544, mounted [16], 81719 nodes
REPORT trace sweep-down: 4517550 gzip bytes, 191472 events, data loss false, nodes described 1/1
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1882 ms; end: scrollTop 749632 of 750544, mounted [17,18], 45891 nodes
REPORT sweep reach: up leg 84002 px above its start, 665544 px from the top; down leg ended 0 px from the end
REPORT sweep phase 75 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 749632 of 750544, 45891 nodes
REPORT trace reload: 7983073 gzip bytes, 256215 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 4039, load 4536, fixture-ready 9657.2 (by last-saved), reload-settle 21657.3; after: 5 turns, mounted [2,3,4], scrollTop 199180 of 200092, 98752 nodes
REPORT reload phase 40 s
```

Down leg moved 84088 px from its start.

### N-0

```text
REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 712609 of 713521 (fromEnd 0), 15766 nodes, data-butter-off null, rail false
REPORT trace-captured-completion: not judged (TRACE=0)
REPORT completion phase 113 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 749532 of 750444, 45884 nodes
REPORT trace-captured-sweep-up: not judged (TRACE=0)
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 142 max 4028 ms; end: scrollTop 665530 of 750530, mounted [16], 81716 nodes
REPORT trace-captured-sweep-down: not judged (TRACE=0)
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1508 ms; end: scrollTop 749618 of 750530, mounted [17,18], 45888 nodes
REPORT sweep reach: up leg 84002 px above its start, 665530 px from the top; down leg ended 0 px from the end
REPORT sweep phase 65 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 749618 of 750530, 45888 nodes
REPORT trace-captured-reload: not judged (TRACE=0)
REPORT reload milestones (new document clock, ms): DOMContentLoaded 2144, load 2736, fixture-ready 6214.7 (by last-saved), reload-settle 20898.9; after: 5 turns, mounted [2,3,4], scrollTop 199180 of 200092, 98751 nodes
REPORT reload phase 25 s
```

Down leg moved 84088 px from its start.

### A-0

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694797 of 695709 (fromEnd 0), 15773 nodes, data-butter-off null, rail true
REPORT trace-captured-completion: not judged (TRACE=0)
REPORT completion phase 112 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776945 of 777857, 45891 nodes
REPORT trace-captured-sweep-up: not judged (TRACE=0)
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 141 max 3748 ms; end: scrollTop 661660 of 744904, mounted [16], 81719 nodes
REPORT trace-captured-sweep-down: not judged (TRACE=0)
REPORT sweep down: 132 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1632 ms; end: scrollTop 743992 of 744904, mounted [17,18], 45891 nodes
REPORT sweep reach: up leg 115285 px above its start, 661660 px from the top; down leg ended 0 px from the end
REPORT sweep phase 56 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743992 of 744904, 45891 nodes
REPORT trace-captured-reload: not judged (TRACE=0)
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1145, load 1806, fixture-ready 5570.8 (by last-saved), reload-settle 17666.8; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98752 nodes
REPORT reload phase 19 s
```

Down leg moved 82332 px from its start.

## Findings

- The layout runs recorded more forced style and layout over both sweep legs. The increases relative to the two clock runs were 2788.7–3024.1 ms up and 2652.4–2837.5 ms down with all options on, and 2515.6–2920.3 ms up and 2841.7–2961.9 ms down with no extension. This compares forced work across runs. The reads can change when work runs and how the trace classifies it, so these differences do not isolate extra main-thread time caused by the sampler.
- The longest task in both sweep legs was below its arm’s clock midpoint in both layout runs. Using distance from the nearer clock result, all-on completion and native sweep-down were the two windows where the change exceeded the repeat spread. Both changes were decreases. Using the clock midpoint also puts native reload-ready past the spread. In the top-five task slice, the all-on sweep-up had 47.7 ms in a top stack naming `lfLayoutReads`, in a 270.9 ms task with 49.7 ms forced overall. The no-extension run had zero top-five tasks with that top stack.
- With Smoother streaming off, the longest scored completion task was 1678.9 ms with 1115.6 ms forced, 1615.2 ms before `in-progress-gone`. This repeats the pattern from `C-1` (1600.1 ms with 1043.5 ms forced, 1539.9 ms before the mark). Both exceed the 974.7–1022.1 ms native clock runs and 791.5–795.0 ms all-on clock runs. The M-1 task’s enclosing callback was ChatGPT’s timer.
- The M-1 rail `visibilitychange` handler on the departing document took 1650.6 ms with 1555.2 ms forced. The corresponding C-1 task took 1670.4 ms with 1569.9 ms forced. The two all-on callbacks took 405.5 and 415.8 ms. M-1 had three sweep-up tasks at or above 2 s, as in C-1. The two all-on clock runs had one each and the two native clock runs had four each. M-1’s longest sweep-up and reload-ready tasks were within the native clock ranges.
- The four traced clock controls had 2857.6–3267.7 ms frames around 30 s before `in-progress-gone`, flagged as profiler start in the Stage 2 summaries. The untraced runs’ longest frames in that interval were 1100.1 ms with no extension and 682.0 ms with all options on. In every sampler window each untraced peak was below both of its arm’s traced scored peaks. Native untraced reload LoAF blocking was 13182.2 ms, higher than the traced native runs’ 9864.2–12380.4 ms. Phase wall times also include the harness’s per-phase trace processing when tracing is enabled.
- Each new condition has one observation on this fixture, with repeat spread from two earlier clock runs per arm. The completion and rail observations recur across the two option configurations that both disable `cv`. The run with all three streaming switches off leaves the effect of each individual switch in that configuration unresolved.
