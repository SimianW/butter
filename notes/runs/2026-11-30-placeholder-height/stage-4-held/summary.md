# Stage 4 reading and dragging with held blocks

Fixture `ats12`. Butter `0.1.0-alpha.23` builds had rail and bookmark enabled. Leave uses a 120 px placeholder. Fixed34 uses 34 px. Geometry is in CSS px and timing is in ms. Build rows give median [min–max]. A dash marks an unavailable value or a text column without a numeric aggregate.

## 1. Verdicts

| Run | Exit | PASS | FAIL |
| --- | --- | --- | --- |
| native-d1 | 1 | 7 | 1 |
| leave-d1 | 0 | 14 | 0 |
| fixed34-d1 | 0 | 14 | 0 |
| leave-d2 | 0 | 14 | 0 |
| fixed34-d2 | 0 | 14 | 0 |
| adaptive-d1 | 0 | 14 | 0 |
| native (n=1) | 1 [1–1] | 7 [7–7] | 1 [1–1] |
| leave (n=2) | 0 [0–0] | 14 [14–14] | 0 [0–0] |
| fixed34 (n=2) | 0 [0–0] | 14 [14–14] | 0 [0–0] |
| adaptive (n=1) | 0 [0–0] | 14 [14–14] | 0 [0–0] |

#### native-d1

```text
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS stream-no-jump
PASS wheel-no-jump
FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 116 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1360 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
PASS no-escape
PASS server-unchanged
```

#### leave-d1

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

#### fixed34-d1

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

#### leave-d2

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

#### fixed34-d2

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

#### adaptive-d1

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

## 2. Heights

The before-jump sample was taken before the read-down. The last mounted turn at any sample can be an earlier answer if the view moved above the streamed answer.

### Before the read-down and jump to the end

| Run | scrollTop | scrollHeight | Last turn | Held blocks | Last turn / native |
| --- | --- | --- | --- | --- | --- |
| native-d1 | 9722 | 47381 | 36911.3 | 0 | 1 |
| leave-d1 | 9754 | 95650 | 85147.8 | 567 | 2.307 |
| fixed34-d1 | 9754 | 46888 | 36385.8 | 567 | 0.986 |
| leave-d2 | 9754 | 95488 | 84985.8 | 565 | 2.302 |
| fixed34-d2 | 9754 | 46898 | 36395.8 | 565 | 0.986 |
| adaptive-d1 | 9754 | 58511 | 48009.3 | 567 | 1.301 |
| native (n=1) | 9722 [9722–9722] | 47381 [47381–47381] | 36911.3 [36911.3–36911.3] | 0 [0–0] | 1 [1–1] |
| leave (n=2) | 9754 [9754–9754] | 95569 [95488–95650] | 85066.8 [84985.8–85147.8] | 566 [565–567] | 2.305 [2.302–2.307] |
| fixed34 (n=2) | 9754 [9754–9754] | 46893 [46888–46898] | 36390.8 [36385.8–36395.8] | 566 [565–567] | 0.986 [0.986–0.986] |
| adaptive (n=1) | 9754 [9754–9754] | 58511 [58511–58511] | 48009.3 [48009.3–48009.3] | 567 [567–567] | 1.301 [1.301–1.301] |

### After the read-down

| Run | scrollTop | scrollHeight | Last turn | Held blocks |
| --- | --- | --- | --- | --- |
| native-d1 | 30722 | 47381 | 36911.3 | 0 |
| leave-d1 | 30754 | 65646 | 55144.1 | 216 |
| fixed34-d1 | 30754 | 47070 | 36568.1 | 216 |
| leave-d2 | 30754 | 65484 | 54982.1 | 214 |
| fixed34-d2 | 30754 | 47080 | 36578.1 | 214 |
| adaptive-d1 | 30754 | 51450 | 40948.5 | 214 |
| native (n=1) | 30722 [30722–30722] | 47381 [47381–47381] | 36911.3 [36911.3–36911.3] | 0 [0–0] |
| leave (n=2) | 30754 [30754–30754] | 65565 [65484–65646] | 55063.1 [54982.1–55144.1] | 215 [214–216] |
| fixed34 (n=2) | 30754 [30754–30754] | 47075 [47070–47080] | 36573.1 [36568.1–36578.1] | 215 [214–216] |
| adaptive (n=1) | 30754 [30754–30754] | 51450 [51450–51450] | 40948.5 [40948.5–40948.5] | 214 [214–214] |

