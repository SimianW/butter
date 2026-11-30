# Tables for the long-frame trace report

Written by `tables.py` from the summaries in `stage-*/`. Times are ms.

## Runs

| Stage | Run | Arm | Sampler | Run time (s) | Verdicts |
|---|---|---|---|---:|---|
| 1 | `A-1` | A, every option on | clock | 636 | 17 PASS, FAIL trace-captured-sweep-up, trace-captured-sweep-down, sweep-endpoints |
| 1 | `smoke-N-4` | N, no extension | clock | 103 | 8 PASS |
| 2 | `A-2` | A, every option on | clock | 314 | 20 PASS |
| 2 | `A-3` | A, every option on | clock | 313 | 20 PASS |
| 2 | `D-1` | D, a new install's defaults | clock | 298 | 20 PASS |
| 2 | `N-1` | N, no extension | clock | 294 | 17 PASS |
| 2 | `N-2` | N, no extension | clock | 300 | 17 PASS |
| 3 | `C-1` | C, `cv` off | clock | 323 | 20 PASS |
| 3 | `K-1` | K, `container` off | clock | 328 | 20 PASS |
| 3 | `L-1` | L, layout memory off | clock | 310 | 20 PASS |
| 3 | `S-1` | S, Smoother scrolling off | clock | 299 | 20 PASS |
| 3 | `T-1` | T, `throttle` off | clock | 312 | 20 PASS |
| 4 | `A-0` | A, every option on | clock untraced | 271 | 15 PASS |
| 4 | `A-L` | A, every option on | layout | 309 | 20 PASS |
| 4 | `M-1` | M, Smoother streaming off | clock | 327 | 20 PASS |
| 4 | `N-0` | N, no extension | clock untraced | 263 | 12 PASS |
| 4 | `N-L` | N, no extension | layout | 301 | 17 PASS |

## Longest task per phase and arm (traced runs, clock sampler)

Each cell lists every repeat. Forced = style and layout forced from script inside that task.

