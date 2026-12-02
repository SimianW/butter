# Stage 3 placeholder candidates

Fixture `ats12`, 700 px per wheel step. Native and the first three leave runs are from stage 2. The stage 3 builds are Butter `0.1.0-alpha.23+ph.leave` (120 px), `+ph.fixed42.5` (42.5 px), and `+ph.adaptive` on `7f31108`, with rail and bookmark enabled. Medians and ranges include the stage 2 rows. Stage 2 ran the scroll-write probe on native-1 and leave-1. A dash indicates an unavailable measurement or a field without a numeric aggregate.

## 1. Verdicts

| Run | Exit | PASS | FAIL |
| --- | --- | --- | --- |
| native-1 · stage 2 | 1 | 7 | 1 |
| leave-1 · stage 2 | 0 | 14 | 0 |
| leave-2 · stage 2 | 0 | 14 | 0 |
| native-2 · stage 2 | 1 | 7 | 1 |
| leave-3 · stage 2 | 0 | 14 | 0 |
| fixed-1 | 0 | 14 | 0 |
| adaptive-1 | 0 | 14 | 0 |
| leave-4 | 0 | 14 | 0 |
| adaptive-2 | 0 | 14 | 0 |
| fixed-2 | 0 | 14 | 0 |
| native (n=2) · stage 2 | 1 [1–1] | 7 [7–7] | 1 [1–1] |
| leave (n=4) | 0 [0–0] | 14 [14–14] | 0 [0–0] |
| fixed (n=2) | 0 [0–0] | 14 [14–14] | 0 [0–0] |
| adaptive (n=2) | 0 [0–0] | 14 [14–14] | 0 [0–0] |

### native-1 · stage 2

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

### leave-1 · stage 2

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

### leave-2 · stage 2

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

### native-2 · stage 2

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

### leave-3 · stage 2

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

### fixed-1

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

### adaptive-1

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

### leave-4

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

### adaptive-2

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

### fixed-2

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

Lengths are in CSS px. The last mounted turn can be an earlier answer after wheel-up. The before-jump ratio uses the native 36,911.3 px last-turn height.

### Before the jump to the end

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped | Last turn / native |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 9722 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1 |
| leave-1 · stage 2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 2.307 |
| leave-2 · stage 2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 2.307 |
| native-2 · stage 2 | 9722 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1 |
| leave-3 · stage 2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 2.307 |
| fixed-1 | 9754 | 51707 | 912 | 41205.3 | 612 | 567 | 568 | 1.116 |
| adaptive-1 | 9754 | 57997 | 912 | 47495.4 | 612 | 567 | 568 | 1.287 |
| leave-4 | 9754 | 95582 | 912 | 85079.8 | 612 | 566 | 568 | 2.305 |
| adaptive-2 | 9754 | 58511 | 912 | 48009.3 | 612 | 567 | 568 | 1.301 |
| fixed-2 | 9754 | 51707 | 912 | 41205.3 | 612 | 567 | 568 | 1.116 |
| native (n=2) · stage 2 | 9722 [9722–9722] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] | 1 [1–1] |
| leave (n=4) | 9754 [9754–9754] | 95650 [95582–95650] | 912 [912–912] | 85147.8 [85079.8–85147.8] | 612 [612–612] | 567 [566–567] | 568 [568–568] | 2.307 [2.305–2.307] |
| fixed (n=2) | 9754 [9754–9754] | 51707 [51707–51707] | 912 [912–912] | 41205.3 [41205.3–41205.3] | 612 [612–612] | 567 [567–567] | 568 [568–568] | 1.116 [1.116–1.116] |
| adaptive (n=2) | 9754 [9754–9754] | 58254 [57997–58511] | 912 [912–912] | 47752.35 [47495.4–48009.3] | 612 [612–612] | 567 [567–567] | 568 [568–568] | 1.294 [1.287–1.301] |

### After the jump to the end

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| leave-1 · stage 2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| leave-2 · stage 2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| native-2 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| leave-3 · stage 2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| fixed-1 | 50341 | 51253 | 912 | 40751.4 | 612 | 534 | 557 |
| adaptive-1 | 56265 | 57177 | 912 | 46675.5 | 612 | 534 | 557 |
| leave-4 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| adaptive-2 | 56749 | 57661 | 912 | 47159.4 | 612 | 534 | 557 |
| fixed-2 | 50341 | 51253 | 912 | 40751.4 | 612 | 534 | 557 |
| native (n=2) · stage 2 | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] |
| leave (n=4) | 91726 [91726–91726] | 92638 [92638–92638] | 912 [912–912] | 82136.4 [82136.4–82136.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] |
| fixed (n=2) | 50341 [50341–50341] | 51253 [51253–51253] | 912 [912–912] | 40751.4 [40751.4–40751.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] |
| adaptive (n=2) | 56507 [56265–56749] | 57419 [57177–57661] | 912 [912–912] | 46917.45 [46675.5–47159.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] |

