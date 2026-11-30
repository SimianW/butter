# Stage 2 long-frame measurements

[Command log](commands.md) · [Analyzer arm table](table.md)

## Runs and verdicts

| Run | Arm | Exit | Wall (s) | PASS lines |
| --- | --- | --- | --- | --- |
| N-1 | no extension | 0 | 297 | 17 |
| A-2 | all options on | 0 | 318 | 20 |
| N-2 | no extension | 0 | 303 | 17 |
| A-3 | all options on | 0 | 317 | 20 |
| D-1 | new-install defaults | 0 | 301 | 20 |

**N-1**

```text
REPORT analyze summary-sanitized FAIL: 2 unsafe tokens (<masked>)
```


**D-1**

```text
REPORT analyze summary-sanitized FAIL: 2 unsafe tokens (<masked>)
```


## Every run and window

Timing columns are in ms. Start is relative to the key mark named below. Each reload has one sampler for both trace windows. The completion sampler starts at Enter and covers more of the stream than the completion trace. A clipped task crossed a trace boundary.

| Run | Window | Longest task | Task forced / lifecycle | Start | Callback (event · function · source) | Layout dirty / total | Task Butter self / incl. | Tasks ≥500 / ≥1000 / ≥2000 | Window forced | Window Butter self / incl. | Sampler rAF gap / LoAF |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| N-1 | completion | 1022.1 | 336.9 / 0 | -27193.2 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 189 / 53347 | 0 / 0 | 2 / 1 / 0 | 8345.4 | 0 / 0 | 2950 / 2924.5 |
| N-1 | sweep-up | 4511.1 | 3587.7 / 0 | 12658.9 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124676 | 0 / 0 | 4 / 4 / 4 | 7365.1 | 0 / 0 | 4849.8 / 4850.1 |
| N-1 | sweep-down | 1655.9 | 1335.6 / 0 | 11203.1 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39632 / 60486 | 0 / 0 | 2 / 2 / 0 | 3005.9 | 0 / 0 | 1716.7 / 1716.6 |
| N-1 | reload-nav | 2206.8 | 968.5 / 0 | 6054.8 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17523 | 0 / 0 | 4 / 2 / 1 | 1128.4 | 0 / 0 | 3899.8 / 3898.4 |
| N-1 | reload-ready | 3395.3 | 3079 / 0 | 2228.5 | FunctionCall · D · chatgpt:226913.99983a135b.js | 657 / 11443 | 0 / 0 | 3 / 2 / 1 | 3372.1 | 0 / 0 | 3899.8 / 3898.4 |
| A-2 | completion | 3264.9 | 0 / 0.4 | -30673.9 | — | 0 / 0 | 0.2 / 0.6 | 3 / 1 / 1 | 2470.6 | 53.1 / 1931.4 | 3266.6 / 3267.7 |
| A-2 | sweep-up | 4346.5 | 3438.4 / 0 | 12973 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124664 | 2.4 / 88.9 | 1 / 1 / 1 | 4886.7 | 59 / 832.4 | 4616.5 / 4601.7 |
| A-2 | sweep-down | 1625.4 | 1273.9 / 0 | 10231.5 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60531 | 0.6 / 18.6 | 2 / 1 / 0 | 2177.8 | 231.7 / 2301.5 | 1700 / 1694.5 |
| A-2 | reload-nav | 2356.3 | 969.9 / 0 | 4814.5 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 385 / 17525 | 3.3 / 15.8 | 3 / 1 / 1 | 1406.4 | 334.5 / 391 | 3049.8 / 3067 |
| A-2 | reload-ready | 3033 | 2638.6 / 0 | 2601.9 | FunctionCall · D · chatgpt:226913.99983a135b.js | 613 / 8833 | 5.6 / 75.6 | 3 / 1 / 1 | 2714.5 | 40 / 160.6 | 3049.8 / 3067 |
| N-2 | completion | 974.7 | 330.5 / 0 | -27009.8 | TimerFire · (anonymous) · chatgpt:226913.99983a135b.js | 189 / 53350 | 0 / 0 | 2 / 0 / 0 | 8717.4 | 0 / 0 | 2883.3 / 2857.6 |
| N-2 | sweep-up | 4118.6 | 3230.1 / 0 | 12670.2 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124676 | 0 / 0 | 4 / 4 / 4 | 6960.4 | 0 / 0 | 4466.5 / 4451.8 |
| N-2 | sweep-down | 1654.9 | 1343.9 / 0 | 10942.3 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39632 / 60486 | 0 / 0 | 2 / 1 / 0 | 2885.7 | 0 / 0 | 1766.5 / 1766.3 |
| N-2 | reload-nav | 2067.5 | 890.1 / 0 | 5747.3 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17523 | 0 / 0 | 4 / 2 / 1 | 1009.5 | 0 / 0 | 3749.9 / 3761.3 |
| N-2 | reload-ready | 3254.9 | 2941.8 / 0 | 2223.2 | FunctionCall · D · chatgpt:226913.99983a135b.js | 657 / 11443 | 0 / 0 | 4 / 3 / 2 | 3206.3 | 0 / 0 | 3749.9 / 3761.3 |
| A-3 | completion | 3120.4 | 0 / 0 | -30698.5 | — | 0 / 0 | 0 / 0 | 3 / 1 / 1 | 2602.5 | 59.4 / 2024.9 | 3116.5 / 3128.6 |
| A-3 | sweep-up | 4556.7 | 3672.9 / 0 | 13047.1 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124664 | 2.6 / 91.4 | 1 / 1 / 1 | 5122.1 | 62.4 / 1036.1 | 4799.9 / 4799.8 |
| A-3 | sweep-down | 1739.1 | 1358.9 / 0 | 10418.4 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60531 | 0.5 / 20 | 2 / 2 / 0 | 2362.9 | 295.2 / 2579.3 | 1816.6 / 1809.3 |
| A-3 | reload-nav | 2194.6 | 973.7 / 0 | 4826.4 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17522 | 4.7 / 17.2 | 3 / 1 / 1 | 1415.5 | 337.7 / 399.5 | 3433.1 / 3446.6 |
| A-3 | reload-ready | 3413.8 | 3004.5 / 0 | 2227.8 | FunctionCall · D · chatgpt:226913.99983a135b.js | 638 / 8833 | 6.6 / 77.5 | 2 / 1 / 1 | 3057.1 | 41.3 / 185.6 | 3433.1 / 3446.6 |
| D-1 | completion | 2854.7 | 0 / 0 | -30641.4 | — | 0 / 0 | 0 / 0 | 3 / 1 / 1 | 2466.3 | 55.3 / 1882 | 2866.6 / 2871.9 |
| D-1 | sweep-up | 4372.9 | 3455.8 / 0 | 13187.2 | FunctionCall · D · chatgpt:226913.99983a135b.js | 102754 / 124662 | 2.6 / 90 | 1 / 1 / 1 | 4489.3 | 57.6 / 928.1 | 4633.1 / 4624 |
| D-1 | sweep-down | 1609.1 | 1247.8 / 0 | 10397.1 | FunctionCall · D · chatgpt:226913.99983a135b.js | 39645 / 60529 | 0.9 / 19.4 | 2 / 1 / 0 | 2173.1 | 225.4 / 2311.5 | 1666.6 / 1677.2 |
| D-1 | reload-nav | 2130 | 966.8 / 0 | 4700.2 | RunMicrotasks · (anonymous) · chatgpt:226913.99983a135b.js | 366 / 17523 | 4.3 / 13.1 | 3 / 1 / 1 | 1413.8 | 324.3 / 378.1 | 3233.1 / 3238 |
| D-1 | reload-ready | 3190.5 | 2800.1 / 0 | 2223.6 | FunctionCall · D · chatgpt:226913.99983a135b.js | 638 / 8833 | 5.8 / 78 | 3 / 1 / 1 | 2852.8 | 40.9 / 169.7 | 3233.1 / 3238 |

