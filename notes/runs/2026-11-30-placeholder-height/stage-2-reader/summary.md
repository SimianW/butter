# Stage 2 reader measurements

Fixture `ats12`. The replayed answer is local. `native` is Chromium with no extension. `leave` is Butter `0.1.0-alpha.23+ph.leave` at `7f31108` with rail and bookmark enabled. Wheel input is 700 px per step. Aggregate cells show median [minimum–maximum] across runs with data. A dash means the metric was unavailable.

## 1. Verdicts

### native-1

Exit 1.

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS stream-no-jump
PASS wheel-no-jump
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 741 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS no-escape
PASS server-unchanged
```

### leave-1

Exit 0.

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
PASS wheel-no-jump
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### leave-2

Exit 0.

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
PASS wheel-no-jump
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### native-2

Exit 1.

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS stream-no-jump
PASS wheel-no-jump
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 119 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 768 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS no-escape
PASS server-unchanged
```

### leave-3

Exit 0.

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
PASS wheel-no-jump
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

## 2. Scrollbar and answer heights

All lengths are in CSS px. Thumb share is clientHeight divided by scrollHeight. The calibration measures usable travel. The track estimate adds back the modeled thumb at calibration using the probe's 20 px minimum. Proportional thumb length is share times that estimated track. The last column applies the same minimum. Calibration may include the extension's own response to dragging. The turn columns describe the last mounted turn at each snapshot. An earlier turn can be last after wheel-up.

### Before the jump to the end

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped | Thumb share (%) | Track estimate | Proportional thumb | Modeled thumb |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 9722 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-1 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 0.953 | 891 | 8.495 | 20 |
| leave-2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 0.953 | 891 | 8.495 | 20 |
| native-2 | 9722 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-3 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 0.953 | 891 | 8.495 | 20 |
| native (n=2) | 9722 [9722–9722] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] | 1.925 [1.925–1.925] | 891 [891–891] | 17.15 [17.15–17.15] | 20 [20–20] |
| leave (n=3) | 9754 [9754–9754] | 95650 [95650–95650] | 912 [912–912] | 85147.8 [85147.8–85147.8] | 612 [612–612] | 567 [567–567] | 568 [568–568] | 0.953 [0.953–0.953] | 891 [891–891] | 8.495 [8.495–8.495] | 20 [20–20] |

### After the jump to the end

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped | Thumb share (%) | Track estimate | Proportional thumb | Modeled thumb |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-1 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 | 0.984 | 891 | 8.772 | 20 |
| leave-2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 | 0.984 | 891 | 8.772 | 20 |
| native-2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-3 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 | 0.984 | 891 | 8.772 | 20 |
| native (n=2) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] | 1.925 [1.925–1.925] | 891 [891–891] | 17.15 [17.15–17.15] | 20 [20–20] |
| leave (n=3) | 91726 [91726–91726] | 92638 [92638–92638] | 912 [912–912] | 82136.4 [82136.4–82136.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] | 0.984 [0.984–0.984] | 891 [891–891] | 8.772 [8.772–8.772] | 20 [20–20] |

### After wheel-up

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped | Thumb share (%) | Track estimate | Proportional thumb | Modeled thumb |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 7969 | 47381 | 912 | 1397.8 | 25 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-1 | 5008 | 47381 | 912 | 5041.6 | 96 | 0 | 23 | 1.925 | 891 | 17.15 | 20 |
| leave-2 | 5009 | 47381 | 912 | 5041.6 | 96 | 0 | 23 | 1.925 | 891 | 17.15 | 20 |
| native-2 | 7969 | 47381 | 912 | 1397.8 | 25 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-3 | 5010 | 47381 | 912 | 5041.6 | 96 | 0 | 23 | 1.925 | 891 | 17.15 | 20 |
| native (n=2) | 7969 [7969–7969] | 47381 [47381–47381] | 912 [912–912] | 1397.8 [1397.8–1397.8] | 25 [25–25] | 0 [0–0] | 0 [0–0] | 1.925 [1.925–1.925] | 891 [891–891] | 17.15 [17.15–17.15] | 20 [20–20] |
| leave (n=3) | 5009 [5008–5010] | 47381 [47381–47381] | 912 [912–912] | 5041.6 [5041.6–5041.6] | 96 [96–96] | 0 [0–0] | 23 [23–23] | 1.925 [1.925–1.925] | 891 [891–891] | 17.15 [17.15–17.15] | 20 [20–20] |

