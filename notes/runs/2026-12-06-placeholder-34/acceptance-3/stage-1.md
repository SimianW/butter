# Acceptance-3 stage 1 · Reader runs on the merged builds (#131)

The verdicts give the main and fixed build medians [min–max]. The height verdict uses the 36,519.3 px native height measured in [acceptance-2](../acceptance-2/report.md). Stage 3 will measure native again. Item 2 requires both veil checks to pass in every run. The veiled and held counts describe each build. Item 3 compares each absolute timing gap with the larger observed within-build range.

```text
PASS 1. Completion height px 84222.1 [84222.1–84222.1] vs 35993.8 [35993.8–35993.8] vs 36519.3 (acceptance-2 native). Fix deviations from native % -1.44 / -1.44 / -1.44. Limit ±10%.
PASS 2. Veiled 565 [561–567] vs 565 [565–567]. Held 561 [561–561] vs 567 [567–567]. veil-effective 3/3 main and 3/3 fix; veil-none-rendered 3/3 main and 3/3 fix.
PASS 3. Completion frame ms 603.1 [579.2–644.3] vs 563.5 [561.1–583], signed gap -39.6, limit 65.1. Stream blocking ms 28878.8 [28618.2–29074] vs 28503.4 [28024.5–28982.3], signed gap -375.4, limit 957.8. Completion frame stream-unflagged gap — ms, pair differences pair 1: -61.30 / pair 2: -42.00 / pair 3: -15.70 ms. Stream blocking stream-unflagged gap — ms, pair differences pair 1: -375.40 / pair 2: -593.70 / pair 3: -91.70 ms.
```

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay. The shared checkout was clean on `main` at `07c2e31` after fetch and the fast-forward check. The `lab/harness` diff against `1ca7216` was empty. Both unpacked extension trees matched their pinned commits byte for byte. Main `07c2e31` used a 120 px placeholder and fix `1acf95e` used 34 px. Both included #216 and #230. The remaining extension differences were comments. [Commands and output](commands.md)

The merges of #216 and #230 superseded the first stage-1 run (main `1ca7216` vs fix `493c2f5`, commit `6bc1518`). Its medians were 84,222.1 vs 35,976.1 px for height, 563 vs 567 veiled blocks, 611.1 vs 585 ms for the completion frame, and 28,827.7 vs 29,124.3 ms for stream blocking.

One lab and performance lock covered all six slots. Across the three pairs, main ran first, then fix first, then main first. Each replay used rail, bookmarks, the heights/wheel/drag reader and the veil probe, with a 600-second timeout subject to the stage budget.

## Reader and timing

Height is the last turn just before the jump to the end, matching the first acceptance. The veil count is immediately before completion. Stream blocking sums the full blocking duration of LoAFs that start before `in_progress` disappears, including the completion-crossing frame. The completion frame's duration and blocking are shown separately.

| Run | Exit | Height px | Scroll height px | Blocks | Held | Veiled | Effective | None rendered | Completion ms | Completion blocking ms | Stream blocking ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 0 | 84222.1 | 94592 | 612 | 561 | 567 | yes | yes | 644.3 | 592 | 28878.8 |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 35993.8 | 46364 | 612 | 567 | 567 | yes | yes | 583 | 532.1 | 28503.4 |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 35993.8 | 46364 | 612 | 567 | 565 | yes | yes | 561.1 | 510.3 | 28024.5 |
| [main-reader-2](main-reader-2.log) | 0 | 84222.1 | 94592 | 612 | 561 | 561 | yes | yes | 603.1 | 551.7 | 28618.2 |
| [main-reader-3](main-reader-3.log) | 0 | 84222.1 | 94592 | 612 | 561 | 565 | yes | yes | 579.2 | 528.3 | 29074 |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 35993.8 | 46364 | 612 | 567 | 565 | yes | yes | 563.5 | 512.4 | 28982.3 |

All gaps are fix minus main in milliseconds. Pair differences are ordered by pair number. A dash means a group or complete pair was unavailable. Load filtering is a sensitivity check.

| Measure | All gap | Pairs 1 / 2 / 3 | Stream-unflagged gap | Stream-unflagged complete pairs | Whole-run-unflagged gap | Whole-run-unflagged complete pairs |
| --- | --- | --- | --- | --- | --- | --- |
| Completion frame | -39.6 | pair 1: -61.30 / pair 2: -42.00 / pair 3: -15.70 | — | — | — | — |
| Stream blocking | -375.4 | pair 1: -375.40 / pair 2: -593.70 / pair 3: -91.70 | — | — | — | — |
| Supplemental completion blocking | -39.3 | pair 1: -59.90 / pair 2: -41.40 / pair 3: -15.90 | — | — | — | — |

