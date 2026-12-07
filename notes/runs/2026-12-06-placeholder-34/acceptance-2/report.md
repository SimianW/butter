# Live acceptance rerun of the 34 px placeholder (#131)

The verdicts compare main, fix and native in that order where native was run. Values are medians [min–max].

```text
PASS 1. Completion height px 84755.8 [84755.8–84755.8] vs 35993.8 [35976.1–35993.8] vs 36519.3 [36519.3–36519.3]. Fix deviations from native % -1.44 / -1.44 / -1.49. Limit ±10%.
PASS 2. Veiled 567 [564–567] vs 567 [567–567] vs 0 [0–0]. Both veil checks passed in 3/3 main and 3/3 fix.
PASS 3. Completion frame ms 601.9 [547.7–655.7] vs 584.7 [557.6–586.3] vs 1347.2 [1347.2–1347.2], signed gap -17.2, limit 108. Stream blocking ms 28090.3 [27874.6–30307.5] vs 28835.4 [28824–28915.1] vs 76430.6 [76430.6–76430.6], signed gap 745.1, limit 2432.9. Completion frame stream-unflagged gap -30.75 ms, pair differences pair 1: -69.40 / pair 2: +9.90 / pair 3: -17.20 ms. Stream blocking stream-unflagged gap 955.1 ms, pair differences pair 1: -1392.40 / pair 2: +745.10 / pair 3: +949.40 ms.
FAIL 4. Direct drag, fix strictly under one-quarter of main. backward drawn frames 59 [54–61] vs 33 [31–33]. backward px 11420.6 [10080.8–11671.3] vs 898 [817.9–950.9]. max thumb gap px 9538.1 [9341–9545.5] vs 127.2 [127.2–186].
FAIL 5. C2 jump. blank frames 3 [3–3] vs 2 [2–2]. blank time ms 245.3 [243.6–275.4] vs 307.5 [290.7–310.7]. drawn jumps >4 px 1 [1–1] vs 1 [1–1]. end error blocks 16 [16–16] vs 5 [5–5].
PASS 6. D find ms 83.4 [82.2–97.4] vs 83.3 [80.5–93.1], limit 233.4 ms. Select-all chars 35863 / 35863 / 35863 vs 35863 / 35863 / 35863.
```

**Overall FAIL** (4/6 items passed).

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay. The lab harness ran from clean `main` at `1ca7216` and its entire harness tree matched the first acceptance's `ca05c88`. The two unpacked extensions matched their commits byte for byte. Main `ca05c88` used 120 px and fix `9842bdf` used 34 px. The CSS declaration was the sole difference. The extension runs enabled rail and bookmarks. Native ran once with an empty `EXT`.

One lab and perf lock covered all replays. Each stage paired main and fix in this order across successive pairs: main first, fix first, main first. Separate replays preserved each stage's starting state. Native had a 900-second wall timeout and extension runs had 600 seconds. The stock harness's own internal timeouts were unchanged. [Commands and output](commands.md)

## Reader and timing

Height is the last turn just before the jump to the end, matching the first acceptance. The veil count is immediately before completion. Stream blocking sums the full blocking duration of LoAFs that start before `in_progress` disappears, including the completion-crossing frame. The completion frame's duration and blocking are shown separately.

| Run | Exit | Height px | Scroll height px | Blocks | Held | Veiled | Effective | None rendered | Completion ms | Completion blocking ms | Stream blocking ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | 1 | 36519.3 | 46857 | 612 | 0 | 0 | no | no | 1347.2 | 1296.2 | 76430.6 |
| [main-reader-1](main-reader-1.log) | 0 | 84755.8 | 95126 | 612 | 567 | 567 | yes | yes | 655.7 | 604.4 | 30307.5 |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 35993.8 | 46364 | 612 | 567 | 567 | yes | yes | 586.3 | 535.2 | 28915.1 |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 35993.8 | 46364 | 612 | 567 | 567 | yes | yes | 557.6 | 505.9 | 28835.4 |
| [main-reader-2](main-reader-2.log) | 0 | 84755.8 | 95126 | 612 | 567 | 564 | yes | yes | 547.7 | 496.9 | 28090.3 |
| [main-reader-3](main-reader-3.log) | 0 | 84755.8 | 95126 | 612 | 567 | 567 | yes | yes | 601.9 | 551.1 | 27874.6 |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 35976.1 | 46346 | 612 | 561 | 567 | yes | yes | 584.7 | 533.9 | 28824 |