### After wheel-down

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped | Thumb share (%) | Track estimate | Proportional thumb | Modeled thumb |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-1 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 | 1.925 | 891 | 17.15 | 20 |
| leave-2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 | 1.925 | 891 | 17.15 | 20 |
| native-2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1.925 | 891 | 17.15 | 20 |
| leave-3 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 | 1.925 | 891 | 17.15 | 20 |
| native (n=2) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] | 1.925 [1.925–1.925] | 891 [891–891] | 17.15 [17.15–17.15] | 20 [20–20] |
| leave (n=3) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] | 1.925 [1.925–1.925] | 891 [891–891] | 17.15 [17.15–17.15] | 20 [20–20] |

## 3. Wheel motion

Frame totals and tracked-frame counts are listed together. Backward and reflow thresholds are 4 px. The original step statistic counts absolute error relative to the expected screen motion. The shortfall column counts only errors toward the direction opposite that expected motion. Beyond-step scrollTop counts use a 4 px threshold. Their medians and maxima cover all steps, and can include negative values. Both frame phases use the same scrollTop step marks.

### wheel-up, after drawing

| Run | Frames | Tracked | Backward frames | Backward sum (px) | Largest backward (px) | Overshoot frames | Reflow frames | Steps | Tracked steps | Step errors >4 px | Step shortfalls >4 px | Beyond steps >4 px | Beyond median (px) | Beyond max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 273 | 273 | 0 | 0 | 0 | 0 | 0 | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| leave-1 | 381 | 381 | 1 | 33 | 33 | 8 | 0 | 60 | 60 | 2 | 2 | 48 | 853 | 1439 |
| leave-2 | 396 | 396 | 1 | 33 | 33 | 5 | 0 | 60 | 60 | 2 | 2 | 48 | 874 | 1421 |
| native-2 | 274 | 274 | 0 | 0 | 0 | 0 | 0 | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| leave-3 | 387 | 387 | 1 | 33 | 33 | 6 | 0 | 60 | 60 | 2 | 2 | 48 | 853 | 1511 |
| native (n=2) | 273.5 [273–274] | 273.5 [273–274] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=3) | 387 [381–396] | 387 [381–396] | 1 [1–1] | 33 [33–33] | 33 [33–33] | 6 [5–8] | 0 [0–0] | 60 [60–60] | 60 [60–60] | 2 [2–2] | 2 [2–2] | 48 [48–48] | 853 [853–874] | 1439 [1421–1511] |

### wheel-up, frame start

| Run | Frames | Tracked | Backward frames | Backward sum (px) | Largest backward (px) | Overshoot frames | Reflow frames | Steps | Tracked steps | Step errors >4 px | Step shortfalls >4 px | Beyond steps >4 px | Beyond median (px) | Beyond max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 273 | 273 | 0 | 0 | 0 | 0 | 0 | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| leave-1 | 381 | 381 | 2 | 543 | 510 | 11 | 0 | 60 | 60 | 2 | 2 | 48 | 853 | 1439 |
| leave-2 | 396 | 396 | 2 | 543 | 510 | 8 | 0 | 60 | 60 | 2 | 2 | 48 | 874 | 1421 |
| native-2 | 274 | 274 | 0 | 0 | 0 | 0 | 0 | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| leave-3 | 387 | 387 | 2 | 543 | 510 | 6 | 0 | 60 | 60 | 2 | 2 | 48 | 853 | 1511 |
| native (n=2) | 273.5 [273–274] | 273.5 [273–274] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=3) | 387 [381–396] | 387 [381–396] | 2 [2–2] | 543 [543–543] | 510 [510–510] | 8 [6–11] | 0 [0–0] | 60 [60–60] | 60 [60–60] | 2 [2–2] | 2 [2–2] | 48 [48–48] | 853 [853–874] | 1439 [1421–1511] |