### After wheel-up

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 7969 | 47381 | 912 | 1397.8 | 25 | 0 | 0 |
| leave-1 · stage 2 | 5008 | 47381 | 912 | 5041.6 | 96 | 0 | 23 |
| leave-2 · stage 2 | 5009 | 47381 | 912 | 5041.6 | 96 | 0 | 23 |
| native-2 · stage 2 | 7969 | 47381 | 912 | 1397.8 | 25 | 0 | 0 |
| leave-3 · stage 2 | 5010 | 47381 | 912 | 5041.6 | 96 | 0 | 23 |
| fixed-1 | 4693 | 47478 | 912 | 5041.6 | 96 | 0 | 31 |
| adaptive-1 | 5165 | 47381 | 912 | 5041.6 | 96 | 0 | 16 |
| leave-4 | 5011 | 47381 | 912 | 5041.6 | 96 | 0 | 17 |
| adaptive-2 | 4786 | 47478 | 912 | 5041.6 | 96 | 0 | 29 |
| fixed-2 | 4693 | 47478 | 912 | 5041.6 | 96 | 0 | 31 |
| native (n=2) · stage 2 | 7969 [7969–7969] | 47381 [47381–47381] | 912 [912–912] | 1397.8 [1397.8–1397.8] | 25 [25–25] | 0 [0–0] | 0 [0–0] |
| leave (n=4) | 5009.5 [5008–5011] | 47381 [47381–47381] | 912 [912–912] | 5041.6 [5041.6–5041.6] | 96 [96–96] | 0 [0–0] | 23 [17–23] |
| fixed (n=2) | 4693 [4693–4693] | 47478 [47478–47478] | 912 [912–912] | 5041.6 [5041.6–5041.6] | 96 [96–96] | 0 [0–0] | 31 [31–31] |
| adaptive (n=2) | 4975.5 [4786–5165] | 47429.5 [47381–47478] | 912 [912–912] | 5041.6 [5041.6–5041.6] | 96 [96–96] | 0 [0–0] | 22.5 [16–29] |

### After wheel-down

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| leave-1 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| leave-2 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| native-2 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| leave-3 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| fixed-1 | 46566 | 47478 | 912 | 36911.3 | 612 | 0 | 557 |
| adaptive-1 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| leave-4 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| adaptive-2 | 46566 | 47478 | 912 | 36911.3 | 612 | 0 | 557 |
| fixed-2 | 46566 | 47478 | 912 | 36911.3 | 612 | 0 | 557 |
| native (n=2) · stage 2 | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] |
| leave (n=4) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] |
| fixed (n=2) | 46566 [46566–46566] | 47478 [47478–47478] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] |
| adaptive (n=2) | 46517.5 [46469–46566] | 47429.5 [47381–47478] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] |

## 3. Placeholder and last-turn block heights before the jump

The per-block list records border-box heights. Leave's held blocks measure 120 px or 152 px, depending on the block. The inferred intrinsic size adjusts the leave build's 120 px value by the median change across matching held blocks. The mean of the non-held blocks describes the before-jump snapshot. The marker samples the rendered blocks at the first skip. The rounded non-held mean applies the marker's rounding and clamping to the snapshot.

| Run | Held | Non-held | Non-held mean (px) | Held mean (px) | Inferred intrinsic size (px) | Rounded non-held mean (px) | Held border-box px × count |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 0 | 612 | 44.901 | — | — | 44.9 | — |
| leave-1 · stage 2 | 567 | 45 | 28.38 | 131.287 | 120 | 28.4 | 120 × 367, 152 × 200 |
| leave-2 · stage 2 | 567 | 45 | 28.38 | 131.287 | 120 | 28.4 | 120 × 367, 152 × 200 |
| native-2 · stage 2 | 0 | 612 | 44.901 | — | — | 44.9 | — |
| leave-3 · stage 2 | 567 | 45 | 28.38 | 131.287 | 120 | 28.4 | 120 × 367, 152 × 200 |
| fixed-1 | 567 | 45 | 28.38 | 53.787 | 42.5 | 28.4 | 42.5 × 367, 74.5 × 200 |
| adaptive-1 | 567 | 45 | 28.38 | 64.887 | 53.6 | 28.4 | 53.6 × 367, 85.6 × 200 |
| leave-4 | 566 | 46 | 28.893 | 131.307 | 120 | 28.9 | 120 × 366, 152 × 200 |
| adaptive-2 | 567 | 45 | 28.38 | 65.787 | 54.5 | 28.4 | 54.5 × 367, 86.5 × 200 |
| fixed-2 | 567 | 45 | 28.38 | 53.787 | 42.5 | 28.4 | 42.5 × 367, 74.5 × 200 |
| native (n=2) · stage 2 | 0 [0–0] | 612 [612–612] | 44.901 [44.901–44.901] | — | — | 44.9 [44.9–44.9] | — |
| leave (n=4) | 567 [566–567] | 45 [45–46] | 28.38 [28.38–28.893] | 131.287 [131.287–131.307] | 120 [120–120] | 28.4 [28.4–28.9] | — |
| fixed (n=2) | 567 [567–567] | 45 [45–45] | 28.38 [28.38–28.38] | 53.787 [53.787–53.787] | 42.5 [42.5–42.5] | 28.4 [28.4–28.4] | — |
| adaptive (n=2) | 567 [567–567] | 45 [45–45] | 28.38 [28.38–28.38] | 65.337 [64.887–65.787] | 54.05 [53.6–54.5] | 28.4 [28.4–28.4] | — |

