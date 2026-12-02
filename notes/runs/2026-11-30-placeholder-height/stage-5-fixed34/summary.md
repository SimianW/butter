# Stage 5 fixed 34 px placeholder

Harness checkout `c742da1`. Butter builds: `0.1.0-alpha.23+ph.leave` (120 px), `+ph.fixed42.5` (42.5 px), and `+ph.fixed34` (34 px). All Butter runs used rail and bookmark. Lengths are CSS px and times are ms unless specified. A dash means unavailable. Aggregate cells are median [min–max].

## Part A · `ats12`, `en-t09.json`

The 700 px wheel steps start at the end of the streamed answer. Stage 2 ran the scroll-write probe on native-1 and leave-1. The leave rows and their aggregate come from the stage 3 summary, which includes three stage 2 runs. The 42.5 px rows and their aggregate are from stage 3. The native rows are from the stage 2 summary.

### Verdicts

| Run | Exit | PASS | FAIL |
| --- | --- | --- | --- |
| native-1 · stage 2 | 1 | 7 | 1 |
| native-2 · stage 2 | 1 | 7 | 1 |
| leave-1 · stage 2 | 0 | 14 | 0 |
| leave-2 · stage 2 | 0 | 14 | 0 |
| leave-3 · stage 2 | 0 | 14 | 0 |
| leave-4 · stage 3 | 0 | 14 | 0 |
| fixed-1 (42.5 px) · stage 3 | 0 | 14 | 0 |
| fixed-2 (42.5 px) · stage 3 | 0 | 14 | 0 |
| fixed34-w1 · stage 5 | 0 | 14 | 0 |
| fixed34-w2 · stage 5 | 0 | 14 | 0 |
| native · stage 2 (n=2) | 1 [1–1] | 7 [7–7] | 1 [1–1] |
| leave · stage 2/3 (n=4) | 0 [0–0] | 14 [14–14] | 0 [0–0] |
| fixed 42.5 px · stage 3 (n=2) | 0 [0–0] | 14 [14–14] | 0 [0–0] |
| fixed34 · stage 5 (n=2) | 0 [0–0] | 14 [14–14] | 0 [0–0] |

#### native-1 · stage 2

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

#### native-2 · stage 2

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

#### leave-1 · stage 2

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

#### leave-2 · stage 2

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

#### leave-3 · stage 2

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

#### leave-4 · stage 3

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

#### fixed-1 (42.5 px) · stage 3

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

#### fixed-2 (42.5 px) · stage 3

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

#### fixed34-w1 · stage 5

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

#### fixed34-w2 · stage 5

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

### Scrollbar and answer heights

The last mounted turn can be an earlier answer after wheel-up. The before-jump ratio uses the stage 2 native last-turn height of 36,911.3 px.

#### Before the jump to the end

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped | Last turn / native |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 9722 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1 |
| native-2 · stage 2 | 9722 | 47381 | 912 | 36911.3 | 612 | 0 | 0 | 1 |
| leave-1 · stage 2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 2.307 |
| leave-2 · stage 2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 2.307 |
| leave-3 · stage 2 | 9754 | 95650 | 912 | 85147.8 | 612 | 567 | 568 | 2.307 |
| leave-4 · stage 3 | 9754 | 95582 | 912 | 85079.8 | 612 | 566 | 568 | 2.305 |
| fixed-1 (42.5 px) · stage 3 | 9754 | 51707 | 912 | 41205.3 | 612 | 567 | 568 | 1.116 |
| fixed-2 (42.5 px) · stage 3 | 9754 | 51707 | 912 | 41205.3 | 612 | 567 | 568 | 1.116 |
| fixed34-w1 · stage 5 | 9754 | 46888 | 912 | 36385.8 | 612 | 567 | 568 | 0.986 |
| fixed34-w2 · stage 5 | 9754 | 46888 | 912 | 36385.8 | 612 | 567 | 568 | 0.986 |
| native · stage 2 (n=2) | 9722 [9722–9722] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] | 1 [1–1] |
| leave · stage 2/3 (n=4) | 9754 [9754–9754] | 95650 [95582–95650] | 912 [912–912] | 85147.8 [85079.8–85147.8] | 612 [612–612] | 567 [566–567] | 568 [568–568] | 2.307 [2.305–2.307] |
| fixed 42.5 px · stage 3 (n=2) | 9754 [9754–9754] | 51707 [51707–51707] | 912 [912–912] | 41205.3 [41205.3–41205.3] | 612 [612–612] | 567 [567–567] | 568 [568–568] | 1.116 [1.116–1.116] |
| fixed34 · stage 5 (n=2) | 9754 [9754–9754] | 46888 [46888–46888] | 912 [912–912] | 36385.8 [36385.8–36385.8] | 612 [612–612] | 567 [567–567] | 568 [568–568] | 0.986 [0.986–0.986] |