| Phase | Arm | Runs | Longest task | Median | Forced in it | Tasks ≥ 500 / 1000 / 2000 ms, per run | All forced in the window |
|---|---|---|---|---:|---|---|---|
| stream-late | N, no extension | `N-1`, `N-2` | 1022.1, 974.7 | 998.4 | 336.9, 330.5 | 1/1/0; 1/0/0 | 6082, 6089 |
| stream-late | A, every option on | `A-1`, `A-2`, `A-3` | 152.6, 795, 751.3 | 751.3 | 48.6, 90.1, 90.7 | 0/0/0; 1/0/0; 1/0/0 | 74, 419, 467 |
| stream-late | D, a new install's defaults | `D-1` | 756.1 | 756.1 | 93 | 1/0/0 | 471 |
| stream-late | C, `cv` off | `C-1` | 802.9 | 802.9 | 112.2 | 1/0/0 | 1186 |
| stream-late | S, Smoother scrolling off | `S-1` | 807.3 | 807.3 | 97.2 | 1/0/0 | 432 |
| stream-late | L, layout memory off | `L-1` | 912.2 | 912.2 | 116.4 | 1/0/0 | 491 |
| stream-late | T, `throttle` off | `T-1` | 773.5 | 773.5 | 95.5 | 1/0/0 | 674 |
| stream-late | K, `container` off | `K-1` | 883.5 | 883.5 | 229.5 | 1/0/0 | 3833 |
| stream-late | M, Smoother streaming off | `M-1` | 1055.1 | 1055.1 | 360.7 | 1/1/0 | 6974 |
| completion | N, no extension | `N-1`, `N-2` | 841, 769.1 | 805 | 276.9, 266.1 | 1/0/0; 1/0/0 | 2263, 2628 |
| completion | A, every option on | `A-1`, `A-2`, `A-3` | 753.5, 770.1, 791.5 | 770.1 | 225.1, 229.1, 241.2 | 1/0/0; 1/0/0; 1/0/0 | 2099, 2051, 2139 |
| completion | D, a new install's defaults | `D-1` | 745.3 | 745.3 | 227.5 | 1/0/0 | 1996 |
| completion | C, `cv` off | `C-1` | 1600.1 | 1600.1 | 1043.5 | 1/1/0 | 1422 |
| completion | S, Smoother scrolling off | `S-1` | 756.1 | 756.1 | 226.6 | 1/0/0 | 2071 |
| completion | L, layout memory off | `L-1` | 792.2 | 792.2 | 253.2 | 1/0/0 | 2161 |
| completion | T, `throttle` off | `T-1` | 775.1 | 775.1 | 228.6 | 1/0/0 | 2172 |
| completion | K, `container` off | `K-1` | 865.6 | 865.6 | 302.6 | 1/0/0 | 4830 |
| completion | M, Smoother streaming off | `M-1` | 1678.9 | 1678.9 | 1115.6 | 1/1/0 | 3241 |
| sweep-up | N, no extension | `N-1`, `N-2` | 4511.1, 4118.6 | 4314.9 | 3587.7, 3230.1 | 4/4/4; 4/4/4 | 7365, 6960 |
| sweep-up | A, every option on | `A-2`, `A-3` | 4346.5, 4556.7 | 4451.6 | 3438.4, 3672.9 | 1/1/1; 1/1/1 | 4887, 5122 |
| sweep-up | D, a new install's defaults | `D-1` | 4372.9 | 4372.9 | 3455.8 | 1/1/1 | 4489 |
| sweep-up | C, `cv` off | `C-1` | 4445.1 | 4445.1 | 3554.8 | 3/3/3 | 9263 |
| sweep-up | S, Smoother scrolling off | `S-1` | 4313.2 | 4313.2 | 3427.5 | 1/1/1 | 4581 |
| sweep-up | L, layout memory off | `L-1` | 4412.1 | 4412.1 | 3499.9 | 1/1/1 | 5285 |
| sweep-up | T, `throttle` off | `T-1` | 4485.6 | 4485.6 | 3589 | 1/1/1 | 5338 |
| sweep-up | K, `container` off | `K-1` | 4102.4 | 4102.4 | 3284.1 | 1/1/1 | 10593 |
| sweep-up | M, Smoother streaming off | `M-1` | 4476.2 | 4476.2 | 3579.9 | 3/3/3 | 9781 |
| sweep-down | N, no extension | `N-1`, `N-2` | 1655.9, 1654.9 | 1655.4 | 1335.6, 1343.9 | 2/2/0; 2/1/0 | 3006, 2886 |
| sweep-down | A, every option on | `A-2`, `A-3` | 1625.4, 1739.1 | 1682.2 | 1273.9, 1358.9 | 2/1/0; 2/2/0 | 2178, 2363 |
| sweep-down | D, a new install's defaults | `D-1` | 1609.1 | 1609.1 | 1247.8 | 2/1/0 | 2173 |
| sweep-down | C, `cv` off | `C-1` | 1716.4 | 1716.4 | 1376.4 | 2/2/0 | 2433 |
| sweep-down | S, Smoother scrolling off | `S-1` | 1590.7 | 1590.7 | 1246 | 2/1/0 | 2212 |
| sweep-down | L, layout memory off | `L-1` | 1663.2 | 1663.2 | 1318.7 | 2/1/0 | 2276 |
| sweep-down | T, `throttle` off | `T-1` | 1643.8 | 1643.8 | 1290.1 | 2/1/0 | 2228 |
| sweep-down | K, `container` off | `K-1` | 1667.8 | 1667.8 | 1323.8 | 2/1/0 | 2404 |
| sweep-down | M, Smoother streaming off | `M-1` | 1661.2 | 1661.2 | 1328.3 | 2/2/0 | 2964 |
| reload-nav | N, no extension | `smoke-N-4`, `N-1`, `N-2` | 2201.5, 2206.8, 2067.5 | 2201.5 | 959.2, 968.5, 890.1 | 4/1/1; 4/2/1; 4/2/1 | 1086, 1128, 1010 |
| reload-nav | A, every option on | `A-1`, `A-2`, `A-3` | 2405.2, 2356.3, 2194.6 | 2356.3 | 1127.4, 969.9, 973.7 | 3/1/1; 3/1/1; 3/1/1 | 1642, 1406, 1416 |
| reload-nav | D, a new install's defaults | `D-1` | 2130 | 2130 | 966.8 | 3/1/1 | 1414 |
| reload-nav | C, `cv` off | `C-1` | 2140.4 | 2140.4 | 972.1 | 5/3/1 | 2704 |
| reload-nav | S, Smoother scrolling off | `S-1` | 2228.1 | 2228.1 | 973.4 | 3/1/1 | 1414 |
| reload-nav | L, layout memory off | `L-1` | 2157.2 | 2157.2 | 974.1 | 3/1/1 | 1423 |
| reload-nav | T, `throttle` off | `T-1` | 2252.9 | 2252.9 | 1077.7 | 3/1/1 | 1525 |
| reload-nav | K, `container` off | `K-1` | 2319.8 | 2319.8 | 1121.4 | 3/1/1 | 1616 |
| reload-nav | M, Smoother streaming off | `M-1` | 2360.4 | 2360.4 | 1077.6 | 5/3/1 | 2772 |
| reload-ready | N, no extension | `smoke-N-4`, `N-1`, `N-2` | 3383.6, 3395.3, 3254.9 | 3383.6 | 3066.4, 3079, 2941.8 | 3/2/1; 3/2/1; 4/3/2 | 3329, 3372, 3206 |
| reload-ready | A, every option on | `A-1`, `A-2`, `A-3` | 2823.1, 3033, 3413.8 | 3033 | 2755, 2638.6, 3004.5 | 3/1/1; 3/1/1; 2/1/1 | 2822, 2714, 3057 |
| reload-ready | D, a new install's defaults | `D-1` | 3190.5 | 3190.5 | 2800.1 | 3/1/1 | 2853 |
| reload-ready | C, `cv` off | `C-1` | 3553.6 | 3553.6 | 3163.1 | 2/2/1 | 3222 |
| reload-ready | S, Smoother scrolling off | `S-1` | 3091.7 | 3091.7 | 2684.4 | 2/1/1 | 2764 |
| reload-ready | L, layout memory off | `L-1` | 3121.3 | 3121.3 | 2723.4 | 3/1/1 | 2794 |
| reload-ready | T, `throttle` off | `T-1` | 2502.1 | 2502.1 | 2434.9 | 3/1/1 | 2492 |
| reload-ready | K, `container` off | `K-1` | 2459.5 | 2459.5 | 2399 | 4/2/1 | 2518 |
| reload-ready | M, Smoother streaming off | `M-1` | 3334.2 | 3334.2 | 2949.6 | 4/3/2 | 3311 |