## 4. Wheel motion

Backward and in-view reflow use 4 px thresholds. Both overshoot columns count absolute frame motion from tracked after-drawing or frame-start rows. A shortfall is motion more than 4 px against the clamped expected step, and its signed value is listed as px@step. The scrollTop beyond-step count uses a 4 px threshold. Its median and maximum cover all steps. Frame-start samples can capture a state that was never drawn.

### wheel-up, after drawing

| Run | Frames | Tracked | Backward count | Backward sum (px) | Largest backward (px) | >700 px | >704 px | Largest >704 (px) | Reflow count | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 273 | 273 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 381 | 381 | 1 | 33 | 33 | 8 | 0 | 0 | 0 | -33@55 |
| leave-2 · stage 2 | 396 | 396 | 1 | 33 | 33 | 5 | 0 | 0 | 0 | -33@55 |
| native-2 · stage 2 | 274 | 274 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 387 | 387 | 1 | 33 | 33 | 6 | 0 | 0 | 0 | -33@55 |
| fixed-1 | 404 | 403 | 1 | 98.3 | 98.3 | 4 | 0 | 0 | 0 | -98.3@1 |
| adaptive-1 | 399 | 399 | 3 | 520.6 | 281.1 | 3 | 0 | 0 | 0 | -281.1@34 |
| leave-4 | 382 | 382 | 1 | 33 | 33 | 5 | 0 | 0 | 0 | -33@55 |
| adaptive-2 | 408 | 408 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | — |
| fixed-2 | 407 | 405 | 0 | 0 | 0 | 7 | 0 | 0 | 0 | — |
| native (n=2) · stage 2 | 273.5 [273–274] | 273.5 [273–274] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=4) | 384.5 [381–396] | 384.5 [381–396] | 1 [1–1] | 33 [33–33] | 33 [33–33] | 5.5 [5–8] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed (n=2) | 405.5 [404–407] | 404 [403–405] | 0.5 [0–1] | 49.15 [0–98.3] | 49.15 [0–98.3] | 5.5 [4–7] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| adaptive (n=2) | 403.5 [399–408] | 403.5 [399–408] | 1.5 [0–3] | 260.3 [0–520.6] | 140.55 [0–281.1] | 3 [3–3] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

### wheel-up, per step after drawing

| Run | Steps | Tracked | Absolute step errors >4 px | Shortfalls >4 px | Beyond >4 px | Beyond median (px) | Beyond max (px) | Shortfalls (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 60 | 60 | 2 | 2 | 48 | 853 | 1439 | -510@1 -33@55 |
| leave-2 · stage 2 | 60 | 60 | 2 | 2 | 48 | 874 | 1421 | -510@1 -33@55 |
| native-2 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 60 | 60 | 2 | 2 | 48 | 853 | 1511 | -510@1 -33@55 |
| fixed-1 | 60 | 59 | 2 | 2 | 37 | 78 | 231 | -98.3@1 -33@55 |
| adaptive-1 | 60 | 60 | 4 | 4 | 40 | 181 | 410 | -178.2@1 -281.7@34 -206.5@37 -33@55 |
| leave-4 | 60 | 60 | 2 | 2 | 48 | 809.5 | 1515 | -510@1 -33@55 |
| adaptive-2 | 60 | 60 | 2 | 2 | 40 | 211 | 432 | -187.3@1 -33@55 |
| fixed-2 | 60 | 58 | 1 | 1 | 37 | 78 | 231 | -98.3@1 |
| native (n=2) · stage 2 | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=4) | 60 [60–60] | 60 [60–60] | 2 [2–2] | 2 [2–2] | 48 [48–48] | 853 [809.5–874] | 1475 [1421–1515] | — |
| fixed (n=2) | 60 [60–60] | 58.5 [58–59] | 1.5 [1–2] | 1.5 [1–2] | 37 [37–37] | 78 [78–78] | 231 [231–231] | — |
| adaptive (n=2) | 60 [60–60] | 60 [60–60] | 3 [2–4] | 3 [2–4] | 40 [40–40] | 196 [181–211] | 421 [410–432] | — |

### wheel-up, frame start