### wheel-down, after drawing

| Run | Frames | Tracked | Backward frames | Backward sum (px) | Largest backward (px) | Overshoot frames | Reflow frames | Steps | Tracked steps | Step errors >4 px | Step shortfalls >4 px | Beyond steps >4 px | Beyond median (px) | Beyond max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 309 | 309 | 0 | 0 | 0 | 0 | 0 | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| leave-1 | 533 | 533 | 0 | 0 | 0 | 0 | 0 | 60 | 60 | 0 | 0 | 0 | 0 | 0 |
| leave-2 | 535 | 535 | 0 | 0 | 0 | 0 | 0 | 60 | 60 | 0 | 0 | 0 | 0 | 0 |
| native-2 | 313 | 313 | 0 | 0 | 0 | 0 | 0 | 55 | 55 | 0 | 0 | 0 | 0 | 0 |
| leave-3 | 549 | 549 | 0 | 0 | 0 | 0 | 0 | 60 | 60 | 0 | 0 | 0 | 0 | 0 |
| native (n=2) | 311 [309–313] | 311 [309–313] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=3) | 535 [533–549] | 535 [533–549] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |

### wheel-down, frame start

| Run | Frames | Tracked | Backward frames | Backward sum (px) | Largest backward (px) | Overshoot frames | Reflow frames | Steps | Tracked steps | Step errors >4 px | Step shortfalls >4 px | Beyond steps >4 px | Beyond median (px) | Beyond max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 309 | 308 | 0 | 0 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 | 0 | 0 |
| leave-1 | 533 | 533 | 0 | 0 | 0 | 0 | 0 | 60 | 60 | 0 | 0 | 0 | 0 | 0 |
| leave-2 | 535 | 535 | 0 | 0 | 0 | 0 | 0 | 60 | 60 | 0 | 0 | 0 | 0 | 0 |
| native-2 | 313 | 311 | 0 | 0 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 | 0 | 0 |
| leave-3 | 549 | 549 | 0 | 0 | 0 | 0 | 0 | 60 | 60 | 0 | 0 | 0 | 0 | 0 |
| native (n=2) | 311 [309–313] | 309.5 [308–311] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 54 [54–54] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=3) | 535 [533–549] | 535 [533–549] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |

## 4. Scrollbar drag

The measured gap is scrollTop reached minus scrollTop implied by the pre-drag calibration. The largest gap is selected by magnitude and displayed with its sign.

| Run | Start scrollHeight | End scrollHeight | Start scrollTop | End scrollTop | Usable travel (px) | Backward drawn | Reflow drawn | Backward at frame start | Reflow at frame start | Largest measured gap (px) | Move | Moves with gap magnitude >4 px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 1 | 33 | 0 |
| leave-1 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 |
| leave-2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 |
| native-2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 1 | 33 | 0 |
| leave-3 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 |
| native (n=2) | 47381 [47381–47381] | 47381 [47381–47381] | 46469 [46469–46469] | 35799 [35799–35799] | 871 [871–871] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 1 [1–1] | 33 [33–33] | 0 [0–0] |
| leave (n=3) | 47381 [47381–47381] | 47381 [47381–47381] | 46469 [46469–46469] | 35799 [35799–35799] | 871 [871–871] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0.8 [0.8–0.8] | 5 [5–5] | 0 [0–0] |

## 5. Existing harness measurements

### native-1