#### After the jump to the end

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| native-2 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| leave-1 · stage 2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| leave-2 · stage 2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| leave-3 · stage 2 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| leave-4 · stage 3 | 91726 | 92638 | 912 | 82136.4 | 612 | 534 | 557 |
| fixed-1 (42.5 px) · stage 3 | 50341 | 51253 | 912 | 40751.4 | 612 | 534 | 557 |
| fixed-2 (42.5 px) · stage 3 | 50341 | 51253 | 912 | 40751.4 | 612 | 534 | 557 |
| fixed34-w1 · stage 5 | 45802 | 46714 | 912 | 36212.4 | 612 | 534 | 557 |
| fixed34-w2 · stage 5 | 45802 | 46714 | 912 | 36212.4 | 612 | 534 | 557 |
| native · stage 2 (n=2) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] |
| leave · stage 2/3 (n=4) | 91726 [91726–91726] | 92638 [92638–92638] | 912 [912–912] | 82136.4 [82136.4–82136.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] |
| fixed 42.5 px · stage 3 (n=2) | 50341 [50341–50341] | 51253 [51253–51253] | 912 [912–912] | 40751.4 [40751.4–40751.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] |
| fixed34 · stage 5 (n=2) | 45802 [45802–45802] | 46714 [46714–46714] | 912 [912–912] | 36212.4 [36212.4–36212.4] | 612 [612–612] | 534 [534–534] | 557 [557–557] |

#### After wheel-up

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 7969 | 47381 | 912 | 1397.8 | 25 | 0 | 0 |
| native-2 · stage 2 | 7969 | 47381 | 912 | 1397.8 | 25 | 0 | 0 |
| leave-1 · stage 2 | 5008 | 47381 | 912 | 5041.6 | 96 | 0 | 23 |
| leave-2 · stage 2 | 5009 | 47381 | 912 | 5041.6 | 96 | 0 | 23 |
| leave-3 · stage 2 | 5010 | 47381 | 912 | 5041.6 | 96 | 0 | 23 |
| leave-4 · stage 3 | 5011 | 47381 | 912 | 5041.6 | 96 | 0 | 17 |
| fixed-1 (42.5 px) · stage 3 | 4693 | 47478 | 912 | 5041.6 | 96 | 0 | 31 |
| fixed-2 (42.5 px) · stage 3 | 4693 | 47478 | 912 | 5041.6 | 96 | 0 | 31 |
| fixed34-w1 · stage 5 | 8532 | 47380 | 912 | 156 | 1 | 0 | 1 |
| fixed34-w2 · stage 5 | 8532 | 47380 | 912 | 156 | 1 | 0 | 1 |
| native · stage 2 (n=2) | 7969 [7969–7969] | 47381 [47381–47381] | 912 [912–912] | 1397.8 [1397.8–1397.8] | 25 [25–25] | 0 [0–0] | 0 [0–0] |
| leave · stage 2/3 (n=4) | 5009.5 [5008–5011] | 47381 [47381–47381] | 912 [912–912] | 5041.6 [5041.6–5041.6] | 96 [96–96] | 0 [0–0] | 23 [17–23] |
| fixed 42.5 px · stage 3 (n=2) | 4693 [4693–4693] | 47478 [47478–47478] | 912 [912–912] | 5041.6 [5041.6–5041.6] | 96 [96–96] | 0 [0–0] | 31 [31–31] |
| fixed34 · stage 5 (n=2) | 8532 [8532–8532] | 47380 [47380–47380] | 912 [912–912] | 156 [156–156] | 1 [1–1] | 0 [0–0] | 1 [1–1] |

#### After wheel-down