| Run | Frames | Tracked | Backward count | Backward sum (px) | Largest backward (px) | >700 px | >704 px | Largest >704 (px) | Reflow count | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 273 | 273 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 381 | 381 | 2 | 543 | 510 | 11 | 0 | 0 | 0 | -510@1 |
| leave-2 · stage 2 | 396 | 396 | 2 | 543 | 510 | 8 | 0 | 0 | 0 | -510@1 |
| native-2 · stage 2 | 274 | 274 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 387 | 387 | 2 | 543 | 510 | 6 | 0 | 0 | 0 | -510@1 |
| fixed-1 | 404 | 400 | 1 | 98.3 | 98.3 | 0 | 0 | 0 | 0 | -98.3@1 |
| adaptive-1 | 399 | 399 | 4 | 698.8 | 281.1 | 0 | 0 | 0 | 0 | -281.1@34 |
| leave-4 | 382 | 382 | 2 | 543 | 510 | 9 | 0 | 0 | 0 | -510@1 |
| adaptive-2 | 408 | 406 | 2 | 220.3 | 187.3 | 0 | 0 | 0 | 0 | -187.3@1 |
| fixed-2 | 407 | 403 | 1 | 98.3 | 98.3 | 0 | 0 | 0 | 0 | -98.3@1 |
| native (n=2) · stage 2 | 273.5 [273–274] | 273.5 [273–274] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=4) | 384.5 [381–396] | 384.5 [381–396] | 2 [2–2] | 543 [543–543] | 510 [510–510] | 8.5 [6–11] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed (n=2) | 405.5 [404–407] | 401.5 [400–403] | 1 [1–1] | 98.3 [98.3–98.3] | 98.3 [98.3–98.3] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| adaptive (n=2) | 403.5 [399–408] | 402.5 [399–406] | 3 [2–4] | 459.55 [220.3–698.8] | 234.2 [187.3–281.1] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

### wheel-down, after drawing

| Run | Frames | Tracked | Backward count | Backward sum (px) | Largest backward (px) | >700 px | >704 px | Largest >704 (px) | Reflow count | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 309 | 309 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 533 | 533 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-2 · stage 2 | 535 | 535 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 313 | 313 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 549 | 549 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-1 | 507 | 507 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| adaptive-1 | 530 | 530 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-4 | 528 | 528 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| adaptive-2 | 531 | 531 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-2 | 516 | 516 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native (n=2) · stage 2 | 311 [309–313] | 311 [309–313] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=4) | 534 [528–549] | 534 [528–549] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed (n=2) | 511.5 [507–516] | 511.5 [507–516] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| adaptive (n=2) | 530.5 [530–531] | 530.5 [530–531] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

### wheel-down, per step after drawing

| Run | Steps | Tracked | Absolute step errors >4 px | Shortfalls >4 px | Beyond >4 px | Beyond median (px) | Beyond max (px) | Shortfalls (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| leave-2 · stage 2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-1 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| adaptive-1 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| leave-4 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| adaptive-2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — |
| native (n=2) · stage 2 | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=4) | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed (n=2) | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| adaptive (n=2) | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

### wheel-down, frame start

| Run | Frames | Tracked | Backward count | Backward sum (px) | Largest backward (px) | >700 px | >704 px | Largest >704 (px) | Reflow count | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 309 | 308 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 533 | 533 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-2 · stage 2 | 535 | 535 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 313 | 311 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 549 | 549 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-1 | 507 | 507 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| adaptive-1 | 530 | 529 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-4 | 528 | 528 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| adaptive-2 | 531 | 531 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-2 | 516 | 516 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native (n=2) · stage 2 | 311 [309–313] | 309.5 [308–311] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=4) | 534 [528–549] | 534 [528–549] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed (n=2) | 511.5 [507–516] | 511.5 [507–516] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| adaptive (n=2) | 530.5 [530–531] | 530 [529–531] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

## 5. Scrollbar drag

The drag follows the wheel and midpoint probes. The after-wheel-down snapshot counts the held blocks before the drag. Measured gap is scrollTop reached minus scrollTop implied by the pre-drag calibration. The largest gap retains its sign.