```text
REPORT completion frame: start 105017.5 ms, duration 742, blocking 674, script part 593.4, rAF part 94.6, render part 54; scripts 575.4/193.4 forced other user-callback "TimerHandler:setTimeout"; 52.4/49.7 forced chatgpt:76629.4fb0f7ea7a.js user-callback "ResizeObserverCallback"; 43.9/0 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 0 at 53909.4 ms (max 1 at 85564.4); just before the completion frame 0 at 104924.2 ms; after the window 0; veiled but not content-visibility auto: max 1 in samples, 0 after the window
REPORT scroll probe, wheel-up phase: 0 wrapped writes, 55 scroll events; by world/kind/top frames: []
REPORT veil probe, wheel phase (55 wheel events up, 55 down): frames sampled 741 (point hits on an answer block 3635), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT view shift up (55 steps): 4/55 over 4px (-700, -700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0); in the streamed answer: 4/52 over 4px (-700, -700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0)
REPORT view shift down (55 steps, ended fromEnd 0): 0/55 over 4px, median 0, max 0 (lost 0, none 0, clamped 0); in the streamed answer: 0/52 over 4px, median 0, max 0 (lost 0, none 0, clamped 0)
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 741 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 741 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: not judged, no block was veiled just before the completion frame
```

### leave-1

```text
REPORT completion frame: start 105028.6 ms, duration 679.5, blocking 628.1, script part 640, rAF part 27.7, render part 11.8; scripts 638.3/188.3 forced other user-callback "TimerHandler:setTimeout"; 15.2/6.4 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 259 at 52113.8 ms (max 566 at 104063.1); just before the completion frame 566 at 104063.1 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT scroll probe, wheel-up phase: 222 wrapped writes, 492 scroll events; by world/kind/top frames: [["MAIN scrollTo:before proto.<computed> [as scrollTo] (<anonymous>:31:168) < ah (page:/cdn/assets/76629.4fb0f7ea7a.js:1:263782)",222]]
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1126 (point hits on an answer block 5493), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT view shift up (60 steps): 13/60 over 4px (-510, 662, 765, 749, 720, 433, 757, 659, 455, 706, 843, 664, -33 px), median 0.3, max 843 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 662, 765, 749, 720, 433, 757, 659, 455, 706, 843, 664 px), median 0.35, max 843 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 121 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1126 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.4 ms of style and layout (frame 679.5 ms at 105028.6 ms)
PASS veil-effective
```

### leave-2

```text
REPORT completion frame: start 105020.7 ms, duration 680.5, blocking 629.6, script part 644.6, rAF part 25.4, render part 10.5; scripts 643.6/192.7 forced other user-callback "TimerHandler:setTimeout"; 15.7/6.7 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 261 at 52741.3 ms (max 567 at 104146.1); just before the completion frame 567 at 104146.1 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1144 (point hits on an answer block 5616), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT view shift up (60 steps): 13/60 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 706, 749, 840, 664, -33 px), median 0.5, max 840 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 706, 749, 840, 664 px), median 0.5, max 840 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1144 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.7 ms of style and layout (frame 680.5 ms at 105020.7 ms)
PASS veil-effective
```

### native-2

```text
REPORT completion frame: start 105248.7 ms, duration 775.2, blocking 723.5, script part 626.1, rAF part 93.7, render part 55.4; scripts 624.1/191.9 forced other user-callback "TimerHandler:setTimeout"; 54/51.6 forced chatgpt:76629.4fb0f7ea7a.js user-callback "ResizeObserverCallback"; 48.1/0 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 0 at 53625.4 ms (max 1 at 13488.1); just before the completion frame 0 at 104788.9 ms; after the window 0; veiled but not content-visibility auto: max 1 in samples, 0 after the window
REPORT veil probe, wheel phase (55 wheel events up, 55 down): frames sampled 768 (point hits on an answer block 3762), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT view shift up (55 steps): 3/55 over 4px (-700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0); in the streamed answer: 3/52 over 4px (-700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0)
REPORT view shift down (55 steps, ended fromEnd 0): 0/55 over 4px, median 0, max 0 (lost 0, none 0, clamped 0); in the streamed answer: 0/52 over 4px, median 0, max 0 (lost 0, none 0, clamped 0)
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 119 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 768 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 119 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 768 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: not judged, no block was veiled just before the completion frame
```

