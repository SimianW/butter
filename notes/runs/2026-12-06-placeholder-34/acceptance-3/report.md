# Live acceptance rerun of the 34 px placeholder on the combined build (#131)

The verdicts compare main, fix and native in that order where native was run. Values are medians [min–max].

```text
PASS 1. Completion height px 84222.1 [84222.1–84222.1] vs 35993.8 [35993.8–35993.8] vs 36519.3 [36519.3–36519.3]. Fix deviations from native % -1.44 / -1.44 / -1.44. Limit ±10%.
PASS 2. Veiled 565 [561–567] vs 565 [565–567]. Held 561 [561–561] vs 567 [567–567]. veil-effective 3/3 main and 3/3 fix; veil-none-rendered 3/3 main and 3/3 fix.
PASS 3. Completion frame ms 603.1 [579.2–644.3] vs 563.5 [561.1–583], signed gap -39.6, limit 65.1. Stream blocking ms 28878.8 [28618.2–29074] vs 28503.4 [28024.5–28982.3], signed gap -375.4, limit 957.8. Completion frame stream-unflagged gap — ms, pair differences pair 1: -61.30 / pair 2: -42.00 / pair 3: -15.70 ms. Stream blocking stream-unflagged gap — ms, pair differences pair 1: -375.40 / pair 2: -593.70 / pair 3: -91.70 ms.
FAIL 4. Direct drag, fix strictly under one-quarter of main. backward drawn frames 62 [59–62] vs 33 [31–34]. backward px 11614.4 [11595.2–11800.2] vs 888.4 [796.1–933.8]. max thumb gap px 9545.5 [9545.5–9646] vs 127.2 [127.2–186].
FAIL 5. C2 jump. blank frames 3 [3–3] vs 2 [2–2]. blank time ms 247.6 [229.7–331.8] vs 317.8 [301.6–363.8]. drawn jumps >4 px 1 [1–1] vs 1 [1–1]. end error blocks 16 [16–16] vs 5 [5–5].
PASS 6. D find ms 89.6 [81.6–152.6] vs 84.2 [81–94.9], limit 239.6 ms. Select-all chars 35863 / 35863 / 35863 vs 35863 / 35863 / 35863.
```

**Overall FAIL** (4/6 items passed).

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay. The clean lab checkout stayed on `main` at `07c2e31`. Its `lab/harness` diff against `1ca7216` was empty. Both unpacked extensions matched their commits byte for byte. Main `07c2e31` used 120 px and fix `1acf95e` used 34 px. Both included #214, #215, #216 and #230. The CSS declaration was the only extension difference outside comments. Extension runs enabled rail and bookmarks. Native used an empty `EXT`.

Acceptance-2's 25 replays exceed one lab delegate's budget, so the combined build ran in four lab and performance lock sessions. Within each stage, pairs ran main first, fix first, then main first. [Stage 1](stage-1.md) ran the reader, [stage 2](stage-2.md) ran direct drag, [stage 3](stage-3.md) ran C2 jumps with the native reader inserted before pair 3, and [stage 4](stage-4.md) ran D find. Each session sampled 20 seconds of idle host load. [Commands and output](commands.md)

The first stage-1 session on `1ca7216` and `493c2f5` is recorded at commit `6bc1518`. The stage-1 rerun after #216 and #230 supersedes that session.

## Reader and timing

Height is the last turn just before the jump to the end. The veil count is immediately before completion. Stream blocking sums the full blocking duration of LoAFs that start before `in_progress` disappears, including the completion-crossing frame. The completion frame's duration and blocking are shown separately. [Stage 1 reader runs](stage-1.md#reader-and-timing) · [Stage 3 native reader](stage-3.md#native-reader)