### After the jump to the end

| Run | scrollTop | scrollHeight | Last turn | Held blocks |
| --- | --- | --- | --- | --- |
| native-d1 | 46469 | 47381 | 36911.3 | 0 |
| leave-d1 | 61723 | 62635 | 52132.8 | 183 |
| fixed34-d1 | 45985 | 46897 | 36394.8 | 183 |
| leave-d2 | 61723 | 62635 | 52132.8 | 183 |
| fixed34-d2 | 45985 | 46897 | 36394.8 | 183 |
| adaptive-d1 | 49689 | 50601 | 40098.6 | 181 |
| native (n=1) | 46469 [46469–46469] | 47381 [47381–47381] | 36911.3 [36911.3–36911.3] | 0 [0–0] |
| leave (n=2) | 61723 [61723–61723] | 62635 [62635–62635] | 52132.8 [52132.8–52132.8] | 183 [183–183] |
| fixed34 (n=2) | 45985 [45985–45985] | 46897 [46897–46897] | 36394.8 [36394.8–36394.8] | 183 [183–183] |
| adaptive (n=1) | 49689 [49689–49689] | 50601 [50601–50601] | 40098.6 [40098.6–40098.6] | 181 [181–181] |

### After the drag-first

| Run | scrollTop | scrollHeight | Last turn | Held blocks |
| --- | --- | --- | --- | --- |
| native-d1 | 35798 | 47381 | 36911.3 | 0 |
| leave-d1 | 48079 | 54806 | 44304.3 | 93 |
| fixed34-d1 | 35593 | 46908 | 36406.1 | 20 |
| leave-d2 | 48079 | 54806 | 44304.3 | 93 |
| fixed34-d2 | 35534 | 46900 | 36398.1 | 19 |
| adaptive-d1 | 38178 | 47879 | 37376.7 | 42 |
| native (n=1) | 35798 [35798–35798] | 47381 [47381–47381] | 36911.3 [36911.3–36911.3] | 0 [0–0] |
| leave (n=2) | 48079 [48079–48079] | 54806 [54806–54806] | 44304.3 [44304.3–44304.3] | 93 [93–93] |
| fixed34 (n=2) | 35563.5 [35534–35593] | 46904 [46900–46908] | 36402.1 [36398.1–36406.1] | 19.5 [19–20] |
| adaptive (n=1) | 38178 [38178–38178] | 47879 [47879–47879] | 37376.7 [37376.7–37376.7] | 42 [42–42] |

### After the wheel-up

| Run | scrollTop | scrollHeight | Last turn | Held blocks |
| --- | --- | --- | --- | --- |
| native-d1 | 7969 | 47381 | 1397.8 | 0 |
| leave-d1 | 4598 | 47478 | 5041.6 | 0 |
| fixed34-d1 | 8001 | 47380 | 1397.8 | 0 |
| leave-d2 | 4598 | 47478 | 5041.6 | 0 |
| fixed34-d2 | 8701 | 47380 | 36911.3 | 0 |
| adaptive-d1 | 7302 | 47380 | 1397.8 | 0 |
| native (n=1) | 7969 [7969–7969] | 47381 [47381–47381] | 1397.8 [1397.8–1397.8] | 0 [0–0] |
| leave (n=2) | 4598 [4598–4598] | 47478 [47478–47478] | 5041.6 [5041.6–5041.6] | 0 [0–0] |
| fixed34 (n=2) | 8351 [8001–8701] | 47380 [47380–47380] | 19154.55 [1397.8–36911.3] | 0 [0–0] |
| adaptive (n=1) | 7302 [7302–7302] | 47380 [47380–47380] | 1397.8 [1397.8–1397.8] | 0 [0–0] |

### After the wheel-down