| Run | scrollTop | scrollHeight | Viewport | Last turn | Blocks | Held | Skipped |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| native-2 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 0 |
| leave-1 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| leave-2 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| leave-3 · stage 2 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| leave-4 · stage 3 | 46469 | 47381 | 912 | 36911.3 | 612 | 0 | 557 |
| fixed-1 (42.5 px) · stage 3 | 46566 | 47478 | 912 | 36911.3 | 612 | 0 | 557 |
| fixed-2 (42.5 px) · stage 3 | 46566 | 47478 | 912 | 36911.3 | 612 | 0 | 557 |
| fixed34-w1 · stage 5 | 46468 | 47380 | 912 | 36911.3 | 612 | 0 | 557 |
| fixed34-w2 · stage 5 | 46468 | 47380 | 912 | 36911.3 | 612 | 0 | 557 |
| native · stage 2 (n=2) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 0 [0–0] |
| leave · stage 2/3 (n=4) | 46469 [46469–46469] | 47381 [47381–47381] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] |
| fixed 42.5 px · stage 3 (n=2) | 46566 [46566–46566] | 47478 [47478–47478] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] |
| fixed34 · stage 5 (n=2) | 46468 [46468–46468] | 47380 [47380–47380] | 912 [912–912] | 36911.3 [36911.3–36911.3] | 612 [612–612] | 0 [0–0] | 557 [557–557] |

### Wheel motion

Backward and in-view reflow counts use a 4 px threshold. Overshoot is absolute tracked frame motion over the indicated threshold. The Stage 5 harness reports overshoots over 704 px. The >700 px column matches the original threshold used in stages 2 and 3. Signed errors are net content motion minus the clamped expected step. Shortfalls are errors over 4 px against the input's direction. The scrollTop beyond-step median and maximum cover all steps.

#### wheel-up, after drawing

| Run | Frames | Tracked | Backward frames | Backward sum | Largest backward | >700 px | >704 px | Largest >704 | Reflow frames | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 273 | 273 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 274 | 274 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 381 | 381 | 1 | 33 | 33 | 8 | 0 | 0 | 0 | -33@55 |
| leave-2 · stage 2 | 396 | 396 | 1 | 33 | 33 | 5 | 0 | 0 | 0 | -33@55 |
| leave-3 · stage 2 | 387 | 387 | 1 | 33 | 33 | 6 | 0 | 0 | 0 | -33@55 |
| leave-4 · stage 3 | 382 | 382 | 1 | 33 | 33 | 5 | 0 | 0 | 0 | -33@55 |
| fixed-1 (42.5 px) · stage 3 | 404 | 403 | 1 | 98.3 | 98.3 | 4 | 0 | 0 | 0 | -98.3@1 |
| fixed-2 (42.5 px) · stage 3 | 407 | 405 | 0 | 0 | 0 | 7 | 0 | 0 | 0 | — |
| fixed34-w1 · stage 5 | 351 | 351 | 1 | 33 | 33 | 0 | 0 | 0 | 0 | -33@54 |
| fixed34-w2 · stage 5 | 357 | 357 | 1 | 33 | 33 | 1 | 0 | 0 | 0 | -33@54 |
| native · stage 2 (n=2) | 273.5 [273–274] | 273.5 [273–274] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave · stage 2/3 (n=4) | 384.5 [381–396] | 384.5 [381–396] | 1 [1–1] | 33 [33–33] | 33 [33–33] | 5.5 [5–8] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed 42.5 px · stage 3 (n=2) | 405.5 [404–407] | 404 [403–405] | 0.5 [0–1] | 49.15 [0–98.3] | 49.15 [0–98.3] | 5.5 [4–7] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed34 · stage 5 (n=2) | 354 [351–357] | 354 [351–357] | 1 [1–1] | 33 [33–33] | 33 [33–33] | 0.5 [0–1] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

#### wheel-up, per step after drawing