## What the longest task is (first clock run of each arm)

| Phase | Arm | Run | Start after the key mark | Task | Forced / lifecycle | Layouts: dirty / total objects | Style: elements | Enclosing callback | Top forced stack | Butter CPU self in it |
|---|---|---|---:|---:|---|---|---:|---|---|---:|
| stream-late | N | `N-1` | -27193.2 | 1022.1 | 336.9 / 0 | 189 / 53347 | 148 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| stream-late | A | `A-1` | -9374.7 | 152.6 | 48.6 / 54 | 111 / 26366 | 629 | FunctionCall `callback` chatgpt:76629.4fb0f7ea7a.js | `(anonymous)@chatgpt:76629.4fb0f7ea7a.js:1:265927 < ah@chatgpt:76629.4fb0f7ea7a.js:1:263662 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aj@chatgpt:76629.4fb0f7ea7a.js:1:264618` | 0.1 |
| stream-late | D | `D-1` | -27768 | 756.1 | 93 / 0 | 205 / 24788 | 131 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.5 |
| stream-late | C | `C-1` | -28336.6 | 802.9 | 112.2 / 0 | 189 / 53477 | 150 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.8 |
| stream-late | S | `S-1` | -28028.9 | 807.3 | 97.2 / 0 | 205 / 24788 | 131 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.4 |
| stream-late | L | `L-1` | -27606.9 | 912.2 | 116.4 / 0 | 205 / 24790 | 131 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.4 |
| stream-late | T | `T-1` | -27610.2 | 773.5 | 95.5 / 0 | 207 / 24794 | 133 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.4 |
| stream-late | K | `K-1` | -27727.3 | 883.5 | 229.5 / 0 | 205 / 24790 | 131 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.6 |
| stream-late | M | `M-1` | -27831.9 | 1055.1 | 360.7 / 0 | 189 / 53408 | 148 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0.6 |
| completion | N | `N-1` | -774.8 | 841 | 276.9 / 0 | 847 / 60483 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| completion | A | `A-1` | -693.8 | 753.5 | 225.1 / 0 | 500 / 26748 | 31 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 7.2 |
| completion | D | `D-1` | -679.4 | 745.3 | 227.5 / 0 | 500 / 26747 | 33 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 6.1 |
| completion | C | `C-1` | -1539.9 | 1600.1 | 1043.5 / 0 | 847 / 60534 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.8 |
| completion | S | `S-1` | -694.8 | 756.1 | 226.6 / 0 | 500 / 26747 | 33 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.8 |
| completion | L | `L-1` | -724.5 | 792.2 | 253.2 / 0 | 500 / 26747 | 32 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.5 |
| completion | T | `T-1` | -714.8 | 775.1 | 228.6 / 0 | 500 / 26738 | 31 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.3 |
| completion | K | `K-1` | -804.7 | 865.6 | 302.6 / 0 | 500 / 26747 | 32 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.2 |
| completion | M | `M-1` | -1615.2 | 1678.9 | 1115.6 / 0 | 847 / 60544 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 6.6 |
| sweep-up | N | `N-1` | 12658.9 | 4511.1 | 3587.7 / 0 | 102754 / 124676 | 81650 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| sweep-up | A | `A-2` | 12973 | 4346.5 | 3438.4 / 0 | 102754 / 124664 | 81652 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.4 |
| sweep-up | D | `D-1` | 13187.2 | 4372.9 | 3455.8 / 0 | 102754 / 124662 | 81652 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.6 |
| sweep-up | C | `C-1` | 12688.6 | 4445.1 | 3554.8 / 0 | 102754 / 124727 | 81650 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.3 |
| sweep-up | S | `S-1` | 13067.2 | 4313.2 | 3427.5 / 0 | 102754 / 124662 | 81652 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.9 |
| sweep-up | L | `L-1` | 13102.6 | 4412.1 | 3499.9 / 0 | 102754 / 124664 | 81652 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.6 |
| sweep-up | T | `T-1` | 13070.6 | 4485.6 | 3589 / 0 | 102754 / 124664 | 81652 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.3 |
| sweep-up | K | `K-1` | 20790.8 | 4102.4 | 3284.1 / 0 | 102754 / 124664 | 81652 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.3 |
| sweep-up | M | `M-1` | 12711.9 | 4476.2 | 3579.9 / 0 | 102754 / 124737 | 81650 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.4 |
| sweep-down | N | `N-1` | 11203.1 | 1655.9 | 1335.6 / 0 | 39632 / 60486 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| sweep-down | A | `A-2` | 10231.5 | 1625.4 | 1273.9 / 0 | 39645 / 60531 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0.6 |
| sweep-down | D | `D-1` | 10397.1 | 1609.1 | 1247.8 / 0 | 39645 / 60529 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0.9 |
| sweep-down | C | `C-1` | 10734.6 | 1716.4 | 1376.4 / 0 | 39632 / 60537 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.5 |
| sweep-down | S | `S-1` | 10440.3 | 1590.7 | 1246 / 0 | 39645 / 60529 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.2 |
| sweep-down | L | `L-1` | 10573.9 | 1663.2 | 1318.7 / 0 | 39645 / 60531 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0.7 |
| sweep-down | T | `T-1` | 10402.3 | 1643.8 | 1290.1 / 0 | 39645 / 60531 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0.9 |
| sweep-down | K | `K-1` | 10857.7 | 1667.8 | 1323.8 / 0 | 39645 / 60531 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.6 |
| sweep-down | M | `M-1` | 11337.2 | 1661.2 | 1328.3 / 0 | 39632 / 60547 | 33302 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.1 |
| reload-nav | N | `smoke-N-4` | 4761.5 | 2201.5 | 959.2 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| reload-nav | A | `A-1` | 5063 | 2405.2 | 1127.4 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2.5 |
| reload-nav | D | `D-1` | 4700.2 | 2130 | 966.8 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.3 |
| reload-nav | C | `C-1` | 7296.3 | 2140.4 | 972.1 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.9 |
| reload-nav | S | `S-1` | 4656.5 | 2228.1 | 973.4 / 0 | 385 / 17523 | 9941 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.9 |
| reload-nav | L | `L-1` | 4669.7 | 2157.2 | 974.1 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.8 |
| reload-nav | T | `T-1` | 4722.3 | 2252.9 | 1077.7 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.2 |
| reload-nav | K | `K-1` | 4958.1 | 2319.8 | 1121.4 / 0 | 366 / 17525 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.1 |
| reload-nav | M | `M-1` | 7339.5 | 2360.4 | 1077.6 / 0 | 385 / 17523 | 9941 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.5 |
| reload-ready | N | `smoke-N-4` | 2215.5 | 3383.6 | 3066.4 / 0 | 667 / 11453 | 31 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0 |
| reload-ready | A | `A-1` | 3158.5 | 2823.1 | 2755 / 0 | 284 / 24183 | 4 | TimerFire `ik` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0.8 |
| reload-ready | D | `D-1` | 2223.6 | 3190.5 | 2800.1 / 0 | 638 / 8833 | 23 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 5.8 |
| reload-ready | C | `C-1` | 2258.3 | 3553.6 | 3163.1 / 0 | 657 / 11468 | 23 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 4.9 |
| reload-ready | S | `S-1` | 2825 | 3091.7 | 2684.4 / 0 | 613 / 8833 | 4 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 5.5 |
| reload-ready | L | `L-1` | 2184.3 | 3121.3 | 2723.4 / 0 | 638 / 8833 | 23 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 3.4 |
| reload-ready | T | `T-1` | 3286.6 | 2502.1 | 2434.9 / 0 | 284 / 24173 | 4 | TimerFire `ik` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0.7 |
| reload-ready | K | `K-1` | 3365.5 | 2459.5 | 2399 / 0 | 284 / 24173 | 4 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0.9 |
| reload-ready | M | `M-1` | 2668.2 | 3334.2 | 2949.6 / 0 | 667 / 11478 | 31 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 3.9 |