All gaps are fix minus main in milliseconds. Pair differences are ordered by pair number. A dash means a group or complete pair was unavailable. Load filtering is a sensitivity check.

| Measure | All gap | Pairs 1 / 2 / 3 | Stream-unflagged gap | Stream-unflagged complete pairs | Whole-run-unflagged gap | Whole-run-unflagged complete pairs |
| --- | --- | --- | --- | --- | --- | --- |
| Completion frame | -17.2 | pair 1: -69.40 / pair 2: +9.90 / pair 3: -17.20 | -30.75 | pair 3: -17.20 | — | — |
| Stream blocking | 745.1 | pair 1: -1392.40 / pair 2: +745.10 / pair 3: +949.40 | 955.1 | pair 3: +949.40 | — | — |
| Supplemental completion blocking | -17.2 | pair 1: -69.20 / pair 2: +9.00 / pair 3: -17.20 | -31.2 | pair 3: -17.20 | — | — |

Unflagged reader samples, main / fix / native, stream 1 / 2 / 1, whole invocation 0 / 0 / 0.

Against the first acceptance, median stream blocking was 17.27× on main, 15.18× on the fix and 7.25× on native. The historical medians were 1,626.7 ms, 1,899.8 ms and 10,536.7 ms respectively. [First acceptance](../report.md)

## Scrollbar drag

Direct drag started after the replay and the jump to the end, before any wheel sweep. Backward px sum drawn motion against the drag direction. Thumb gaps use the measured track. The after-wheel reader drag follows both wheel sweeps.

### Direct

| Run | Held at press / release | Drawn samples | Backward frames | Backward px | Largest step px | Max gap px |
| --- | --- | --- | --- | --- | --- | --- |
| [main-drag-1](main-drag-1.log) | 526 / 396 | 274 | 59 | 11671.3 | 379.6 | 9538.1 |
| [fixed34-drag-1](fixed34-drag-1.log) | 517 / 369 | 305 | 31 | 817.9 | 51 | 127.2 |
| [fixed34-drag-2](fixed34-drag-2.log) | 517 / 369 | 302 | 33 | 950.9 | 48.1 | 127.2 |
| [main-drag-2](main-drag-2.log) | 522 / 394 | 287 | 54 | 10080.8 | 381.6 | 9341 |
| [main-drag-3](main-drag-3.log) | 526 / 397 | 280 | 61 | 11420.6 | 381.6 | 9545.5 |
| [fixed34-drag-3](fixed34-drag-3.log) | 517 / 369 | 316 | 33 | 898 | 48.1 | 186 |

| Metric | Main | Fix | Native |
| --- | --- | --- | --- |
| backward drawn frames | 59 [54–61] | 33 [31–33] | — |
| backward px | 11420.6 [10080.8–11671.3] | 898 [817.9–950.9] | — |
| max thumb gap px | 9538.1 [9341–9545.5] | 127.2 [127.2–186] | — |

### After wheel

| Run | Held at press / release | Drawn samples | Backward frames | Backward px | Largest step px | Max gap px |
| --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | — / — | 189 | 0 | 0 | 0 | 0.8 |
| [main-reader-1](main-reader-1.log) | — / — | 357 | 0 | 0 | 0 | 1.8 |
| [fixed34-reader-1](fixed34-reader-1.log) | — / — | 390 | 0 | 0 | 0 | 0.7 |
| [fixed34-reader-2](fixed34-reader-2.log) | — / — | 410 | 0 | 0 | 0 | 0.8 |
| [main-reader-2](main-reader-2.log) | — / — | 322 | 0 | 0 | 0 | 1.8 |
| [main-reader-3](main-reader-3.log) | — / — | 339 | 0 | 0 | 0 | 1.8 |
| [fixed34-reader-3](fixed34-reader-3.log) | — / — | 370 | 0 | 0 | 0 | 0.7 |

| Metric | Main | Fix | Native |
| --- | --- | --- | --- |
| backward drawn frames | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| backward px | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| max thumb gap px | 1.8 [1.8–1.8] | 0.7 [0.7–0.8] | 0.8 [0.8–0.8] |

| Main | Fix |
| --- | --- |
| ![Before](before.gif) | ![After](after.gif) |

