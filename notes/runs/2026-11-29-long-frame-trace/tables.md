# Tables for the long-frame trace report

Written by `tables.py` from the summaries in `stage-*/`. Times are ms.

## Conclusions

Computed here from the summaries, in the shape of the lab's `REPORT` lines.

```text
REPORT completion, cv on (defaults, every option on, one other option off): longest task 745–866 ms in 8 runs; no extension 767–841 ms in 4 runs; margin 250 ms, at most 25 ms over: not over the margin
REPORT completion, cv off (also Smoother streaming off and the master switch off): longest task 1600–1735 ms in 10 runs; no extension 767–841 ms in 4 runs; margin 250 ms, at most 894 ms over: LONGER in every run
REPORT completion, cv off: forced style and layout in that task 1044–1173 ms against 246–277 ms with no extension; with the injected stylesheet emptied (master switch off) the task is 791–822 ms and its forced part 256–258 ms in 2 runs
REPORT sweep-up, cv on: longest task 4102–4557 ms in 7 runs; no extension 4119–4511 ms in 2 runs; margin 902 ms, at most 46 ms over: not over the margin
REPORT sweep-up, cv off: longest task 4445–4476 ms in 2 runs; no extension 4119–4511 ms in 2 runs; margin 902 ms, none over: not over the margin
REPORT sweep-down, cv on: longest task 1591–1739 ms in 7 runs; no extension 1655–1656 ms in 2 runs; margin 331 ms, at most 83 ms over: not over the margin
REPORT sweep-down, cv off: longest task 1661–1716 ms in 2 runs; no extension 1655–1656 ms in 2 runs; margin 331 ms, at most 60 ms over: not over the margin
REPORT reload-nav, cv on: longest task 2130–2405 ms in 8 runs; no extension 2068–2207 ms in 4 runs; margin 441 ms, at most 198 ms over: not over the margin
REPORT reload-nav, cv off: longest task 2140–2402 ms in 7 runs; no extension 2068–2207 ms in 4 runs; margin 441 ms, at most 195 ms over: not over the margin
REPORT reload-ready, cv on: longest task 2460–3414 ms in 8 runs; no extension 3255–3395 ms in 4 runs; margin 679 ms, at most 18 ms over: not over the margin
REPORT reload-ready, cv off: longest task 3014–3554 ms in 7 runs; no extension 3255–3395 ms in 4 runs; margin 679 ms, at most 158 ms over: not over the margin
REPORT sweep-up: tasks of 2000 ms or more per leg: [4] with no extension, [1] with cv on, [3] with cv off
REPORT reload-nav, cv on, the rail on: a task that Butter's own code forces (dark in rail/rail.js, on visibilitychange) in 9 of 9 runs: 399–467 ms, forced 299–364 ms, 7634–8876 elements restyled
REPORT reload-nav, cv off, the rail on: a task that Butter's own code forces (dark in rail/rail.js, on visibilitychange) in 5 of 5 runs: 1651–1752 ms, forced 1555–1656 ms, 48054–48078 elements restyled
REPORT reload-nav, the rail off, the master switch off or no extension: 0 such tasks in 7 runs
REPORT every other window of every run: 0 tasks of 200 ms or more with 10 ms or more of style or layout forced by Butter's own code, or 50 ms or more of its script time (every task of a window is checked)
REPORT layout forced inside Butter's clientWidth hook, by the page's read (seek/layout-cache-main.js:711; the hook can restore turns' content-visibility just before the read, so whether Butter adds to it is NOT established): 2 tasks of 200 ms or more with 10 ms or more forced there, at most 366 ms, in A-1 sweep-down (the pilot's whole-chat sweep, which has no no-extension run)
REPORT hunt signature, sweep: the longest task of the sweep up is ChatGPT's callback D of 226913.*.js in every one of 11 runs, forced 3230–3673 ms: reproduced with and without Butter
REPORT hunt signature, reload: after the page is ready the longest task is a forced layout in ChatGPT's code in 15 of 19 runs (2399–3163 ms forced) and a layout in the rendering steps in the other 4 (2617–2780 ms lifecycle: M-2, MR-1, MS-1, X-1)
REPORT hunt signature, completion: not reproduced at 2000 ms. Longest frame from 8 s before the answer completes to 5 s after: 841–1027 ms with no extension (6 runs), 703–1027 ms with cv on (10), 1710–1942 ms with cv off (10)
REPORT stream, every option on or defaults, traced: long-animation-frame blocking from Enter to 5 s after completion 18.7–19.8 s in 3 runs (the tracer's start frame left out)
REPORT stream, every option on or defaults, traced, layout reads in the sampler: long-animation-frame blocking from Enter to 5 s after completion 19.3 s in 1 run (the tracer's start frame left out)
REPORT stream, every option on or defaults, untraced: long-animation-frame blocking from Enter to 5 s after completion 17.9 s in 1 run (the tracer's start frame left out)
REPORT stream, no extension, traced: long-animation-frame blocking from Enter to 5 s after completion 60.0–61.3 s in 4 runs (the tracer's start frame left out)
REPORT stream, no extension, traced, layout reads in the sampler: long-animation-frame blocking from Enter to 5 s after completion 61.5 s in 1 run (the tracer's start frame left out)
REPORT stream, no extension, untraced: long-animation-frame blocking from Enter to 5 s after completion 62.4 s in 1 run (the tracer's start frame left out)
```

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
| 5 | `M-2` | M, Smoother streaming off | clock | 258 | 16 PASS |
| 5 | `MB-1` | MB, Smoother streaming, Ask in branch and Bookmarks off | clock | 252 | 16 PASS |
| 5 | `MR-1` | MR, Smoother streaming and the rail off | clock | 255 | 16 PASS |
| 5 | `MS-1` | MS, Smoother streaming and Smoother scrolling off | clock | 235 | 16 PASS |
| 5 | `N-3` | N, no extension | clock | 219 | 13 PASS |
| 5 | `X-1` | X, master switch off | clock | 233 | 16 PASS |
| 6 | `N-4` | N, no extension | clock | 180 | 11 PASS |
| 6 | `V-css` | V-css, master switch off, no stylesheet | clock | 181 | 14 PASS |
| 6 | `V-css-2` | V-css, master switch off, no stylesheet | clock | 182 | 14 PASS |
| 6 | `V-iso` | V-iso, master switch off, no isolated-world scripts | clock | 204 | 13 PASS, FAIL effective-options |
| 6 | `V-main` | V-main, master switch off, no page-world scripts | clock | 191 | 14 PASS |
| 6 | `X-2` | X, master switch off | clock | 190 | 14 PASS |