## The five longest tasks of the sweep up

| Arm | Run | Tasks (start: duration, forced; objects dirty/total) |
|---|---|---|
| N | `N-1` | 12659: 4511.1, 3587.7; 102754/124676 · 26000: 3342.2, 3296.4; 144/105763 · 22209: 2677.3, 0; 77/105601 · 19298: 2443.4, 0; 38/105553 · 17170: 367.1, 0.2; 93/124676 |
| N | `N-2` | 12670: 4118.6, 3230.1; 102754/124676 · 25458: 3286.7, 3238.8; 144/105763 · 21650: 2650.6, 0; 77/105601 · 18853: 2356.5, 0; 38/105553 · 16789: 361.6, 0.2; 93/124676 |
| A | `A-2` | 12973: 4346.5, 3438.4; 102754/124664 · 19162: 447.9, 379.3; 126/9531 · 19963: 336.1, 268.8; 38/8200 · 17320: 283.3, 0.2; 93/124664 · 7768: 222.3, 0; 0/0 |
| A | `A-3` | 13047: 4556.7, 3672.9; 102754/124664 · 19276: 477.8, 406.9; 126/9970 · 20525: 348.7, 274.4; 38/8202 · 20144: 336.2, 2.1; 67/8970 · 17604: 271.1, 0.2; 93/124664 |
| D | `D-1` | 13187: 4372.9, 3455.8; 102754/124662 · 21638: 363.5, 283; 162/10149 · 21149: 329.2, 0; 85/9090 · 19922: 293.1, 1.9; 151/9411 · 17560: 278.4, 0.2; 93/124662 |
| C | `C-1` | 12689: 4445.1, 3554.8; 102754/124727 · 18906: 2876.4, 2805.6; 126/105794 · 21925: 2760.5, 2691.9; 38/105769 · 17134: 283.4, 0.2; 93/124727 · 18380: 130.1, 0; 0/0 |
| S | `S-1` | 13067: 4313.2, 3427.5; 102754/124662 · 21828: 415.4, 324.8; 162/8547 · 19678: 316.6, 1.9; 155/9851 · 17380: 279.6, 0.2; 93/124662 · 21287: 269.4, 0; 138/8466 |
| L | `L-1` | 13103: 4412.1, 3499.9; 102754/124664 · 19291: 497, 427.6; 126/9868 · 20102: 346.5, 264.1; 78/8504 · 20592: 339.6, 270.2; 38/8293 · 17515: 298.3, 0.2; 93/124664 |
| T | `T-1` | 13071: 4485.6, 3589; 102754/124664 · 19288: 463.2, 391.7; 126/9970 · 20057: 363.3, 274.2; 79/8947 · 20558: 337.7, 265.9; 38/8202 · 17556: 272.9, 0.2; 93/124664 |
| K | `K-1` | 20791: 4102.4, 3284.1; 102754/124664 · 27241: 489.7, 425.1; 126/9970 · 28127: 389.3, 289.5; 79/8947 · 24893: 378.7, 0.2; 93/124664 · 28720: 349.1, 282.3; 38/8202 |
| M | `M-1` | 12712: 4476.2, 3579.9; 102754/124737 · 19582: 2981.1, 2913.8; 126/105804 · 22981: 2895.5, 2828.9; 38/105779 · 17188: 392.1, 0.2; 93/124737 · 22587: 274.9, 148.4; 73/105804 |

