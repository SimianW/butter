# Live acceptance of the 34 px answer placeholder (#131)

> **This is the first of five rounds; read [acceptance-2](acceptance-2/report.md) first.** ChatGPT's front end
> changed after this round (five script hashes, [baseline-check](baseline-check/report.md)), and stream
> blocking rose about 17 times with Butter and about 7 times with no extension. The rounds in order: this acceptance;
> [stream-blocking](stream-blocking/report.md), where this round's +273 ms went; [stream-cause](stream-cause/report.md),
> run on the new front end: a small 34 px effect in ChatGPT's ResizeObserver layout, not more blocks rendering; [baseline-check](baseline-check/report.md);
> [acceptance-2](acceptance-2/report.md), the full acceptance on the new front end.

Fixture: `ats12`, default `en-t09.json` local replay, lab 2. Main at `ca05c88`, fix at `9842bdf`, and native Chromium. The unpacked extensions differ only in `extension/stream/containment.css`. All Butter runs enabled rail and bookmarks. The harness blocked sends and verified the server's turn count on reload for each usable run.

## Acceptance verdicts

```text
PASS 1. Height within ±10% of native — native 36519.3 px, fix 35993.8 / 35993.8 / 35993.8 px (-1.44% / -1.44% / -1.44% relative to native).
PASS 2. Veil verdicts and count — both verdicts passed in 3 / 3 runs (main / fix), main veiled 567 / 567 / 566, fix veiled 567 / 567 / 567 (same median required).
FAIL 3. Completion and blocking within spread — completion frame delta 19.7 ms vs 102.5 ms repeat spread; completion blocking delta 5.3 ms vs 102.3 ms repeat spread; pre-completion LoAF blocking delta 273.1 ms vs 179.9 ms repeat spread.
FAIL 4. Drag under one-quarter of main — backward drawn frames 0 [0–0] vs 0 [0–0]; total backward px 0 [0–0] vs 0 [0–0]; maximum thumb gap px 0.9 [0.9–0.9] vs 0.7 [0.7–0.7].
FAIL 5. C2 jump — blank frames 3 [3–3] vs 2 [2–2]; blank ms 262.4 [256.2–266.4] vs 328.7 [317.9–329]; drawn jumps >4 px 0 [0–0] vs 0 [0–0]; end error in blocks 16 [16–16] vs 5 [5–5].
PASS 6. D find and select all — find ms 84.3 [81.2–100.1] vs 82.9 [82.1–99.6], limit 234.3 ms, select-all chars 35863 / 35863 / 35863 vs 35863 / 35863 / 35863.
```

**Overall FAIL** (3 of 6 items passed).

## Replay and reader

The recorded markup's answer root can measure 0 px, so height is the streamed last turn's height before the jump, following Stage 5. The viewport and all CSS lengths are in px. The stream's long animation frame (LoAF) blocking is the sum before `in_progress` disappeared. Timing acceptance compares the absolute difference of the medians with the larger of the two within-build ranges. Drag values come from the 40-step drag after wheel-up and wheel-down.

| Run | Exit | Height | Height / native | Scroll height | Blocks | Held | Veiled | Completion ms | Completion blocking ms | Stream blocking ms | Backward frames | Backward px, sum | Backward px, max | Max thumb gap, measured | Max thumb gap, assumed | Usable measured track |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | 1 | 36519.3 | 1.0000 | 46857 | 612 | 0 | 0 | 546.1 | 495.1 | 10536.7 | 0 | 0 | 0 | 0.8 | 110.1 | 871 |
| [main-reader-1](main-reader-1.log) | 0 | 84755.8 | 2.3208 | 95126 | 612 | 567 | 567 | 588.9 | 538 | 1767.5 | 0 | 0 | 0 | 0.9 | 132.2 | 872 |
| [main-reader-2](main-reader-2.log) | 0 | 84755.8 | 2.3208 | 95126 | 612 | 567 | 567 | 593.1 | 542 | 1587.6 | 0 | 0 | 0 | 0.9 | 132.2 | 872 |
| [main-reader-3](main-reader-3.log) | 0 | 84755.8 | 2.3208 | 95126 | 612 | 567 | 566 | 562.8 | 512 | 1626.7 | 0 | 0 | 0 | 0.9 | 132.2 | 872 |
| [fixed34-reader-1](fixed34-reader-1.log) | 0 | 35993.8 | 0.9856 | 46364 | 612 | 567 | 567 | 608.6 | 543.3 | 1911.2 | 0 | 0 | 0 | 0.7 | 109.9 | 871 |
| [fixed34-reader-2](fixed34-reader-2.log) | 0 | 35993.8 | 0.9856 | 46364 | 612 | 567 | 567 | 671.8 | 620.9 | 1862.8 | 0 | 0 | 0 | 0.7 | 109.9 | 871 |
| [fixed34-reader-3](fixed34-reader-3.log) | 0 | 35993.8 | 0.9856 | 46364 | 612 | 567 | 567 | 569.3 | 518.6 | 1899.8 | 0 | 0 | 0 | 0.7 | 109.9 | 871 |

Build medians [min–max].

