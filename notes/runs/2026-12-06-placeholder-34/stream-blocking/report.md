**Verdict (b) — concentrated in long frames.** Median LoAF blocking rose 273.1 ms (1,626.7 → 1,899.8 ms). Frames of at least 100 ms account for 60% of the mean excess, and two 34 px completion frames (608.6 and 671.8 ms) exceeded main's 593.1 ms maximum.

## Duration and blocking

Counts are followed by blocking milliseconds in parentheses. The longest frame is shown as duration in milliseconds, then start time in seconds after Enter.

| Run | LoAFs | 50–<100 ms | 100–<200 ms | ≥200 ms | Longest (ms @ s) | Blocking (ms) | Blocking before completion frame (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| main-reader-1 | 155 | 135 (469.4) | 15 (366.3) | 5 (931.8) | 588.9 @ 105.062 | 1767.5 | 1229.5 |
| main-reader-2 | 142 | 124 (420.5) | 14 (238.9) | 4 (928.2) | 593.1 @ 105.073 | 1587.6 | 1045.6 |
| main-reader-3 | 143 | 126 (485.4) | 12 (182.6) | 5 (958.7) | 562.8 @ 105.019 | 1626.7 | 1114.7 |
| fixed34-reader-1 | 157 | 137 (570.4) | 16 (382.9) | 4 (957.9) | 608.6 @ 105.007 | 1911.2 | 1367.9 |
| fixed34-reader-2 | 155 | 136 (541.6) | 15 (308.1) | 4 (1013.1) | 671.8 @ 105.118 | 1862.8 | 1241.9 |
| fixed34-reader-3 | 153 | 132 (542.3) | 17 (462.2) | 4 (895.3) | 569.3 @ 105.020 | 1899.8 | 1381.2 |
| native-reader-1 | 451 | 357 (4182.3) | 85 (4943.0) | 8 (1411.4) | 546.1 @ 105.094 | 10536.7 | 10041.6 |

Chromium emitted one native entry at 49.9 ms with zero blocking. It counts towards the LoAF total.

## Blocking in 10 s windows after Enter

All values are milliseconds. Window labels are start times in seconds.

| Run | 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| main-reader-1 | 246.6 | 0.0 | 3.7 | 50.8 | 64.7 | 21.3 | 22.4 | 264.8 | 99.4 | 279.4 | 714.4 |
| main-reader-2 | 229.5 | 0.0 | 0.6 | 36.7 | 47.4 | 6.6 | 3.5 | 281.2 | 21.0 | 307.2 | 653.9 |
| main-reader-3 | 244.8 | 0.0 | 6.3 | 27.9 | 42.5 | 53.6 | 8.1 | 265.6 | 28.0 | 286.6 | 663.3 |
| fixed34-reader-1 | 236.8 | 0.0 | 2.2 | 34.8 | 61.8 | 31.9 | 11.8 | 383.7 | 31.4 | 406.6 | 710.2 |
| fixed34-reader-2 | 229.2 | 0.0 | 10.6 | 34.5 | 56.8 | 34.3 | 70.9 | 305.4 | 20.6 | 262.4 | 838.1 |
| fixed34-reader-3 | 226.1 | 0.0 | 5.1 | 138.8 | 45.1 | 48.6 | 12.8 | 307.2 | 68.8 | 288.2 | 759.1 |
| native-reader-1 | 245.1 | 8.5 | 70.4 | 196.5 | 547.6 | 695.0 | 968.4 | 1537.5 | 1639.6 | 2761.6 | 1866.5 |
| 34 px − main, mean | -9.6 | 0.0 | 2.4 | 30.9 | 3.0 | 11.1 | 20.5 | 61.6 | -9.2 | 28.0 | 91.9 |

## LoAF phases and script attribution

All times are milliseconds. The first three columns give LoAF phase totals. The median is per LoAF. Script-source totals are the sum of attributed script entries. Forced style/layout is a subset of attributed script time.

| Run | Before render | Render callbacks | Style/layout to end | Median style/layout to end | LoAFs with scripts | ChatGPT scripts | Other scripts | Forced style/layout |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| main-reader-1 | 5775.3 | 1722.8 | 4687.2 | 31.6 | 42 | 848.7 | 1239.8 | 562.8 |
| main-reader-2 | 5296.5 | 1470.4 | 4249.7 | 31.3 | 38 | 807.0 | 1194.6 | 544.8 |
| main-reader-3 | 5371.6 | 1543.3 | 4331.0 | 31.4 | 37 | 807.7 | 1143.6 | 530.8 |
| fixed34-reader-1 | 5737.1 | 1764.5 | 4815.1 | 31.6 | 53 | 1072.0 | 1239.5 | 605.5 |
| fixed34-reader-2 | 5709.5 | 1755.4 | 4761.5 | 31.5 | 40 | 852.3 | 1362.7 | 635.9 |
| fixed34-reader-3 | 5605.2 | 1682.9 | 4719.4 | 31.4 | 44 | 927.0 | 1368.0 | 630.8 |
| native-reader-1 | 10300.3 | 18827.9 | 7924.5 | 6.4 | 449 | 22402.4 | 1210.2 | 4848.3 |

The dominant attributed script in both recurring frames below is an “other” timer callback in each run. The forced time applies to that callback.

| Run | Frame | Start (s) | Duration (ms) | Blocking (ms) | Before render (ms) | Style/layout to end (ms) | Timer (ms) | Timer forced (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| main-reader-1 | ~76 s | 76.224 | 237.8 | 187.2 | 219.4 | 7.0 | 218.5 | 55.2 |
| main-reader-1 | Completion | 105.062 | 588.9 | 538.0 | 557.9 | 12.3 | 556.8 | 223.8 |
| main-reader-2 | ~76 s | 76.224 | 248.4 | 197.4 | 230.2 | 6.7 | 229.1 | 53.1 |
| main-reader-2 | Completion | 105.073 | 593.1 | 542.0 | 563.1 | 12.1 | 561.8 | 227.4 |
| main-reader-3 | ~76 s | 76.235 | 231.1 | 180.3 | 213.1 | 6.8 | 212.1 | 53.7 |
| main-reader-3 | Completion | 105.019 | 562.8 | 512.0 | 533.1 | 12.2 | 532.0 | 213.4 |
| fixed34-reader-1 | ~76 s | 76.217 | 283.1 | 226.2 | 263.9 | 7.8 | 256.7 | 59.9 |
| fixed34-reader-1 | Completion | 105.007 | 608.6 | 543.3 | 578.8 | 11.7 | 563.2 | 225.9 |
| fixed34-reader-2 | ~76 s | 76.224 | 264.1 | 213.3 | 245.2 | 6.8 | 244.5 | 55.1 |
| fixed34-reader-2 | Completion | 105.118 | 671.8 | 620.9 | 639.3 | 12.7 | 638.3 | 244.1 |
| fixed34-reader-3 | ~76 s | 76.238 | 253.0 | 202.3 | 233.1 | 8.9 | 232.2 | 61.8 |
| fixed34-reader-3 | Completion | 105.020 | 569.3 | 518.6 | 538.3 | 12.3 | 537.4 | 218.8 |
| native-reader-1 | ~76 s | 76.287 | 357.0 | 306.1 | 242.9 | 6.3 | 241.9 | 69.7 |
| native-reader-1 | Completion | 105.094 | 546.1 | 495.1 | 474.7 | 6.3 | 473.7 | 156.8 |

## Where the delta lands

- Using run means so the buckets add up, the difference is 230.7 ms. Of that, 93.0 ms comes from frames below 100 ms, 121.8 ms from 100–<200 ms and 15.9 ms from ≥200 ms. Frames of 100 ms or more account for 60% of the mean excess.
- The 70–80 s and 90–110 s windows account for 181.5 ms of the mean delta. The individual ~76 s timer and completion frame account for 25.6 and 30.3 ms of it, respectively.
- Removing the completion-crossing frame gives median blocking of 1114.7 ms on main and 1367.9 ms on 34 px, a 253.2 ms gap. The median of frame totals and the median of a frame subset can come from different runs.

## Slow stretch check

Scanned 21 acceptance captures. After the first second and before the completion frame, the maximum number of 200–250 ms LoAFs in any rolling 5 s window was 1 with the extension and 2 on the native reference.
Consecutive ≥200 ms LoAF pairs separated by less than 100 ms after the first second and before completion: 0 across the same captures.

Both builds have a long frame at Enter and another around 76 s. The Enter frame is sometimes followed by another long startup frame. There is no sustained several-second run of 200–250 ms frames like the earlier triage stretch.

## Method

- Used the six interleaved `ats12` reader captures from the [acceptance run](../report.md), three each of main at `ca05c88` (120 px) and the fix at `9842bdf` (34 px), plus the single native reader reference. The jump, find and recording captures only contribute to the slow-stretch scan.
- Kept the harness's `lafDetail.frames` entries marked before `in_progress` disappeared. Classification uses frame **start**, so it includes the frame spanning that disappearance in each run. Assigned its full recorded `blockingDuration` to the 10 s bin in which it began, as with every other frame. Per-run sums and counts match `lafDetail.totals.stream`.
- Used the recorded before-render interval (frame start to `renderStart`), the rendering steps before style/layout (`renderStart` to `styleAndLayoutStart`), and the style/layout-to-frame-end interval. The probe assigns the entire duration to before-render when there is no `renderStart`. The last interval is a phase estimate that may include other post-layout work. The probe's reduced script sources retain ChatGPT asset attribution and a catchall “other” category. No extension-attributed script entries were exposed. The phase sums and script attribution describe elapsed work in LoAFs and cannot partition Chromium's blocking metric.
- The largest fully pre-completion frame was 304.4 ms on 34 px at 0.236 s (zero recorded blocking) and 292.8 ms on main at 0.454 s (14.1 ms blocking). The recurring frame around 76.22 s was longer in all three 34 px runs than in any main run (253.0–283.1 vs 231.1–248.4 ms). Its extra duration is primarily before render. Median style/layout-to-end time per LoAF was 31.3–31.6 ms across the extension runs.

## What was not established

- The raw captures answer the distribution and attribution questions. The render-margin hypothesis remains untested. The reader probe maintains a current skipped-state set and exports sampled hit tests, with no count of unique streamed blocks that emitted `skipped: false`. The style/layout phase timings cover LoAFs only. No additional replay was needed for the verdict.
- The 34 px runs all recorded more total blocking than the main runs here. The captures lack synchronized host-load samples, so they cannot assign the difference to the placeholder or rule out outside load. The [earlier triage](../../2026-11-30-placeholder-height/report.md) saw a much smaller median gap and separately observed a slow stretch under load. Actual reader perception was also outside this measurement.