The first direct pair was recorded. Both GIFs show the same 200 px upward drag. The crop preserves the scrollbar and reduces the answer strip to one luminance value per row, then stretches those values into horizontal bands. The browser chrome and sidebar are outside the crop. Sample frames were inspected before the GIFs were encoded.

## C2 jump

Blank frames and time use the longest contiguous veiled, skipped or opacity-zero interval. Drawn jumps use the post-draw anchor. End error is the absolute distance in blocks from the aimed index.

| Run | Target | Centre at end | End error | Blank frames | Blank ms | Drawn jumps >4 px | Max post-draw move px |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [main-jump-1](main-jump-1.log) | 306 | 322 | 16 | 3 | 245.3 | 1 | 724.3 |
| [fixed34-jump-1](fixed34-jump-1.log) | 306 | 301 | 5 | 2 | 307.5 | 1 | 487 |
| [fixed34-jump-2](fixed34-jump-2.log) | 306 | 301 | 5 | 2 | 310.7 | 1 | 487 |
| [main-jump-2](main-jump-2.log) | 306 | 322 | 16 | 3 | 243.6 | 1 | 724.3 |
| [main-jump-3](main-jump-3.log) | 306 | 322 | 16 | 3 | 275.4 | 1 | 724.3 |
| [fixed34-jump-3](fixed34-jump-3.log) | 306 | 301 | 5 | 2 | 290.7 | 1 | 487 |

## D find

| Run | Find call times ms | Matching selections | Select-all chars |
| --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 97.4 / 82.3 / 82.2 | 3 | 35863 |
| [fixed34-find-1](fixed34-find-1.log) | 90.2 / 80.9 / 84 | 3 | 35863 |
| [fixed34-find-2](fixed34-find-2.log) | 93.1 / 80.5 / 83.3 | 3 | 35863 |
| [main-find-2](main-find-2.log) | 89.8 / 84.9 / 82.4 | 3 | 35863 |
| [main-find-3](main-find-3.log) | 91.1 / 83.4 / 83.4 | 3 | 35863 |
| [fixed34-find-3](fixed34-find-3.log) | 92.6 / 81.8 / 82.6 | 3 | 35863 |

## ChatGPT assets

Every shared asset ID kept the same filename hash. LoAF attribution varied in which IDs it exposed.

Hashes are from ChatGPT script attribution in pre-completion LoAFs, using the baseline check's method. A dash means the asset ID was absent from that run's attribution. This identifies observed scripts only.