| Build | Runs | Height px | Veiled | Completion ms | Completion blocking ms | Stream blocking ms | Backward drawn frames | Backward px | Max measured thumb gap px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native | 1 | 36519.3 [36519.3–36519.3] | 0 [0–0] | 546.1 [546.1–546.1] | 495.1 [495.1–495.1] | 10536.7 [10536.7–10536.7] | 0 [0–0] | 0 [0–0] | 0.8 [0.8–0.8] |
| main | 3 | 84755.8 [84755.8–84755.8] | 567 [566–567] | 588.9 [562.8–593.1] | 538 [512–542] | 1626.7 [1587.6–1767.5] | 0 [0–0] | 0 [0–0] | 0.9 [0.9–0.9] |
| fixed34 | 3 | 35993.8 [35993.8–35993.8] | 567 [567–567] | 608.6 [569.3–671.8] | 543.3 [518.6–620.9] | 1899.8 [1862.8–1911.2] | 0 [0–0] | 0 [0–0] | 0.7 [0.7–0.7] |

## C2 jump to block 306

Blank duration is the longest run of samples with a veiled, skipped or opacity-zero point. Drawn jumps track the post-draw anchor after the initial jump settles. End error measures the final centre block against the aimed block index.

| Run | Exit | Target | Centre at end | End error | Blank frames | Blank ms | Drawn jumps >4 px | Max post-draw drift px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-jump-1](main-jump-1.log) | 0 | 306 | 322 | 16 | 3 | 262.4 | 0 | 0 |
| [main-jump-2](main-jump-2.log) | 0 | 306 | 322 | 16 | 3 | 256.2 | 0 | 0 |
| [main-jump-3](main-jump-3.log) | 0 | 306 | 322 | 16 | 3 | 266.4 | 0 | 0 |
| [fixed34-jump-1](fixed34-jump-1.log) | 0 | 306 | 301 | 5 | 2 | 317.9 | 0 | 0 |
| [fixed34-jump-2](fixed34-jump-2.log) | 0 | 306 | 301 | 5 | 2 | 329 | 0 | 0 |
| [fixed34-jump-3](fixed34-jump-3.log) | 0 | 306 | 301 | 5 | 2 | 328.7 | 0 | 0 |

## D find

| Run | Exit | Find call times (ms) | Matching selections | Select-all length (chars) |
| --- | --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 0 | 99.2 / 81.2 / 82.1 | 3 | 35863 |
| [main-find-2](main-find-2.log) | 0 | 99 / 82.4 / 82.5 | 3 | 35863 |
| [main-find-3](main-find-3.log) | 0 | 100.1 / 84.3 / 84.3 | 3 | 35863 |
| [fixed34-find-1](fixed34-find-1.log) | 0 | 92 / 82.4 / 82.1 | 3 | 35863 |
| [fixed34-find-2](fixed34-find-2.log) | 0 | 99.6 / 82.5 / 84.9 | 3 | 35863 |
| [fixed34-find-3](fixed34-find-3.log) | 0 | 91.8 / 82.1 / 82.9 | 3 | 35863 |

## Recordings

| Main | 34 px |
| --- | --- |
| ![Before](before.gif) | ![After](after.gif) |

Both show the same 200 px upward drag immediately after the replay and the jump to the end. The crop shows the scrollbar and a strip of the answer reduced to horizontal bands. The strips preserve vertical motion and omit readable text. The browser chrome, sidebar and account are outside the crop.

| Run | Exit | Held at press | Held at release | Backward frames | Backward px, sum | Backward px, max | Max measured thumb gap px |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [fixed34-gif](fixed34-gif.log) | 0 | 517 | 371 | 34 | 943.7 | 47 | 429.4 |
| [main-gif](main-gif.log) | 0 | 526 | 396 | 59 | 11756.2 | 381.3 | 9646 |

## Deviations and limits

- The fix branch advanced while the lab was busy. The tested extension stayed pinned to `9842bdf`. The delivery commit uses the fix branch as its parent, as requested. The newer extension changes seen before the runs were comments.
- The first 1,800-second lock wait timed out before any replay. The retry kept the tested builds pinned and uses a single acquired lock for the full sequence.
- Lab 2 was selected by the `ats12` fixture filter. The one-lock sequence uses separate replays for reader, jump and find to preserve each stage's starting state.
- The after-wheel drag measures an answer after both full wheel sweeps. The direct-drag recording runs have their own results and are outside the timing and acceptance medians.
- The exact Stage 5 drag found no backward drawn frames on main after both wheel sweeps. With a zero baseline, the strict quarter-of-main reduction cannot be established by this phase. The recording pair exercises a still-held answer.
- The native reference exited 1 after a rendered-opacity-zero hit in its harness window. It finished the replay, supplied a positive reference height, and passed both network and reload checks. The veil gate compares the extension builds.
- The native height comes from one run. This fixture and browser do not establish results for other answers, loaded chat lengths, fonts, viewports, or overlay scrollbars.
- 21 replay attempt(s) produced a harness log. [Commands and exit codes](commands.md)
- Restore, release and final lock-status exits in order: 0 0 0.