### leave-3

```text
REPORT completion frame: start 105047.8 ms, duration 664.7, blocking 613.7, script part 629.3, rAF part 24.9, render part 10.5; scripts 628.1/187.8 forced other user-callback "TimerHandler:setTimeout"; 15.4/6.7 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
REPORT veil counts (last turn): mid-stream 261 at 53031.4 ms (max 566 at 104276.4); just before the completion frame 566 at 104276.4 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1145 (point hits on an answer block 5626), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT view shift up (60 steps): 13/60 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 963, 1145, 1261, 948, -33 px), median 0.5, max 1261 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 963, 1145, 1261, 948 px), median 0.5, max 1261 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 125 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1145 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.7 ms of style and layout (frame 664.7 ms at 105047.8 ms)
PASS veil-effective
```

### Existing view shift

Wheel-up

| Run | Steps | Tracked | >4 px | Median (px) | Max (px) | Answer steps | Answer tracked | Answer >4 px | Answer median (px) | Answer max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 55 | 55 | 4 | 0 | 700 | 52 | 52 | 4 | 0 | 700 |
| leave-1 | 60 | 60 | 13 | 0.3 | 843 | 56 | 56 | 12 | 0.35 | 843 |
| leave-2 | 60 | 60 | 13 | 0.5 | 840 | 56 | 56 | 12 | 0.5 | 840 |
| native-2 | 55 | 55 | 3 | 0 | 700 | 52 | 52 | 3 | 0 | 700 |
| leave-3 | 60 | 60 | 13 | 0.5 | 1261 | 56 | 56 | 12 | 0.5 | 1261 |
| native (n=2) | 55 [55–55] | 55 [55–55] | 3.5 [3–4] | 0 [0–0] | 700 [700–700] | 52 [52–52] | 52 [52–52] | 3.5 [3–4] | 0 [0–0] | 700 [700–700] |
| leave (n=3) | 60 [60–60] | 60 [60–60] | 13 [13–13] | 0.5 [0.3–0.5] | 843 [840–1261] | 56 [56–56] | 56 [56–56] | 12 [12–12] | 0.5 [0.35–0.5] | 843 [840–1261] |

Wheel-down

| Run | Steps | Tracked | >4 px | Median (px) | Max (px) | Answer steps | Answer tracked | Answer >4 px | Answer median (px) | Answer max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 55 | 55 | 0 | 0 | 0 | 52 | 52 | 0 | 0 | 0 |
| leave-1 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| leave-2 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| native-2 | 55 | 55 | 0 | 0 | 0 | 52 | 52 | 0 | 0 | 0 |
| leave-3 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| native (n=2) | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 52 [52–52] | 52 [52–52] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=3) | 60 [60–60] | 59 [59–59] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 54 [54–54] | 0 [0–0] | 0 [0–0] | 0 [0–0] |

### Wrapped scroll writes during wheel-up

| Run | Writes | MAIN | ISOLATED | Other world | Scroll events |
| --- | --- | --- | --- | --- | --- |
| native-1 | 0 | 0 | 0 | 0 | 55 |
| leave-1 | 222 | 222 | 0 | 0 | 492 |

### Veil probes

| Run | Wheel frames | Wheel point hits | Wheel veiled frames | Wheel leaks at start | Wheel leaks drawn | Mid frames | Mid point hits | Mid veiled frames | Mid leaks at start | Mid leaks drawn | Veiled before completion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 741 | 3635 | 0 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 0 |
| leave-1 | 1126 | 5493 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 566 |
| leave-2 | 1144 | 5616 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 567 |
| native-2 | 768 | 3762 | 0 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 0 |
| leave-3 | 1145 | 5626 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 566 |
| native (n=2) | 754.5 [741–768] | 3698.5 [3635–3762] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=3) | 1144 [1126–1145] | 5616 [5493–5626] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 566 [566–567] |