| Run | Exit | Height px | Scroll height px | Blocks | Held | Veiled | Effective | None rendered | Completion ms | Completion blocking ms | Stream blocking ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | 1 | 36519.3 | 46857 | 612 | 0 | 0 | no | no | 1641.9 | 1561.8 | 79289 |
| [main-reader-1](main-reader-1.log) | 0 | 84222.1 | 94592 | 612 | 561 | 567 | yes | yes | 644.3 | 592 | 28878.8 |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 35993.8 | 46364 | 612 | 567 | 567 | yes | yes | 583 | 532.1 | 28503.4 |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 35993.8 | 46364 | 612 | 567 | 565 | yes | yes | 561.1 | 510.3 | 28024.5 |
| [main-reader-2](main-reader-2.log) | 0 | 84222.1 | 94592 | 612 | 561 | 561 | yes | yes | 603.1 | 551.7 | 28618.2 |
| [main-reader-3](main-reader-3.log) | 0 | 84222.1 | 94592 | 612 | 561 | 565 | yes | yes | 579.2 | 528.3 | 29074 |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 35993.8 | 46364 | 612 | 567 | 565 | yes | yes | 563.5 | 512.4 | 28982.3 |

Gaps below are fix minus main in milliseconds. Pair differences are in pair order. A dash marks an unavailable group or complete pair. Load filtering is a sensitivity check. Stage 1 had 0 main and 2 fix stream-unflagged runs, and 0 main and 1 fix whole-invocation-unflagged runs.

| Measure | All gap | Pairs 1 / 2 / 3 | Stream-unflagged gap | Stream-unflagged complete pairs | Whole-run-unflagged gap | Whole-run-unflagged complete pairs |
| --- | --- | --- | --- | --- | --- | --- |
| Completion frame | -39.6 | pair 1: -61.30 / pair 2: -42.00 / pair 3: -15.70 | — | — | — | — |
| Stream blocking | -375.4 | pair 1: -375.40 / pair 2: -593.70 / pair 3: -91.70 | — | — | — | — |
| Supplemental completion blocking | -39.3 | pair 1: -59.90 / pair 2: -41.40 / pair 3: -15.90 | — | — | — | — |

## Scrollbar drag

