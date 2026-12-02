# Stage 6 · post-stream jump and find (#131)

Lab 2, fixture `ats12`, `PHASES=stream`, rail and bookmarks enabled. `leave` uses a 120 px placeholder and `fixed34` uses 34 px. Jump writes target block 306 after the default 2 s delay. Find uses three `window.find` calls per replay. Raw captures stay in the local lab capture directory. See [commands.md](commands.md).

## 1. Verdicts

### leave-u2-1

Exit `0`. Options put back, same as before `true`. [leave-u2-1](leave-u2-1.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### fixed34-u2-1

Exit `0`. Options put back, same as before `true`. [fixed34-u2-1](fixed34-u2-1.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### leave-u2-2

Exit `0`. Options put back, same as before `true`. [leave-u2-2](leave-u2-2.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### fixed34-u2-2

Exit `0`. Options put back, same as before `true`. [fixed34-u2-2](fixed34-u2-2.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### leave-u4-1

Exit `0`. Options put back, same as before `true`. [leave-u4-1](leave-u4-1.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### fixed34-u4-1

Exit `0`. Options put back, same as before `true`. [fixed34-u4-1](fixed34-u4-1.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### fixed34-u2-3

Exit `0`. Options put back, same as before `true`. [fixed34-u2-3](fixed34-u2-3.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### leave-u2-3

Exit `0`. Options put back, same as before `true`. [leave-u2-3](leave-u2-3.log).

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

## 2. Jump

Blank frames are the longest consecutive run with any of seven tested points on a veiled, opacity-0 or skipped block. Its duration ends at the first subsequent clear sample. Write → first text uses the first sample with a rendered, unveiled point. Sampling at frame start makes this a proxy for the first draw. Frame intervals start with the first post-write sample. A 0 ms third-to-clear interval means sample three was clear. Frame 2 render is the render part of the matching LoAF entry, with its total duration in parentheses. Settle is the first frame sampled at least 100 ms after the write. Anchor movement is counted from settle onward. The last frame supplies the final scrollHeight. The sampler records seven point hits per frame. Total blocks in view is unavailable. Flags 15 indicate veiled, opacity 0, skipped and held. Flags 12 indicate skipped and held.

| Run | Completion frame (ms) | Write after completion (ms) | Flags on block 306 | Blank frames (ms) | Write → first text (ms) | Write → clear (ms) | Frame intervals 1→2, 2→3, 3→clear (ms) | Frame 2 render (ms) | Settle (ms) / anchor block | Jumps >4 px drawn / at frame start | Veiled before completion | scrollTop before → after (px) | scrollHeight write → end (px) | Held / nearby blocks | Centre block at end | Blocks in view after jump | Stored opts before | PASS / FAIL |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [leave-u2-1](leave-u2-1.log) | 670.2 | 2050.4 | 15 | 3 (242.1) | 208.1 | 258.3 | 32.4, 159.5, 50.2 | 69.1 (85.1) | 208.1 / 320 | 0 / 0 | 567 | 9754 → 50875 | 95650 → 90855 | 20 / 21 | 322 | — | `null` | 13 / 0 |
| [fixed34-u2-1](fixed34-u2-1.log) | 717.7 | 2055.1 | 15 | 2 (304.6) | 32 | 336.6 | 55.9, 248.7, 0 | 140.8 (175.5) | 336.6 / 307 | 0 / 0 | 567 | 9754 → 27655 | 46898 → 47210 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [leave-u2-2](leave-u2-2.log) | 720.5 | 2055.7 | 15 | 3 (262.1) | 236.3 | 288.6 | 64.2, 145.6, 52.3 | 72.1 (115.3) | 236.3 / 320 | 0 / 0 | 567 | 9754 → 50875 | 95582 → 90787 | 20 / 21 | 322 | — | `null` | 13 / 0 |
| [fixed34-u2-2](fixed34-u2-2.log) | 789.3 | 2088.4 | 15 | 2 (363.8) | 68.7 | 432.5 | 86.7, 277.1, 0 | 153.6 (214.7) | 155.4 / 307 | 0 / 1 | 567 | 9754 → 27655 | 46898 → 47210 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [fixed34-u2-3](fixed34-u2-3.log) | 762.7 | 2039.1 | 15 | 2 (265.9) | 27.4 | 293.3 | 53.7, 212.2, 0 | 150.6 (181.1) | 293.3 / 307 | 0 / 0 | 567 | 9754 → 27655 | 46906 → 47218 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [leave-u2-3](leave-u2-3.log) | 946.4 | 2034 | 15 | 3 (284.1) | 229.4 | 300 | 40.9, 172.6, 70.6 | 67.9 (90.6) | 229.4 / 320 | 0 / 0 | 567 | 9754 → 50875 | 95488 → 90693 | 20 / 21 | 322 | — | `null` | 13 / 0 |

Medians [min–max]. Render statistics use the runs with a matching LoAF entry.

| Build | Runs | Completion frame (ms) | Write after completion (ms) | Flags | Blank frames | Blank duration (ms) | Write → first text (ms) | Write → clear (ms) | Frame intervals (ms) | Frame 2 render / total (ms) | Settle (ms) / anchor block | Jumps drawn / at frame start | Veiled before completion | Total LoAF blocking (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| leave | 3 | 720.5 [670.2–946.4] | 2050.4 [2034–2055.7] | 15.0 [15–15] | 3.0 [3–3] | 262.1 [242.1–284.1] | 229.4 [208.1–236.3] | 288.6 [258.3–300] | 40.9 [32.4–64.2], 159.5 [145.6–172.6], 52.3 [50.2–70.6] | 69.1 [67.9–72.1] / 90.6 [85.1–115.3] | 229.4 [208.1–236.3] / 320.0 [320–320] | 0.0 [0–0] / 0.0 [0–0] | 567.0 [567–567] | 2120.8 [1871.4–2248.6] |
| fixed34 | 3 | 762.7 [717.7–789.3] | 2055.1 [2039.1–2088.4] | 15.0 [15–15] | 2.0 [2–2] | 304.6 [265.9–363.8] | 32.0 [27.4–68.7] | 336.6 [293.3–432.5] | 55.9 [53.7–86.7], 248.7 [212.2–277.1], 0.0 [0–0] | 150.6 [140.8–153.6] / 181.1 [175.5–214.7] | 293.3 [155.4–336.6] / 307.0 [307–307] | 0.0 [0–0] / 0.0 [0–1] | 567.0 [567–567] | 4084.3 [2546–5240] |
| main3, veil acceptance, 2026-11-26 | 3 | 1923.7 [1914.1–1927.3] | 2025.7 [2021.6–2059.4] | 12.0 [12–12] | 3.0 [3–3] | 142.6 [124.4–204.2] | 120.0 [99.7–184.8] | 160.0 [140.9–224.8] | 60.0 [37.9–111.6], 45.3 [42.6–52.6], 40.0 [40–41.2] | 18.9 [18–19.9] / 74.5 [55.4–93.7] | 132.2 [120–140.9] / 320.0 [306–322] | 0.0 [0–0] / 0.0 [0–1] | 0.0 [0–0] | 6651.3 [6387.2–6970.4] |
| veil4, veil acceptance, 2026-11-26 | 3 | 679.9 [644.1–686.4] | 2046.1 [2041–2046.9] | 15.0 [15–15] | 3.0 [3–3] | 265.2 [244.6–300.2] | 268.7 [214.9–278.7] | 327.9 [283.1–329.1] | 33.9 [33.3–65.1], 161.5 [131.9–206.5], 60.4 [49.2–68.2] | 71.4 [70–71.6] / 87.6 [87.3–118.1] | 214.9 [117.2–268.7] / 320.0 [306–320] | 0.0 [0–0] / 0.0 [0–1] | 567.0 [566–567] | 1759.8 [1693.6–1847.1] |

| Build | scrollTop before → after (px) | scrollHeight write → end (px) | Held nearby blocks | Centre block at end | Blocks in view after jump |
| --- | --- | --- | --- | --- | --- |
| leave | 9754.0 [9754–9754] → 50875.0 [50875–50875] | 95582.0 [95488–95650] → 90787.0 [90693–90855] | 20.0 [20–20] | 322.0 [322–322] | — |
| fixed34 | 9754.0 [9754–9754] → 27655.0 [27655–27655] | 46898.0 [46898–46906] → 47210.0 [47210–47218] | 20.0 [20–20] | 307.0 [307–307] | — |
| main3, veil acceptance, 2026-11-26 | 9754.0 [9754–9754] → 50863.0 [50863–50863] | 95570.0 [95476–95638] → 90775.0 [90681–90843] | 20.0 [20–20] | 322.0 [322–322] | — |
| veil4, veil acceptance, 2026-11-26 | 9754.0 [9754–9754] → 50863.0 [50863–50863] | 95476.0 [95476–95570] → 90681.0 [90681–90775] | 20.0 [20–20] | 322.0 [322–322] | — |

## 3. Find

The default sampler runs for 16 s from the first frame without `in_progress`, then the probe waits another 500 ms before the first call. Call durations exclude the frame watch. The unveiled and rendered column reports the first qualifying frame at frame start, including off-screen blocks. Before-paint counts use ResizeObserver size-change samples.

| Run | First call after completion (ms) | First find (ms) | Later 1 (ms) | Later 2 (ms) | Flags before | Select-all chars / ms | innerText chars / ms / chars two frames later | Completion frame (ms) | ChatGPT rAF forced (ms) | Veiled before completion | Stored opts before | PASS / FAIL | Exit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [leave-u4-1](leave-u4-1.log) | 16542.3 | 100.8 | 84.1 | 84.1 | 15 / 15 / 15 | 35863 / 116.6 | 6319 / 30.4 / 6319 | 687.2 | 7.2 | 567 | `null` | 13 / 0 | 0 |
| [fixed34-u4-1](fixed34-u4-1.log) | 16545.3 | 119.9 | 85.1 | 83.2 | 15 / 15 / 15 | 35863 / 121 | 6051 / 32.4 / 6051 | 707.4 | 6.7 | 567 | `null` | 13 / 0 | 0 |

| Run | Call | Block | Search chars | Flags before | Call (ms) | Found | Selected inside block | scrollTop in call (px) | First unveiled and rendered | First in view |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [leave-u4-1](leave-u4-1.log) | 1 | 429 | 19 | 15 | 100.8 | yes | yes | 9754 → 9754 | 2 (127.8 ms) | — (90 frames) |
| [leave-u4-1](leave-u4-1.log) | 2 | 440 | 24 | 15 | 84.1 | yes | yes | 9754 → 9754 | 1 (109.1 ms) | — (30 frames) |
| [leave-u4-1](leave-u4-1.log) | 3 | 450 | 23 | 15 | 84.1 | yes | yes | 9754 → 9754 | 1 (108.9 ms) | — (30 frames) |
| [fixed34-u4-1](fixed34-u4-1.log) | 1 | 429 | 19 | 15 | 119.9 | yes | yes | 9754 → 9754 | 2 (147.5 ms) | — (90 frames) |
| [fixed34-u4-1](fixed34-u4-1.log) | 2 | 440 | 24 | 15 | 85.1 | yes | yes | 9754 → 9754 | 1 (111.2 ms) | — (30 frames) |
| [fixed34-u4-1](fixed34-u4-1.log) | 3 | 450 | 23 | 15 | 83.2 | yes | yes | 9754 → 9754 | 1 (107.6 ms) | — (30 frames) |

| Run | scrollIntoView block | Flags before | scrollTop in call (px) | First in view | Top below view at first in view (px) | First unveiled and rendered | First satisfying both | After 90 frames (scrollTop / top / in view / flags) | Veiled before → after select-all |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [leave-u4-1](leave-u4-1.log) | 460 | 15 | 9754 → 72544 | 1 (60.8 ms) | 396.8 | 1 (60.8 ms) | 1 (60.8 ms) | 72544 / -679.3 / no / 0 | 503 → 503 |
| [fixed34-u4-1](fixed34-u4-1.log) | 460 | 15 | 9754 → 36682 | 1 (60.7 ms) | 396.8 | 1 (60.7 ms) | 1 (60.7 ms) | 36682 / 462.7 / yes / 0 | 501 → 501 |

Before paint, each cell gives the first frame rendered in view, flags at frame start → before paint, and rendered opacity-0 frames out of the before-paint samples.

| Run | First find | Later 1 | Later 2 | scrollIntoView |
| --- | --- | --- | --- | --- |
| [leave-u4-1](leave-u4-1.log) | never in 90 / — / 0 of 1 | never in 30 / — / 0 of 1 | never in 30 / — / 0 of 1 | 0 (the act's own frame) / - → 8 / 0 of 1 |
| [fixed34-u4-1](fixed34-u4-1.log) | never in 90 / — / 0 of 1 | never in 30 / — / 0 of 1 | never in 30 / — / 0 of 1 | 0 (the act's own frame) / - → 8 / 0 of 1 |

Medians [min–max].

| Build | Runs | All calls (ms) | First (ms) | Later 1 (ms) | Later 2 (ms) | Select-all chars | Select-all (ms) | innerText chars | Completion frame (ms) | Total LoAF blocking (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| leave | 1 | 84.1 [84.1–100.8] | 100.8 [100.8–100.8] | 84.1 [84.1–84.1] | 84.1 [84.1–84.1] | 35863.0 [35863–35863] | 116.6 [116.6–116.6] | 6319.0 [6319–6319] | 687.2 [687.2–687.2] | 2183.8 [2183.8–2183.8] |
| fixed34 | 1 | 85.1 [83.2–119.9] | 119.9 [119.9–119.9] | 85.1 [85.1–85.1] | 83.2 [83.2–83.2] | 35863.0 [35863–35863] | 121.0 [121–121] | 6051.0 [6051–6051] | 707.4 [707.4–707.4] | 2258.7 [2258.7–2258.7] |
| main3, veil acceptance, 2026-11-26 | 3 | 87.2 [82.3–97.7] | 97.3 [96.4–97.7] | 84.2 [82.3–87.2] | 83.9 [82.7–92.7] | 35863.0 [35863–35863] | 112.1 [111–120.3] | 6319.0 [6319–6319] | 1925.6 [1922.3–1944.3] | 7060.9 [6863.1–7411.5] |
| veil4, veil acceptance, 2026-11-26 | 3 | 84.8 [81.5–93.7] | 90.7 [90.1–93.7] | 82.0 [81.5–85] | 84.1 [82.1–84.8] | 35863.0 [35863–35863] | 114.9 [113–115.2] | 6319.0 [6319–6319] | 639.1 [624.7–668.5] | 1970.1 [1776.9–2064.8] |

## 4. Veil, completion frame and LoAF totals

### leave-u2-1

```text
REPORT laf totals: before in_progress gone {"frames":96,"blockingMs":1781.3,"longestMs":670.2}, after {"frames":10,"blockingMs":90.1,"longestMs":316.1}
REPORT completion frame: start 105054.3 ms, duration 670.2, blocking 619.8, script part 623.7, rAF part 36.1, render part 10.4; scripts 623/186.8 forced other user-callback "TimerHandler:setTimeout"; 14.6/6.1 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 12.5/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 261 at 52968.3 ms (max 567 at 104832.9); just before the completion frame 567 at 104832.9 ms; after the window 510; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 123 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 886 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.1 ms of style and layout (frame 670.2 ms at 105054.3 ms)
```

### fixed34-u2-1

```text
REPORT laf totals: before in_progress gone {"frames":168,"blockingMs":3829,"longestMs":717.7}, after {"frames":17,"blockingMs":255.3,"longestMs":335.1}
REPORT completion frame: start 105063.5 ms, duration 717.7, blocking 666.8, script part 653.2, rAF part 48.4, render part 16.1; scripts 652.1/220.1 forced other user-callback "TimerHandler:setTimeout"; 23.7/9.1 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 13.2/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 263 at 53121.5 ms (max 567 at 104713); just before the completion frame 567 at 104713 ms; after the window 501; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 121 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 724 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 9.1 ms of style and layout (frame 717.7 ms at 105063.5 ms)
```

### leave-u2-2

```text
REPORT laf totals: before in_progress gone {"frames":96,"blockingMs":2032.1,"longestMs":720.5}, after {"frames":18,"blockingMs":88.7,"longestMs":325.5}
REPORT completion frame: start 105066.7 ms, duration 720.5, blocking 669.8, script part 670.5, rAF part 38.7, render part 11.3; scripts 669.6/205.2 forced other user-callback "TimerHandler:setTimeout"; 15.6/6.6 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 12.8/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 263 at 53224.6 ms (max 567 at 105040.9); just before the completion frame 567 at 105040.9 ms; after the window 509; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 122 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 807 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.6 ms of style and layout (frame 720.5 ms at 105066.7 ms)
```

### fixed34-u2-2

```text
REPORT laf totals: before in_progress gone {"frames":113,"blockingMs":2176.8,"longestMs":789.3}, after {"frames":36,"blockingMs":369.2,"longestMs":325.2}
REPORT completion frame: start 105058.1 ms, duration 789.3, blocking 738, script part 723, rAF part 49.8, render part 16.5; scripts 721.4/209.8 forced other user-callback "TimerHandler:setTimeout"; 24.2/9.8 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 13.8/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 261 at 53011.5 ms (max 567 at 105013.5); just before the completion frame 567 at 105013.5 ms; after the window 501; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 120 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 538 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 9.8 ms of style and layout (frame 789.3 ms at 105058.1 ms)
```

### leave-u4-1

```text
REPORT laf totals: before in_progress gone {"frames":103,"blockingMs":2145.3,"longestMs":687.2}, after {"frames":14,"blockingMs":38.5,"longestMs":340}
REPORT completion frame: start 105043.5 ms, duration 687.2, blocking 636.4, script part 635.7, rAF part 40.3, render part 11.2; scripts 634.7/201.3 forced other user-callback "TimerHandler:setTimeout"; 17.4/7.2 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 13.4/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 263 at 53398.2 ms (max 567 at 104691.5); just before the completion frame 567 at 104691.5 ms; after the window 566; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 122 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 711 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 7.2 ms of style and layout (frame 687.2 ms at 105043.5 ms)
```

### fixed34-u4-1

```text
REPORT laf totals: before in_progress gone {"frames":131,"blockingMs":2221.9,"longestMs":707.4}, after {"frames":15,"blockingMs":36.8,"longestMs":332.2}
REPORT completion frame: start 105054.6 ms, duration 707.4, blocking 656.6, script part 657.8, rAF part 38.5, render part 11.1; scripts 656.9/197 forced other user-callback "TimerHandler:setTimeout"; 15.8/6.7 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 12.7/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 259 at 52046.8 ms (max 567 at 104242.5); just before the completion frame 567 at 104242.5 ms; after the window 565; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 120 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 725 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.7 ms of style and layout (frame 707.4 ms at 105054.6 ms)
```

### fixed34-u2-3

```text
REPORT laf totals: before in_progress gone {"frames":146,"blockingMs":5049.9,"longestMs":762.7}, after {"frames":20,"blockingMs":190.1,"longestMs":349.5}
REPORT completion frame: start 105047.8 ms, duration 762.7, blocking 712, script part 703.6, rAF part 46.8, render part 12.3; scripts 703/211 forced other user-callback "TimerHandler:setTimeout"; 20.8/9 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 15.7/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 261 at 52974 ms (max 567 at 104383.5); just before the completion frame 567 at 104383.5 ms; after the window 502; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 121 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 653 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 9 ms of style and layout (frame 762.7 ms at 105047.8 ms)
```

### leave-u2-3

```text
REPORT laf totals: before in_progress gone {"frames":97,"blockingMs":2120.4,"longestMs":946.4}, after {"frames":16,"blockingMs":128.2,"longestMs":312.2}
REPORT completion frame: start 105056.3 ms, duration 946.4, blocking 895.8, script part 898.3, rAF part 37.5, render part 10.6; scripts 897.6/194 forced other user-callback "TimerHandler:setTimeout"; 15.5/6.4 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"; 12.6/0 forced other user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 261 at 52764.1 ms (max 567 at 104518.1); just before the completion frame 567 at 104518.1 ms; after the window 508; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 122 samples (most 0); 0 after the window; ux: 0 at the frame's start, 0 after drawing (of 894 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.4 ms of style and layout (frame 946.4 ms at 105056.3 ms)
```

| Run | Veiled before completion | ChatGPT rAF forced (ms) | Completion frame (ms) | Total LoAF frames | Total LoAF blocking (ms) |
| --- | --- | --- | --- | --- | --- |
| [leave-u2-1](leave-u2-1.log) | 567 | 6.1 | 670.2 | 106 | 1871.4 |
| [fixed34-u2-1](fixed34-u2-1.log) | 567 | 9.1 | 717.7 | 185 | 4084.3 |
| [leave-u2-2](leave-u2-2.log) | 567 | 6.6 | 720.5 | 114 | 2120.8 |
| [fixed34-u2-2](fixed34-u2-2.log) | 567 | 9.8 | 789.3 | 149 | 2546 |
| [leave-u4-1](leave-u4-1.log) | 567 | 7.2 | 687.2 | 117 | 2183.8 |
| [fixed34-u4-1](fixed34-u4-1.log) | 567 | 6.7 | 707.4 | 146 | 2258.7 |
| [fixed34-u2-3](fixed34-u2-3.log) | 567 | 9 | 762.7 | 166 | 5240 |
| [leave-u2-3](leave-u2-3.log) | 567 | 6.4 | 946.4 | 113 | 2248.6 |