## Tasks of 200 ms or more that Butter's own code encloses or forces

| Run | Arm | Phase | Start | Task | Forced | Callback | Top forced stack | Style: elements |
|---|---|---|---:|---:|---:|---|---|---:|
| `A-1` | A | reload-nav | 717 | 467.3 | 364.3 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 8876 |
| `A-2` | A | reload-nav | 509.6 | 415.8 | 313.3 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7635 |
| `A-3` | A | reload-nav | 517.9 | 405.5 | 308.9 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7635 |
| `D-1` | D | reload-nav | 514.1 | 402.3 | 299.3 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7634 |
| `C-1` | C | reload-nav | 1854.5 | 1670.4 | 1569.9 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 48054 |
| `K-1` | K | reload-nav | 722.6 | 424.5 | 331.1 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7635 |
| `L-1` | L | reload-nav | 516.4 | 399.2 | 306 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7635 |
| `S-1` | S | reload-nav | 515.8 | 406.9 | 308.1 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7634 |
| `T-1` | T | reload-nav | 526.3 | 405.6 | 307.3 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7635 |
| `A-L` | A | reload-nav | 498.8 | 404.2 | 308.8 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 7643 |
| `M-1` | M | reload-nav | 1895.9 | 1650.6 | 1555.2 | EventDispatch visibilitychange `dark` butter:rail/rail.js | `dark@butter:rail/rail.js:174:65` | 48062 |