| Run | scrollTop | scrollHeight | Last turn | Held blocks |
| --- | --- | --- | --- | --- |
| native-d1 | 46469 | 47381 | 36911.3 | 0 |
| leave-d1 | 46566 | 47478 | 36911.3 | 0 |
| fixed34-d1 | 46468 | 47380 | 36911.3 | 0 |
| leave-d2 | 46566 | 47478 | 36911.3 | 0 |
| fixed34-d2 | 46468 | 47380 | 36911.3 | 0 |
| adaptive-d1 | 46468 | 47380 | 36911.3 | 0 |
| native (n=1) | 46469 [46469–46469] | 47381 [47381–47381] | 36911.3 [36911.3–36911.3] | 0 [0–0] |
| leave (n=2) | 46566 [46566–46566] | 47478 [47478–47478] | 36911.3 [36911.3–36911.3] | 0 [0–0] |
| fixed34 (n=2) | 46468 [46468–46468] | 47380 [47380–47380] | 36911.3 [36911.3–36911.3] | 0 [0–0] |
| adaptive (n=1) | 46468 [46468–46468] | 47380 [47380–47380] | 36911.3 [36911.3–36911.3] | 0 [0–0] |

## 3. Read-down

Each step was 700 px. The backward, overshoot and reflow thresholds are 4 px, 704 px and 4 px, respectively. The values in px@step are signed. Frame-start samples can capture a state before it is drawn.

### Travel and held blocks

| Run | Steps made | Start scrollTop | Start scrollHeight | Start held | End scrollTop | End scrollHeight | End held |
| --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 30 | 9722 | 47381 | 0 | 30722 | 47381 | 0 |
| leave-d1 | 30 | 9754 | 95650 | 567 | 30754 | 65646 | 216 |
| fixed34-d1 | 30 | 9754 | 46888 | 567 | 30754 | 47070 | 216 |
| leave-d2 | 30 | 9754 | 95488 | 565 | 30754 | 65484 | 214 |
| fixed34-d2 | 30 | 9754 | 46898 | 565 | 30754 | 47080 | 214 |
| adaptive-d1 | 30 | 9754 | 58511 | 567 | 30754 | 51450 | 214 |
| native (n=1) | 30 [30–30] | 9722 [9722–9722] | 47381 [47381–47381] | 0 [0–0] | 30722 [30722–30722] | 47381 [47381–47381] | 0 [0–0] |
| leave (n=2) | 30 [30–30] | 9754 [9754–9754] | 95569 [95488–95650] | 566 [565–567] | 30754 [30754–30754] | 65565 [65484–65646] | 215 [214–216] |
| fixed34 (n=2) | 30 [30–30] | 9754 [9754–9754] | 46893 [46888–46898] | 566 [565–567] | 30754 [30754–30754] | 47075 [47070–47080] | 215 [214–216] |
| adaptive (n=1) | 30 [30–30] | 9754 [9754–9754] | 58511 [58511–58511] | 567 [567–567] | 30754 [30754–30754] | 51450 [51450–51450] | 214 [214–214] |

### After drawing

| Run | Sampled | Tracked | Backward frames | Backward sum | Backward largest | Overshoot frames | Overshoot largest | Reflow frames | Reflow largest | On skipped | Longest skipped run | On held | Longest held run | Backward px@step |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 150 | 150 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-d1 | 227 | 227 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 75 | 11 | — |
| fixed34-d1 | 239 | 239 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 99 | 20 | — |
| leave-d2 | 235 | 235 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 82 | 12 | — |
| fixed34-d2 | 236 | 235 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 101 | 16 | — |
| adaptive-d1 | 237 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 91 | 15 | — |
| native (n=1) | 150 [150–150] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=2) | 231 [227–235] | 231 [227–235] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 78.5 [75–82] | 11.5 [11–12] | — |
| fixed34 (n=2) | 237.5 [236–239] | 237 [235–239] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 100 [99–101] | 18 [16–20] | — |
| adaptive (n=1) | 237 [237–237] | 236 [236–236] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 91 [91–91] | 15 [15–15] | — |

### Frame start

