# Stage 3 long-frame measurements

[Commands and lock output](commands.md) · [Analyzer tables](table.md)

Butter 0.1.0-alpha.23 from `7f31108`, with the harness at `30c7652`. The lab used fixture `hunt18`, one local replay per run, and the Lab 2 and perf locks.

## Lock and run validity

### Acquire attempt 1 at 2026-11-30T03:14:04Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s3 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T03:27:18Z

### Restore at 2026-11-30T03:53:50Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s3 
    restore lab 2: restarting browser (now {"pid":3439302,"extensions":["/home/simon/snap/chromium/common/long-frame-195/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3450812)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3450812,"extensions":[],"flags":[]},"at":"2026-11-30T03:54:00.752Z","ok":true}
    exit=0 at 2026-11-30T03:54:00Z

### Release at 2026-11-30T03:54:00Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s3 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T03:54:00Z

### Lock status at 2026-11-30T03:54:00Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0 at 2026-11-30T03:54:00Z

| Run | Off from harness REPORT | Exit | Wall (s) | PASS lines |
| --- | --- | --- | --- | --- |
| C-1 | cv | 0 | 327 | 20 |
| S-1 | older seek | 0 | 303 | 20 |
| L-1 | layout | 0 | 314 | 20 |
| T-1 | throttle | 0 | 316 | 20 |
| K-1 | container | 0 | 332 | 20 |


Smoother scrolling switches off `older` and `seek`. Its `layout` option stays true with consent granted in the stored and normalized settings. The page's layout memory uses `seek` to load or write its records, so that path is inactive in this arm.

All five runs passed `no-escape`, `server-unchanged`, and `options-put-back`. All 20 trace segments reported `data loss false`. The `C-1` reload resolved one of two requested node descriptions. Each saved log and summary matched its capture without redactions. The restore output masks the lab's home URL.

**C-1**
No FAIL lines or setup errors.

**S-1**
No FAIL lines or setup errors.

**L-1**
No FAIL lines or setup errors.

**T-1**
No FAIL lines or setup errors.

**K-1**
No FAIL lines or setup errors.

## Every run and window

Time columns are in ms. A positive start is after the window's key mark. Reload uses one sampler for its two windows. The sampler column is `longestScoredMs`.

| Run | Window | Longest task | Forced / lifecycle | Start | Callback (event · function · source) | Layout dirty / total | Task Butter self | Tasks ≥500 / ≥1000 / ≥2000 | Window forced | Window Butter self | Sampler scored max |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C-1 | completion | 1600.1 | 1043.5 / 0 | -1539.9 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 847 / 60534 | 4.8 | 2 / 1 / 0 | 2608.1 | 51.1 | 1710.3 |
| C-1 | sweep-up | 4445.1 | 3554.8 / 0 | 12688.6 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124727 | 2.3 | 3 / 3 / 3 | 9263 | 35.2 | 4699.3 |
| C-1 | sweep-down | 1716.4 | 1376.4 / 0 | 10734.6 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39632 / 60537 | 1.5 | 2 / 2 / 0 | 2432.7 | 42.7 | 1780.7 |
| C-1 | reload-nav | 2140.4 | 972.1 / 0 | 7296.3 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17523 | 3.9 | 5 / 3 / 1 | 2704.2 | 1595.3 | 3844.3 |
| C-1 | reload-ready | 3553.6 | 3163.1 / 0 | 2258.3 | FunctionCall · D · chatgpt:226913.99983a135b.js | 657 / 11468 | 4.9 | 2 / 2 / 1 | 3221.7 | 61.8 | 3844.3 |
| S-1 | completion | 807.3 | 97.2 / 0 | -28028.9 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 205 / 24788 | 1.4 | 2 / 0 / 0 | 2502.6 | 53.1 | 886.1 |
| S-1 | sweep-up | 4313.2 | 3427.5 / 0 | 13067.2 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124662 | 2.9 | 1 / 1 / 1 | 4580.8 | 70.8 | 4564.7 |
| S-1 | sweep-down | 1590.7 | 1246 / 0 | 10440.3 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60529 | 1.2 | 2 / 1 / 0 | 2211.7 | 258.7 | 1657.5 |
| S-1 | reload-nav | 2228.1 | 973.4 / 0 | 4656.5 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 385 / 17523 | 3.9 | 3 / 1 / 1 | 1414 | 335.2 | 3133.3 |
| S-1 | reload-ready | 3091.7 | 2684.4 / 0 | 2825 | FunctionCall · D · chatgpt:226913.99983a135b.js | 613 / 8833 | 5.5 | 2 / 1 / 1 | 2764 | 40.9 | 3133.3 |
| L-1 | completion | 912.2 | 116.4 / 0 | -27606.9 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 205 / 24790 | 1.4 | 2 / 0 / 0 | 2651.7 | 49.5 | 997 |
| L-1 | sweep-up | 4412.1 | 3499.9 / 0 | 13102.6 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124664 | 2.6 | 1 / 1 / 1 | 5285 | 58.6 | 4680.5 |
| L-1 | sweep-down | 1663.2 | 1318.7 / 0 | 10573.9 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60531 | 0.7 | 2 / 1 / 0 | 2275.7 | 286.6 | 1743.3 |
| L-1 | reload-nav | 2157.2 | 974.1 / 0 | 4669.7 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17523 | 3.8 | 3 / 1 / 1 | 1423 | 322 | 3166.6 |
| L-1 | reload-ready | 3121.3 | 2723.4 / 0 | 2184.3 | FunctionCall · D · chatgpt:226913.99983a135b.js | 638 / 8833 | 3.4 | 3 / 1 / 1 | 2793.7 | 36.5 | 3166.6 |
| T-1 | completion | 775.1 | 228.6 / 0 | -714.8 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 500 / 26738 | 5.3 | 2 / 0 / 0 | 2846.6 | 64.6 | 827.7 |
| T-1 | sweep-up | 4485.6 | 3589 / 0 | 13070.6 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124664 | 2.3 | 1 / 1 / 1 | 5338.3 | 60.7 | 4730.4 |
| T-1 | sweep-down | 1643.8 | 1290.1 / 0 | 10402.3 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60531 | 0.9 | 2 / 1 / 0 | 2227.7 | 277.4 | 1712.1 |
| T-1 | reload-nav | 2252.9 | 1077.7 / 0 | 4722.3 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17523 | 5.2 | 3 / 1 / 1 | 1524.8 | 333 | 2506.7 |
| T-1 | reload-ready | 2502.1 | 2434.9 / 0 | 3286.6 | TimerFire · ik · chatgpt:226913.99983a135b.js | 284 / 24173 | 0.7 | 3 / 1 / 1 | 2491.9 | 45.8 | 2506.7 |
| K-1 | completion | 883.5 | 229.5 / 0 | -27727.3 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 205 / 24790 | 1.6 | 2 / 0 / 0 | 8662.8 | 42.8 | 1137 |
| K-1 | sweep-up | 4102.4 | 3284.1 / 0 | 20790.8 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124664 | 3.3 | 1 / 1 / 1 | 10593.4 | 52.2 | 4451.5 |
| K-1 | sweep-down | 1667.8 | 1323.8 / 0 | 10857.7 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60531 | 1.6 | 2 / 1 / 0 | 2403.5 | 217.5 | 1738 |
| K-1 | reload-nav | 2319.8 | 1121.4 / 0 | 4958.1 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17525 | 4.1 | 3 / 1 / 1 | 1616 | 361.9 | 2552.7 |
| K-1 | reload-ready | 2459.5 | 2399 / 0 | 3365.5 | FunctionCall · D · chatgpt:226913.99983a135b.js | 284 / 24173 | 0.9 | 4 / 2 / 1 | 2518.4 | 41.1 | 2552.7 |

- completion — `in-progress-gone`
- sweep-up — `sweep-up-start`
- sweep-down — `sweep-down-start`
- reload-nav — `reload-start`
- reload-ready — `fixture-ready`

## Five longest sweep-up tasks per run

Times are in ms from `sweep-up-start`. Both Stage 2 native runs had three further tasks 2356.5–3342.2 ms long after the peak. The two all-on runs each had one task at or above 2000 ms.

| Run | Start | Duration | Forced | Layout dirty / total | Top forced stack first frame |
| --- | --- | --- | --- | --- | --- |
| C-1 | 12688.6 | 4445.1 | 3554.8 | 102754 / 124727 | (anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 |
| C-1 | 18905.7 | 2876.4 | 2805.6 | 126 / 105794 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| C-1 | 21924.8 | 2760.5 | 2691.9 | 38 / 105769 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| C-1 | 17133.8 | 283.4 | 0.2 | 93 / 124727 | (anonymous)@chatgpt:882.6f27614b3b.js:8:22192 |
| C-1 | 18379.6 | 130.1 | 0 | 0 / 0 | — |
| S-1 | 13067.2 | 4313.2 | 3427.5 | 102754 / 124662 | (anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 |
| S-1 | 21827.7 | 415.4 | 324.8 | 162 / 8547 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| S-1 | 19678.5 | 316.6 | 1.9 | 155 / 9851 | b@chatgpt:76629.4fb0f7ea7a.js:1:250371 |
| S-1 | 17380.4 | 279.6 | 0.2 | 93 / 124662 | (anonymous)@chatgpt:882.6f27614b3b.js:8:22192 |
| S-1 | 21286.6 | 269.4 | 0 | 138 / 8466 | — |
| L-1 | 13102.6 | 4412.1 | 3499.9 | 102754 / 124664 | (anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 |
| L-1 | 19291 | 497 | 427.6 | 126 / 9868 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| L-1 | 20102.5 | 346.5 | 264.1 | 78 / 8504 | (anonymous)@chatgpt:76629.4fb0f7ea7a.js:1:265927 |
| L-1 | 20592.5 | 339.6 | 270.2 | 38 / 8293 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| L-1 | 17514.8 | 298.3 | 0.2 | 93 / 124664 | (anonymous)@chatgpt:882.6f27614b3b.js:8:22192 |
| T-1 | 13070.6 | 4485.6 | 3589 | 102754 / 124664 | (anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 |
| T-1 | 19288 | 463.2 | 391.7 | 126 / 9970 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| T-1 | 20057.2 | 363.3 | 274.2 | 79 / 8947 | b@chatgpt:76629.4fb0f7ea7a.js:1:250371 |
| T-1 | 20558.5 | 337.7 | 265.9 | 38 / 8202 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| T-1 | 17556.3 | 272.9 | 0.2 | 93 / 124664 | (anonymous)@chatgpt:882.6f27614b3b.js:8:22192 |
| K-1 | 20790.8 | 4102.4 | 3284.1 | 102754 / 124664 | (anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 |
| K-1 | 27240.7 | 489.7 | 425.1 | 126 / 9970 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |
| K-1 | 28127.3 | 389.3 | 289.5 | 79 / 8947 | b@chatgpt:76629.4fb0f7ea7a.js:1:250371 |
| K-1 | 24893.3 | 378.7 | 0.2 | 93 / 124664 | (anonymous)@chatgpt:882.6f27614b3b.js:8:22192 |
| K-1 | 28719.6 | 349.1 | 282.3 | 38 / 8202 | cF@chatgpt:473403.d5cb40d3e7.js:1:209212 |

- C-1 had two further tasks at or above 2000 ms after the peak (2876.4 and 2760.5 ms). Both were dominated by forced layout. Stage 2's native runs each had three further tasks, two with zero forced style and layout.
- S-1 had no further tasks at or above 2000 ms after the peak.
- L-1 had no further tasks at or above 2000 ms after the peak.
- T-1 had no further tasks at or above 2000 ms after the peak.
- K-1 had no further tasks at or above 2000 ms after the peak.

## Completion sampler and tracer start

### C-1

```text
REPORT window completion: tracer start stall, not scored: 2996.4 ms at -31487.8
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31487.9: 2998 (TRACER START) no script | -1540: 1710.3 TimerHandler:setTimeout other forced 1042.8 | -28337: 925.8 TimerHandler:setTimeout other forced 110.5 | -106667: 773.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 491.9 | -3019.5: 500.6 TimerHandler:setTimeout other forced 0
```

### S-1

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30646.6: 2609.2 (TRACER START) FrameRequestCallback other forced 0 | -28031: 886.1 TimerHandler:setTimeout other forced 95.1 | -700.9: 809.1 TimerHandler:setTimeout other forced 225.8 | -105724.2: 760.1 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 477.2 | -102210.7: 387.3 TimerHandler:setTimeout other forced 6.8
```

The sampler flagged a tracer-start frame in S-1. The trace analyzer emitted no completion tracer-start task line for this run.

### L-1

```text
REPORT window completion: tracer start stall, not scored: 3088.6 ms at -30701.7
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30701.7: 3091.4 (TRACER START) PerformanceObserverCallback chatgpt:226913.99983a135b.js forced 0 | -27608.9: 997 TimerHandler:setTimeout other forced 114.3 | -726.4: 842.2 TimerHandler:setTimeout other forced 252.4 | -105751.1: 774.4 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 495.9 | -102239.8: 381 TimerHandler:setTimeout other forced 6.9
```

### T-1

```text
REPORT window completion: tracer start stall, not scored: 3093 ms at -30761.2
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30767: 3100 (TRACER START) no script | -714.8: 827.7 TimerHandler:setTimeout other forced 227.8 | -27612.7: 823.9 TimerHandler:setTimeout other forced 94 | -105801.8: 769.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 482.1 | -2268.4: 385.1 TimerHandler:setTimeout other forced 0
```

### K-1

```text
REPORT window completion: tracer start stall, not scored: 2958.5 ms at -30715.3
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30717.6: 2987.5 (TRACER START) FrameRequestCallback chatgpt:681678.2cc0ada22c.js forced 2 | -27728.7: 1137 TimerHandler:setTimeout other forced 227.8 | -819.8: 1027 TimerHandler:setTimeout other forced 301.8 | -105833.2: 798.1 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 517.6 | -2217.9: 566.2 TimerHandler:setTimeout other forced 42.9
```

## Tasks of at least 200 ms attributed to Butter

The capture analyzer detailed every task that met the threshold. The entries below have a `butter:` source in the reported callback or in the highest-forced-time stack. Starts use the same key marks as the window table.

| Run | Window | Start (ms) | Duration (ms) | Forced (ms) | Butter callback | Butter frames in top forced stack |
| --- | --- | --- | --- | --- | --- | --- |
| C-1 | reload-nav | 1854.5 | 1670.4 | 1569.9 | EventDispatch · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| S-1 | reload-nav | 515.8 | 406.9 | 308.1 | EventDispatch · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| L-1 | reload-nav | 516.4 | 399.2 | 306 | EventDispatch · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| T-1 | reload-nav | 526.3 | 405.6 | 307.3 | EventDispatch · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |
| K-1 | reload-nav | 722.6 | 424.5 | 331.1 | EventDispatch · dark · butter:rail/rail.js | dark@butter:rail/rail.js:174:65 |

## Fixture, sweep, reload and trace facts

### C-1

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 712623 of 713535 (fromEnd 0), 15765 nodes, data-butter-off "cv", rail true
REPORT trace completion: 5391954 gzip bytes, 204899 events, data loss false, nodes described 1/1
REPORT completion phase 120 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 749546 of 750458, 45883 nodes
REPORT trace sweep-up: 4789494 gzip bytes, 197004 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 141 max 4822 ms; end: scrollTop 665544 of 750544, mounted [16], 81711 nodes
REPORT trace sweep-down: 4766473 gzip bytes, 219344 events, data loss false, nodes described 1/1
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1892 ms; end: scrollTop 749632 of 750544, mounted [17,18], 45883 nodes
REPORT sweep reach: up leg 84002 px above its start, 665544 px from the top; down leg ended 0 px from the end
REPORT sweep phase 73 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 749632 of 750544, 45883 nodes
REPORT trace reload: 8246030 gzip bytes, 266363 events, data loss false, nodes described 1/2, unresolved ["node gone"]
REPORT reload milestones (new document clock, ms): DOMContentLoaded 3953, load 4562, fixture-ready 9387.3 (by last-saved), reload-settle 21415.1; after: 5 turns, mounted [2,3,4], scrollTop 199180 of 200092, 98744 nodes
REPORT reload phase 46 s
Down leg moved 84088 px from its start.
```

### S-1

```text
REPORT fixture prepared: 18 turns, history rounds 7 (stable true), mounted [17], scrollTop 699542 of 700454 (fromEnd 0), 15759 nodes, data-butter-off "older seek", rail true
REPORT trace completion: 6061998 gzip bytes, 249144 events, data loss false, nodes described 1/1
REPORT completion phase 119 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 781690 of 782602, 45877 nodes
REPORT trace sweep-up: 6133202 gzip bytes, 251344 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 185 max 4631 ms; end: scrollTop 666405 of 749649, mounted [16], 81709 nodes
REPORT trace sweep-down: 4641697 gzip bytes, 211282 events, data loss false, nodes described 1/1
REPORT sweep down: 132 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1817 ms; end: scrollTop 748737 of 749649, mounted [17,18], 45881 nodes
REPORT sweep reach: up leg 115285 px above its start, 666405 px from the top; down leg ended 0 px from the end
REPORT sweep phase 72 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 748737 of 749649, 45881 nodes
REPORT trace reload: 8628830 gzip bytes, 257717 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1288, load 1882, fixture-ready 6841.4 (by last-saved), reload-settle 19046; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 40 s
Down leg moved 82332 px from its start.
```

### L-1

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694785 of 695697 (fromEnd 0), 15765 nodes, data-butter-off "layout", rail true
REPORT trace completion: 6149972 gzip bytes, 258248 events, data loss false, nodes described 1/1
REPORT completion phase 120 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776933 of 777845, 45883 nodes
REPORT trace sweep-up: 5912717 gzip bytes, 244447 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 146 max 4787 ms; end: scrollTop 661556 of 744892, mounted [16], 81711 nodes
REPORT trace sweep-down: 4649165 gzip bytes, 210849 events, data loss false, nodes described 1/1
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1926 ms; end: scrollTop 743980 of 744892, mounted [17,18], 45883 nodes
REPORT sweep reach: up leg 115377 px above its start, 661556 px from the top; down leg ended 0 px from the end
REPORT sweep phase 71 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743980 of 744892, 45883 nodes
REPORT trace reload: 7911525 gzip bytes, 247458 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1457, load 1893, fixture-ready 6779 (by last-saved), reload-settle 19481.9; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 36 s
Down leg moved 82424 px from its start.
```

### T-1

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694785 of 695697 (fromEnd 0), 15765 nodes, data-butter-off "throttle", rail true
REPORT trace completion: 6591978 gzip bytes, 250851 events, data loss false, nodes described 1/1
REPORT completion phase 120 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776933 of 777845, 45883 nodes
REPORT trace sweep-up: 5947822 gzip bytes, 244911 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 144 max 4799 ms; end: scrollTop 661650 of 744892, mounted [16], 81711 nodes
REPORT trace sweep-down: 4602283 gzip bytes, 210074 events, data loss false, nodes described 1/1
REPORT sweep down: 132 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1827 ms; end: scrollTop 743980 of 744892, mounted [17,18], 45883 nodes
REPORT sweep reach: up leg 115283 px above its start, 661650 px from the top; down leg ended 0 px from the end
REPORT sweep phase 71 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743980 of 744892, 45883 nodes
REPORT trace reload: 7915820 gzip bytes, 244592 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1244, load 1945, fixture-ready 6922.9 (by last-saved), reload-settle 18923.1; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 36 s
Down leg moved 82330 px from its start.
```

### K-1

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694660 of 695572 (fromEnd 0), 15765 nodes, data-butter-off "container", rail true
REPORT trace completion: 5608858 gzip bytes, 234954 events, data loss false, nodes described 1/1
REPORT completion phase 120 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776808 of 777720, 45883 nodes
REPORT trace sweep-up: 6183884 gzip bytes, 258082 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 188 p90 321 max 4535 ms; end: scrollTop 661525 of 744767, mounted [16], 81711 nodes
REPORT trace sweep-down: 4535884 gzip bytes, 208691 events, data loss false, nodes described 1/1
REPORT sweep down: 132 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1966 ms; end: scrollTop 743855 of 744767, mounted [17,18], 45883 nodes
REPORT sweep reach: up leg 115283 px above its start, 661525 px from the top; down leg ended 0 px from the end
REPORT sweep phase 81 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743855 of 744767, 45883 nodes
REPORT trace reload: 8203944 gzip bytes, 279808 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1818, load 2267, fixture-ready 7226.5 (by last-saved), reload-settle 19226.7; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 37 s
Down leg moved 82330 px from its start.
```

## Comparison with Stage 2

Longest scored traced task per window, in ms. The Stage 2 columns use the reanalyzed summaries at `30c7652`, with detected V8-profiler start stalls excluded. Stage 2's original report predates that exclusion.

| Window | N-1 | N-2 | A-2 | A-3 | C-1 | S-1 | L-1 | T-1 | K-1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| completion | 1022.1 | 974.7 | 795 | 791.5 | 1600.1 | 807.3 | 912.2 | 775.1 | 883.5 |
| sweep-up | 4511.1 | 4118.6 | 4346.5 | 4556.7 | 4445.1 | 4313.2 | 4412.1 | 4485.6 | 4102.4 |
| sweep-down | 1655.9 | 1654.9 | 1625.4 | 1739.1 | 1716.4 | 1590.7 | 1663.2 | 1643.8 | 1667.8 |
| reload-nav | 2206.8 | 2067.5 | 2356.3 | 2194.6 | 2140.4 | 2228.1 | 2157.2 | 2252.9 | 2319.8 |
| reload-ready | 3395.3 | 3254.9 | 3033 | 3413.8 | 3553.6 | 3091.7 | 3121.3 | 2502.1 | 2459.5 |

Longest completion LoAF outside the detected tracer start, in ms. This sampler scores from Enter through the completion tail, so the peak can be well before the answer ends.

| Stage 2 / Stage 3 run | Longest scored completion LoAF (ms) |
| --- | --- |
| N-1 | 1276.2 |
| N-2 | 1234.9 |
| A-2 | 876.2 |
| A-3 | 841.9 |
| C-1 | 1710.3 |
| S-1 | 886.1 |
| L-1 | 997 |
| T-1 | 827.7 |
| K-1 | 1137 |

- **Completion.** With `cv` off, the peak was 1600.1 ms in a ChatGPT timer callback starting 1539.9 ms before `in-progress-gone`, including 1043.5 ms of forced style and layout. That exceeded both the native and all-on peaks. The other four arms had peaks of 775.1–912.2 ms, below both native runs. With `container` off, total forced time over the window was 8662.8 ms, within the native range of 8345.4–8717.4 ms. All-on totals were 2470.6 and 2602.5 ms.
- **Wheel sweep.** The peaks across arms were 4102.4–4485.6 ms up and 1590.7–1716.4 ms down, close to the combined Stage 2 ranges. The `container`-off up peak started 20.8 s after the first wheel mark, versus 12.7–13.1 s for the other arms. Up-leg total forced time was highest with `container` off (10593.4 ms), followed by `cv` off (9263 ms). Only `cv` off had multiple tasks at or above 2 s on this leg.
- **Reload.** All navigation peaks were within the combined Stage 2 range. After fixture readiness, `throttle` off and `container` off had peaks of 2502.1 and 2459.5 ms, below both native and both all-on runs. `cv` off reached 3553.6 ms, above all four Stage 2 controls. The rail's `dark` callback appeared in a separate reload-navigation task in every arm. It took 1670.4 ms with `cv` off, versus 399.2–424.5 ms in the other four arms.

The longest task in each of the 25 windows was enclosed by a ChatGPT callback. The five switch-off arms each ran once on this fixture, so the differences describe these runs.