Unflagged reader samples, main / fix, stream 0 / 2, whole invocation 0 / 1.

## Comparison with acceptance-2

| Median | Acceptance-2 main | Stage 1 main | Acceptance-2 fix | Stage 1 fix |
| --- | --- | --- | --- | --- |
| Height px | 84755.8 | 84222.1 | 35993.8 | 35993.8 |
| Veiled blocks | 567 | 565 | 567 | 565 |
| Completion frame ms | 601.9 | 603.1 | 584.7 | 563.5 |
| Stream blocking ms | 28090.3 | 28878.8 | 28835.4 | 28503.4 |

ChatGPT asset hashes in the pre-completion LoAF attribution changed between sessions. The timing comparison spans both the extension updates and a different ChatGPT frontend.

| Observed asset ID | Acceptance-2 reader runs | Stage 1 reader runs |
| --- | --- | --- |
| 344106 | d6c464252a | 9e040365ad |
| 403331 | 40d111fdca | 8ad761dd54 |
| 841255 | 041551f0b7 | 9579bb1c33 |

## Host load

Idle baseline (19 samples), host busy 1.8 / 6.6 / 13.2%, outside CPU 13.0 / 38.0 / 54.0% of one core, one-minute load 0.2 / 0.2 / 0.2. Three-value cells are median / p95 / max.

The existing stream-cause sampler ran in a separate process, once per second through cleanup. A flag takes 75% of a core in one outside process, 100% in aggregate, or three consecutive samples at 50% in aggregate. The stream window estimates Enter UTC from the timestamped LoAF report minus its observation length, bounded below by the hook PASS. Samples intersecting that estimated interval contribute to the stream cut. The whole-invocation cut also captures setup, interactions and reload.

| Run | Estimated Enter UTC | Stream samples | Stream busy % | Whole busy % | Stream 1-min load | Stream outside % core | Whole outside % core | Flagged seconds stream / whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 2026-12-09T00:52:35.548+00:00 | 107 | 10.1 / 20.8 / 31.0 | 10.4 / 23.0 / 46.3 | 0.9 / 1.3 / 1.8 | 13.0 / 41.0 / 108.0 | 16.0 / 59.0 / 150.0 | 1 / 7 |
| [fixed34-reader-1](fixed34-reader-1.log) | 2026-12-09T00:57:58.767+00:00 | 107 | 10.1 / 16.0 / 25.9 | 10.5 / 23.6 / 43.8 | 1.8 / 2.0 / 2.3 | 10.0 / 33.0 / 60.0 | 11.0 / 44.0 / 86.0 | 0 / 0 |
| [fixed34-reader-2](fixed34-reader-2.log) | 2026-12-09T01:02:31.046+00:00 | 106 | 9.5 / 19.3 / 26.2 | 10.5 / 25.8 / 58.8 | 1.3 / 2.1 / 2.3 | 10.5 / 39.0 / 81.0 | 11.5 / 50.0 / 173.0 | 0 / 2 |
| [main-reader-2](main-reader-2.log) | 2026-12-09T01:07:02.915+00:00 | 107 | 10.5 / 20.3 / 31.2 | 11.1 / 25.5 / 54.8 | 1.4 / 1.7 / 1.8 | 11.0 / 56.0 / 124.0 | 12.0 / 60.0 / 126.0 | 2 / 4 |
| [main-reader-3](main-reader-3.log) | 2026-12-09T01:11:32.535+00:00 | 107 | 10.4 / 25.2 / 32.6 | 11.9 / 29.8 / 98.2 | 0.9 / 1.4 / 1.4 | 14.0 / 89.0 / 203.0 | 17.0 / 167.0 / 360.1 | 8 / 49 |
| [fixed34-reader-3](fixed34-reader-3.log) | 2026-12-09T01:16:10.101+00:00 | 106 | 11.7 / 22.1 / 35.7 | 10.9 / 27.8 / 54.0 | 1.6 / 2.1 / 2.2 | 19.0 / 71.0 / 110.0 | 15.0 / 70.0 / 220.0 | 5 / 9 |

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 6/6 attempts.

| Run | Exit | Guard-blocked non-GET (run JSON, through the reload; the log line prints before it) | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 0 | 8 | 0 | 5 | 5 | yes |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-reader-2](main-reader-2.log) | 0 | 13 | 0 | 5 | 5 | yes |
| [main-reader-3](main-reader-3.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