| Run | Sampled | Tracked | Backward frames | Backward sum | Backward largest | Overshoot frames | Overshoot largest | Reflow frames | Reflow largest | On skipped | Longest skipped run | On held | Longest held run | Backward px@step |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 150 | 150 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| leave-d1 | 227 | 227 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 84 | 12 | — |
| fixed34-d1 | 239 | 239 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 106 | 21 | — |
| leave-d2 | 235 | 235 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 91 | 13 | — |
| fixed34-d2 | 236 | 235 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 108 | 17 | — |
| adaptive-d1 | 237 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 98 | 16 | — |
| native (n=1) | 150 [150–150] | 150 [150–150] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — |
| leave (n=2) | 231 [227–235] | 231 [227–235] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 87.5 [84–91] | 12.5 [12–13] | — |
| fixed34 (n=2) | 237.5 [236–239] | 237 [235–239] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 107 [106–108] | 19 [17–21] | — |
| adaptive (n=1) | 237 [237–237] | 236 [236–236] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 98 [98–98] | 16 [16–16] | — |

### After-drawing step motion

| Run | Tracked steps | Net >4 px count | Median absolute net | Largest signed net | scrollTop beyond >4 px count | Median beyond | Largest beyond | Net >4 px@step | scrollTop beyond >4 px@step |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-d1 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| fixed34-d1 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| leave-d2 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| fixed34-d2 | 29 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| adaptive-d1 | 29 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| native (n=1) | 30 [30–30] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| leave (n=2) | 30 [30–30] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| fixed34 (n=2) | 29.5 [29–30] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |
| adaptive (n=1) | 29 [29–29] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | — | — |

## 4. Drag-first

The real thumb was dragged up 200 px in 40 moves of 5 px. Gap is reached scrollTop minus implied scrollTop. The largest gap preserves the sign of the move with the greatest absolute gap. Travel per move is the previous scrollTop minus the reached scrollTop. The first move uses scrollTop at press. The ratios compare each run's median and largest move with the corresponding native values.

### Travel and held blocks

| Run | Start scrollHeight | End scrollHeight | Start held | End held | Start scrollTop | End scrollTop | Search scrolled | Median px per move | Largest px per move | Median / native | Largest / native |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 47381 | 47381 | 0 | 0 | 46469 | 35798 | 854 | 267 | 268 | 1 | 1 |
| leave-d1 | 62031 | 54806 | 178 | 93 | 61119 | 48079 | 846 | 317 | 394 | 1.187 | 1.47 |
| fixed34-d1 | 46900 | 46908 | 166 | 20 | 45988 | 35593 | 895 | 264 | 316 | 0.989 | 1.179 |
| leave-d2 | 62031 | 54806 | 178 | 93 | 61119 | 48079 | 846 | 317 | 394 | 1.187 | 1.47 |
| fixed34-d2 | 46900 | 46900 | 166 | 19 | 45988 | 35534 | 895 | 264 | 316 | 0.989 | 1.179 |
| adaptive-d1 | 50330 | 47879 | 168 | 42 | 49418 | 38178 | 838 | 280 | 339 | 1.049 | 1.265 |
| native (n=1) | 47381 [47381–47381] | 47381 [47381–47381] | 0 [0–0] | 0 [0–0] | 46469 [46469–46469] | 35798 [35798–35798] | 854 [854–854] | 267 [267–267] | 268 [268–268] | 1 [1–1] | 1 [1–1] |
| leave (n=2) | 62031 [62031–62031] | 54806 [54806–54806] | 178 [178–178] | 93 [93–93] | 61119 [61119–61119] | 48079 [48079–48079] | 846 [846–846] | 317 [317–317] | 394 [394–394] | 1.187 [1.187–1.187] | 1.47 [1.47–1.47] |
| fixed34 (n=2) | 46900 [46900–46900] | 46904 [46900–46908] | 166 [166–166] | 19.5 [19–20] | 45988 [45988–45988] | 35563.5 [35534–35593] | 895 [895–895] | 264 [264–264] | 316 [316–316] | 0.989 [0.989–0.989] | 1.179 [1.179–1.179] |
| adaptive (n=1) | 50330 [50330–50330] | 47879 [47879–47879] | 168 [168–168] | 42 [42–42] | 49418 [49418–49418] | 38178 [38178–38178] | 838 [838–838] | 280 [280–280] | 339 [339–339] | 1.049 [1.049–1.049] | 1.265 [1.265–1.265] |

### Frames and gap