Key marks

- completion — `in-progress-gone`
- sweep-up — `sweep-up-start`
- sweep-down — `sweep-down-start`
- reload-nav — `reload-start`
- reload-ready — `fixture-ready`

## Top forced stacks and layout roots

Stack objects are copied from the longest-task report. Root descriptions come from the matching summary. Each root shows the trace name, layout time, count, resolved description and any reason it could not be resolved.

### N-1

```text
completion top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":336.9,"count":8}
completion roots [{"node":"#document","ms":263.1,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-up top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":3519.1,"count":2}
sweep-up roots [{"node":"#document","ms":818.7,"count":2,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-down top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1335.6,"count":2}
sweep-down roots [{"node":"#document","ms":267.6,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-nav top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":610.4,"count":4}
reload-nav roots [{"node":"#document","ms":652.1,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-ready top forced {"stack":"(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561","ms":3079,"count":2}
reload-ready roots [{"node":"#document","ms":3065.3,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
```

### A-2

```text
completion top forced null
completion roots []
sweep-up top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":3368.2,"count":2}
sweep-up roots [{"node":"#document","ms":713.5,"count":2,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-down top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1273.9,"count":2}
sweep-down roots [{"node":"#document","ms":198.4,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-nav top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":685,"count":4}
reload-nav roots [{"node":"#document","ms":677.4,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-ready top forced {"stack":"(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561","ms":2638.6,"count":2}
reload-ready roots [{"node":"#document","ms":2625.4,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
```