## Butter's own script time (V8 CPU profile, self time in `butter:` sources, both worlds)

| Run | Arm | stream-late | completion | sweep-up | sweep-down | reload-nav | reload-ready | Top functions over the run |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `A-1` | A | 4.7 | 32 | 140.2 | 268.5 | 392.8 | 47.2 | `dark@rail/rail.js` 367, `MutationObserver.observe.childList@seek/layout-cache-main.js` 137, `(anonymous)@seek/layout-cache-main.js` 92, `walk@seek/layout-lean-main.js` 39 |
| `A-2` | A | 21.1 | 32 | 59 | 231.7 | 334.5 | 40 | `dark@rail/rail.js` 316, `(anonymous)@seek/layout-cache-main.js` 203, `requestAnimationFrame@stream/throttle-main.js` 28, `MutationObserver.observe.childList@seek/layout-cache-main.js` 15 |
| `A-3` | A | 25.5 | 33.9 | 62.4 | 295.2 | 337.7 | 41.3 | `dark@rail/rail.js` 311, `(anonymous)@seek/layout-cache-main.js` 248, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 20 |
| `D-1` | D | 25.3 | 30 | 57.6 | 225.4 | 324.3 | 40.9 | `dark@rail/rail.js` 302, `(anonymous)@seek/layout-cache-main.js` 194, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 20 |
| `C-1` | C | 22.8 | 28.3 | 35.2 | 42.7 | 1595.3 | 61.8 | `dark@rail/rail.js` 1572, `(anonymous)@seek/layout-cache-main.js` 52, `requestAnimationFrame@stream/throttle-main.js` 25, `walk@seek/layout-lean-main.js` 22 |
| `K-1` | K | 23.6 | 19.2 | 52.2 | 217.5 | 361.9 | 41.1 | `dark@rail/rail.js` 334, `(anonymous)@seek/layout-cache-main.js` 173, `requestAnimationFrame@stream/throttle-main.js` 28, `MutationObserver.observe.childList@seek/layout-cache-main.js` 18 |
| `L-1` | L | 19.8 | 29.7 | 58.6 | 286.6 | 322 | 36.5 | `dark@rail/rail.js` 308, `(anonymous)@seek/layout-cache-main.js` 236, `requestAnimationFrame@stream/throttle-main.js` 29, `MutationObserver.observe.childList@seek/layout-cache-main.js` 15 |
| `S-1` | S | 24.2 | 28.9 | 70.8 | 258.7 | 335.2 | 40.9 | `dark@rail/rail.js` 311, `(anonymous)@seek/layout-cache-main.js` 215, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 26 |
| `T-1` | T | 32.4 | 32.2 | 60.7 | 277.4 | 333 | 45.8 | `dark@rail/rail.js` 310, `(anonymous)@seek/layout-cache-main.js` 225, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 19 |
| `A-L` | A | 24.2 | 29.6 | 53.1 | 246.4 | 335.8 | 38.5 | `dark@rail/rail.js` 311, `(anonymous)@seek/layout-cache-main.js` 203, `requestAnimationFrame@stream/throttle-main.js` 35, `MutationObserver.observe.childList@seek/layout-cache-main.js` 14 |
| `M-1` | M | 17.8 | 27.7 | 44.1 | 39 | 1585.2 | 55 | `dark@rail/rail.js` 1558, `(anonymous)@seek/layout-cache-main.js` 56, `walk@seek/layout-lean-main.js` 23, `requestAnimationFrame@stream/throttle-main.js` 20 |