| Run | Drawn samples | Tracked | Backward frames | Backward sum | Backward largest | Reflow frames | Reflow largest | Frame-start backward | Frame-start reflow | Measured track | Measured gap | Measured >4 px / 40 | ARROW track | ARROW gap | ARROW >4 px / 40 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 136 | 136 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 870.6 | 5.3 | 7 | 862 | 110.7 | 39 |
| leave-d1 | 265 | 265 | 56 | 7401.8 | 285.6 | 0 | 0 | 60 | 0 | 866.9 | 6618.7 | 40 | 862 | 6689.4 | 40 |
| fixed34-d1 | 258 | 258 | 39 | 1114.4 | 53.8 | 0 | 0 | 40 | 0 | 873.5 | 284.9 | 36 | 862 | 326.9 | 38 |
| leave-d2 | 272 | 272 | 57 | 7387.5 | 285.6 | 0 | 0 | 60 | 0 | 866.9 | 6618.7 | 40 | 862 | 6689.4 | 40 |
| fixed34-d2 | 271 | 271 | 35 | 1006.7 | 50 | 0 | 0 | 38 | 0 | 873.5 | 284.9 | 35 | 862 | 326.9 | 38 |
| adaptive-d1 | 264 | 264 | 50 | 3047.6 | 122.1 | 0 | 0 | 51 | 0 | 884.6 | 1840.3 | 39 | 862 | 2111.4 | 39 |
| native (n=1) | 136 [136–136] | 136 [136–136] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 870.6 [870.6–870.6] | 5.3 [5.3–5.3] | 7 [7–7] | 862 [862–862] | 110.7 [110.7–110.7] | 39 [39–39] |
| leave (n=2) | 268.5 [265–272] | 268.5 [265–272] | 56.5 [56–57] | 7394.65 [7387.5–7401.8] | 285.6 [285.6–285.6] | 0 [0–0] | 0 [0–0] | 60 [60–60] | 0 [0–0] | 866.9 [866.9–866.9] | 6618.7 [6618.7–6618.7] | 40 [40–40] | 862 [862–862] | 6689.4 [6689.4–6689.4] | 40 [40–40] |
| fixed34 (n=2) | 264.5 [258–271] | 264.5 [258–271] | 37 [35–39] | 1060.55 [1006.7–1114.4] | 51.9 [50–53.8] | 0 [0–0] | 0 [0–0] | 39 [38–40] | 0 [0–0] | 873.5 [873.5–873.5] | 284.9 [284.9–284.9] | 35.5 [35–36] | 862 [862–862] | 326.9 [326.9–326.9] | 38 [38–38] |
| adaptive (n=1) | 264 [264–264] | 264 [264–264] | 50 [50–50] | 3047.6 [3047.6–3047.6] | 122.1 [122.1–122.1] | 0 [0–0] | 0 [0–0] | 51 [51–51] | 0 [0–0] | 884.6 [884.6–884.6] | 1840.3 [1840.3–1840.3] | 39 [39–39] | 862 [862–862] | 2111.4 [2111.4–2111.4] | 39 [39–39] |

## 5. Veil

### Veiled blocks and completion callback

