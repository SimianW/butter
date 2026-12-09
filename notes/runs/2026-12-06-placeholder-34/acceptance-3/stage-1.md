# Acceptance-3 stage 1 · Reader runs on the merged builds (#131)

The verdicts give the main and fixed build medians [min–max]. The height verdict uses the 36,519.3 px native height measured in [acceptance-2](../acceptance-2/report.md). Stage 3 will measure native again. Item 2 requires equal veiled medians. Item 3 compares each absolute timing gap with the larger observed within-build range.

```text
PASS 1. Completion height px 84222.1 [84222.1–84687.8] vs 35976.1 [35976.1–36003.8] vs 36519.3 (acceptance-2 native). Fix deviations from native % -1.49 / -1.49 / -1.41. Limit ±10%.
FAIL 2. Veiled 563 [563–565] vs 567 [565–567]. Both veil checks passed in 3/3 main and 3/3 fix.
PASS 3. Completion frame ms 611.1 [578.4–720.9] vs 585 [574.6–588.2], signed gap -26.1, limit 142.5. Stream blocking ms 28827.7 [28471.4–29280.9] vs 29124.3 [28122–29626.2], signed gap 296.6, limit 1504.2. Completion frame stream-unflagged gap — ms, pair differences pair 1: -26.10 / pair 2: +9.80 / pair 3: -146.30 ms. Stream blocking stream-unflagged gap — ms, pair differences pair 1: +345.30 / pair 2: -705.70 / pair 3: +652.90 ms.
```

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay. Before the lock wait, the shared checkout was clean on `main` at `1ca7216`. It fast-forwarded to `ae57350` while the lock request was waiting. The post-run `lab/harness` diff against `1ca7216` was empty, and all replays used the pinned extension archives. The two unpacked extension trees matched their commits byte for byte. Main `1ca7216` used a 120 px placeholder and fix `493c2f5` used 34 px. Both included #214 and #215. The other extension differences were comments. [Commands and output](commands.md)

One lab and performance lock covered all six slots. Across the three pairs, main ran first, then fix first, then main first. Each replay used rail, bookmarks, the heights/wheel/drag reader and the veil probe, with a 600-second timeout subject to the stage budget.

## Reader and timing

Height is the last turn just before the jump to the end, matching the first acceptance. The veil count is immediately before completion. Stream blocking sums the full blocking duration of LoAFs that start before `in_progress` disappears, including the completion-crossing frame. The completion frame's duration and blocking are shown separately.

| Run | Exit | Height px | Scroll height px | Blocks | Held | Veiled | Effective | None rendered | Completion ms | Completion blocking ms | Stream blocking ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 0 | 84222.1 | 94592 | 612 | 561 | 565 | yes | yes | 611.1 | 560.2 | 29280.9 |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 35976.1 | 46346 | 612 | 561 | 567 | yes | yes | 585 | 533.5 | 29626.2 |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 35976.1 | 46346 | 612 | 561 | 567 | yes | yes | 588.2 | 537.1 | 28122 |
| [main-reader-2](main-reader-2.log) | 0 | 84222.1 | 94592 | 612 | 561 | 563 | yes | yes | 578.4 | 527.3 | 28827.7 |
| [main-reader-3](main-reader-3.log) | 0 | 84687.8 | 95058 | 612 | 566 | 563 | yes | yes | 720.9 | 669.2 | 28471.4 |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 36003.8 | 46374 | 612 | 565 | 565 | yes | yes | 574.6 | 522.6 | 29124.3 |

All gaps are fix minus main in milliseconds. Pair differences are ordered by pair number. A dash means a group or complete pair was unavailable. Load filtering is a sensitivity check.

| Measure | All gap | Pairs 1 / 2 / 3 | Stream-unflagged gap | Stream-unflagged complete pairs | Whole-run-unflagged gap | Whole-run-unflagged complete pairs |
| --- | --- | --- | --- | --- | --- | --- |
| Completion frame | -26.1 | pair 1: -26.10 / pair 2: +9.80 / pair 3: -146.30 | — | — | — | — |
| Stream blocking | 296.6 | pair 1: +345.30 / pair 2: -705.70 / pair 3: +652.90 | — | — | — | — |
| Supplemental completion blocking | -26.7 | pair 1: -26.70 / pair 2: +9.80 / pair 3: -146.60 | — | — | — | — |