## The page sampler (every run, traced or not)

Longest frame = the longest long-animation-frame entry outside the tracer's start stall. Blocking = the sum of the entries' blocking time.

| Run | Arm | Mode | completion: longest frame / frames ≥ 2000 ms / blocking | sweep-up: longest frame / frames ≥ 2000 ms / blocking | sweep-down: longest frame / frames ≥ 2000 ms / blocking | reload: longest frame / frames ≥ 2000 ms / blocking |
|---|---|---|---|---|---|---|
| `A-1` | A | clock | 809.2 / 0 / 5308 |  |  | 2831.2 / 2 / 10061 |
| `smoke-N-4` | N | clock |  |  |  | 3880.8 / 3 / 13004 |
| `A-2` | A | clock | 876.2 / 0 / 21950 | 4601.7 / 1 / 6728 | 1694.5 / 0 / 3908 | 3067 / 2 / 10513 |
| `A-3` | A | clock | 841.9 / 0 / 19042 | 4799.8 / 1 / 7464 | 1809.3 / 0 / 3928 | 3446.6 / 2 / 10164 |
| `D-1` | D | clock | 836 / 0 / 19814 | 4624 / 1 / 7000 | 1677.2 / 0 / 3674 | 3238 / 2 / 8706 |
| `N-1` | N | clock | 1276.2 / 0 / 63271 | 4850.1 / 4 / 13048 | 1716.6 / 0 / 4418 | 3898.4 / 2 / 9864 |
| `N-2` | N | clock | 1234.9 / 0 / 63411 | 4451.8 / 4 / 12623 | 1766.3 / 0 / 4258 | 3761.3 / 3 / 12380 |
| `C-1` | C | clock | 1710.3 / 0 / 29829 | 4699.3 / 3 / 11284 | 1780.7 / 0 / 3854 | 3844.3 / 3 / 12954 |
| `K-1` | K | clock | 1137 / 0 / 30567 | 4451.5 / 1 / 13646 | 1738 / 0 / 4303 | 2552.7 / 2 / 9797 |
| `L-1` | L | clock | 997 / 0 / 21394 | 4680.5 / 1 / 7399 | 1743.3 / 0 / 3951 | 3166.6 / 2 / 9857 |
| `S-1` | S | clock | 886.1 / 0 / 21219 | 4564.7 / 1 / 6975 | 1657.5 / 0 / 3580 | 3133.3 / 2 / 9557 |
| `T-1` | T | clock | 827.7 / 0 / 25714 | 4730.4 / 1 / 7284 | 1712.1 / 0 / 3630 | 2506.7 / 2 / 9774 |
| `A-0` | A | clock untraced | 766.5 / 0 / 17920 | 3703.6 / 1 / 5527 | 1457.9 / 0 / 3677 | 2809.9 / 1 / 8100 |
| `A-L` | A | layout | 871.4 / 0 / 22438 | 4490.5 / 1 / 6944 | 1698.7 / 0 / 3813 | 3291.2 / 2 / 9014 |
| `M-1` | M | clock | 1867.4 / 0 / 64068 | 4839.3 / 3 / 12647 | 1725.7 / 0 / 4594 | 3839.9 / 3 / 12793 |
| `N-0` | N | clock untraced | 1100.1 / 0 / 62448 | 3970.9 / 4 / 11150 | 1458.2 / 0 / 3758 | 3285.6 / 3 / 13182 |
| `N-L` | N | layout | 1301.9 / 0 / 64556 | 4539.3 / 4 / 12381 | 1712.1 / 0 / 4261 | 3606.5 / 4 / 14278 |