| Run | Mid-stream veiled | Mid-stream time | Maximum veiled | Maximum time | Before completion veiled | Before completion time | ChatGPT rAF forced ms | After window veiled | Veiled without auto max | Veiled without auto after window |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 0 | 52948.4 | 1 | 13564.5 | 0 | 104119.7 | — | 0 | 1 | 0 |
| leave-d1 | 261 | 52972.4 | 567 | 104539.8 | 567 | 104539.8 | 7.3 | 567 | 0 | 0 |
| fixed34-d1 | 261 | 52985.5 | 566 | 104052.1 | 566 | 104052.1 | 6.5 | 567 | 0 | 0 |
| leave-d2 | 261 | 52897.9 | 567 | 104543.4 | 567 | 104543.4 | 6.5 | 565 | 0 | 0 |
| fixed34-d2 | 263 | 53293.8 | 567 | 104454.6 | 567 | 104454.6 | 6.3 | 565 | 0 | 0 |
| adaptive-d1 | 261 | 52923.1 | 567 | 104158.1 | 567 | 104158.1 | 6.8 | 567 | 0 | 0 |
| native (n=1) | 0 [0–0] | 52948.4 [52948.4–52948.4] | 1 [1–1] | 13564.5 [13564.5–13564.5] | 0 [0–0] | 104119.7 [104119.7–104119.7] | — | 0 [0–0] | 1 [1–1] | 0 [0–0] |
| leave (n=2) | 261 [261–261] | 52935.15 [52897.9–52972.4] | 567 [567–567] | 104541.6 [104539.8–104543.4] | 567 [567–567] | 104541.6 [104539.8–104543.4] | 6.9 [6.5–7.3] | 566 [565–567] | 0 [0–0] | 0 [0–0] |
| fixed34 (n=2) | 262 [261–263] | 53139.65 [52985.5–53293.8] | 566.5 [566–567] | 104253.35 [104052.1–104454.6] | 566.5 [566–567] | 104253.35 [104052.1–104454.6] | 6.4 [6.3–6.5] | 566 [565–567] | 0 [0–0] | 0 [0–0] |
| adaptive (n=1) | 261 [261–261] | 52923.1 [52923.1–52923.1] | 567 [567–567] | 104158.1 [104158.1–104158.1] | 567 [567–567] | 104158.1 [104158.1–104158.1] | 6.8 [6.8–6.8] | 567 [567–567] | 0 [0–0] | 0 [0–0] |

### Veil-none-rendered

| Run | Verdict | Affected samples | Samples | Most affected blocks | After window | Wheel start | Wheel drawn | Wheel samples | Midpoint start | Midpoint drawn | Midpoint samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | FAIL | 2 | 116 | 1 | 0 | 0 | 0 | 1360 | 0 | 0 | 30 |
| leave-d1 | PASS | 0 | 125 | 0 | 0 | 0 | 0 | 2222 | 0 | 0 | 30 |
| fixed34-d1 | PASS | 0 | 121 | 0 | 0 | 0 | 0 | 2144 | 0 | 0 | 30 |
| leave-d2 | PASS | 0 | 125 | 0 | 0 | 0 | 0 | 2220 | 0 | 0 | 30 |
| fixed34-d2 | PASS | 0 | 124 | 0 | 0 | 0 | 0 | 2135 | 0 | 0 | 30 |
| adaptive-d1 | PASS | 0 | 125 | 0 | 0 | 0 | 0 | 2151 | 0 | 0 | 30 |
| native (n=1) | — | 2 [2–2] | 116 [116–116] | 1 [1–1] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 1360 [1360–1360] | 0 [0–0] | 0 [0–0] | 30 [30–30] |
| leave (n=2) | — | 0 [0–0] | 125 [125–125] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 2221 [2220–2222] | 0 [0–0] | 0 [0–0] | 30 [30–30] |
| fixed34 (n=2) | — | 0 [0–0] | 122.5 [121–124] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 2139.5 [2135–2144] | 0 [0–0] | 0 [0–0] | 30 [30–30] |
| adaptive (n=1) | — | 0 [0–0] | 125 [125–125] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 2151 [2151–2151] | 0 [0–0] | 0 [0–0] | 30 [30–30] |

#### native-d1

```text
REPORT veil counts (last turn): mid-stream 0 at 52948.4 ms (max 1 at 13564.5); just before the completion frame 0 at 104119.7 ms; after the window 0; veiled but not content-visibility auto: max 1 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 2 of 116 samples (most 1); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 1360 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: not judged, no block was veiled just before the completion frame
```

#### leave-d1

```text
REPORT veil counts (last turn): mid-stream 261 at 52972.4 ms (max 567 at 104539.8); just before the completion frame 567 at 104539.8 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 125 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 2222 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 7.3 ms of style and layout (frame 713.2 ms at 105025.3 ms)
```

#### fixed34-d1

```text
REPORT veil counts (last turn): mid-stream 261 at 52985.5 ms (max 566 at 104052.1); just before the completion frame 566 at 104052.1 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 121 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 2144 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.5 ms of style and layout (frame 679.6 ms at 105033.8 ms)
```

#### leave-d2

```text
REPORT veil counts (last turn): mid-stream 261 at 52897.9 ms (max 567 at 104543.4); just before the completion frame 567 at 104543.4 ms; after the window 565; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 125 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 2220 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.5 ms of style and layout (frame 638.7 ms at 105023.4 ms)
```