### N-2

```text
completion top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":330.5,"count":8}
completion roots [{"node":"#document","ms":256.9,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-up top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":3164.5,"count":2}
sweep-up roots [{"node":"#document","ms":770.6,"count":2,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-down top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1343.9,"count":2}
sweep-down roots [{"node":"#document","ms":266.9,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-nav top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":564.4,"count":4}
reload-nav roots [{"node":"#document","ms":603.2,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-ready top forced {"stack":"(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561","ms":2941.8,"count":2}
reload-ready roots [{"node":"#document","ms":2928.5,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
```

### A-3

```text
completion top forced null
completion roots []
sweep-up top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":3602.5,"count":2}
sweep-up roots [{"node":"#document","ms":714.6,"count":2,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-down top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1358.9,"count":2}
sweep-down roots [{"node":"#document","ms":210.5,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-nav top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":677.1,"count":4}
reload-nav roots [{"node":"#document","ms":668.9,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-ready top forced {"stack":"(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561","ms":3004.5,"count":2}
reload-ready roots [{"node":"#document","ms":2990.7,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
```

### D-1

```text
completion top forced null
completion roots []
sweep-up top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":3385.2,"count":2}
sweep-up roots [{"node":"#document","ms":740.6,"count":2,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
sweep-down top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1247.8,"count":2}
sweep-down roots [{"node":"#document","ms":193.8,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-nav top forced {"stack":"(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":673.1,"count":4}
reload-nav roots [{"node":"#document","ms":666.6,"count":4,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
reload-ready top forced {"stack":"(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561","ms":2800.1,"count":2}
reload-ready roots [{"node":"#document","ms":2786.9,"count":1,"desc":{"tag":"#document","ancestors":[]},"unresolved":null}]
```

## Fixture state, cadence, traces and phase wall times

For each leg the report gives real dispatch intervals. The downward movement is the difference between the two unscored endpoints. Scroll positions and heights are in pixels.

### N-1

```text
REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 712609 of 713521 (fromEnd 0), 15759 nodes, data-butter-off null, rail false
REPORT trace completion: 4396415 gzip bytes, 191082 events, data loss false, nodes described 1/1
REPORT completion phase 118 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 749532 of 750444, 45877 nodes
REPORT trace sweep-up: 5021614 gzip bytes, 207244 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 141 max 5049 ms; end: scrollTop 665530 of 750530, mounted [16], 81709 nodes
REPORT trace sweep-down: 4654626 gzip bytes, 215639 events, data loss false, nodes described 1/1
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1911 ms; end: scrollTop 749618 of 750530, mounted [17,18], 45881 nodes
REPORT sweep reach: up leg 84002 px above its start, 665530 px from the top; down leg ended 0 px from the end
REPORT sweep phase 78 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 749618 of 750530, 45881 nodes
REPORT trace reload: 7385524 gzip bytes, 222207 events, data loss false, nodes described 1/2, unresolved ["node gone"]
REPORT reload milestones (new document clock, ms): DOMContentLoaded 2655, load 3177, fixture-ready 8217.2 (by last-saved), reload-settle 20217.3; after: 5 turns, mounted [2,3,4], scrollTop 199180 of 200092, 98743 nodes
REPORT reload phase 38 s
Down leg moved 84088 px from its start.
```