| Run | 344106 | 403331 | 405789 | 425075 | 841255 | 878089 | 903884 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Prior baseline check main | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | 4554b95553 | f651e584c6 |
| Prior baseline check native | d6c464252a | 40d111fdca | c3fb1282ac | 12c7062a66 | 041551f0b7 | 4554b95553 | f651e584c6 |
| [native-reader-1](native-reader-1.log) | d6c464252a | 40d111fdca | c3fb1282ac | 12c7062a66 | 041551f0b7 | 4554b95553 | f651e584c6 |
| [main-reader-1](main-reader-1.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-reader-1](fixed34-reader-1.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-jump-1](main-jump-1.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-jump-1](fixed34-jump-1.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-find-1](main-find-1.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-find-1](fixed34-find-1.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-reader-2](fixed34-reader-2.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-reader-2](main-reader-2.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-jump-2](fixed34-jump-2.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-jump-2](main-jump-2.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-find-2](fixed34-find-2.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-find-2](main-find-2.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-reader-3](main-reader-3.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-reader-3](fixed34-reader-3.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-jump-3](main-jump-3.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-jump-3](fixed34-jump-3.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-find-3](main-find-3.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-find-3](fixed34-find-3.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-drag-1](main-drag-1.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-drag-1](fixed34-drag-1.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-drag-2](fixed34-drag-2.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-drag-2](main-drag-2.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [main-drag-3](main-drag-3.log) | d6c464252a | — | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |
| [fixed34-drag-3](fixed34-drag-3.log) | d6c464252a | 40d111fdca | c3fb1282ac | — | 041551f0b7 | — | f651e584c6 |

## Host load

Idle baseline (19 samples), host busy 2.3 / 9.5 / 9.6%, outside CPU 20.0 / 39.0 / 47.0% of one core, one-minute load 0.3 / 0.6 / 0.6. Three-value cells are median / p95 / max.

The existing stream-cause sampler ran in a separate process, once per second through cleanup. A flag takes 75% of a core in one outside process, 100% in aggregate, or three consecutive samples at 50% in aggregate. The stock harness has no page-clock UTC for Enter, so the stream window uses the timestamped LoAF report minus its observation length, bounded below by the hook PASS. Samples intersecting that estimated interval contribute to the stream cut. The whole-invocation cut also captures setup, interactions and reload.

| Run | Estimated Enter UTC | Stream samples | Stream busy % | Whole busy % | Stream 1-min load | Stream outside % core | Whole outside % core | Flagged seconds stream / whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | 2026-12-07T01:55:57.376+00:00 | 109 | 12.3 / 22.4 / 35.7 | 11.0 / 24.1 / 44.0 | 1.8 / 2.2 / 2.2 | 12.0 / 44.0 / 85.0 | 11.0 / 44.0 / 124.0 | 0 / 2 |
| [main-reader-1](main-reader-1.log) | 2026-12-07T02:02:33.654+00:00 | 106 | 16.1 / 24.6 / 46.0 | 13.7 / 28.0 / 46.0 | 1.6 / 2.0 / 2.2 | 35.0 / 121.0 / 162.0 | 22.0 / 114.0 / 162.0 | 41 / 84 |
| [fixed34-reader-1](fixed34-reader-1.log) | 2026-12-07T02:07:13.635+00:00 | 106 | 9.6 / 18.1 / 24.4 | 10.6 / 23.6 / 54.1 | 1.6 / 2.3 / 2.5 | 11.0 / 29.0 / 98.0 | 11.0 / 53.0 / 113.0 | 1 / 3 |
| [main-jump-1](main-jump-1.log) | 2026-12-07T02:12:02.252+00:00 | 107 | 10.2 / 18.0 / 31.9 | 10.2 / 25.3 / 54.3 | 1.0 / 1.4 / 1.5 | 9.0 / 38.0 / 97.0 | 10.0 / 40.0 / 97.0 | 0 / 3 |
| [fixed34-jump-1](fixed34-jump-1.log) | 2026-12-07T02:15:37.257+00:00 | 107 | 10.3 / 20.9 / 26.4 | 10.1 / 24.3 / 43.2 | 1.9 / 2.4 / 2.4 | 10.0 / 36.0 / 79.0 | 10.0 / 32.0 / 79.0 | 0 / 0 |
| [main-find-1](main-find-1.log) | 2026-12-07T02:19:19.167+00:00 | 107 | 10.4 / 19.0 / 25.8 | 10.1 / 24.0 / 56.8 | 1.4 / 2.0 / 2.1 | 10.0 / 43.0 / 93.0 | 11.0 / 47.0 / 94.0 | 1 / 2 |
| [fixed34-find-1](fixed34-find-1.log) | 2026-12-07T02:23:01.014+00:00 | 107 | 10.9 / 17.6 / 27.5 | 10.5 / 27.0 / 42.2 | 1.6 / 2.1 / 2.2 | 11.0 / 48.0 / 94.0 | 11.0 / 87.0 / 198.0 | 0 / 9 |
| [fixed34-reader-2](fixed34-reader-2.log) | 2026-12-07T02:26:27.196+00:00 | 107 | 9.8 / 18.8 / 26.6 | 10.7 / 26.6 / 50.6 | 1.1 / 1.4 / 1.5 | 10.0 / 31.0 / 69.0 | 11.0 / 50.0 / 216.0 | 0 / 4 |
| [main-reader-2](main-reader-2.log) | 2026-12-07T02:31:07.454+00:00 | 107 | 9.7 / 15.2 / 31.1 | 11.5 / 29.6 / 94.4 | 0.9 / 1.1 / 1.1 | 12.0 / 32.0 / 109.0 | 14.0 / 117.0 / 917.6 | 1 / 24 |
| [fixed34-jump-2](fixed34-jump-2.log) | 2026-12-07T02:36:02.976+00:00 | 107 | 11.0 / 17.6 / 26.5 | 11.0 / 78.8 / 98.6 | 2.4 / 3.4 / 3.5 | 12.0 / 63.0 / 113.0 | 12.0 / 751.5 / 936.1 | 6 / 19 |
| [main-jump-2](main-jump-2.log) | 2026-12-07T02:39:39.072+00:00 | 107 | 10.3 / 16.5 / 34.2 | 10.5 / 29.8 / 48.7 | 1.5 / 2.1 / 2.3 | 11.0 / 33.0 / 95.0 | 14.0 / 76.0 / 131.0 | 1 / 34 |
| [fixed34-find-2](fixed34-find-2.log) | 2026-12-07T02:43:22.772+00:00 | 107 | 11.1 / 18.5 / 31.4 | 11.6 / 28.1 / 60.6 | 1.6 / 1.7 / 1.7 | 13.0 / 78.0 / 95.0 | 15.0 / 100.0 / 216.0 | 11 / 72 |
| [main-find-2](main-find-2.log) | 2026-12-07T02:47:04.315+00:00 | 107 | 10.7 / 17.6 / 27.9 | 10.5 / 24.5 / 56.5 | 1.4 / 1.7 / 1.7 | 11.0 / 33.0 / 86.0 | 11.0 / 34.0 / 86.0 | 0 / 0 |
| [main-reader-3](main-reader-3.log) | 2026-12-07T02:50:32.046+00:00 | 107 | 9.8 / 16.0 / 25.5 | 10.5 / 24.9 / 51.3 | 1.0 / 1.1 / 1.1 | 11.0 / 33.0 / 83.0 | 12.0 / 45.0 / 265.0 | 0 / 2 |
| [fixed34-reader-3](fixed34-reader-3.log) | 2026-12-07T02:55:08.453+00:00 | 107 | 10.0 / 19.1 / 28.8 | 10.6 / 23.2 / 54.4 | 1.3 / 1.7 / 1.8 | 13.0 / 47.0 / 77.0 | 11.0 / 47.0 / 118.0 | 0 / 2 |
| [main-jump-3](main-jump-3.log) | 2026-12-07T02:59:57.370+00:00 | 107 | 10.2 / 18.4 / 32.3 | 10.5 / 25.3 / 48.1 | 1.0 / 1.4 / 1.4 | 11.0 / 31.0 / 79.0 | 11.0 / 37.0 / 79.0 | 0 / 0 |
| [fixed34-jump-3](fixed34-jump-3.log) | 2026-12-07T03:03:32.635+00:00 | 107 | 10.0 / 19.2 / 27.8 | 10.2 / 24.8 / 46.9 | 0.8 / 1.1 / 1.1 | 10.0 / 33.0 / 86.0 | 10.0 / 38.0 / 120.0 | 0 / 2 |
| [main-find-3](main-find-3.log) | 2026-12-07T03:07:14.098+00:00 | 107 | 10.5 / 19.5 / 29.2 | 10.3 / 26.1 / 41.9 | 2.2 / 2.9 / 3.0 | 11.0 / 33.0 / 93.0 | 11.0 / 34.0 / 93.0 | 1 / 1 |
| [fixed34-find-3](fixed34-find-3.log) | 2026-12-07T03:10:55.874+00:00 | 107 | 10.4 / 15.3 / 29.2 | 10.3 / 26.7 / 50.8 | 1.3 / 1.5 / 1.6 | 10.0 / 28.0 / 80.0 | 10.0 / 34.0 / 125.0 | 0 / 1 |
| [main-drag-1](main-drag-1.log) | 2026-12-07T03:14:21.132+00:00 | 107 | 9.7 / 20.7 / 26.9 | 10.6 / 24.4 / 47.2 | 1.1 / 1.2 / 1.3 | 10.0 / 44.0 / 84.0 | 10.0 / 38.0 / 84.0 | 0 / 0 |
| [fixed34-drag-1](fixed34-drag-1.log) | 2026-12-07T03:18:54.580+00:00 | 106 | 9.6 / 18.4 / 27.7 | 10.4 / 23.9 / 57.1 | 1.2 / 1.6 / 1.6 | 10.5 / 26.0 / 80.0 | 10.0 / 35.0 / 141.0 | 0 / 1 |
| [fixed34-drag-2](fixed34-drag-2.log) | 2026-12-07T03:23:23.869+00:00 | 106 | 10.1 / 18.5 / 28.3 | 10.4 / 24.7 / 51.7 | 1.2 / 1.4 / 1.4 | 11.0 / 35.0 / 141.0 | 11.0 / 36.0 / 141.0 | 1 / 3 |
| [main-drag-2](main-drag-2.log) | 2026-12-07T03:27:52.517+00:00 | 106 | 10.7 / 20.4 / 28.4 | 10.8 / 23.8 / 42.1 | 1.8 / 2.0 / 2.1 | 11.5 / 54.0 / 107.0 | 12.0 / 54.0 / 107.0 | 2 / 4 |
| [main-drag-3](main-drag-3.log) | 2026-12-07T03:32:23.186+00:00 | 107 | 10.0 / 18.1 / 22.2 | 10.8 / 23.4 / 49.1 | 1.4 / 1.6 / 1.6 | 13.0 / 44.0 / 68.0 | 12.0 / 44.0 / 123.0 | 0 / 4 |
| [fixed34-drag-3](fixed34-drag-3.log) | 2026-12-07T03:36:54.242+00:00 | 107 | 9.6 / 19.2 / 29.2 | 10.4 / 23.8 / 49.6 | 1.3 / 1.6 / 1.8 | 11.0 / 47.0 / 99.0 | 11.0 / 46.0 / 99.0 | 0 / 0 |

| Run | Window | Flagged samples | Peak UTC | Peak outside % core | Top processes at peak % of core |
| --- | --- | --- | --- | --- | --- |
| native-reader-1 | outside stream | 2 | 2026-12-07T01:58:34.490+00:00 | 124 | chrome 81, node-MainThread 16, node-MainThread 8 |
| main-reader-1 | stream | 41 | 2026-12-07T02:03:37.490+00:00 | 162 | python3 92, chrome 52, plymouthd 4 |
| main-reader-1 | outside stream | 43 | 2026-12-07T02:04:50.490+00:00 | 138 | python3 91, node-MainThread 19, node-MainThread 9 |
| fixed34-reader-1 | stream | 1 | 2026-12-07T02:08:06.491+00:00 | 98 | node-MainThread 76, node-MainThread 6, plymouthd 3 |
| fixed34-reader-1 | outside stream | 2 | 2026-12-07T02:11:06.490+00:00 | 113 | node-MainThread 91, node-MainThread 8, plymouthd 4 |
| main-jump-1 | outside stream | 3 | 2026-12-07T02:11:10.490+00:00 | 81 | 2.1.337 56, chrome 7, plymouthd 4 |
| main-find-1 | stream | 1 | 2026-12-07T02:19:56.490+00:00 | 93 | chrome 86, plymouthd 3, redis-server 1 |
| main-find-1 | outside stream | 1 | 2026-12-07T02:18:18.490+00:00 | 94 | chrome 76, node-MainThread 5, plymouthd 4 |
| fixed34-find-1 | outside stream | 9 | 2026-12-07T02:22:00.490+00:00 | 198 | chrome 70, chrome 52, chrome 22 |
| fixed34-reader-2 | outside stream | 4 | 2026-12-07T02:29:18.490+00:00 | 216 | node-MainThread 81, npm_exec_exa-mc 60, python 45 |
| main-reader-2 | stream | 1 | 2026-12-07T02:32:02.490+00:00 | 109 | node-MainThread 58, 1panel-agent 27, node-MainThread 7 |
| main-reader-2 | outside stream | 23 | 2026-12-07T02:35:00.491+00:00 | 917.6 | python 102.9, python 102.9, python 101.9 |
| fixed34-jump-2 | stream | 6 | 2026-12-07T02:36:09.490+00:00 | 113 | pip 97, plymouthd 4, node-MainThread 2 |
| fixed34-jump-2 | outside stream | 13 | 2026-12-07T02:35:06.493+00:00 | 936.1 | python 105.8, python 103.8, python 100.8 |
| main-jump-2 | stream | 1 | 2026-12-07T02:39:49.490+00:00 | 95 | node-MainThread 82, node-MainThread 4, plymouthd 3 |
| main-jump-2 | outside stream | 33 | 2026-12-07T02:39:08.490+00:00 | 131 | chrome 85, next-server__v1 22, docker-proxy 6 |
| fixed34-find-2 | stream | 11 | 2026-12-07T02:43:24.490+00:00 | 95 | cli-proxy-api 67, tailscaled 19, plymouthd 4 |
| fixed34-find-2 | outside stream | 61 | 2026-12-07T02:42:32.490+00:00 | 216 | node-MainThread 105, cli-proxy-api 68, tailscaled 13 |
| main-reader-3 | outside stream | 2 | 2026-12-07T02:50:11.490+00:00 | 265 | node-MainThread 119, node-MainThread 102, tailscaled 31 |
| fixed34-reader-3 | outside stream | 2 | 2026-12-07T02:58:44.490+00:00 | 118 | node-MainThread 71, cli-proxy-api 20, codex 7 |
| fixed34-jump-3 | outside stream | 2 | 2026-12-07T03:02:54.490+00:00 | 120 | node-MainThread 57, chrome 44, plymouthd 4 |
| main-find-3 | stream | 1 | 2026-12-07T03:07:26.490+00:00 | 92 | chrome 82, plymouthd 3, java 2 |
| fixed34-find-3 | outside stream | 1 | 2026-12-07T03:12:51.490+00:00 | 125 | chrome 80, node-MainThread 20, cli-proxy-api 7 |
| fixed34-drag-1 | outside stream | 1 | 2026-12-07T03:22:12.490+00:00 | 141 | node-MainThread 93, cli-proxy-api 24, codex 5 |
| fixed34-drag-2 | stream | 1 | 2026-12-07T03:23:47.490+00:00 | 141 | node-MainThread 109, node-MainThread 10, plymouthd 4 |
| fixed34-drag-2 | outside stream | 2 | 2026-12-07T03:26:46.490+00:00 | 124 | chrome-headless 64, chrome-headless 18, chrome-headless 13 |
| main-drag-2 | stream | 2 | 2026-12-07T03:28:00.490+00:00 | 107 | node-MainThread 67, chrome 10, node-MainThread 4 |
| main-drag-2 | outside stream | 2 | 2026-12-07T03:27:20.490+00:00 | 99 | chrome 89, plymouthd 3, systemd 1 |
| main-drag-3 | outside stream | 4 | 2026-12-07T03:34:45.490+00:00 | 123 | node-MainThread 108, MainThread 5, plymouthd 4 |

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 25/25 attempts.

| Run | Exit | Guard-blocked non-GET | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | 1 | 8 | 0 | 5 | 5 | yes |
| [main-reader-1](main-reader-1.log) | 0 | 13 | 0 | 5 | 5 | yes |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 7 | 0 | 5 | 5 | yes |
| [main-jump-1](main-jump-1.log) | 0 | 6 | 0 | 5 | 5 | yes |
| [fixed34-jump-1](fixed34-jump-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-find-1](main-find-1.log) | 0 | 11 | 0 | 5 | 5 | yes |
| [fixed34-find-1](fixed34-find-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-reader-2](main-reader-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-jump-2](fixed34-jump-2.log) | 0 | 5 | 0 | 5 | 5 | yes |
| [main-jump-2](main-jump-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-find-2](fixed34-find-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-find-2](main-find-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-reader-3](main-reader-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-jump-3](main-jump-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-jump-3](fixed34-jump-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-find-3](main-find-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-find-3](fixed34-find-3.log) | 0 | 6 | 0 | 5 | 5 | yes |
| [main-drag-1](main-drag-1.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-drag-1](fixed34-drag-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-drag-2](fixed34-drag-2.log) | 0 | 7 | 0 | 5 | 5 | yes |
| [main-drag-2](main-drag-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-drag-3](main-drag-3.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-drag-3](fixed34-drag-3.log) | 0 | 12 | 0 | 5 | 5 | yes |

## Deviations

- [native-reader-1](native-reader-1.log) exited 1. Harness failures were veil-none-rendered. The local replay, guard and server reload checks passed.
- The after-wheel drag had zero backward drawn frames. The drag gate uses the direct-drag medians.
- Recording ran only for the first direct pair, with the same X11 crop and row-averaging treatment as the first acceptance. Those replays are included in the direct-drag medians.
- The existing sampler was reused with stock output timestamps for stream alignment. The stock harness ran without the prior visibility instrumentation.

## What was not established

- One native reference, one fixture, one Chromium profile and one viewport leave other answers, chat lengths, platforms and overlay scrollbar behavior untested.
- LoAF source attribution provides a partial view of the frontend, and the stream window uses an estimated wall-clock alignment. The cause of the absolute blocking shift across sessions remains unresolved.
- Sampled host load cannot observe every transient process or scheduling effect. Three pairs characterize repeat spread for this session.