#### fixed34-d2

```text
REPORT veil counts (last turn): mid-stream 263 at 53293.8 ms (max 567 at 104454.6); just before the completion frame 567 at 104454.6 ms; after the window 565; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 124 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 2135 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.3 ms of style and layout (frame 666.2 ms at 105022.8 ms)
```

#### adaptive-d1

```text
REPORT veil counts (last turn): mid-stream 261 at 52923.1 ms (max 567 at 104158.1); just before the completion frame 567 at 104158.1 ms; after the window 567; veiled but not content-visibility auto: max 0 in samples, 0 after the window
REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 125 samples (most 0); 0 after the window; veil probe wheel: 0 at the frame's start, 0 after drawing (of 2151 frames); veil probe mid: 0 at the frame's start, 0 after drawing (of 30 frames)
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 6.8 ms of style and layout (frame 610.1 ms at 105022.5 ms)
```

## 6. Completion frame and long animation frames

| Run | Start | Duration | Blocking | Script part | rAF part | Render part | Before gone frames | Before gone blocking | Before gone longest | After gone frames | After gone blocking | After gone longest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| native-d1 | 105343.9 | 785.6 | 734.5 | 635.6 | 95.7 | 54.3 | 641 | 35936 | 785.6 | 2 | 1.1 | 353.5 |
| leave-d1 | 105025.3 | 713.2 | 662.2 | 673.1 | 27.1 | 13 | 79 | 1654.7 | 713.2 | 1 | 5.1 | 335.6 |
| fixed34-d1 | 105033.8 | 679.6 | 628.7 | 642.3 | 26.2 | 11.1 | 61 | 1628.7 | 679.6 | 1 | 0.5 | 310.4 |
| leave-d2 | 105023.4 | 638.7 | 587.9 | 599.3 | 28.6 | 10.8 | 71 | 1545.4 | 638.7 | 1 | 0 | 301.2 |
| fixed34-d2 | 105022.8 | 666.2 | 614.8 | 628.1 | 27.3 | 10.8 | 69 | 1565.3 | 666.2 | 1 | 3 | 319 |
| adaptive-d1 | 105022.5 | 610.1 | 559.1 | 573.2 | 26 | 10.9 | 63 | 1556.9 | 610.1 | 2 | 0 | 300.3 |
| native (n=1) | 105343.9 [105343.9–105343.9] | 785.6 [785.6–785.6] | 734.5 [734.5–734.5] | 635.6 [635.6–635.6] | 95.7 [95.7–95.7] | 54.3 [54.3–54.3] | 641 [641–641] | 35936 [35936–35936] | 785.6 [785.6–785.6] | 2 [2–2] | 1.1 [1.1–1.1] | 353.5 [353.5–353.5] |
| leave (n=2) | 105024.35 [105023.4–105025.3] | 675.95 [638.7–713.2] | 625.05 [587.9–662.2] | 636.2 [599.3–673.1] | 27.85 [27.1–28.6] | 11.9 [10.8–13] | 75 [71–79] | 1600.05 [1545.4–1654.7] | 675.95 [638.7–713.2] | 1 [1–1] | 2.55 [0–5.1] | 318.4 [301.2–335.6] |
| fixed34 (n=2) | 105028.3 [105022.8–105033.8] | 672.9 [666.2–679.6] | 621.75 [614.8–628.7] | 635.2 [628.1–642.3] | 26.75 [26.2–27.3] | 10.95 [10.8–11.1] | 65 [61–69] | 1597 [1565.3–1628.7] | 672.9 [666.2–679.6] | 1 [1–1] | 1.75 [0.5–3] | 314.7 [310.4–319] |
| adaptive (n=1) | 105022.5 [105022.5–105022.5] | 610.1 [610.1–610.1] | 559.1 [559.1–559.1] | 573.2 [573.2–573.2] | 26 [26–26] | 10.9 [10.9–10.9] | 63 [63–63] | 1556.9 [1556.9–1556.9] | 610.1 [610.1–610.1] | 2 [2–2] | 0 [0–0] | 300.3 [300.3–300.3] |

#### native-d1