### A-2

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694785 of 695697 (fromEnd 0), 15765 nodes, data-butter-off null, rail true
REPORT trace completion: 5974874 gzip bytes, 241607 events, data loss false, nodes described 1/1
REPORT completion phase 119 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776933 of 777845, 45883 nodes
REPORT trace sweep-up: 5922730 gzip bytes, 243979 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 145 max 4706 ms; end: scrollTop 661172 of 744892, mounted [16], 81711 nodes
REPORT trace sweep-down: 4559004 gzip bytes, 208287 events, data loss false, nodes described 1/1
REPORT sweep down: 130 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1864 ms; end: scrollTop 743980 of 744892, mounted [17,18], 45883 nodes
REPORT sweep reach: up leg 115761 px above its start, 661172 px from the top; down leg ended 0 px from the end
REPORT sweep phase 70 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743980 of 744892, 45883 nodes
REPORT trace reload: 8633779 gzip bytes, 265870 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1510, load 1958, fixture-ready 7129.2 (by last-saved), reload-settle 20172.5; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 40 s
Down leg moved 82808 px from its start.
```

### N-2

```text
REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 712609 of 713521 (fromEnd 0), 15758 nodes, data-butter-off null, rail false
REPORT trace completion: 4263651 gzip bytes, 173077 events, data loss false, nodes described 1/1
REPORT completion phase 118 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 749532 of 750444, 45876 nodes
REPORT trace sweep-up: 4977865 gzip bytes, 205559 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 155 max 4537 ms; end: scrollTop 665530 of 750530, mounted [16], 81708 nodes
REPORT trace sweep-down: 4353332 gzip bytes, 183777 events, data loss false, nodes described 1/1
REPORT sweep down: 133 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 2004 ms; end: scrollTop 749618 of 750530, mounted [17,18], 45880 nodes
REPORT sweep reach: up leg 84002 px above its start, 665530 px from the top; down leg ended 0 px from the end
REPORT sweep phase 77 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 749618 of 750530, 45880 nodes
REPORT trace reload: 7978242 gzip bytes, 249472 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 2280, load 2938, fixture-ready 7766 (by last-saved), reload-settle 22851.2; after: 5 turns, mounted [2,3,4], scrollTop 199180 of 200092, 98743 nodes
REPORT reload phase 45 s
Down leg moved 84088 px from its start.
```

### A-3

```text
REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 694785 of 695697 (fromEnd 0), 15765 nodes, data-butter-off null, rail true
REPORT trace completion: 6106110 gzip bytes, 247348 events, data loss false, nodes described 1/1
REPORT completion phase 120 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 776933 of 777845, 45883 nodes
REPORT trace sweep-up: 5882688 gzip bytes, 242524 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 146 max 4876 ms; end: scrollTop 661649 of 744892, mounted [16], 81711 nodes
REPORT trace sweep-down: 4630303 gzip bytes, 209016 events, data loss false, nodes described 1/1
REPORT sweep down: 132 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 2006 ms; end: scrollTop 743980 of 744892, mounted [17,18], 45883 nodes
REPORT sweep reach: up leg 115284 px above its start, 661649 px from the top; down leg ended 0 px from the end
REPORT sweep phase 72 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 743980 of 744892, 45883 nodes
REPORT trace reload: 8056660 gzip bytes, 250774 events, data loss false, nodes described 1/2, unresolved ["node gone"]
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1550, load 2015, fixture-ready 6968.4 (by last-saved), reload-settle 19231.3; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 38 s
Down leg moved 82331 px from its start.
```

### D-1

```text
REPORT fixture prepared: 18 turns, history rounds 7 (stable true), mounted [17], scrollTop 699542 of 700454 (fromEnd 0), 15759 nodes, data-butter-off "older seek layout", rail true
REPORT trace completion: 6106228 gzip bytes, 249369 events, data loss false, nodes described 1/1
REPORT completion phase 119 s
REPORT sweep entry: 19 turns, mounted [17,18], scrollTop 781690 of 782602, 45877 nodes
REPORT trace sweep-up: 6147411 gzip bytes, 251193 events, data loss false, nodes described 1/1
REPORT sweep up: 120 wheel dispatches of -700 px (all its steps), real interval median 140 p90 185 max 4724 ms; end: scrollTop 665230 of 749649, mounted [16], 81709 nodes
REPORT trace sweep-down: 4625581 gzip bytes, 212704 events, data loss false, nodes described 1/1
REPORT sweep down: 131 wheel dispatches of 700 px (stopped: no scroll for 1.5 s), real interval median 140 p90 141 max 1843 ms; end: scrollTop 748737 of 749649, mounted [17,18], 45881 nodes
REPORT sweep reach: up leg 116460 px above its start, 665230 px from the top; down leg ended 0 px from the end
REPORT sweep phase 73 s
REPORT reload entry: 19 turns, mounted [17,18], scrollTop 748737 of 749649, 45881 nodes
REPORT trace reload: 7914505 gzip bytes, 247610 events, data loss false, nodes described 1/1
REPORT reload milestones (new document clock, ms): DOMContentLoaded 1425, load 1924, fixture-ready 6781.5 (by last-saved), reload-settle 19590.5; after: 5 turns, mounted [2,3,4], scrollTop 186957 of 187869, 98744 nodes
REPORT reload phase 37 s
Down leg moved 83507 px from its start.
```

## Completion sampler top frames

### N-1

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30132.6: 2924.5 BODY.onanimationiteration chatgpt:226913.99983a135b.js forced 0 | -27195.3: 1276.2 TimerHandler:setTimeout other forced 335.1 | -775.1: 1026.7 TimerHandler:setTimeout other forced 275.8 | -105944.4: 790 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 501.7 | -2158.8: 630 TimerHandler:setTimeout other forced 0
```