## Longest task per phase and arm (traced runs, clock sampler)

Each cell lists every repeat. Forced = style and layout forced from script inside that task.

| Phase | Arm | Runs | Longest task | Median | Forced in it | Tasks ≥ 500 / 1000 / 2000 ms, per run | All forced in the window |
|---|---|---|---|---:|---|---|---|
| stream-late | N, no extension | `N-1`, `N-2`, `N-3`, `N-4` | 1022.1, 974.7, 969.2, 993 | 983.9 | 336.9, 330.5, 326.9, 330.4 | 1/1/0; 1/0/0; 1/0/0; 1/0/0 | 6082, 6089, 5450, 5681 |
| stream-late | A, every option on | `A-1`, `A-2`, `A-3` | 152.6, 795, 751.3 | 751.3 | 48.6, 90.1, 90.7 | 0/0/0; 1/0/0; 1/0/0 | 74, 419, 464 |
| stream-late | D, a new install's defaults | `D-1` | 756.1 | 756.1 | 93 | 1/0/0 | 471 |
| stream-late | C, `cv` off | `C-1` | 802.9 | 802.9 | 112.2 | 1/0/0 | 1186 |
| stream-late | S, Smoother scrolling off | `S-1` | 807.3 | 807.3 | 97.2 | 1/0/0 | 432 |
| stream-late | L, layout memory off | `L-1` | 912.2 | 912.2 | 116.4 | 1/0/0 | 491 |
| stream-late | T, `throttle` off | `T-1` | 773.5 | 773.5 | 95.5 | 1/0/0 | 674 |
| stream-late | K, `container` off | `K-1` | 883.5 | 883.5 | 229.5 | 1/0/0 | 3833 |
| stream-late | M, Smoother streaming off | `M-1`, `M-2` | 1055.1, 1081.3 | 1068.2 | 360.7, 355.4 | 1/1/0; 1/1/0 | 6974, 5888 |
| stream-late | MR, Smoother streaming and the rail off | `MR-1` | 1144.2 | 1144.2 | 355.2 | 1/1/0 | 6359 |
| stream-late | MS, Smoother streaming and Smoother scrolling off | `MS-1` | 982.8 | 982.8 | 341 | 1/0/0 | 5744 |
| stream-late | MB, Smoother streaming, Ask in branch and Bookmarks off | `MB-1` | 1120.9 | 1120.9 | 341.6 | 1/1/0 | 6684 |
| stream-late | X, master switch off | `X-1`, `X-2` | 1044.7, 1375.2 | 1210 | 364.1, 452.8 | 1/1/0; 1/1/0 | 6113, 5791 |
| stream-late | V-css, master switch off, no stylesheet | `V-css`, `V-css-2` | 1020.1, 991 | 1005.5 | 345.6, 336.5 | 1/1/0; 1/0/0 | 5517, 5642 |
| stream-late | V-main, master switch off, no page-world scripts | `V-main` | 1039.3 | 1039.3 | 352.9 | 1/1/0 | 6369 |
| stream-late | V-iso, master switch off, no isolated-world scripts | `V-iso` | 769.2 | 769.2 | 108.3 | 1/0/0 | 1326 |
| completion | N, no extension | `N-1`, `N-2`, `N-3`, `N-4` | 841, 769.1, 766.8, 773 | 771 | 276.9, 266.1, 245.9, 246.8 | 1/0/0; 1/0/0; 1/0/0; 1/0/0 | 2263, 2628, 2512, 2784 |
| completion | A, every option on | `A-1`, `A-2`, `A-3` | 753.5, 770.1, 791.5 | 770.1 | 225.1, 229.1, 241.2 | 1/0/0; 1/0/0; 1/0/0 | 2099, 2051, 2139 |
| completion | D, a new install's defaults | `D-1` | 745.3 | 745.3 | 227.5 | 1/0/0 | 1996 |
| completion | C, `cv` off | `C-1` | 1600.1 | 1600.1 | 1043.5 | 1/1/0 | 1422 |
| completion | S, Smoother scrolling off | `S-1` | 756.1 | 756.1 | 226.6 | 1/0/0 | 2071 |
| completion | L, layout memory off | `L-1` | 792.2 | 792.2 | 253.2 | 1/0/0 | 2161 |
| completion | T, `throttle` off | `T-1` | 775.1 | 775.1 | 228.6 | 1/0/0 | 2172 |
| completion | K, `container` off | `K-1` | 865.6 | 865.6 | 302.6 | 1/0/0 | 4830 |
| completion | M, Smoother streaming off | `M-1`, `M-2` | 1678.9, 1637.2 | 1658.1 | 1115.6, 1081 | 1/1/0; 1/1/0 | 3241, 3039 |
| completion | MR, Smoother streaming and the rail off | `MR-1` | 1735 | 1735 | 1173.4 | 1/1/0 | 3082 |
| completion | MS, Smoother streaming and Smoother scrolling off | `MS-1` | 1650.8 | 1650.8 | 1085.6 | 1/1/0 | 3014 |
| completion | MB, Smoother streaming, Ask in branch and Bookmarks off | `MB-1` | 1633.5 | 1633.5 | 1089.1 | 1/1/0 | 3228 |
| completion | X, master switch off | `X-1`, `X-2` | 1608.6, 1639.3 | 1623.9 | 1068.6, 1080.5 | 1/1/0; 1/1/0 | 3228, 3298 |
| completion | V-css, master switch off, no stylesheet | `V-css`, `V-css-2` | 790.6, 822.1 | 806.4 | 255.9, 257.9 | 1/0/0; 1/0/0 | 2729, 2696 |
| completion | V-main, master switch off, no page-world scripts | `V-main` | 1702.5 | 1702.5 | 1108.3 | 1/1/0 | 3043 |
| completion | V-iso, master switch off, no isolated-world scripts | `V-iso` | 1620 | 1620 | 1073.4 | 1/1/0 | 1366 |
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
| reload-nav | N, no extension | `smoke-N-4`, `N-1`, `N-2`, `N-3` | 2201.5, 2206.8, 2067.5, 2137.3 | 2169.4 | 959.2, 968.5, 890.1, 941.9 | 4/1/1; 4/2/1; 4/2/1; 4/2/1 | 1086, 1128, 1010, 1064 |
| reload-nav | A, every option on | `A-1`, `A-2`, `A-3` | 2405.2, 2356.3, 2194.6 | 2356.3 | 1127.4, 969.9, 973.7 | 3/1/1; 3/1/1; 3/1/1 | 1642, 1406, 1416 |
| reload-nav | D, a new install's defaults | `D-1` | 2130 | 2130 | 966.8 | 3/1/1 | 1414 |
| reload-nav | C, `cv` off | `C-1` | 2140.4 | 2140.4 | 972.1 | 5/3/1 | 2704 |
| reload-nav | S, Smoother scrolling off | `S-1` | 2228.1 | 2228.1 | 973.4 | 3/1/1 | 1414 |
| reload-nav | L, layout memory off | `L-1` | 2157.2 | 2157.2 | 974.1 | 3/1/1 | 1423 |
| reload-nav | T, `throttle` off | `T-1` | 2252.9 | 2252.9 | 1077.7 | 3/1/1 | 1525 |
| reload-nav | K, `container` off | `K-1` | 2319.8 | 2319.8 | 1121.4 | 3/1/1 | 1616 |
| reload-nav | M, Smoother streaming off | `M-1`, `M-2` | 2360.4, 2296 | 2328.2 | 1077.6, 1040.1 | 5/3/1; 4/2/1 | 2772, 2821 |
| reload-nav | MR, Smoother streaming and the rail off | `MR-1` | 2235.4 | 2235.4 | 1050 | 4/2/1 | 1205 |
| reload-nav | MS, Smoother streaming and Smoother scrolling off | `MS-1` | 2234.4 | 2234.4 | 1038.4 | 5/3/1 | 2838 |
| reload-nav | MB, Smoother streaming, Ask in branch and Bookmarks off | `MB-1` | 2335.1 | 2335.1 | 1036.9 | 5/3/1 | 2784 |
| reload-nav | X, master switch off | `X-1` | 2401.6 | 2401.6 | 1187.3 | 4/2/1 | 1344 |
| reload-ready | N, no extension | `smoke-N-4`, `N-1`, `N-2`, `N-3` | 3383.6, 3395.3, 3254.9, 3265.2 | 3324.4 | 3066.4, 3079, 2941.8, 2961 | 3/2/1; 3/2/1; 3/2/1; 3/2/1 | 3329, 3372, 3206, 3245 |
| reload-ready | A, every option on | `A-1`, `A-2`, `A-3` | 2823.1, 3033, 3413.8 | 3033 | 2755, 2638.6, 3004.5 | 3/1/1; 2/1/1; 2/1/1 | 2822, 2714, 3057 |
| reload-ready | D, a new install's defaults | `D-1` | 3190.5 | 3190.5 | 2800.1 | 2/1/1 | 2853 |
| reload-ready | C, `cv` off | `C-1` | 3553.6 | 3553.6 | 3163.1 | 2/2/1 | 3222 |
| reload-ready | S, Smoother scrolling off | `S-1` | 3091.7 | 3091.7 | 2684.4 | 2/1/1 | 2764 |
| reload-ready | L, layout memory off | `L-1` | 3121.3 | 3121.3 | 2723.4 | 2/1/1 | 2794 |
| reload-ready | T, `throttle` off | `T-1` | 2502.1 | 2502.1 | 2434.9 | 3/1/1 | 2492 |
| reload-ready | K, `container` off | `K-1` | 2459.5 | 2459.5 | 2399 | 4/2/1 | 2518 |
| reload-ready | M, Smoother streaming off | `M-1`, `M-2` | 3334.2, 3028.7 | 3181.4 | 2949.6, 108.3 | 4/3/2; 5/4/2 | 3311, 1353 |
| reload-ready | MR, Smoother streaming and the rail off | `MR-1` | 3163.1 | 3163.1 | 108 | 3/3/1 | 605 |
| reload-ready | MS, Smoother streaming and Smoother scrolling off | `MS-1` | 3014.4 | 3014.4 | 108 | 4/3/2 | 3101 |
| reload-ready | MB, Smoother streaming, Ask in branch and Bookmarks off | `MB-1` | 3418.9 | 3418.9 | 3014.2 | 4/3/2 | 3386 |
| reload-ready | X, master switch off | `X-1` | 3209.5 | 3209.5 | 125.7 | 3/3/1 | 658 |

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
| stream-late | MR | `MR-1` | -27696.3 | 1144.2 | 355.2 / 0 | 189 / 52987 | 148 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0.7 |
| stream-late | MS | `MS-1` | -27977.9 | 982.8 | 341 / 0 | 189 / 53406 | 148 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.4 |
| stream-late | MB | `MB-1` | -28030.3 | 1120.9 | 341.6 / 0 | 189 / 53416 | 148 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.8 |
| stream-late | X | `X-1` | -28363.2 | 1044.7 | 364.1 / 0 | 189 / 53357 | 148 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.3 |
| stream-late | V-css | `V-css` | -27231.6 | 1020.1 | 345.6 / 0 | 189 / 53436 | 150 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.3 |
| stream-late | V-main | `V-main` | -28338.8 | 1039.3 | 352.9 / 0 | 189 / 53436 | 150 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| stream-late | V-iso | `V-iso` | -28929.4 | 769.2 | 108.3 / 0 | 205 / 24757 | 131 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 2 |
| completion | N | `N-1` | -774.8 | 841 | 276.9 / 0 | 847 / 60483 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 0 |
| completion | A | `A-1` | -693.8 | 753.5 | 225.1 / 0 | 500 / 26748 | 31 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 7.2 |
| completion | D | `D-1` | -679.4 | 745.3 | 227.5 / 0 | 500 / 26747 | 33 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 6.1 |
| completion | C | `C-1` | -1539.9 | 1600.1 | 1043.5 / 0 | 847 / 60534 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.8 |
| completion | S | `S-1` | -694.8 | 756.1 | 226.6 / 0 | 500 / 26747 | 33 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.8 |
| completion | L | `L-1` | -724.5 | 792.2 | 253.2 / 0 | 500 / 26747 | 32 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.5 |
| completion | T | `T-1` | -714.8 | 775.1 | 228.6 / 0 | 500 / 26738 | 31 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.3 |
| completion | K | `K-1` | -804.7 | 865.6 | 302.6 / 0 | 500 / 26747 | 32 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5.2 |
| completion | M | `M-1` | -1615.2 | 1678.9 | 1115.6 / 0 | 847 / 60544 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 6.6 |
| completion | MR | `MR-1` | -1671.8 | 1735 | 1173.4 / 0 | 847 / 60495 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 7 |
| completion | MS | `MS-1` | -1590.9 | 1650.8 | 1085.6 / 0 | 847 / 60542 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 6.4 |
| completion | MB | `MB-1` | -1574.1 | 1633.5 | 1089.1 / 0 | 847 / 60544 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.6 |
| completion | X | `X-1` | -1546.5 | 1608.6 | 1068.6 / 0 | 847 / 60493 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 6.3 |
| completion | V-css | `V-css` | -730.6 | 790.6 | 255.9 / 0 | 847 / 60493 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.7 |
| completion | V-main | `V-main` | -1642.5 | 1702.5 | 1108.3 / 0 | 847 / 60493 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 1.8 |
| completion | V-iso | `V-iso` | -1560.3 | 1620 | 1073.4 / 0 | 500 / 60495 | 12 | TimerFire `(anonymous)` chatgpt:226913.99983a135b.js | `_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308` | 5 |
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
| reload-nav | MR | `MR-1` | 5954 | 2235.4 | 1050 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.7 |
| reload-nav | MS | `MS-1` | 7529.5 | 2234.4 | 1038.4 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4 |
| reload-nav | MB | `MB-1` | 7228.2 | 2335.1 | 1036.9 / 0 | 385 / 17523 | 9941 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 3.6 |
| reload-nav | X | `X-1` | 5795.7 | 2401.6 | 1187.3 / 0 | 366 / 17523 | 9935 | RunMicrotasks `(anonymous)` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:176742.c45c41e31e.js:1:34179 < a@chatgpt:155568.5570d5ac61.js:14:764683 < aq@chatgpt:176742.c45c41e31e.js:1:34064 < g2@chatgpt:226913.99983a135b.js:3:145308` | 4.2 |
| reload-ready | N | `smoke-N-4` | 2215.5 | 3383.6 | 3066.4 / 0 | 667 / 11453 | 31 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0 |
| reload-ready | A | `A-1` | 3158.5 | 2823.1 | 2755 / 0 | 284 / 24183 | 4 | TimerFire `ik` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0.8 |
| reload-ready | D | `D-1` | 2223.6 | 3190.5 | 2800.1 / 0 | 638 / 8833 | 23 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 5.8 |
| reload-ready | C | `C-1` | 2258.3 | 3553.6 | 3163.1 / 0 | 657 / 11468 | 23 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 4.9 |
| reload-ready | S | `S-1` | 2825 | 3091.7 | 2684.4 / 0 | 613 / 8833 | 4 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 5.5 |
| reload-ready | L | `L-1` | 2184.3 | 3121.3 | 2723.4 / 0 | 638 / 8833 | 23 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 3.4 |
| reload-ready | T | `T-1` | 3286.6 | 2502.1 | 2434.9 / 0 | 284 / 24173 | 4 | TimerFire `ik` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0.7 |
| reload-ready | K | `K-1` | 3365.5 | 2459.5 | 2399 / 0 | 284 / 24173 | 4 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 0.9 |
| reload-ready | M | `M-1` | 2668.2 | 3334.2 | 2949.6 / 0 | 667 / 11478 | 31 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 3.9 |
| reload-ready | MR | `MR-1` | 2500.6 | 3163.1 | 108 / 2757.5 | 698 / 126659 | 35 | FunctionCall `callback` chatgpt:76629.4fb0f7ea7a.js | `b@chatgpt:76629.4fb0f7ea7a.js:1:250371 < ah@chatgpt:76629.4fb0f7ea7a.js:1:263679 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aj@chatgpt:76629.4fb0f7ea7a.js:1:264618` | 0.2 |
| reload-ready | MS | `MS-1` | 2536.9 | 3014.4 | 108 / 2616.9 | 698 / 126684 | 35 | FunctionCall `callback` chatgpt:76629.4fb0f7ea7a.js | `b@chatgpt:76629.4fb0f7ea7a.js:1:250371 < ah@chatgpt:76629.4fb0f7ea7a.js:1:263679 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aj@chatgpt:76629.4fb0f7ea7a.js:1:264618` | 0.2 |
| reload-ready | MB | `MB-1` | 2747.5 | 3418.9 | 3014.2 / 0 | 632 / 11478 | 4 | FunctionCall `D` chatgpt:226913.99983a135b.js | `(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561` | 7.1 |
| reload-ready | X | `X-1` | 2406.3 | 3209.5 | 125.7 / 2779.9 | 698 / 126659 | 35 | FunctionCall `callback` chatgpt:76629.4fb0f7ea7a.js | `b@chatgpt:76629.4fb0f7ea7a.js:1:250371 < ah@chatgpt:76629.4fb0f7ea7a.js:1:263679 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aj@chatgpt:76629.4fb0f7ea7a.js:1:264618` | 0.3 |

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

## Tasks of 200 ms or more with forced work under Butter's code

Every task of a window is checked, not only the five longest: 10 ms or more of style or layout forced under a Butter frame, or 50 ms or more of Butter's script time. "Through a wrapper" is the page's read inside a Butter getter hook: the stack says who read, not who dirtied the layout.

| Run | Arm | Phase | Start | Task | Forced under Butter's code | Butter script time | Whose | Event | Stack | Style: elements |
|---|---|---|---:|---:|---:|---:|---|---|---|---:|
| `A-1` | A | reload-nav | 717 | 467.3 | 364.3 | 364.8 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 8876 |
| `A-1` | A | sweep-down | 37426.3 | 3611 | 366.2 | 8.8 | through a wrapper | FunctionCall | `get@butter:seek/layout-cache-main.js:711:24 < $@chatgpt:878875.0ff6ed6a93.js:1:1019514 < aa@chatgpt:878875.0ff6ed6a93.js:1:1019589 < anchorX@chatgpt:878875.0ff6ed6a93.js:1:1020430` | 54796 |
| `A-1` | A | sweep-down | 41042.8 | 207.9 | 26.6 | 1.5 | through a wrapper | FireAnimationFrame | `get@butter:seek/layout-cache-main.js:711:24 < be@chatgpt:878875.0ff6ed6a93.js:1:1043809` | 227 |
| `A-2` | A | reload-nav | 509.6 | 415.8 | 313.3 | 313.8 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7635 |
| `A-3` | A | reload-nav | 517.9 | 405.5 | 308.9 | 309.4 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7635 |
| `D-1` | D | reload-nav | 514.1 | 402.3 | 299.3 | 299.8 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7634 |
| `C-1` | C | reload-nav | 1854.5 | 1670.4 | 1569.9 | 1570.3 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 48054 |
| `K-1` | K | reload-nav | 722.6 | 424.5 | 331.1 | 331.9 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7635 |
| `L-1` | L | reload-nav | 516.4 | 399.2 | 306 | 306.5 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7635 |
| `S-1` | S | reload-nav | 515.8 | 406.9 | 308.1 | 309 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7634 |
| `T-1` | T | reload-nav | 526.3 | 405.6 | 307.3 | 308 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7635 |
| `A-L` | A | reload-nav | 498.8 | 404.2 | 308.8 | 309.4 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 7643 |
| `M-1` | M | reload-nav | 1895.9 | 1650.6 | 1555.2 | 1555.7 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 48062 |
| `M-2` | M | reload-nav | 299.5 | 1735.3 | 1633.2 | 1633.7 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 48078 |
| `MB-1` | MB | reload-nav | 1859.2 | 1689 | 1591 | 1591.8 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 48078 |
| `MS-1` | MS | reload-nav | 1822.1 | 1752 | 1655.6 | 1656.3 | Butter | EventDispatch visibilitychange | `dark@butter:rail/rail.js:174:65` | 48077 |

## Butter's own script time (V8 CPU profile, self time in `butter:` sources, both worlds)

| Run | Arm | stream-late | completion | sweep-up | sweep-down | reload-nav | reload-ready | Top functions over the run |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `A-1` | A | 4.7 | 32 | 140.8 | 269.4 | 392.9 | 47.5 | `dark@rail/rail.js` 367, `MutationObserver.observe.childList@seek/layout-cache-main.js` 137, `(anonymous)@seek/layout-cache-main.js` 92, `walk@seek/layout-lean-main.js` 39 |
| `A-2` | A | 21.1 | 32 | 59 | 232.2 | 334.8 | 40.5 | `dark@rail/rail.js` 316, `(anonymous)@seek/layout-cache-main.js` 203, `requestAnimationFrame@stream/throttle-main.js` 28, `MutationObserver.observe.childList@seek/layout-cache-main.js` 15 |
| `A-3` | A | 25.5 | 33.9 | 62.7 | 295.7 | 338.1 | 41.7 | `dark@rail/rail.js` 312, `(anonymous)@seek/layout-cache-main.js` 248, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 20 |
| `D-1` | D | 25.3 | 30 | 57.9 | 225.7 | 324.7 | 41 | `dark@rail/rail.js` 302, `(anonymous)@seek/layout-cache-main.js` 194, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 20 |
| `C-1` | C | 22.8 | 28.3 | 35.7 | 42.8 | 1595.4 | 62.2 | `dark@rail/rail.js` 1573, `(anonymous)@seek/layout-cache-main.js` 52, `requestAnimationFrame@stream/throttle-main.js` 25, `walk@seek/layout-lean-main.js` 22 |
| `K-1` | K | 23.6 | 19.2 | 52.2 | 217.7 | 362.5 | 41.6 | `dark@rail/rail.js` 334, `(anonymous)@seek/layout-cache-main.js` 173, `requestAnimationFrame@stream/throttle-main.js` 28, `MutationObserver.observe.childList@seek/layout-cache-main.js` 18 |
| `L-1` | L | 19.8 | 29.7 | 59.1 | 287 | 322.4 | 36.6 | `dark@rail/rail.js` 309, `(anonymous)@seek/layout-cache-main.js` 236, `requestAnimationFrame@stream/throttle-main.js` 28, `MutationObserver.observe.childList@seek/layout-cache-main.js` 15 |
| `S-1` | S | 24.2 | 28.9 | 71 | 259 | 335.4 | 41.1 | `dark@rail/rail.js` 311, `(anonymous)@seek/layout-cache-main.js` 215, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 26 |
| `T-1` | T | 32.4 | 32.2 | 60.9 | 277.5 | 333.3 | 46.2 | `dark@rail/rail.js` 310, `(anonymous)@seek/layout-cache-main.js` 225, `requestAnimationFrame@stream/throttle-main.js` 31, `MutationObserver.observe.childList@seek/layout-cache-main.js` 19 |
| `A-L` | A | 24.2 | 29.6 | 53.9 | 246.9 | 336.2 | 38.7 | `dark@rail/rail.js` 312, `(anonymous)@seek/layout-cache-main.js` 203, `requestAnimationFrame@stream/throttle-main.js` 35, `MutationObserver.observe.childList@seek/layout-cache-main.js` 14 |
| `M-1` | M | 17.8 | 27.7 | 45 | 39 | 1585.4 | 55.4 | `dark@rail/rail.js` 1558, `(anonymous)@seek/layout-cache-main.js` 56, `walk@seek/layout-lean-main.js` 23, `requestAnimationFrame@stream/throttle-main.js` 20 |
| `M-2` | M | 14.6 | 23.2 |  |  | 1661 | 44.5 | `dark@rail/rail.js` 1636, `requestAnimationFrame@stream/throttle-main.js` 13, `MutationObserver.observe.childList@seek/layout-cache-main.js` 10, `inline@seek/layout-check-main.js` 10 |
| `MB-1` | MB | 19.2 | 24 |  |  | 1623.6 | 66.8 | `dark@rail/rail.js` 1594, `(anonymous)@seek/layout-cache-main.js` 18, `requestAnimationFrame@stream/throttle-main.js` 14, `get@seek/layout-cache-main.js` 11 |
| `MR-1` | MR | 19.3 | 25.7 |  |  | 34.9 | 82.6 | `IntersectionObserver.root@rail/turns.js` 25, `(anonymous)@seek/layout-cache-main.js` 19, `requestAnimationFrame@stream/throttle-main.js` 14, `get@seek/layout-cache-main.js` 14 |
| `MS-1` | MS | 17.4 | 14.7 |  |  | 1669.6 | 57.4 | `dark@rail/rail.js` 1659, `IntersectionObserver.root@rail/turns.js` 24, `requestAnimationFrame@stream/throttle-main.js` 14, `get@seek/layout-cache-main.js` 10 |
| `X-1` | X | 17.9 | 15.7 |  |  | 18.2 | 53.7 | `IntersectionObserver.root@rail/turns.js` 26, `MutationObserver.observe.childList@seek/layout-cache-main.js` 13, `requestAnimationFrame@stream/throttle-main.js` 13, `get@seek/layout-cache-main.js` 11 |
| `V-css` | V-css | 17.2 | 11.7 |  |  |  |  | `requestAnimationFrame@stream/throttle-main.js` 10, `get@seek/layout-cache-main.js` 9, `MutationObserver.observe.childList@seek/layout-cache-main.js` 2, `MutationObserver.observe.childList@stream/offscreen.js` 2 |
| `V-css-2` | V-css | 17.7 | 15.8 |  |  |  |  | `get@seek/layout-cache-main.js` 12, `requestAnimationFrame@stream/throttle-main.js` 11, `MutationObserver.observe.childList@seek/layout-cache-main.js` 4, `MutationObserver.observe.childList@stream/offscreen.js` 3 |
| `V-iso` | V-iso | 24.4 | 28.3 |  |  |  |  | `get@seek/layout-cache-main.js` 14, `requestAnimationFrame@stream/throttle-main.js` 14, `(anonymous)@seek/layout-cache-main.js` 8, `MutationObserver.observe.childList@seek/layout-cache-main.js` 5 |
| `V-main` | V-main | 2.6 | 2.7 |  |  |  |  | `MutationObserver.observe.childList@stream/offscreen.js` 3, `syncConv@rail/rail.js` 1, `off@stream/offscreen.js` 0, `scan@stream/offscreen.js` 0 |
| `X-2` | X | 17.3 | 12.4 |  |  |  |  | `get@seek/layout-cache-main.js` 10, `requestAnimationFrame@stream/throttle-main.js` 9, `MutationObserver.observe.childList@seek/layout-cache-main.js` 4, `MutationObserver.observe.childList@stream/offscreen.js` 2 |

## The page sampler (every run, traced or not)

Longest frame = the longest long-animation-frame entry outside the tracer's start stall. Blocking = the sum of the entries' blocking time.

| Run | Arm | Mode | completion: longest frame / frames ≥ 2000 ms / blocking | sweep-up: longest frame / frames ≥ 2000 ms / blocking | sweep-down: longest frame / frames ≥ 2000 ms / blocking | reload: longest frame / frames ≥ 2000 ms / blocking |
|---|---|---|---|---|---|---|
| `A-1` | A | clock | 809.2 / 0 / 2665 |  |  | 2831.2 / 2 / 10061 |
| `smoke-N-4` | N | clock |  |  |  | 3880.8 / 3 / 13004 |
| `A-2` | A | clock | 876.2 / 0 / 18736 | 4601.7 / 1 / 6728 | 1694.5 / 0 / 3908 | 3067 / 2 / 10513 |
| `A-3` | A | clock | 841.9 / 0 / 19042 | 4799.8 / 1 / 7464 | 1809.3 / 0 / 3928 | 3446.6 / 2 / 10164 |
| `D-1` | D | clock | 836 / 0 / 19814 | 4624 / 1 / 7000 | 1677.2 / 0 / 3674 | 3238 / 2 / 8706 |
| `N-1` | N | clock | 1276.2 / 0 / 60397 | 4850.1 / 4 / 13048 | 1716.6 / 0 / 4418 | 3898.4 / 2 / 9864 |
| `N-2` | N | clock | 1234.9 / 0 / 60604 | 4451.8 / 4 / 12623 | 1766.3 / 0 / 4258 | 3761.3 / 3 / 12380 |
| `C-1` | C | clock | 1710.3 / 0 / 29829 | 4699.3 / 3 / 11284 | 1780.7 / 0 / 3854 | 3844.3 / 3 / 12954 |
| `K-1` | K | clock | 1137 / 0 / 30567 | 4451.5 / 1 / 13646 | 1738 / 0 / 4303 | 2552.7 / 2 / 9797 |
| `L-1` | L | clock | 997 / 0 / 18353 | 4680.5 / 1 / 7399 | 1743.3 / 0 / 3951 | 3166.6 / 2 / 9857 |
| `S-1` | S | clock | 886.1 / 0 / 18660 | 4564.7 / 1 / 6975 | 1657.5 / 0 / 3580 | 3133.3 / 2 / 9557 |
| `T-1` | T | clock | 827.7 / 0 / 25714 | 4730.4 / 1 / 7284 | 1712.1 / 0 / 3630 | 2506.7 / 2 / 9774 |
| `A-0` | A | clock untraced | 766.5 / 0 / 17920 | 3703.6 / 1 / 5527 | 1457.9 / 0 / 3677 | 2809.9 / 1 / 8100 |
| `A-L` | A | layout | 871.4 / 0 / 19349 | 4490.5 / 1 / 6944 | 1698.7 / 0 / 3813 | 3291.2 / 2 / 9014 |
| `M-1` | M | clock | 1867.4 / 0 / 61197 | 4839.3 / 3 / 12647 | 1725.7 / 0 / 4594 | 3839.9 / 3 / 12793 |
| `N-0` | N | clock untraced | 1100.1 / 0 / 62448 | 3970.9 / 4 / 11150 | 1458.2 / 0 / 3758 | 3285.6 / 3 / 13182 |
| `N-L` | N | layout | 1301.9 / 0 / 61510 | 4539.3 / 4 / 12381 | 1712.1 / 0 / 4261 | 3606.5 / 4 / 14278 |
| `M-2` | M | clock | 1811.1 / 0 / 61301 |  |  | 3399.3 / 3 / 14663 |
| `MB-1` | MB | clock | 1815.3 / 0 / 60413 |  |  | 3981 / 3 / 12858 |
| `MR-1` | MR | clock | 1941.8 / 0 / 60943 |  |  | 3517.8 / 3 / 14173 |
| `MS-1` | MS | clock | 1823.7 / 0 / 60371 |  |  | 3616.9 / 5+ / 19843 |
| `N-3` | N | clock | 1131.7 / 0 / 60026 |  |  | 3746.7 / 3 / 12770 |
| `X-1` | X | clock | 1785 / 0 / 61059 |  |  | 3568.3 / 3 / 14556 |
| `N-4` | N | clock | 1247.4 / 0 / 61319 |  |  |  |
| `V-css` | V-css | clock | 1196.4 / 0 / 59936 |  |  |  |
| `V-css-2` | V-css | clock | 1306.9 / 0 / 60617 |  |  |  |
| `V-iso` | V-iso | clock | 1744.4 / 0 / 23812 |  |  |  |
| `V-main` | V-main | clock | 1877.9 / 0 / 61808 |  |  |  |
| `X-2` | X | clock | 1825.9 / 0 / 63358 |  |  |  |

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
| `M-2` | M | 18, 713535 |  |  | 8050 | 5 |
| `MB-1` | MB | 18, 713535 |  |  | 9526 | 5 |
| `MR-1` | MR | 18, 713535 |  |  | 8143 | 5 |
| `MS-1` | MS | 18, 713521 |  |  | 9718 | 5 |
| `N-3` | N | 18, 713521 |  |  | 7894 | 5 |
| `X-1` | X | 18, 713521 |  |  | 8151 | 5 |
| `N-4` | N | 18, 713521 |  |  |  |  |
| `V-css` | V-css | 18, 713521 |  |  |  |  |
| `V-css-2` | V-css | 18, 713521 |  |  |  |  |
| `V-iso` | V-iso | 18, 713535 |  |  |  |  |
| `V-main` | V-main | 18, 713521 |  |  |  |  |
| `X-2` | X | 18, 713521 |  |  |  |  |