```text
REPORT laf totals: before in_progress gone {"frames":641,"blockingMs":35936,"longestMs":785.6}, after {"frames":2,"blockingMs":1.1,"longestMs":353.5}
REPORT completion frame: start 105343.9 ms, duration 785.6, blocking 734.5, script part 635.6, rAF part 95.7, render part 54.3; scripts 634.2/214 forced other user-callback "TimerHandler:setTimeout"; 52.8/50.1 forced chatgpt:76629.4fb0f7ea7a.js user-callback "ResizeObserverCallback"; 44.6/0 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
```

#### leave-d1

```text
REPORT laf totals: before in_progress gone {"frames":79,"blockingMs":1654.7,"longestMs":713.2}, after {"frames":1,"blockingMs":5.1,"longestMs":335.6}
REPORT completion frame: start 105025.3 ms, duration 713.2, blocking 662.2, script part 673.1, rAF part 27.1, render part 13; scripts 671.8/205.3 forced other user-callback "TimerHandler:setTimeout"; 16.7/7.3 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
```

#### fixed34-d1

```text
REPORT laf totals: before in_progress gone {"frames":61,"blockingMs":1628.7,"longestMs":679.6}, after {"frames":1,"blockingMs":0.5,"longestMs":310.4}
REPORT completion frame: start 105033.8 ms, duration 679.6, blocking 628.7, script part 642.3, rAF part 26.2, render part 11.1; scripts 641.1/195.6 forced other user-callback "TimerHandler:setTimeout"; 15.4/6.5 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
```

#### leave-d2

```text
REPORT laf totals: before in_progress gone {"frames":71,"blockingMs":1545.4,"longestMs":638.7}, after {"frames":1,"blockingMs":0,"longestMs":301.2}
REPORT completion frame: start 105023.4 ms, duration 638.7, blocking 587.9, script part 599.3, rAF part 28.6, render part 10.8; scripts 598.3/188 forced other user-callback "TimerHandler:setTimeout"; 15.6/6.5 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
```

#### fixed34-d2

```text
REPORT laf totals: before in_progress gone {"frames":69,"blockingMs":1565.3,"longestMs":666.2}, after {"frames":1,"blockingMs":3,"longestMs":319}
REPORT completion frame: start 105022.8 ms, duration 666.2, blocking 614.8, script part 628.1, rAF part 27.3, render part 10.8; scripts 626.6/207.9 forced other user-callback "TimerHandler:setTimeout"; 15.2/6.3 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
```

#### adaptive-d1

```text
REPORT laf totals: before in_progress gone {"frames":63,"blockingMs":1556.9,"longestMs":610.1}, after {"frames":2,"blockingMs":0,"longestMs":300.3}
REPORT completion frame: start 105022.5 ms, duration 610.1, blocking 559.1, script part 573.2, rAF part 26, render part 10.9; scripts 572.2/189.8 forced other user-callback "TimerHandler:setTimeout"; 15.5/6.8 forced chatgpt:681678.2cc0ada22c.js user-callback "FrameRequestCallback"
```

## 7. Do the new phases work live

Native read-down completed all 30 steps. It started at the question at scrollTop 9,722, with 36,747 px to the end, and reached 30,722. ScrollHeight stayed at 47,381 px. The 150 after-drawing and 150 frame-start samples each had zero backward, overshoot, reflow, skipped-point and held-point frames.

Native drag-first found the thumb on its first 16 px test drag and scrolled 854 px during that search. It recorded all 40 moves. ScrollHeight stayed at 47,381 px and the 136 after-drawing samples had zero backward and reflow frames. The measured usable track was 870.6 px, with a largest gap of 5.3 px and 7/40 moves over 4 px. ARROW gave 862 px, a largest gap of 110.7 px and 39/40 moves over 4 px on the same drag. The two track estimates give materially different gaps on the stable native control. The drag tables include both estimates and the backward and reflow counts, which are independent of track calibration.

The native veil-none-rendered verdict failed on 2 of 116 streaming-window samples, with 1 affected block in each. No rendered block at opacity 0 was found after the window or in the per-frame wheel and midpoint probes.

Fixed34-d2 and adaptive-d1 each had 1 untracked read-down frame and 29 of 30 steps with complete block tracking. Each drag recorded 40 moves. Probe edits totaled 0.