| Run | Start scrollHeight | End scrollHeight | Start scrollTop | End scrollTop | Usable travel (px) | Backward drawn | Reflow drawn | Backward at start | Reflow at start | Largest measured gap (px) | Move | Moves with gap >4 px | Held after wheel-down | Moves | Drawn frames | Calibration scrollTop change (px) | Travel from final move (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 1 | 33 | 0 | 0 | 40 | 187 | -1067 | 871.022 |
| leave-1 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 | 0 | 40 | 395 | -1067 | 871.022 |
| leave-2 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 | 0 | 40 | 412 | -1067 | 871.022 |
| native-2 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 1 | 33 | 0 | 0 | 40 | 189 | -1067 | 871.022 |
| leave-3 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 | 0 | 40 | 416 | -1067 | 871.022 |
| fixed-1 | 47478 | 47478 | 46566 | 35820 | 830.1 | 0 | 0 | 0 | 0 | 473.4 | 40 | 39 | 0 | 40 | 415 | -1122 | 866.667 |
| adaptive-1 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 | 0 | 40 | 417 | -1067 | 871.022 |
| leave-4 | 47381 | 47381 | 46469 | 35799 | 871 | 0 | 0 | 0 | 0 | 0.8 | 5 | 0 | 0 | 40 | 418 | -1067 | 871.022 |
| adaptive-2 | 47478 | 47478 | 46566 | 35820 | 830.1 | 0 | 0 | 0 | 0 | 473.4 | 40 | 39 | 0 | 40 | 419 | -1122 | 866.667 |
| fixed-2 | 47478 | 47478 | 46566 | 35820 | 830.1 | 0 | 0 | 0 | 0 | 473.4 | 40 | 39 | 0 | 40 | 408 | -1122 | 866.667 |
| native (n=2) · stage 2 | 47381 [47381–47381] | 47381 [47381–47381] | 46469 [46469–46469] | 35799 [35799–35799] | 871 [871–871] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 1 [1–1] | 33 [33–33] | 0 [0–0] | 0 [0–0] | 40 [40–40] | 188 [187–189] | -1067 [-1067–-1067] | 871.022 [871.022–871.022] |
| leave (n=4) | 47381 [47381–47381] | 47381 [47381–47381] | 46469 [46469–46469] | 35799 [35799–35799] | 871 [871–871] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0.8 [0.8–0.8] | 5 [5–5] | 0 [0–0] | 0 [0–0] | 40 [40–40] | 414 [395–418] | -1067 [-1067–-1067] | 871.022 [871.022–871.022] |
| fixed (n=2) | 47478 [47478–47478] | 47478 [47478–47478] | 46566 [46566–46566] | 35820 [35820–35820] | 830.1 [830.1–830.1] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 473.4 [473.4–473.4] | 40 [40–40] | 39 [39–39] | 0 [0–0] | 40 [40–40] | 411.5 [408–415] | -1122 [-1122–-1122] | 866.667 [866.667–866.667] |
| adaptive (n=2) | 47429.5 [47381–47478] | 47429.5 [47381–47478] | 46517.5 [46469–46566] | 35809.5 [35799–35820] | 850.55 [830.1–871] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 237.1 [0.8–473.4] | 22.5 [5–40] | 19.5 [0–39] | 0 [0–0] | 40 [40–40] | 418 [417–419] | -1094.5 [-1122–-1067] | 868.844 [866.667–871.022] |

Calibration uses the initial 20 px test move. Travel from the final move uses the scrollTop change over the full 200 px drag. Across all sampled moves, scrollHeight was 47,478 px on fixed-1, adaptive-2 and fixed-2 and 47,381 px on the other runs.

## 6. Veil

| Run | Wheel frames | Wheel point hits | Wheel veiled frames | Wheel leaks at start | Wheel leaks drawn | Mid frames | Mid point hits | Mid veiled frames | Mid leaks at start | Mid leaks drawn | Veiled before completion | Forced style/layout (ms) | Leak samples | Total stream samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 741 | 3635 | 0 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 0 | — | 1 | 122 |
| leave-1 · stage 2 | 1126 | 5493 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 566 | 6.4 | 0 | 121 |
| leave-2 · stage 2 | 1144 | 5616 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 567 | 6.7 | 0 | 124 |
| native-2 · stage 2 | 768 | 3762 | 0 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 0 | — | 2 | 119 |
| leave-3 · stage 2 | 1145 | 5626 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 566 | 6.7 | 0 | 125 |
| fixed-1 | 1121 | 5484 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 567 | 6.3 | 0 | 124 |
| adaptive-1 | 1140 | 5635 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 567 | 6.4 | 0 | 124 |
| leave-4 | 1121 | 5518 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 566 | 6.6 | 0 | 120 |
| adaptive-2 | 1152 | 5661 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 567 | 6.8 | 0 | 124 |
| fixed-2 | 1134 | 5554 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 | 567 | 6.7 | 0 | 124 |
| native (n=2) · stage 2 | 754.5 [741–768] | 3698.5 [3635–3762] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | 1.5 [1–2] | 120.5 [119–122] |
| leave (n=4) | 1135 [1121–1145] | 5567 [5493–5626] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 566 [566–567] | 6.65 [6.4–6.7] | 0 [0–0] | 122.5 [120–125] |
| fixed (n=2) | 1127.5 [1121–1134] | 5519 [5484–5554] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 567 [567–567] | 6.5 [6.3–6.7] | 0 [0–0] | 124 [124–124] |
| adaptive (n=2) | 1146 [1140–1152] | 5648 [5635–5661] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 567 [567–567] | 6.6 [6.4–6.8] | 0 [0–0] | 124 [124–124] |

### native-1 · stage 2

```text
REPORT veil counts (last turn): mid-stream 0 at 53909.4 ms (max 1 at 85564.4); just before the completion frame 0 at 104924.2 ms; after the window 0; veiled but not content-visibility auto: max 1 in samples, 0 after the window
REPORT veil probe, wheel phase (55 wheel events up, 55 down): frames sampled 741 (point hits on an answer block 3635), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 741 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 741 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: not judged, no block was veiled just before the completion frame
```

### leave-1 · stage 2

```text
REPORT veil counts (last turn): mid-stream 259 at 52113.8 ms (max 566 at 104063.1); just before the completion frame 566 at 104063.1 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1126 (point hits on an answer block 5493), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 121 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1126 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.4 ms of style and layout (frame 679.5 ms at 105028.6 ms)
PASS veil-effective
```

### leave-2 · stage 2

```text
REPORT veil counts (last turn): mid-stream 261 at 52741.3 ms (max 567 at 104146.1); just before the completion frame 567 at 104146.1 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1144 (point hits on an answer block 5616), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1144 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.7 ms of style and layout (frame 680.5 ms at 105020.7 ms)
PASS veil-effective
```

### native-2 · stage 2

```text
REPORT veil counts (last turn): mid-stream 0 at 53625.4 ms (max 1 at 13488.1); just before the completion frame 0 at 104788.9 ms; after the window 0; veiled but not content-visibility auto: max 1 in samples, 0 after the window
REPORT veil probe, wheel phase (55 wheel events up, 55 down): frames sampled 768 (point hits on an answer block 3762), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 119 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 768 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 119 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 768 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: not judged, no block was veiled just before the completion frame
```

### leave-3 · stage 2

```text
REPORT veil counts (last turn): mid-stream 261 at 53031.4 ms (max 566 at 104276.4); just before the completion frame 566 at 104276.4 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1145 (point hits on an answer block 5626), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 125 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1145 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.7 ms of style and layout (frame 664.7 ms at 105047.8 ms)
PASS veil-effective
```

### fixed-1

```text
REPORT veil counts (last turn): mid-stream 261 at 53112.2 ms (max 567 at 104426); just before the completion frame 567 at 104426 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1121 (point hits on an answer block 5484), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 10/10; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46566 → 28409): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1121 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.3 ms of style and layout (frame 646.6 ms at 105033.7 ms)
PASS veil-effective
```

### adaptive-1

```text
REPORT veil counts (last turn): mid-stream 261 at 52953.7 ms (max 567 at 104802.4); just before the completion frame 567 at 104802.4 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1140 (point hits on an answer block 5635), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 8/8; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1140 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.4 ms of style and layout (frame 717.9 ms at 105063.3 ms)
PASS veil-effective
```

### leave-4

```text
REPORT veil counts (last turn): mid-stream 257 at 51903.8 ms (max 566 at 103950.9); just before the completion frame 566 at 103950.9 ms; after the window 566; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1121 (point hits on an answer block 5518), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 10/10; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46469 → 28312): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 120 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1121 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.6 ms of style and layout (frame 634.5 ms at 105036.3 ms)
PASS veil-effective
```

### adaptive-2

```text
REPORT veil counts (last turn): mid-stream 261 at 52967.5 ms (max 567 at 104318.8); just before the completion frame 567 at 104318.8 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1152 (point hits on an answer block 5661), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 10/10; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46566 → 28409): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1152 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.8 ms of style and layout (frame 662.7 ms at 105068.4 ms)
PASS veil-effective
```

### fixed-2

```text
REPORT veil counts (last turn): mid-stream 261 at 52885.4 ms (max 567 at 104385.7); just before the completion frame 567 at 104385.7 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil probe, wheel phase (60 wheel events up, 60 down): frames sampled 1134 (point hits on an answer block 5554), frames with a tested point on a veiled or opacity-0 block 2, longest consecutive run 2, by step {"end":2}, veiled/op0 hits 10/10; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil probe, scrollTop write to the streamed answer's middle (46566 → 28409): frames sampled 30 (point hits on an answer block 150), frames with a tested point on a veiled or opacity-0 block 0, longest consecutive run 0, by step {}, veiled/op0 hits 0/0; frames with a rendered block at opacity 0 under a point 0 at the frame's start, 0 after drawing
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1134 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS veil-none-rendered
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.7 ms of style and layout (frame 620.3 ms at 105021.7 ms)
PASS veil-effective
```

## 7. Completion frame and stream blocking

LoAF window blocking comes from `REPORT laf sums`. Blocking before `in_progress` ended comes from `REPORT laf totals`, which assigns the completion frame by its start time.

| Run | Start after Enter (ms) | Duration (ms) | Blocking (ms) | Script (ms) | rAF (ms) | Render (ms) | Blocking before in_progress gone (ms) | LoAF window blocking (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 105017.5 | 742 | 674 | 593.4 | 94.6 | 54 | 35018.3 | 35022.5 |
| leave-1 · stage 2 | 105028.6 | 679.5 | 628.1 | 640 | 27.7 | 11.8 | 1694.9 | 1695.4 |
| leave-2 · stage 2 | 105020.7 | 680.5 | 629.6 | 644.6 | 25.4 | 10.5 | 1627.6 | 1627.6 |
| native-2 · stage 2 | 105248.7 | 775.2 | 723.5 | 626.1 | 93.7 | 55.4 | 35382.5 | 35382.5 |
| leave-3 · stage 2 | 105047.8 | 664.7 | 613.7 | 629.3 | 24.9 | 10.5 | 1445.8 | 1446 |
| fixed-1 | 105033.7 | 646.6 | 595.1 | 607.9 | 27 | 11.7 | 1725.3 | 1725.3 |
| adaptive-1 | 105063.3 | 717.9 | 666.4 | 676.9 | 29.3 | 11.7 | 1519.4 | 1536.1 |
| leave-4 | 105036.3 | 634.5 | 583.4 | 599.1 | 24.8 | 10.6 | 1499.4 | 1499.8 |
| adaptive-2 | 105068.4 | 662.7 | 612 | 627.6 | 24.9 | 10.2 | 1524.8 | 1524.8 |
| fixed-2 | 105021.7 | 620.3 | 569.3 | 571.8 | 28.4 | 20.1 | 1595.4 | 1595.4 |
| native (n=2) · stage 2 | 105133.1 [105017.5–105248.7] | 758.6 [742–775.2] | 698.75 [674–723.5] | 609.75 [593.4–626.1] | 94.15 [93.7–94.6] | 54.7 [54–55.4] | 35200.4 [35018.3–35382.5] | 35202.5 [35022.5–35382.5] |
| leave (n=4) | 105032.45 [105020.7–105047.8] | 672.1 [634.5–680.5] | 620.9 [583.4–629.6] | 634.65 [599.1–644.6] | 25.15 [24.8–27.7] | 10.55 [10.5–11.8] | 1563.5 [1445.8–1694.9] | 1563.7 [1446–1695.4] |
| fixed (n=2) | 105027.7 [105021.7–105033.7] | 633.45 [620.3–646.6] | 582.2 [569.3–595.1] | 589.85 [571.8–607.9] | 27.7 [27–28.4] | 15.9 [11.7–20.1] | 1660.35 [1595.4–1725.3] | 1660.35 [1595.4–1725.3] |
| adaptive (n=2) | 105065.85 [105063.3–105068.4] | 690.3 [662.7–717.9] | 639.2 [612–666.4] | 652.25 [627.6–676.9] | 27.1 [24.9–29.3] | 10.95 [10.2–11.7] | 1522.1 [1519.4–1524.8] | 1530.45 [1524.8–1536.1] |

## 8. Harness view shift

### Wheel-up

| Run | Steps | Tracked | >4 px | Median (px) | Max (px) | Answer steps | Answer tracked | Answer >4 px | Answer median (px) | Answer max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 55 | 55 | 4 | 0 | 700 | 52 | 52 | 4 | 0 | 700 |
| leave-1 · stage 2 | 60 | 60 | 13 | 0.3 | 843 | 56 | 56 | 12 | 0.35 | 843 |
| leave-2 · stage 2 | 60 | 60 | 13 | 0.5 | 840 | 56 | 56 | 12 | 0.5 | 840 |
| native-2 · stage 2 | 55 | 55 | 3 | 0 | 700 | 52 | 52 | 3 | 0 | 700 |
| leave-3 · stage 2 | 60 | 60 | 13 | 0.5 | 1261 | 56 | 56 | 12 | 0.5 | 1261 |
| fixed-1 | 60 | 60 | 8 | 0.3 | 185 | 58 | 58 | 8 | 0.3 | 185 |
| adaptive-1 | 60 | 60 | 9 | 0.3 | 281.7 | 57 | 57 | 8 | 0.3 | 281.7 |
| leave-4 | 60 | 60 | 13 | 0.45 | 1261 | 56 | 56 | 12 | 0.5 | 1261 |
| adaptive-2 | 60 | 60 | 11 | 0.2 | 284 | 58 | 58 | 11 | 0.25 | 284 |
| fixed-2 | 60 | 60 | 8 | 0.3 | 185 | 58 | 58 | 8 | 0.3 | 185 |
| native (n=2) · stage 2 | 55 [55–55] | 55 [55–55] | 3.5 [3–4] | 0 [0–0] | 700 [700–700] | 52 [52–52] | 52 [52–52] | 3.5 [3–4] | 0 [0–0] | 700 [700–700] |
| leave (n=4) | 60 [60–60] | 60 [60–60] | 13 [13–13] | 0.475 [0.3–0.5] | 1052 [840–1261] | 56 [56–56] | 56 [56–56] | 12 [12–12] | 0.5 [0.35–0.5] | 1052 [840–1261] |
| fixed (n=2) | 60 [60–60] | 60 [60–60] | 8 [8–8] | 0.3 [0.3–0.3] | 185 [185–185] | 58 [58–58] | 58 [58–58] | 8 [8–8] | 0.3 [0.3–0.3] | 185 [185–185] |
| adaptive (n=2) | 60 [60–60] | 60 [60–60] | 10 [9–11] | 0.25 [0.2–0.3] | 282.85 [281.7–284] | 57.5 [57–58] | 57.5 [57–58] | 9.5 [8–11] | 0.275 [0.25–0.3] | 282.85 [281.7–284] |

### Wheel-down

| Run | Steps | Tracked | >4 px | Median (px) | Max (px) | Answer steps | Answer tracked | Answer >4 px | Answer median (px) | Answer max (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 55 | 55 | 0 | 0 | 0 | 52 | 52 | 0 | 0 | 0 |
| leave-1 · stage 2 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| leave-2 · stage 2 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| native-2 · stage 2 | 55 | 55 | 0 | 0 | 0 | 52 | 52 | 0 | 0 | 0 |
| leave-3 · stage 2 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| fixed-1 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| adaptive-1 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| leave-4 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| adaptive-2 | 60 | 59 | 0 | 0 | 0 | 56 | 55 | 0 | 0 | 0 |
| fixed-2 | 60 | 59 | 0 | 0 | 0 | 55 | 54 | 0 | 0 | 0 |
| native (n=2) · stage 2 | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 52 [52–52] | 52 [52–52] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave (n=4) | 60 [60–60] | 59 [59–59] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 54 [54–54] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| fixed (n=2) | 60 [60–60] | 59 [59–59] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55 [55–55] | 54 [54–54] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| adaptive (n=2) | 60 [60–60] | 59 [59–59] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 55.5 [55–56] | 54.5 [54–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] |

### native-1 · stage 2

```text
REPORT view shift up (55 steps): 4/55 over 4px (-700, -700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0); in the streamed answer: 4/52 over 4px (-700, -700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0)
REPORT view shift down (55 steps, ended fromEnd 0): 0/55 over 4px, median 0, max 0 (lost 0, none 0, clamped 0); in the streamed answer: 0/52 over 4px, median 0, max 0 (lost 0, none 0, clamped 0)
```

### leave-1 · stage 2

```text
REPORT view shift up (60 steps): 13/60 over 4px (-510, 662, 765, 749, 720, 433, 757, 659, 455, 706, 843, 664, -33 px), median 0.3, max 843 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 662, 765, 749, 720, 433, 757, 659, 455, 706, 843, 664 px), median 0.35, max 843 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### leave-2 · stage 2

```text
REPORT view shift up (60 steps): 13/60 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 706, 749, 840, 664, -33 px), median 0.5, max 840 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 706, 749, 840, 664 px), median 0.5, max 840 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### native-2 · stage 2

```text
REPORT view shift up (55 steps): 3/55 over 4px (-700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0); in the streamed answer: 3/52 over 4px (-700, -700, -700 px), median 0, max 700 (lost 0, none 0, clamped 0)
REPORT view shift down (55 steps, ended fromEnd 0): 0/55 over 4px, median 0, max 0 (lost 0, none 0, clamped 0); in the streamed answer: 0/52 over 4px, median 0, max 0 (lost 0, none 0, clamped 0)
```

### leave-3 · stage 2

```text
REPORT view shift up (60 steps): 13/60 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 963, 1145, 1261, 948, -33 px), median 0.5, max 1261 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 662, 765, 749, 720, 433, 757, 455, 963, 1145, 1261, 948 px), median 0.5, max 1261 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### fixed-1

```text
REPORT view shift up (60 steps): 8/60 over 4px (-98.3, 149, -180, 125, 185, 117, 105, -33 px), median 0.3, max 185 (lost 0, none 0, clamped 0); in the streamed answer: 8/58 over 4px (-98.3, 149, -180, 125, 185, 117, 105, -33 px), median 0.3, max 185 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### adaptive-1

```text
REPORT view shift up (60 steps): 9/60 over 4px (-178.2, 48, 239, 123, 271, -281.7, -206.5, 216, -33 px), median 0.3, max 281.7 (lost 0, none 0, clamped 0); in the streamed answer: 8/57 over 4px (-178.2, 48, 239, 123, 271, -281.7, -206.5, 216 px), median 0.3, max 281.7 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### leave-4

```text
REPORT view shift up (60 steps): 13/60 over 4px (-510, 473, 765, 749, 720, 433, 330, 455, 233, 1239, 1261, 948, -33 px), median 0.45, max 1261 (lost 0, none 0, clamped 0); in the streamed answer: 12/56 over 4px (-510, 473, 765, 749, 720, 433, 330, 455, 233, 1239, 1261, 948 px), median 0.5, max 1261 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### adaptive-2

```text
REPORT view shift up (60 steps): 11/60 over 4px (-187.3, 238, 254, 141, 192, 123, 279, 231, 224, 284, -33 px), median 0.2, max 284 (lost 0, none 0, clamped 0); in the streamed answer: 11/58 over 4px (-187.3, 238, 254, 141, 192, 123, 279, 231, 224, 284, -33 px), median 0.25, max 284 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/55 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

### fixed-2

```text
REPORT view shift up (60 steps): 8/60 over 4px (-98.3, 178, -180, 125, 185, 117, 105, -33 px), median 0.3, max 185 (lost 0, none 0, clamped 0); in the streamed answer: 8/58 over 4px (-98.3, 178, -180, 125, 185, 117, 105, -33 px), median 0.3, max 185 (lost 0, none 0, clamped 0)
REPORT view shift down (60 steps, ended fromEnd 0): 0/59 over 4px, median 0, max 0 (lost 0, none 0, clamped 1); in the streamed answer: 0/54 over 4px, median 0, max 0 (lost 0, none 0, clamped 1)
```