## Fixture and reload facts

| Run | Arm | Turns, scrollHeight when prepared | Sweep entry scrollHeight | Up leg: notches, px above its start | Reload: ready after start | Turns after reload |
|---|---|---|---:|---|---:|---:|
| `A-1` | A | 18, 695697 |  |  | 7414 | 5 |
| `smoke-N-4` | N | 18, 713521 |  |  | 6926 | 5 |
| `A-2` | A | 18, 695697 | 777845 | 120, 115761 | 7133 | 5 |
| `A-3` | A | 18, 695697 | 777845 | 120, 115284 | 6973 | 5 |
| `D-1` | D | 18, 700454 | 782602 | 120, 116460 | 6786 | 5 |
| `N-1` | N | 18, 713521 | 750444 | 120, 84002 | 8222 | 5 |
| `N-2` | N | 18, 713521 | 750444 | 120, 84002 | 7771 | 5 |
| `C-1` | C | 18, 713535 | 750458 | 120, 84002 | 9392 | 5 |
| `K-1` | K | 18, 695572 | 777720 | 120, 115283 | 7231 | 5 |
| `L-1` | L | 18, 695697 | 777845 | 120, 115377 | 6783 | 5 |
| `S-1` | S | 18, 700454 | 782602 | 120, 115285 | 6846 | 5 |
| `T-1` | T | 18, 695697 | 777845 | 120, 115283 | 6927 | 5 |
| `A-0` | A | 18, 695709 | 777857 | 120, 115285 |  | 5 |
| `A-L` | A | 18, 695697 | 777845 | 120, 115761 | 6831 | 5 |
| `M-1` | M | 18, 713535 | 750458 | 120, 84002 | 9662 | 5 |
| `N-0` | N | 18, 713521 | 750444 | 120, 84002 |  | 5 |
| `N-L` | N | 18, 713521 | 750444 | 120, 84002 | 7580 | 5 |