### Completion frame (ms)

| Run | Start after Enter | Duration | Blocking | Script | rAF callbacks | Render | ChatGPT rAF forced style/layout |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 | 105017.5 | 742 | 674 | 593.4 | 94.6 | 54 | 0 |
| leave-1 | 105028.6 | 679.5 | 628.1 | 640 | 27.7 | 11.8 | 6.4 |
| leave-2 | 105020.7 | 680.5 | 629.6 | 644.6 | 25.4 | 10.5 | 6.7 |
| native-2 | 105248.7 | 775.2 | 723.5 | 626.1 | 93.7 | 55.4 | 0 |
| leave-3 | 105047.8 | 664.7 | 613.7 | 629.3 | 24.9 | 10.5 | 6.7 |
| native (n=2) | 105133.1 [105017.5–105248.7] | 758.6 [742–775.2] | 698.75 [674–723.5] | 609.75 [593.4–626.1] | 94.15 [93.7–94.6] | 54.7 [54–55.4] | 0 [0–0] |
| leave (n=3) | 105028.6 [105020.7–105047.8] | 679.5 [664.7–680.5] | 628.1 [613.7–629.6] | 640 [629.3–644.6] | 25.4 [24.9–27.7] | 10.5 [10.5–11.8] | 6.7 [6.4–6.7] |

## 6. Last-turn block list before the jump

Derived from `reader.blocks.rows` in each run's OUT JSON.

| Run | Held | Not held | Not-held mean border-box (px) | Held mean border-box (px) | Total margins (px) |
| --- | --- | --- | --- | --- | --- |
| native-1 | 0 | 612 | 44.901 | — | 7372 |
| leave-1 | 567 | 45 | 28.38 | 131.287 | 7372 |
| leave-2 | 567 | 45 | 28.38 | 131.287 | 7372 |
| native-2 | 0 | 612 | 44.901 | — | 7372 |
| leave-3 | 567 | 45 | 28.38 | 131.287 | 7372 |
| native (n=2) | 0 [0–0] | 612 [612–612] | 44.901 [44.901–44.901] | — | 7372 [7372–7372] |
| leave (n=3) | 567 [567–567] | 45 [45–45] | 28.38 [28.38–28.38] | 131.287 [131.287–131.287] | 7372 [7372–7372] |

## 7. Can the probe be trusted

- The two native runs tracked all 1,169 after-drawing wheel frames and 1,166 of 1,169 frame-start wheel frames. Both directions had zero backward, overshoot and reflow frames at both sample phases. All 220 after-drawing steps had zero error. Usable drag travel was 871 px in both runs. Calibration brought the largest gap from 111.7 px with the assumed track to 1 px with the measured travel.
- The older wheel-up endpoint readings missed movement on four native steps in `native-1` and three in `native-2`. Each of those reads reported zero scrollTop and block motion, giving a −700 px shift. By the next step mark the reader probe recorded the full requested travel. The separate veil verdict flagged one opacity-0 block in one of 122 native stream samples and two of 119 in the other run. Both native runs had zero sampled opacity-0 leaks after the stream window and during the wheel and midpoint probes.
- The same two wheel-up shortfalls occurred in all three Butter runs. The first 700 px input combined with a 510 px height drop to yield 190 px of net content motion in the posted-task sample. Frame start recorded the 700 px motion and 510 px reversal separately. The posted-task sample cannot establish whether that intermediate reversal reached the display. Step 55 recorded 33 px of backward motion outside the streamed answer with a 33 px height drop and zero simultaneous scrollTop change. Overshoot flags exceeded 700 px by at most 0.5 px after drawing and 0.9 px at frame start.
- The hit test can track transcript elements behind the header, composer and any seek preview. All five drag trials ran after the wheel traversal and started and ended at scrollHeight 47,381 px. The Butter traversal had already brought held blocks to zero. These trials establish the settled-height drag result. Dragging with held blocks still present remains unmeasured.
- The probe ran unchanged.