Unflagged reader samples, main / fix, stream 1 / 0, whole invocation 1 / 0.

## Comparison with acceptance-2

| Median | Acceptance-2 main | Stage 1 main | Acceptance-2 fix | Stage 1 fix |
| --- | --- | --- | --- | --- |
| Height px | 84755.8 | 84222.1 | 35993.8 | 35976.1 |
| Veiled blocks | 567 | 563 | 567 | 567 |
| Completion frame ms | 601.9 | 611.1 | 584.7 | 585 |
| Stream blocking ms | 28090.3 | 28827.7 | 28835.4 | 29124.3 |

ChatGPT asset hashes in the pre-completion LoAF attribution changed between sessions. The timing comparison spans both the extension updates and a different ChatGPT frontend.

| Observed asset ID | Acceptance-2 reader runs | Stage 1 reader runs |
| --- | --- | --- |
| 344106 | d6c464252a | 9e040365ad |
| 403331 | 40d111fdca | 8ad761dd54 |
| 841255 | 041551f0b7 | 9579bb1c33 |

## Host load

Idle baseline (19 samples), host busy 2.9 / 13.4 / 15.6%, outside CPU 25.0 / 83.0 / 104.0% of one core, one-minute load 1.5 / 1.6 / 1.6. Three-value cells are median / p95 / max.

The existing stream-cause sampler ran in a separate process, once per second through cleanup. A flag takes 75% of a core in one outside process, 100% in aggregate, or three consecutive samples at 50% in aggregate. The stream window estimates Enter UTC from the timestamped LoAF report minus its observation length, bounded below by the hook PASS. Samples intersecting that estimated interval contribute to the stream cut. The whole-invocation cut also captures setup, interactions and reload.

| Run | Estimated Enter UTC | Stream samples | Stream busy % | Whole busy % | Stream 1-min load | Stream outside % core | Whole outside % core | Flagged seconds stream / whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 2026-12-09T00:08:14.956+00:00 | 106 | 11.1 / 20.8 / 33.1 | 11.3 / 24.0 / 54.4 | 2.4 / 2.7 / 2.7 | 19.5 / 43.0 / 92.0 | 18.0 / 52.0 / 92.0 | 0 / 0 |
| [fixed34-reader-1](fixed34-reader-1.log) | 2026-12-09T00:12:46.276+00:00 | 107 | 12.4 / 21.1 / 28.8 | 12.2 / 29.9 / 93.8 | 2.3 / 3.2 / 3.3 | 22.0 / 127.0 / 230.0 | 20.0 / 135.0 / 448.0 | 22 / 41 |
| [fixed34-reader-2](fixed34-reader-2.log) | 2026-12-09T00:17:17.588+00:00 | 107 | 10.3 / 16.5 / 23.1 | 10.8 / 24.2 / 47.8 | 1.7 / 1.9 / 2.0 | 12.0 / 45.0 / 104.0 | 12.0 / 49.0 / 107.0 | 1 / 2 |
| [main-reader-2](main-reader-2.log) | 2026-12-09T00:21:48.412+00:00 | 107 | 11.3 / 21.6 / 25.8 | 11.2 / 23.8 / 57.5 | 1.4 / 1.6 / 1.8 | 15.0 / 82.0 / 156.0 | 13.5 / 66.0 / 156.0 | 3 / 5 |
| [main-reader-3](main-reader-3.log) | 2026-12-09T00:26:18.211+00:00 | 107 | 10.2 / 21.6 / 28.2 | 11.2 / 24.8 / 42.0 | 1.6 / 2.0 / 2.1 | 12.0 / 34.0 / 178.0 | 14.0 / 59.0 / 178.0 | 1 / 4 |
| [fixed34-reader-3](fixed34-reader-3.log) | 2026-12-09T00:30:49.423+00:00 | 107 | 11.5 / 26.3 / 32.4 | 11.4 / 27.2 / 53.9 | 1.2 / 1.5 / 1.5 | 16.0 / 82.0 / 153.0 | 16.0 / 79.0 / 153.0 | 6 / 13 |

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 6/6 attempts.

| Run | Exit | Guard-blocked non-GET | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-reader-2](main-reader-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-reader-3](main-reader-3.log) | 0 | 8 | 0 | 5 | 5 | yes |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 7 | 0 | 5 | 5 | yes |