Direct drag started after the replay and the jump to the end. The after-wheel drag followed both wheel sweeps. Backward px sum drawn motion against the drag direction. Thumb gaps use the measured track. [Stage 2 direct drag](stage-2.md#scrollbar-drag) · [Stage 1 reader runs](stage-1.md#reader-and-timing) · [Stage 3 native reader](stage-3.md#native-reader)

### Direct

| Run | Held at press / release | Drawn samples | Backward frames | Backward px | Largest step px | Max gap px |
| --- | --- | --- | --- | --- | --- | --- |
| [main-drag-1](main-drag-1.log) | 526 / 396 | 278 | 59 | 11614.4 | 379.6 | 9646 |
| [fixed34-drag-1](fixed34-drag-1.log) | 517 / 369 | 321 | 31 | 888.4 | 48.1 | 127.2 |
| [fixed34-drag-2](fixed34-drag-2.log) | 517 / 369 | 294 | 34 | 933.8 | 46 | 127.2 |
| [main-drag-2](main-drag-2.log) | 526 / 397 | 287 | 62 | 11595.2 | 381.6 | 9545.5 |
| [main-drag-3](main-drag-3.log) | 526 / 397 | 277 | 62 | 11800.2 | 381.6 | 9545.5 |
| [fixed34-drag-3](fixed34-drag-3.log) | 517 / 369 | 305 | 33 | 796.1 | 48.1 | 186 |

| Metric | Main | Fix | Native |
| --- | --- | --- | --- |
| backward drawn frames | 62 [59–62] | 33 [31–34] | — |
| backward px | 11614.4 [11595.2–11800.2] | 888.4 [796.1–933.8] | — |
| max thumb gap px | 9545.5 [9545.5–9646] | 127.2 [127.2–186] | — |

The fixed build was below one-quarter of main for backward distance and thumb gap. It was at 53.2% of main for backward drawn frames.

### After wheel

| Run | Held at press / release | Drawn samples | Backward frames | Backward px | Largest step px | Max gap px |
| --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | — / — | 188 | 0 | 0 | 0 | 0.8 |
| [main-reader-1](main-reader-1.log) | — / — | 368 | 0 | 0 | 0 | 0.7 |
| [fixed34-reader-1](fixed34-reader-1.log) | — / — | 399 | 0 | 0 | 0 | 0.7 |
| [fixed34-reader-2](fixed34-reader-2.log) | — / — | 364 | 0 | 0 | 0 | 0.7 |
| [main-reader-2](main-reader-2.log) | — / — | 362 | 0 | 0 | 0 | 1.8 |
| [main-reader-3](main-reader-3.log) | — / — | 348 | 0 | 0 | 0 | 1.8 |
| [fixed34-reader-3](fixed34-reader-3.log) | — / — | 390 | 0 | 0 | 0 | 0.7 |

| Metric | Main | Fix | Native |
| --- | --- | --- | --- |
| backward drawn frames | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| backward px | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| max thumb gap px | 1.8 [0.7–1.8] | 0.7 [0.7–0.7] | 0.8 [0.8–0.8] |

## C2 jump

Blank frames and time use the longest contiguous veiled, skipped or opacity-zero interval. Drawn jumps use the post-draw anchor. The jump is signed and runs the other way on the fix: every main run moved the anchor by −724.3 px and every fix run by +487 px, so #218's acceptance should check both directions, not only that the jump shrinks. End error is the absolute distance in blocks from the aimed index. [Stage 3 C2 jump](stage-3.md#c2-jump)

| Run | Target | Centre at end | End error | Blank frames | Blank ms | Drawn jumps >4 px | Max post-draw move px |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [main-jump-1](main-jump-1.log) | 306 | 322 | 16 | 3 | 247.6 | 1 | 724.3 |
| [fixed34-jump-1](fixed34-jump-1.log) | 306 | 301 | 5 | 2 | 317.8 | 1 | 487 |
| [fixed34-jump-2](fixed34-jump-2.log) | 306 | 301 | 5 | 2 | 363.8 | 1 | 487 |
| [main-jump-2](main-jump-2.log) | 306 | 322 | 16 | 3 | 229.7 | 1 | 724.3 |
| [main-jump-3](main-jump-3.log) | 306 | 322 | 16 | 3 | 331.8 | 1 | 724.3 |
| [fixed34-jump-3](fixed34-jump-3.log) | 306 | 301 | 5 | 2 | 301.6 | 1 | 487 |

The fix met the blank-frame and blank-time limits. It missed the limits of zero drawn jumps over 4 px and an end error of at most two blocks.

## D find

The gate pools the three find calls from each run and checks that Select All returned the same character count across the six replays. It measures `window.find` finding and selecting the target, and `selectAllChildren` on the last turn; it does not exercise the browser's find bar (Ctrl+F) or a page-wide Ctrl+A. [Stage 4 D find](stage-4.md#d-find)

| Run | Find call times ms | Matching selections | Select-all chars |
| --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 95.3 / 84.7 / 83.3 | 3 | 35863 |
| [fixed34-find-1](fixed34-find-1.log) | 90.9 / 81 / 83 | 3 | 35863 |
| [fixed34-find-2](fixed34-find-2.log) | 94.9 / 87.7 / 84.2 | 3 | 35863 |
| [main-find-2](main-find-2.log) | 89.6 / 81.6 / 152.6 | 3 | 35863 |
| [main-find-3](main-find-3.log) | 90.9 / 89.4 / 93.5 | 3 | 35863 |
| [fixed34-find-3](fixed34-find-3.log) | 89.9 / 82.7 / 83.2 | 3 | 35863 |

## ChatGPT assets

Observed filename hashes varied between runs for asset IDs 344106, 403331, 412512, 425075, 841255.

Asset 344106 by session was stage 1 9e040365ad, stage 2 4da23ceb99, stage 3 4da23ceb99, stage 4 4da23ceb99.

Hashes come from ChatGPT script attribution in pre-completion LoAFs. A dash marks an asset ID absent from the run’s attribution. Acceptance-2 reader runs exposed different hashes for asset IDs 344106, 403331 and 841255. [Stage 1 asset comparison](stage-1.md#comparison-with-acceptance-2)

| Run | 264022 | 344106 | 403331 | 412512 | 425075 | 569553 | 841255 | 878089 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | — | 9e040365ad | — | c2dfb51e7b | 4d654315ff | — | 9579bb1c33 | — |
| [fixed34-reader-1](fixed34-reader-1.log) | — | 9e040365ad | — | c2dfb51e7b | 4d654315ff | — | 9579bb1c33 | — |
| [fixed34-reader-2](fixed34-reader-2.log) | — | 9e040365ad | — | c2dfb51e7b | 4d654315ff | — | 9579bb1c33 | — |
| [main-reader-2](main-reader-2.log) | — | 9e040365ad | — | c2dfb51e7b | 4d654315ff | — | 9579bb1c33 | — |
| [main-reader-3](main-reader-3.log) | — | 9e040365ad | 8ad761dd54 | c2dfb51e7b | 4d654315ff | — | 9579bb1c33 | — |
| [fixed34-reader-3](fixed34-reader-3.log) | — | 9e040365ad | — | c2dfb51e7b | 4d654315ff | — | 9579bb1c33 | — |
| [main-drag-1](main-drag-1.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-drag-1](fixed34-drag-1.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-drag-2](fixed34-drag-2.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-drag-2](main-drag-2.log) | — | 4da23ceb99 | 6915e573fd | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-drag-3](main-drag-3.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-drag-3](fixed34-drag-3.log) | — | 4da23ceb99 | 6915e573fd | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-jump-1](main-jump-1.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-jump-1](fixed34-jump-1.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-jump-2](fixed34-jump-2.log) | — | 4da23ceb99 | 6915e573fd | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-jump-2](main-jump-2.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [native-reader-1](native-reader-1.log) | 6d2704217f | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-jump-3](main-jump-3.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-jump-3](fixed34-jump-3.log) | — | 4da23ceb99 | 6915e573fd | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-find-1](main-find-1.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | 46e006b729 |
| [fixed34-find-1](fixed34-find-1.log) | — | 4da23ceb99 | 6915e573fd | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-find-2](fixed34-find-2.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-find-2](main-find-2.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [main-find-3](main-find-3.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | — | 85e4f58c3e | — |
| [fixed34-find-3](fixed34-find-3.log) | — | 4da23ceb99 | — | 4e292d75ef | c40995b7c0 | f899a99e10 | 85e4f58c3e | — |

## Host load

Each session ran the same sampler once per second through cleanup. A flag takes 75% of a core in one outside process, 100% in aggregate, or three consecutive samples at 50% in aggregate. The stream window uses the timestamped LoAF report minus its observation length, bounded below by the hook PASS. The whole-invocation window includes setup, interactions and reload. Three-value cells are median / p95 / max. [Stage 1](stage-1.md#host-load) · [Stage 2](stage-2.md#host-load) · [Stage 3](stage-3.md#host-load) · [Stage 4](stage-4.md#host-load)

| Stage | Idle samples | Host busy % | Outside % core | 1-min load |
| --- | --- | --- | --- | --- |
| 1 | 19 | 1.8 / 6.6 / 13.2 | 13.0 / 38.0 / 54.0 | 0.2 / 0.2 / 0.2 |
| 2 | 19 | 2.2 / 5.7 / 7.7 | 13.0 / 58.0 / 58.0 | 1.1 / 1.2 / 1.2 |
| 3 | 19 | 2.3 / 8.4 / 8.6 | 13.0 / 36.0 / 39.0 | 1.4 / 1.6 / 1.6 |
| 4 | 19 | 2.2 / 6.3 / 13.6 | 14.0 / 28.0 / 42.0 | 0.5 / 0.6 / 0.6 |

| Run | Estimated Enter UTC | Stream samples | Stream busy % | Whole busy % | Stream 1-min load | Stream outside % core | Whole outside % core | Flagged seconds stream / whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 2026-12-09T00:52:35.548+00:00 | 107 | 10.1 / 20.8 / 31.0 | 10.4 / 23.0 / 46.3 | 0.9 / 1.3 / 1.8 | 13.0 / 41.0 / 108.0 | 16.0 / 59.0 / 150.0 | 1 / 7 |
| [fixed34-reader-1](fixed34-reader-1.log) | 2026-12-09T00:57:58.767+00:00 | 107 | 10.1 / 16.0 / 25.9 | 10.5 / 23.6 / 43.8 | 1.8 / 2.0 / 2.3 | 10.0 / 33.0 / 60.0 | 11.0 / 44.0 / 86.0 | 0 / 0 |
| [fixed34-reader-2](fixed34-reader-2.log) | 2026-12-09T01:02:31.046+00:00 | 106 | 9.5 / 19.3 / 26.2 | 10.5 / 25.8 / 58.8 | 1.3 / 2.1 / 2.3 | 10.5 / 39.0 / 81.0 | 11.5 / 50.0 / 173.0 | 0 / 2 |
| [main-reader-2](main-reader-2.log) | 2026-12-09T01:07:02.915+00:00 | 107 | 10.5 / 20.3 / 31.2 | 11.1 / 25.5 / 54.8 | 1.4 / 1.7 / 1.8 | 11.0 / 56.0 / 124.0 | 12.0 / 60.0 / 126.0 | 2 / 4 |
| [main-reader-3](main-reader-3.log) | 2026-12-09T01:11:32.535+00:00 | 107 | 10.4 / 25.2 / 32.6 | 11.9 / 29.8 / 98.2 | 0.9 / 1.4 / 1.4 | 14.0 / 89.0 / 203.0 | 17.0 / 167.0 / 360.1 | 8 / 49 |
| [fixed34-reader-3](fixed34-reader-3.log) | 2026-12-09T01:16:10.101+00:00 | 106 | 11.7 / 22.1 / 35.7 | 10.9 / 27.8 / 54.0 | 1.6 / 2.1 / 2.2 | 19.0 / 71.0 / 110.0 | 15.0 / 70.0 / 220.0 | 5 / 9 |
| [main-drag-1](main-drag-1.log) | 2026-12-09T01:50:01.751+00:00 | 107 | 10.8 / 25.7 / 40.6 | 10.9 / 26.9 / 52.4 | 2.2 / 3.9 / 4.1 | 14.0 / 69.0 / 248.7 | 13.0 / 55.0 / 248.7 | 5 / 7 |
| [fixed34-drag-1](fixed34-drag-1.log) | 2026-12-09T01:54:33.461+00:00 | 107 | 11.1 / 21.4 / 26.0 | 11.7 / 38.8 / 99.3 | 2.5 / 3.9 / 4.2 | 17.0 / 42.0 / 182.0 | 19.0 / 143.6 / 602.8 | 2 / 48 |
| [fixed34-drag-2](fixed34-drag-2.log) | 2026-12-09T01:58:57.644+00:00 | 107 | 10.2 / 21.5 / 37.1 | 10.5 / 25.8 / 57.0 | 1.5 / 1.8 / 1.8 | 12.0 / 44.0 / 74.0 | 12.0 / 46.0 / 128.0 | 0 / 2 |
| [main-drag-2](main-drag-2.log) | 2026-12-09T02:03:19.474+00:00 | 107 | 9.7 / 17.2 / 24.4 | 10.5 / 23.0 / 45.8 | 1.1 / 1.5 / 1.6 | 11.0 / 32.0 / 108.0 | 11.0 / 40.0 / 108.0 | 1 / 2 |
| [main-drag-3](main-drag-3.log) | 2026-12-09T02:07:42.160+00:00 | 107 | 9.8 / 21.2 / 22.5 | 10.5 / 21.7 / 49.0 | 1.2 / 1.4 / 1.5 | 11.0 / 62.0 / 128.0 | 11.0 / 50.0 / 132.0 | 3 / 5 |
| [fixed34-drag-3](fixed34-drag-3.log) | 2026-12-09T02:12:04.822+00:00 | 106 | 10.3 / 17.6 / 22.5 | 10.6 / 22.5 / 50.2 | 0.7 / 0.8 / 0.9 | 10.0 / 32.0 / 76.0 | 11.0 / 33.0 / 79.0 | 0 / 0 |
| [main-jump-1](main-jump-1.log) | 2026-12-09T03:07:58.338+00:00 | 107 | 10.7 / 18.9 / 28.2 | 10.5 / 23.2 / 58.9 | 1.1 / 1.2 / 1.2 | 11.0 / 38.0 / 106.0 | 12.0 / 47.0 / 106.0 | 2 / 2 |
| [fixed34-jump-1](fixed34-jump-1.log) | 2026-12-09T03:11:26.536+00:00 | 107 | 10.7 / 19.2 / 34.7 | 10.3 / 23.8 / 71.5 | 1.9 / 2.3 / 2.3 | 12.0 / 43.0 / 64.0 | 12.0 / 38.0 / 148.0 | 0 / 1 |
| [fixed34-jump-2](fixed34-jump-2.log) | 2026-12-09T03:14:53.587+00:00 | 107 | 10.4 / 20.8 / 28.8 | 10.5 / 24.6 / 49.1 | 1.6 / 2.0 / 2.0 | 10.0 / 27.0 / 84.0 | 11.0 / 42.0 / 95.0 | 0 / 1 |
| [main-jump-2](main-jump-2.log) | 2026-12-09T03:18:21.914+00:00 | 106 | 10.5 / 19.6 / 29.5 | 10.2 / 24.1 / 50.2 | 1.4 / 1.5 / 1.5 | 12.0 / 33.0 / 92.0 | 13.0 / 33.0 / 92.0 | 0 / 0 |
| [native-reader-1](native-reader-1.log) | 2026-12-09T03:21:37.690+00:00 | 110 | 12.2 / 22.2 / 31.9 | 10.9 / 22.4 / 51.5 | 1.6 / 2.2 / 2.2 | 12.0 / 50.0 / 74.0 | 11.0 / 44.0 / 93.0 | 0 / 0 |
| [main-jump-3](main-jump-3.log) | 2026-12-09T03:28:13.499+00:00 | 107 | 10.9 / 18.5 / 26.5 | 10.4 / 22.0 / 46.0 | 1.4 / 1.6 / 1.6 | 11.0 / 31.0 / 72.0 | 11.0 / 31.0 / 117.0 | 0 / 1 |
| [fixed34-jump-3](fixed34-jump-3.log) | 2026-12-09T03:31:43.016+00:00 | 106 | 10.2 / 21.2 / 31.5 | 10.2 / 25.3 / 50.5 | 1.4 / 1.6 / 1.6 | 11.0 / 33.0 / 164.0 | 11.0 / 42.0 / 164.0 | 1 / 3 |
| [main-find-1](main-find-1.log) | 2026-12-09T03:37:49.934+00:00 | 107 | 10.7 / 16.8 / 30.1 | 10.4 / 22.9 / 46.7 | 0.9 / 1.4 / 1.4 | 13.0 / 37.0 / 92.0 | 13.0 / 38.0 / 92.0 | 0 / 0 |
| [fixed34-find-1](fixed34-find-1.log) | 2026-12-09T03:41:24.438+00:00 | 107 | 10.7 / 18.0 / 26.3 | 10.5 / 24.6 / 43.5 | 1.7 / 2.3 / 2.4 | 12.0 / 37.0 / 91.0 | 12.0 / 47.0 / 159.0 | 1 / 2 |
| [fixed34-find-2](fixed34-find-2.log) | 2026-12-09T03:44:56.886+00:00 | 107 | 11.7 / 26.3 / 36.3 | 11.4 / 26.5 / 45.5 | 1.1 / 1.3 / 1.3 | 18.0 / 101.0 / 218.0 | 19.0 / 79.0 / 218.0 | 10 / 10 |
| [main-find-2](main-find-2.log) | 2026-12-09T03:48:32.656+00:00 | 107 | 10.3 / 18.6 / 25.2 | 10.0 / 25.1 / 53.5 | 1.3 / 1.4 / 1.5 | 12.0 / 54.0 / 86.0 | 12.0 / 54.0 / 93.0 | 3 / 3 |
| [main-find-3](main-find-3.log) | 2026-12-09T03:52:08.115+00:00 | 107 | 10.4 / 17.3 / 22.8 | 10.3 / 22.2 / 50.6 | 1.2 / 1.5 / 1.7 | 11.0 / 26.0 / 60.0 | 12.0 / 38.0 / 85.0 | 0 / 0 |
| [fixed34-find-3](fixed34-find-3.log) | 2026-12-09T03:55:42.091+00:00 | 107 | 10.6 / 18.1 / 27.6 | 10.2 / 25.6 / 49.8 | 1.5 / 1.7 / 1.7 | 10.0 / 34.0 / 107.0 | 11.0 / 44.0 / 107.0 | 1 / 3 |

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 25/25 attempts. [Stage 1](stage-1.md#send-guard-and-reload) · [Stage 2](stage-2.md#send-guard-and-reload) · [Stage 3](stage-3.md#send-guard-and-reload) · [Stage 4](stage-4.md#send-guard-and-reload)

| Run | Exit | Guard-blocked non-GET (run JSON, through the reload; the log line prints before it) | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [main-reader-1](main-reader-1.log) | 0 | 8 | 0 | 5 | 5 | yes |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-reader-2](main-reader-2.log) | 0 | 13 | 0 | 5 | 5 | yes |
| [main-reader-3](main-reader-3.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-drag-1](main-drag-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-drag-1](fixed34-drag-1.log) | 0 | 22 | 0 | 5 | 5 | yes |
| [fixed34-drag-2](fixed34-drag-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-drag-2](main-drag-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [main-drag-3](main-drag-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-drag-3](fixed34-drag-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-jump-1](main-jump-1.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-jump-1](fixed34-jump-1.log) | 0 | 7 | 0 | 5 | 5 | yes |
| [fixed34-jump-2](fixed34-jump-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [main-jump-2](main-jump-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [native-reader-1](native-reader-1.log) | 1 | 6 | 0 | 5 | 5 | yes |
| [main-jump-3](main-jump-3.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-jump-3](fixed34-jump-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-find-1](main-find-1.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-find-1](fixed34-find-1.log) | 0 | 8 | 0 | 5 | 5 | yes |
| [fixed34-find-2](fixed34-find-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [main-find-2](main-find-2.log) | 0 | 13 | 0 | 5 | 5 | yes |
| [main-find-3](main-find-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-find-3](fixed34-find-3.log) | 0 | 12 | 0 | 5 | 5 | yes |

## Deviations

- [Native reader](native-reader-1.log) exited 1 on the `veil-none-rendered` check with an empty `EXT`. Local replay, guard and server reload checks passed.
- The drag gate uses direct-drag medians. After-wheel runs are shown for context.
- Acceptance-3 has numeric drag logs. The cropped recordings are from [acceptance-2](../acceptance-2/report.md#scrollbar-drag).

## What was not established

- The measurements cover one fixture, one Chromium profile, one viewport and one native replay. Other answers, chat lengths, platforms and overlay scrollbar behavior remain unmeasured.
- LoAF attribution covers observed scripts and estimates stream start. Host samples can miss transient work between samples.
- The frontend asset changes between acceptance-2 and acceptance-3 prevent attributing cross-session timing differences to Butter's merges alone.

## Against acceptance-2

Cells list medians in main / fix / native order where applicable. [Acceptance-2 report](../acceptance-2/report.md)

| Item | Measure | Acceptance-2 | Acceptance-3 | Item verdict |
| --- | --- | --- | --- | --- |
| 1 | Completion height px | 84755.8 / 35993.8 / 36519.3 | 84222.1 / 35993.8 / 36519.3 | PASS → PASS |
| 2 | Veiled | 567 / 567 / 0 | 565 / 565 / 0 | PASS → PASS |
| 3 | Completion frame ms | 601.9 / 584.7 / 1347.2 | 603.1 / 563.5 / 1641.9 | PASS → PASS |
| 3 | Stream blocking ms | 28090.3 / 28835.4 / 76430.6 | 28878.8 / 28503.4 / 79289 | PASS → PASS |
| 4 | backward drawn frames | 59 / 33 | 62 / 33 | FAIL → FAIL |
| 4 | backward px | 11420.6 / 898 | 11614.4 / 888.4 | FAIL → FAIL |
| 4 | max thumb gap px | 9538.1 / 127.2 | 9545.5 / 127.2 | FAIL → FAIL |
| 5 | blank frames | 3 / 2 | 3 / 2 | FAIL → FAIL |
| 5 | blank time ms | 245.3 / 307.5 | 247.6 / 317.8 | FAIL → FAIL |
| 5 | drawn jumps >4 px | 1 / 1 | 1 / 1 | FAIL → FAIL |
| 5 | end error blocks | 16 / 5 | 16 / 5 | FAIL → FAIL |
| 6 | D find ms | 83.4 / 83.3 | 89.6 / 84.2 | PASS → PASS |
| 6 | Select All chars | 35863 / 35863 | 35863 / 35863 |  |