### A-2

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30678.4: 3267.7 FrameRequestCallback other forced 0 | -27403.3: 876.2 TimerHandler:setTimeout other forced 88.6 | -710.7: 819.6 TimerHandler:setTimeout other forced 228.3 | -105735.9: 795.7 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 506.2 | -2211.1: 388 TimerHandler:setTimeout other forced 3.3
```

### N-2

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -29883.6: 2857.6 DIV.onanimationstart chatgpt:681678.2cc0ada22c.js forced 0 | -27011.5: 1234.9 TimerHandler:setTimeout other forced 329 | -709.2: 957.4 TimerHandler:setTimeout other forced 265.3 | -105824.4: 838.6 IDBRequest.onsuccess chatgpt:955979.056a737c2c.js forced 0 | -2085.2: 632 TimerHandler:setTimeout other forced 0
```

### A-3

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30704.3: 3128.6 no script | -730.2: 841.9 TimerHandler:setTimeout other forced 240.6 | -105757.8: 800.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 506.2 | -27513.9: 799.2 TimerHandler:setTimeout other forced 89.2 | -102243.2: 403 TimerHandler:setTimeout other forced 8.1
```

### D-1

```text
REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30644: 2871.9 no script | -27770.8: 836 TimerHandler:setTimeout other forced 91.4 | -692.3: 805.1 TimerHandler:setTimeout other forced 226.7 | -105712.6: 782.7 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 485.3 | -102206: 417.2 TimerHandler:setTimeout other forced 7.1
```

## Paired comparison

Each entry lists longest traced task / forced style and layout in that task / longest sampled LoAF, in ms. The Stage 1 completion trace used the old window from 8 s before `in-progress-gone` and its sampler began later. Its sweep used a different distance and lost trace data.

| Window | N-1 | A-2 | N-2 | A-3 | D-1 | A-1 (pilot) |
| --- | --- | --- | --- | --- | --- | --- |
| completion | 1022.1 / 336.9 / 2924.5 | 3264.9 / 0 / 3267.7 | 974.7 / 330.5 / 2857.6 | 3120.4 / 0 / 3128.6 | 2854.7 / 0 / 2871.9 | 753.5 / 225.1 / 2693.2 |
| sweep-up | 4511.1 / 3587.7 / 4850.1 | 4346.5 / 3438.4 / 4601.7 | 4118.6 / 3230.1 / 4451.8 | 4556.7 / 3672.9 / 4799.8 | 4372.9 / 3455.8 / 4624 | — |
| sweep-down | 1655.9 / 1335.6 / 1716.6 | 1625.4 / 1273.9 / 1694.5 | 1654.9 / 1343.9 / 1766.3 | 1739.1 / 1358.9 / 1809.3 | 1609.1 / 1247.8 / 1677.2 | — |
| reload-nav | 2206.8 / 968.5 / 3898.4 | 2356.3 / 969.9 / 3067 | 2067.5 / 890.1 / 3761.3 | 2194.6 / 973.7 / 3446.6 | 2130 / 966.8 / 3238 | 2405.2 / 1127.4 / 2831.2 |
| reload-ready | 3395.3 / 3079 / 3898.4 | 3033 / 2638.6 / 3067 | 3254.9 / 2941.8 / 3761.3 | 3413.8 / 3004.5 / 3446.6 | 3190.5 / 2800.1 / 3238 | 2823.1 / 2755 / 2831.2 |

All durations below use the first measurement from each N/A pair followed by the second.

- **Completion.** All-on had a longer maximum sampled frame in both pairs, increasing from 2924.5 to 3267.7 ms and from 2857.6 to 3128.6 ms. These frames started roughly 30 s before `in_progress` cleared. The two all-on tasks at those timestamps had zero forced style and layout and 0.6 and 0 ms inclusive Butter CPU. The analyzer found no enclosing callback in either task. The frame starting less than one second before the mark was shorter all-on in both pairs, from 1026.7 to 819.6 ms and from 957.4 to 841.9 ms. Total forced time in the completion trace dropped from 8345.4 to 2470.6 ms and from 8717.4 to 2602.5 ms. The pilot's 753.5 ms traced peak came at -693.8 ms in the old trace window.
- **Wheel up.** The longest task was shorter in the first pair (4511.1 to 4346.5 ms) and longer in the second (4118.6 to 4556.7 ms). Every run's longest up task was ChatGPT's `D` in `226913.99983a135b.js`, with 3230.1–3672.9 ms of forced style and layout. Both native runs had four tasks at or above 2 s, compared with one per all-on run and one on defaults. The same dispatch count moved the scrollbar 84,002 px in each native run and 115,761 and 115,284 px in all-on runs, whose sweep started at a taller scroll height.
- **Wheel down.** The longest task was 1655.9 to 1625.4 ms in the first pair and 1654.9 to 1739.1 ms in the second. Every run returned to the end, with zero traced tasks at or above 2 s. The longest callback was again ChatGPT's `D`.
- **Reload.** The longest navigation task increased from 2206.8 to 2356.3 ms and from 2067.5 to 2194.6 ms. The longest task after ready changed from 3395.3 to 3033 ms and from 3254.9 to 3413.8 ms. The longest sampled frame across each reload fell from 3898.4 to 3067 ms and from 3761.3 to 3446.6 ms. Both navigation milestones and fixture readiness arrived earlier in both all-on runs. The pilot recorded maxima of 2405.2 ms during navigation and 2823.1 ms after ready.
- **Defaults.** One run recorded longest sampled frames of 2871.9 ms for completion, 4624 ms up, 1677.2 ms down and 3238 ms over reload. Defaults had `older`, `seek` and `layout` off, with layout consent pending.

The two pairs establish that this fixture produces multi-second frames with every tested configuration, including no extension. They show a longer all-on mid-stream peak near the same point in the replay, shorter frames around answer completion, and mixed changes in the largest wheel and post-ready tasks. They cannot identify any individual option's effect or establish repeatability beyond this fixture and run sequence.

All 20 stage-2 trace segments reported `data loss false`. The output sanitizer withheld the raw summaries of N-1 and D-1 when the reload sampler included a private identifier in script attribution. After release, the analyzer recovered the summaries from the captured traces, and the identifier was masked in the two affected fields in each summary and the corresponding log lines. The harness and timed path were unchanged.