| Run | Steps | Tracked | Absolute errors >4 px | Shortfalls >4 px | Beyond >4 px | Beyond median | Beyond max | Shortfalls (px@step) | All errors (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — | — |
| native-2 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-1 · stage 2 | 60 | 60 | 2 | 2 | 48 | 853 | 1439 | -510@1 -33@55 | -510@1 -33@55 |
| leave-2 · stage 2 | 60 | 60 | 2 | 2 | 48 | 874 | 1421 | -510@1 -33@55 | -510@1 -33@55 |
| leave-3 · stage 2 | 60 | 60 | 2 | 2 | 48 | 853 | 1511 | -510@1 -33@55 | -510@1 -33@55 |
| leave-4 · stage 3 | 60 | 60 | 2 | 2 | 48 | 809.5 | 1515 | -510@1 -33@55 | -510@1 -33@55 |
| fixed-1 (42.5 px) · stage 3 | 60 | 59 | 2 | 2 | 37 | 78 | 231 | -98.3@1 -33@55 | -98.3@1 -33@55 |
| fixed-2 (42.5 px) · stage 3 | 60 | 58 | 1 | 1 | 37 | 78 | 231 | -98.3@1 | -98.3@1 |
| fixed34-w1 · stage 5 | 54 | 54 | 4 | 3 | 28 | 7 | 114 | -6.3@1 -61.3@3 -33@54 | -6.3@1 -61.3@3 236.8@17 -33@54 |
| fixed34-w2 · stage 5 | 54 | 54 | 4 | 3 | 28 | 7 | 114 | -6.3@1 -61.3@3 -33@54 | -6.3@1 -61.3@3 236.8@17 -33@54 |
| native · stage 2 (n=2) | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| leave · stage 2/3 (n=4) | 60 [60–60] | 60 [60–60] | 2 [2–2] | 2 [2–2] | 48 [48–48] | 853 [809.5–874] | 1475 [1421–1515] | — | — |
| fixed 42.5 px · stage 3 (n=2) | 60 [60–60] | 58.5 [58–59] | 1.5 [1–2] | 1.5 [1–2] | 37 [37–37] | 78 [78–78] | 231 [231–231] | — | — |
| fixed34 · stage 5 (n=2) | 54 [54–54] | 54 [54–54] | 4 [4–4] | 3 [3–3] | 28 [28–28] | 7 [7–7] | 114 [114–114] | — | — |

#### wheel-up, frame start

| Run | Frames | Tracked | Backward frames | Backward sum | Largest backward | >700 px | >704 px | Largest >704 | Reflow frames | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 273 | 273 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 274 | 274 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 381 | 381 | 2 | 543 | 510 | 11 | 0 | 0 | 0 | -510@1 |
| leave-2 · stage 2 | 396 | 396 | 2 | 543 | 510 | 8 | 0 | 0 | 0 | -510@1 |
| leave-3 · stage 2 | 387 | 387 | 2 | 543 | 510 | 6 | 0 | 0 | 0 | -510@1 |
| leave-4 · stage 3 | 382 | 382 | 2 | 543 | 510 | 9 | 0 | 0 | 0 | -510@1 |
| fixed-1 (42.5 px) · stage 3 | 404 | 400 | 1 | 98.3 | 98.3 | 0 | 0 | 0 | 0 | -98.3@1 |
| fixed-2 (42.5 px) · stage 3 | 407 | 403 | 1 | 98.3 | 98.3 | 0 | 0 | 0 | 0 | -98.3@1 |
| fixed34-w1 · stage 5 | 351 | 351 | 3 | 100.6 | 61.3 | 0 | 0 | 0 | 0 | -61.3@3 |
| fixed34-w2 · stage 5 | 357 | 357 | 3 | 100.6 | 61.3 | 0 | 0 | 0 | 0 | -61.3@3 |
| native · stage 2 (n=2) | 273.5 [273–274] | 273.5 [273–274] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave · stage 2/3 (n=4) | 384.5 [381–396] | 384.5 [381–396] | 2 [2–2] | 543 [543–543] | 510 [510–510] | 8.5 [6–11] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed 42.5 px · stage 3 (n=2) | 405.5 [404–407] | 401.5 [400–403] | 1 [1–1] | 98.3 [98.3–98.3] | 98.3 [98.3–98.3] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed34 · stage 5 (n=2) | 354 [351–357] | 354 [351–357] | 3 [3–3] | 100.6 [100.6–100.6] | 61.3 [61.3–61.3] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

#### wheel-down, after drawing

| Run | Frames | Tracked | Backward frames | Backward sum | Largest backward | >700 px | >704 px | Largest >704 | Reflow frames | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 309 | 309 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 313 | 313 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 533 | 533 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-2 · stage 2 | 535 | 535 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 549 | 549 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-4 · stage 3 | 528 | 528 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-1 (42.5 px) · stage 3 | 507 | 507 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-2 (42.5 px) · stage 3 | 516 | 516 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed34-w1 · stage 5 | 480 | 480 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed34-w2 · stage 5 | 503 | 503 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native · stage 2 (n=2) | 311 [309–313] | 311 [309–313] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave · stage 2/3 (n=4) | 534 [528–549] | 534 [528–549] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed 42.5 px · stage 3 (n=2) | 511.5 [507–516] | 511.5 [507–516] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed34 · stage 5 (n=2) | 491.5 [480–503] | 491.5 [480–503] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

#### wheel-down, per step after drawing

| Run | Steps | Tracked | Absolute errors >4 px | Shortfalls >4 px | Beyond >4 px | Beyond median | Beyond max | Shortfalls (px@step) | All errors (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — | — |
| native-2 · stage 2 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-1 · stage 2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-2 · stage 2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-3 · stage 2 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-4 · stage 3 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — | — |
| fixed-1 (42.5 px) · stage 3 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — | — |
| fixed-2 (42.5 px) · stage 3 | 60 | 60 | 0 | 0 | 0 | 0 | 0 | — | — |
| fixed34-w1 · stage 5 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — | — |
| fixed34-w2 · stage 5 | 55 | 55 | 0 | 0 | 0 | 0 | 0 | — | — |
| native · stage 2 (n=2) | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| leave · stage 2/3 (n=4) | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| fixed 42.5 px · stage 3 (n=2) | 60 [60–60] | 60 [60–60] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| fixed34 · stage 5 (n=2) | 55 [55–55] | 55 [55–55] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |

#### wheel-down, frame start

| Run | Frames | Tracked | Backward frames | Backward sum | Largest backward | >700 px | >704 px | Largest >704 | Reflow frames | Largest backward (px@step) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 309 | 308 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native-2 · stage 2 | 313 | 311 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-1 · stage 2 | 533 | 533 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-2 · stage 2 | 535 | 535 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-3 · stage 2 | 549 | 549 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-4 · stage 3 | 528 | 528 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-1 (42.5 px) · stage 3 | 507 | 507 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed-2 (42.5 px) · stage 3 | 516 | 516 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed34-w1 · stage 5 | 480 | 480 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| fixed34-w2 · stage 5 | 503 | 503 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| native · stage 2 (n=2) | 311 [309–313] | 309.5 [308–311] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave · stage 2/3 (n=4) | 534 [528–549] | 534 [528–549] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed 42.5 px · stage 3 (n=2) | 511.5 [507–516] | 511.5 [507–516] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| fixed34 · stage 5 (n=2) | 491.5 [480–503] | 491.5 [480–503] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |

### Scrollbar drag

The 200 px drag follows wheel-down. The measured track usable length comes from the test drag. The assumed usable length comes from `ARROW=15`. The largest signed gaps are discrepancies between observed and implied scrollTop.

#### Gaps after the wheel phase

| Run | Start scrollHeight | End scrollHeight | Start scrollTop | End scrollTop | Measured track | Largest measured gap | Move | Measured gaps >4 px | Assumed track | Largest assumed gap | Move | Assumed gaps >4 px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 1 | 33 | 0 | 862 | 111.7 | 40 | 39 |
| native-2 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 1 | 33 | 0 | 862 | 111.7 | 40 | 39 |
| leave-1 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0.8 | 5 | 0 | 862 | 111.7 | 40 | 39 |
| leave-2 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0.8 | 5 | 0 | 862 | 111.7 | 40 | 39 |
| leave-3 · stage 2 | 47381 | 47381 | 46469 | 35799 | 871 | 0.8 | 5 | 0 | 862 | 111.7 | 40 | 39 |
| leave-4 · stage 3 | 47381 | 47381 | 46469 | 35799 | 871 | 0.8 | 5 | 0 | 862 | 111.7 | 40 | 39 |
| fixed-1 (42.5 px) · stage 3 | 47478 | 47478 | 46566 | 35820 | 830.1 | 473.4 | 40 | 39 | 862 | 58.2 | 40 | 37 |
| fixed-2 (42.5 px) · stage 3 | 47478 | 47478 | 46566 | 35820 | 830.1 | 473.4 | 40 | 39 | 862 | 58.2 | 40 | 37 |
| fixed34-w1 · stage 5 | 47380 | 47380 | 46468 | 35798 | 871 | 0.8 | 5 | 0 | 862 | 111.4 | 40 | 39 |
| fixed34-w2 · stage 5 | 47380 | 47380 | 46468 | 35798 | 871 | 0.8 | 5 | 0 | 862 | 111.4 | 40 | 39 |
| native · stage 2 (n=2) | 47381 [47381–47381] | 47381 [47381–47381] | 46469 [46469–46469] | 35799 [35799–35799] | 871 [871–871] | 1 [1–1] | 33 [33–33] | 0 [0–0] | 862 [862–862] | 111.7 [111.7–111.7] | 40 [40–40] | 39 [39–39] |
| leave · stage 2/3 (n=4) | 47381 [47381–47381] | 47381 [47381–47381] | 46469 [46469–46469] | 35799 [35799–35799] | 871 [871–871] | 0.8 [0.8–0.8] | 5 [5–5] | 0 [0–0] | 862 [862–862] | 111.7 [111.7–111.7] | 40 [40–40] | 39 [39–39] |
| fixed 42.5 px · stage 3 (n=2) | 47478 [47478–47478] | 47478 [47478–47478] | 46566 [46566–46566] | 35820 [35820–35820] | 830.1 [830.1–830.1] | 473.4 [473.4–473.4] | 40 [40–40] | 39 [39–39] | 862 [862–862] | 58.2 [58.2–58.2] | 40 [40–40] | 37 [37–37] |
| fixed34 · stage 5 (n=2) | 47380 [47380–47380] | 47380 [47380–47380] | 46468 [46468–46468] | 35798 [35798–35798] | 871 [871–871] | 0.8 [0.8–0.8] | 5 [5–5] | 0 [0–0] | 862 [862–862] | 111.4 [111.4–111.4] | 40 [40–40] | 39 [39–39] |

### Veil

| Run | Mid-stream veiled | Max veiled | Before completion veiled | After window veiled | Veiled outside auto max | Veiled outside auto after | Completion rAF forced | Rendered-veiled samples | Total samples | Most rendered-veiled in a sample | Rendered-veiled after window | Effective |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 0 | 1 | 0 | 0 | 1 | 0 | — | 1 | 122 | 1 | 0 | Not judged |
| native-2 · stage 2 | 0 | 1 | 0 | 0 | 1 | 0 | — | 2 | 119 | 1 | 0 | Not judged |
| leave-1 · stage 2 | 259 | 566 | 566 | 567 | 0 | 0 | 6.4 | 0 | 121 | 0 | 0 | PASS |
| leave-2 · stage 2 | 261 | 567 | 567 | 567 | 0 | 0 | 6.7 | 0 | 124 | 0 | 0 | PASS |
| leave-3 · stage 2 | 261 | 566 | 566 | 567 | 0 | 0 | 6.7 | 0 | 125 | 0 | 0 | PASS |
| leave-4 · stage 3 | 257 | 566 | 566 | 566 | 0 | 0 | 6.6 | 0 | 120 | 0 | 0 | PASS |
| fixed-1 (42.5 px) · stage 3 | 261 | 567 | 567 | 567 | 0 | 0 | 6.3 | 0 | 124 | 0 | 0 | PASS |
| fixed-2 (42.5 px) · stage 3 | 261 | 567 | 567 | 567 | 0 | 0 | 6.7 | 0 | 124 | 0 | 0 | PASS |
| fixed34-w1 · stage 5 | 261 | 567 | 567 | 567 | 0 | 0 | 6.4 | 0 | 124 | 0 | 0 | PASS |
| fixed34-w2 · stage 5 | 263 | 567 | 567 | 567 | 0 | 0 | 8 | 0 | 123 | 0 | 0 | PASS |
| native · stage 2 (n=2) | 0 [0–0] | 1 [1–1] | 0 [0–0] | 0 [0–0] | 1 [1–1] | 0 [0–0] | — | 1.5 [1–2] | 120.5 [119–122] | 1 [1–1] | 0 [0–0] | — |
| leave · stage 2/3 (n=4) | 260 [257–261] | 566 [566–567] | 566 [566–567] | 567 [566–567] | 0 [0–0] | 0 [0–0] | 6.65 [6.4–6.7] | 0 [0–0] | 122.5 [120–125] | 0 [0–0] | 0 [0–0] | — |
| fixed 42.5 px · stage 3 (n=2) | 261 [261–261] | 567 [567–567] | 567 [567–567] | 567 [567–567] | 0 [0–0] | 0 [0–0] | 6.5 [6.3–6.7] | 0 [0–0] | 124 [124–124] | 0 [0–0] | 0 [0–0] | — |
| fixed34 · stage 5 (n=2) | 262 [261–263] | 567 [567–567] | 567 [567–567] | 567 [567–567] | 0 [0–0] | 0 [0–0] | 7.2 [6.4–8] | 0 [0–0] | 123.5 [123–124] | 0 [0–0] | 0 [0–0] | — |

#### Veil probe frames

| Run | Wheel frames | Wheel point hits | Wheel veiled frames | Wheel rendered-veiled at start | Wheel rendered-veiled drawn | Midpoint frames | Midpoint hits | Midpoint veiled frames | Midpoint rendered-veiled at start | Midpoint rendered-veiled drawn |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 741 | 3635 | 0 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| native-2 · stage 2 | 768 | 3762 | 0 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| leave-1 · stage 2 | 1126 | 5493 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| leave-2 · stage 2 | 1144 | 5616 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| leave-3 · stage 2 | 1145 | 5626 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| leave-4 · stage 3 | 1121 | 5518 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| fixed-1 (42.5 px) · stage 3 | 1121 | 5484 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| fixed-2 (42.5 px) · stage 3 | 1134 | 5554 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| fixed34-w1 · stage 5 | 1043 | 5177 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| fixed34-w2 · stage 5 | 1073 | 5320 | 2 | 0 | 0 | 30 | 150 | 0 | 0 | 0 |
| native · stage 2 (n=2) | 754.5 [741–768] | 3698.5 [3635–3762] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| leave · stage 2/3 (n=4) | 1135 [1121–1145] | 5567 [5493–5626] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| fixed 42.5 px · stage 3 (n=2) | 1127.5 [1121–1134] | 5519 [5484–5554] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| fixed34 · stage 5 (n=2) | 1058 [1043–1073] | 5248.5 [5177–5320] | 2 [2–2] | 0 [0–0] | 0 [0–0] | 30 [30–30] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] |

### Completion frame

| Run | Start after Enter | Duration | Blocking | Script part | rAF part | Render part |
| --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 105017.5 | 742 | 674 | 593.4 | 94.6 | 54 |
| native-2 · stage 2 | 105248.7 | 775.2 | 723.5 | 626.1 | 93.7 | 55.4 |
| leave-1 · stage 2 | 105028.6 | 679.5 | 628.1 | 640 | 27.7 | 11.8 |
| leave-2 · stage 2 | 105020.7 | 680.5 | 629.6 | 644.6 | 25.4 | 10.5 |
| leave-3 · stage 2 | 105047.8 | 664.7 | 613.7 | 629.3 | 24.9 | 10.5 |
| leave-4 · stage 3 | 105036.3 | 634.5 | 583.4 | 599.1 | 24.8 | 10.6 |
| fixed-1 (42.5 px) · stage 3 | 105033.7 | 646.6 | 595.1 | 607.9 | 27 | 11.7 |
| fixed-2 (42.5 px) · stage 3 | 105021.7 | 620.3 | 569.3 | 571.8 | 28.4 | 20.1 |
| fixed34-w1 · stage 5 | 105028.7 | 719.8 | 669 | 681.8 | 28.3 | 9.7 |
| fixed34-w2 · stage 5 | 105022.3 | 672.8 | 621.4 | 633 | 29.4 | 10.4 |
| native · stage 2 (n=2) | 105133.1 [105017.5–105248.7] | 758.6 [742–775.2] | 698.75 [674–723.5] | 609.75 [593.4–626.1] | 94.15 [93.7–94.6] | 54.7 [54–55.4] |
| leave · stage 2/3 (n=4) | 105032.45 [105020.7–105047.8] | 672.1 [634.5–680.5] | 620.9 [583.4–629.6] | 634.65 [599.1–644.6] | 25.15 [24.8–27.7] | 10.55 [10.5–11.8] |
| fixed 42.5 px · stage 3 (n=2) | 105027.7 [105021.7–105033.7] | 633.45 [620.3–646.6] | 582.2 [569.3–595.1] | 589.85 [571.8–607.9] | 27.7 [27–28.4] | 15.9 [11.7–20.1] |
| fixed34 · stage 5 (n=2) | 105025.5 [105022.3–105028.7] | 696.3 [672.8–719.8] | 645.2 [621.4–669] | 657.4 [633–681.8] | 28.85 [28.3–29.4] | 10.05 [9.7–10.4] |

### LoAF totals

| Run | Frames before in_progress gone | Blocking before | Longest before | Frames after | Blocking after | Longest after |
| --- | --- | --- | --- | --- | --- | --- |
| native-1 · stage 2 | 620 | 35018.3 | 742 | 1 | 4.2 | 357.9 |
| native-2 · stage 2 | 635 | 35382.5 | 775.2 | 1 | 0 | 347.3 |
| leave-1 · stage 2 | 74 | 1694.9 | 679.5 | 1 | 0.5 | 311.8 |
| leave-2 · stage 2 | 69 | 1627.6 | 680.5 | 1 | 0 | 302.8 |
| leave-3 · stage 2 | 61 | 1445.8 | 664.7 | 1 | 0.2 | 315.8 |
| leave-4 · stage 3 | 70 | 1499.4 | 634.5 | 1 | 0.4 | 303.1 |
| fixed-1 (42.5 px) · stage 3 | 75 | 1725.3 | 646.6 | 1 | 0 | 299.9 |
| fixed-2 (42.5 px) · stage 3 | 70 | 1595.4 | 620.3 | 2 | 0 | 293 |
| fixed34-w1 · stage 5 | 78 | 1578.2 | 719.8 | 1 | 1.7 | 316.4 |
| fixed34-w2 · stage 5 | 85 | 1743.3 | 672.8 | 3 | 2.7 | 180.1 |
| native · stage 2 (n=2) | 627.5 [620–635] | 35200.4 [35018.3–35382.5] | 758.6 [742–775.2] | 1 [1–1] | 2.1 [0–4.2] | 352.6 [347.3–357.9] |
| leave · stage 2/3 (n=4) | 69.5 [61–74] | 1563.5 [1445.8–1694.9] | 672.1 [634.5–680.5] | 1 [1–1] | 0.3 [0–0.5] | 307.45 [302.8–315.8] |
| fixed 42.5 px · stage 3 (n=2) | 72.5 [70–75] | 1660.35 [1595.4–1725.3] | 633.45 [620.3–646.6] | 1.5 [1–2] | 0 [0–0] | 296.45 [293–299.9] |
| fixed34 · stage 5 (n=2) | 81.5 [78–85] | 1660.75 [1578.2–1743.3] | 696.3 [672.8–719.8] | 2 [1–3] | 2.2 [1.7–2.7] | 248.25 [180.1–316.4] |

## Part B · `math9`, `t09.json`

Stream count is from the recording structure. The harness reports the replayed chunk count and scheduled duration. Heights are the four values from the harness's `last turn height` report. Ratios use the native post-window height.

### Recording, blocks and heights

| Run | Exit | Recorded streams | Chunks sent | Scheduled chunks | Scheduled duration (s) | Answer blocks after window | Seen after window | Held after window | Seen at +3 s (marks report) | Held at +3 s (marks report) | Before completion frame | 1 s after in_progress gone | Window end | After window | After window / native |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| t09-native · stage 5 | 1 | 1 | 189 | 189 | 122 | 675 | 0 | 0 | — | — | 37117 | 37120 | 37120 | 37120 | 1 |
| t09-leave · stage 5 | 1 | 1 | 189 | 189 | 122 | 675 | 29 | 617 | 29 | 617 | 91664 | 91642 | 91642 | 91642 | 2.469 |
| t09-fixed34 · stage 5 | 0 | 1 | 189 | 189 | 122 | 675 | 29 | 617 | 29 | 617 | 38602 | 38580 | 38580 | 38580 | 1.039 |

### Verdicts

| Run | Exit | PASS | FAIL |
| --- | --- | --- | --- |
| t09-native · stage 5 | 1 | 6 | 1 |
| t09-leave · stage 5 | 1 | 12 | 1 |
| t09-fixed34 · stage 5 | 0 | 13 | 0 |

#### t09-native · stage 5

Exit 1.

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS stream-no-jump
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 6 of 129 samples (most 1); 0 after the window
PASS no-escape
PASS server-unchanged
```

#### t09-leave · stage 5

Exit 1.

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
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 137 samples (most 1); 0 after the window
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

#### t09-fixed34 · stage 5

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
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
```

### Veil

| Run | Mid-stream veiled | Max veiled | Before completion veiled | After window veiled | Veiled outside auto max | Veiled outside auto after | Completion rAF forced | Rendered-veiled samples | Total samples | Most rendered-veiled in a sample | Rendered-veiled after window | Effective |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| t09-native · stage 5 | 0 | 1 | 0 | 0 | 1 | 0 | — | 6 | 129 | 1 | 0 | Not judged |
| t09-leave · stage 5 | 194 | 617 | 617 | 617 | 0 | 0 | 2.8 | 1 | 137 | 1 | 0 | PASS |
| t09-fixed34 · stage 5 | 194 | 617 | 617 | 617 | 0 | 0 | 2.7 | 0 | 137 | 0 | 0 | PASS |

### Completion frame

| Run | Start after Enter | Duration | Blocking | Script part | rAF part | Render part |
| --- | --- | --- | --- | --- | --- | --- |
| t09-native · stage 5 | 120193.4 | 851.1 | 778.8 | 662.3 | 103.2 | 85.6 |
| t09-leave · stage 5 | 120012.3 | 653 | 602 | 617.2 | 18.7 | 17.1 |
| t09-fixed34 · stage 5 | 120003.4 | 669.7 | 618.7 | 630.4 | 19.5 | 19.8 |

### LoAF totals

| Run | Frames before in_progress gone | Blocking before | Longest before | Frames after | Blocking after | Longest after |
| --- | --- | --- | --- | --- | --- | --- |
| t09-native · stage 5 | 604 | 57497.4 | 1545.7 | 1 | 31.5 | 341.6 |
| t09-leave · stage 5 | 262 | 4362 | 653 | 1 | 0.7 | 264.2 |
| t09-fixed34 · stage 5 | 252 | 4014.2 | 669.7 | 2 | 7 | 271.8 |
