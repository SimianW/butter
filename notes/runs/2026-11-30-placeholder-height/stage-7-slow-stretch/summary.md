# Stage 7 · Stream slow stretches (#131)

Lab 2, fixture `ats12`, rail and bookmarks enabled, jump to block 306. The `fixed34` placeholder is 34 px and `leave` is 120 px. [Commands](commands.md).

## Harness verdicts

### fixed34-u2-4

Exit `0`. [fixed34-u2-4.log](fixed34-u2-4.log).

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

### leave-u2-4

Exit `0`. [leave-u2-4.log](leave-u2-4.log).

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

### fixed34-u2-5

Exit `0`. [fixed34-u2-5.log](fixed34-u2-5.log).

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

### leave-u2-5

Exit `0`. [leave-u2-5.log](leave-u2-5.log).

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

### fixed34-u2-6

Exit `0`. [fixed34-u2-6.log](fixed34-u2-6.log).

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

### leave-u2-6

Exit `0`. [leave-u2-6.log](leave-u2-6.log).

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

### fixed34-u2-7

Exit `0`. [fixed34-u2-7.log](fixed34-u2-7.log).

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

### leave-u2-7

Exit `0`. [leave-u2-7.log](leave-u2-7.log).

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

## Run clocks

The capture has no wall-clock Enter field. The raw log mtime at `PASS replay-hook` estimates Enter. The harness prints this immediately before setting up its page probes and pressing Enter. The time for those calls and the key dispatch is unmeasured. UTC times below use that proxy.

| Run | Command start UTC | Capture start UTC | Estimated Enter UTC | Source | Command end UTC | Seconds |
| --- | --- | --- | --- | --- | --- | --- |
| fixed34-u2-4 | 2026-11-30T07:36:19.524Z | 2026-11-30T07:36:19.564Z | 2026-11-30T07:37:02.224Z | replay-hook log mtime | 2026-11-30T07:39:52.166Z | 212.64 |
| leave-u2-4 | 2026-11-30T07:39:52.173Z | 2026-11-30T07:39:52.222Z | 2026-11-30T07:40:30.557Z | replay-hook log mtime | 2026-11-30T07:43:25.417Z | 213.24 |
| fixed34-u2-5 | 2026-11-30T07:43:25.426Z | 2026-11-30T07:43:25.502Z | 2026-11-30T07:44:13.987Z | replay-hook log mtime | 2026-11-30T07:47:03.230Z | 217.8 |
| leave-u2-5 | 2026-11-30T07:47:03.236Z | 2026-11-30T07:47:03.280Z | 2026-11-30T07:47:40.328Z | replay-hook log mtime | 2026-11-30T07:50:23.296Z | 200.06 |
| fixed34-u2-6 | 2026-11-30T07:50:23.303Z | 2026-11-30T07:50:23.348Z | 2026-11-30T07:51:06.251Z | replay-hook log mtime | 2026-11-30T07:53:48.859Z | 205.56 |
| leave-u2-6 | 2026-11-30T07:53:48.866Z | 2026-11-30T07:53:48.911Z | 2026-11-30T07:54:26.103Z | replay-hook log mtime | 2026-11-30T07:57:20.109Z | 211.24 |
| fixed34-u2-7 | 2026-11-30T07:57:20.116Z | 2026-11-30T07:57:20.170Z | 2026-11-30T07:58:01.096Z | replay-hook log mtime | 2026-11-30T08:00:43.637Z | 203.52 |
| leave-u2-7 | 2026-11-30T08:00:43.644Z | 2026-11-30T08:00:43.687Z | 2026-11-30T08:01:26.310Z | replay-hook log mtime | 2026-11-30T08:04:08.938Z | 205.29 |

## Stream and callback timing

Blocking from 78 to 100 s includes long animation frames by frame start. Callback bins use callback start, half-open 5 s bins, and show median duration in ms with sample count in parentheses. Only callbacks present in long animation frame entries are observed.

| Run | 78–100 s blocking (ms) | 78–100 s frames | 60–105 s median (n) | 60–65 s | 65–70 s | 70–75 s | 75–80 s | 80–85 s | 85–90 s | 90–95 s | 95–100 s | 100–105 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fixed34-u2-4 | 195.8 | 40 | 25.4 (21) | 22.3 (3) | 25.75 (2) | 24.9 (1) | 23.9 (1) | 27.2 (2) | — (0) | 24.4 (2) | 25.8 (3) | 29.6 (7) |
| leave-u2-4 | 327.7 | 48 | 27.4 (25) | 45.65 (2) | 71.1 (1) | 25 (4) | 34.6 (2) | — (0) | 26.7 (2) | 27.4 (3) | 26.7 (4) | 27.4 (7) |
| fixed34-u2-5 | 129.3 | 33 | 26.9 (11) | 25.3 (2) | — (0) | — (0) | 27.3 (1) | — (0) | 26.6 (1) | 31.4 (1) | 25.45 (2) | 28.55 (4) |
| leave-u2-5 | 211.4 | 30 | 25.1 (19) | 34.2 (1) | 23.55 (2) | 23.9 (1) | 27 (2) | — (0) | 25.3 (1) | 25.5 (4) | 25 (3) | 24.9 (5) |
| fixed34-u2-6 | 132.3 | 37 | 24.8 (17) | 33.3 (1) | — (0) | 24.1 (3) | 29.8 (3) | 30.9 (1) | — (0) | 24.05 (2) | 24.1 (2) | 24.8 (5) |
| leave-u2-6 | 236.5 | 43 | 34.05 (40) | 33.2 (1) | 89.7 (12) | 86.9 (5) | 26.6 (3) | — (0) | 42.25 (2) | 30.1 (4) | 26.4 (5) | 26.2 (8) |
| fixed34-u2-7 | 218.7 | 59 | 28.2 (31) | 26.9 (5) | 31.05 (2) | 26.6 (5) | 34.3 (3) | 25.5 (1) | 26.7 (1) | 28.25 (2) | 30.9 (5) | 27.9 (7) |
| leave-u2-7 | 119.6 | 30 | 24.6 (15) | — (0) | 38.8 (1) | — (0) | 24.6 (1) | 25.3 (2) | 23.7 (1) | 24.6 (3) | — (0) | 25.5 (7) |

**fixed34-u2-4**

```text
REPORT laf blocking per 10 s from Enter: 0s:315 10s:0 20s:16 30s:152 40s:40 50s:5 60s:0 70s:335 80s:5 90s:191 100s:1282 110s:0
REPORT laf totals: before in_progress gone {"frames":108,"blockingMs":2144.6,"longestMs":676.2}, after {"frames":19,"blockingMs":195.2,"longestMs":336.7}
```

**leave-u2-4**

```text
REPORT laf blocking per 10 s from Enter: 0s:289 10s:0 20s:15 30s:43 40s:35 50s:10 60s:50 70s:462 80s:59 90s:252 100s:1262 110s:4
REPORT laf totals: before in_progress gone {"frames":127,"blockingMs":2360.7,"longestMs":764.6}, after {"frames":23,"blockingMs":119.7,"longestMs":335.5}
```

**fixed34-u2-5**

```text
REPORT laf blocking per 10 s from Enter: 0s:295 10s:0 20s:15 30s:219 40s:42 50s:25 60s:7 70s:347 80s:9 90s:114 100s:1305 110s:0
REPORT laf totals: before in_progress gone {"frames":97,"blockingMs":2079.9,"longestMs":730.6}, after {"frames":17,"blockingMs":299.1,"longestMs":330.3}
```

**leave-u2-5**

```text
REPORT laf blocking per 10 s from Enter: 0s:380 10s:7 20s:18 30s:38 40s:38 50s:8 60s:10 70s:310 80s:7 90s:204 100s:1083 110s:0
REPORT laf totals: before in_progress gone {"frames":89,"blockingMs":1954.8,"longestMs":754}, after {"frames":13,"blockingMs":147.8,"longestMs":319}
```

**fixed34-u2-6**

```text
REPORT laf blocking per 10 s from Enter: 0s:287 10s:0 20s:19 30s:43 40s:41 50s:12 60s:13 70s:291 80s:0 90s:120 100s:1090 110s:0
REPORT laf totals: before in_progress gone {"frames":103,"blockingMs":1726.8,"longestMs":666.8}, after {"frames":14,"blockingMs":189.4,"longestMs":315.8}
```

**leave-u2-6**

```text
REPORT laf blocking per 10 s from Enter: 0s:315 10s:0 20s:13 30s:47 40s:48 50s:24 60s:1402 70s:727 80s:52 90s:180 100s:1106 110s:0
REPORT laf totals: before in_progress gone {"frames":153,"blockingMs":3822.1,"longestMs":756.3}, after {"frames":13,"blockingMs":90.7,"longestMs":327.2}
```

**fixed34-u2-7**

```text
REPORT laf blocking per 10 s from Enter: 0s:324 10s:0 20s:37 30s:293 40s:112 50s:61 60s:22 70s:339 80s:7 90s:205 100s:1699 110s:0
REPORT laf totals: before in_progress gone {"frames":146,"blockingMs":2600.7,"longestMs":773.4}, after {"frames":19,"blockingMs":497.1,"longestMs":361.1}
```

**leave-u2-7**

```text
REPORT laf blocking per 10 s from Enter: 0s:298 10s:0 20s:18 30s:50 40s:38 50s:6 60s:0 70s:355 80s:20 90s:97 100s:1018 110s:0
REPORT laf totals: before in_progress gone {"frames":90,"blockingMs":1813.1,"longestMs":688.3}, after {"frames":11,"blockingMs":86.4,"longestMs":312.7}
```

## Slow stretches and host load

A 5 s bin qualifies when its callback median reaches twice the run’s 60–105 s median. The scan uses every full 5 s bin from Enter to completion. Adjacent qualifying bins form one stretch. Empty bins have no median. Boundaries are bin edges.

| Run | After Enter (ms) | Start UTC | End UTC | Callbacks | Median (ms) | Threshold (ms) | Max callback forced (ms) | Frames | Blocking (ms) | Median frame (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| leave-u2-4 | 65000–70000 | 2026-11-30T07:41:35.557Z | 2026-11-30T07:41:40.557Z | 1 | 71.1 | 54.8 | 0.4 | 3 | 25.7 | 58.1 |
| leave-u2-6 | 65000–75000 | 2026-11-30T07:55:31.103Z | 2026-11-30T07:55:41.103Z | 17 | 88.2 | 68.1 | 7.3 | 45 | 1797.7 | 102.9 |
| fixed34-u2-7 | 45000–50000 | 2026-11-30T07:58:46.096Z | 2026-11-30T07:58:51.096Z | 1 | 116.6 | 56.4 | 0.3 | 1 | 69.1 | 127.2 |

Busy share is system-wide. Each sample is timestamped at the end of its interval. The process columns average captured CPU percentage by process name, as a share of one core. Names can recur in a sample when multiple processes have that name. The average uses their sum and assigns 0 for samples where the name fell outside the top three.

| Run | Samples | Mean 1 min load | Mean busy (%) | Top names by recorded CPU (%) |
| --- | --- | --- | --- | --- |
| fixed34-u2-4 | 212 | 1.74 | 17.87 | chrome:91.3 MainThread:46.7 node-MainThread:5.2 |
| leave-u2-4 | 213 | 3.51 | 22.89 | chrome:89.1 MainThread:77.2 node-MainThread:3.4 |
| fixed34-u2-5 | 218 | 3.11 | 18.68 | chrome:91.5 chrome-headless:12.3 MainThread:10.3 |
| leave-u2-5 | 200 | 1.67 | 12.75 | chrome:88.7 MainThread:5.9 node-MainThread:2.8 |
| fixed34-u2-6 | 206 | 1.87 | 12.66 | chrome:90.1 MainThread:7.4 node-MainThread:2.3 |
| leave-u2-6 | 211 | 1.75 | 20.56 | chrome:90.6 MainThread:28.6 chrome-headless:8.6 |
| fixed34-u2-7 | 203 | 3.92 | 24.16 | MainThread:101.7 chrome:86.9 chrome-headless:4.4 |
| leave-u2-7 | 206 | 1.67 | 11.7 | chrome:86.4 MainThread:7.6 node-MainThread:3.0 |

| Run | Stretch (ms) | Window | Samples | Mean 1 min load | Mean busy (%) | Top names by recorded CPU (%) |
| --- | --- | --- | --- | --- | --- | --- |
| leave-u2-4 | 65000–70000 | 10 s before | 10 | 2.52 | 26.99 | MainThread:127.7 chrome:84.9 node-MainThread:11.0 |
| leave-u2-4 | 65000–70000 | Stretch | 5 | 2.5 | 23.26 | MainThread:147.4 chrome:69.2 |
| leave-u2-4 | 65000–70000 | 10 s after | 10 | 3.2 | 26.05 | MainThread:141.5 chrome:101.0 |
| leave-u2-4 | 65000–70000 | Other run seconds | 208 | 3.54 | 22.88 | chrome:89.6 MainThread:75.5 node-MainThread:3.5 |
| leave-u2-4 | 65000–70000 | Other seconds at 60–105 s | 40 | 3.34 | 25.69 | MainThread:139.4 chrome:95.5 node-MainThread:2.0 |
| leave-u2-6 | 65000–75000 | 10 s before | 10 | 1 | 18.69 | chrome:79.5 MainThread:65.4 claude:1.8 |
| leave-u2-6 | 65000–75000 | Stretch | 10 | 2.05 | 59.42 | chrome:113.4 MainThread:67.4 chrome-headless:18.6 |
| leave-u2-6 | 65000–75000 | 10 s after | 10 | 2.31 | 15.92 | chrome:73.3 chrome-headless:19.3 MainThread:6.2 |
| leave-u2-6 | 65000–75000 | Other run seconds | 201 | 1.74 | 18.63 | chrome:89.5 MainThread:26.7 chrome-headless:8.1 |
| leave-u2-6 | 65000–75000 | Other seconds at 60–105 s | 35 | 2.13 | 20.18 | chrome:94.8 MainThread:23.2 chrome-headless:18.7 |
| fixed34-u2-7 | 45000–50000 | 10 s before | 10 | 4.43 | 19.55 | chrome:69.8 MainThread:8.5 node-MainThread:3.0 |
| fixed34-u2-7 | 45000–50000 | Stretch | 5 | 4.14 | 14.69 | chrome:118.0 ssh:3.2 MainThread:1.4 |
| fixed34-u2-7 | 45000–50000 | 10 s after | 10 | 3.7 | 11.8 | chrome:72.9 MainThread:19.7 node-MainThread:5.6 |
| fixed34-u2-7 | 45000–50000 | Other run seconds | 198 | 3.92 | 24.4 | MainThread:104.2 chrome:86.1 chrome-headless:4.5 |
| fixed34-u2-7 | 45000–50000 | Other seconds at 60–105 s | 45 | 3.26 | 25.69 | MainThread:140.7 chrome:83.9 node-MainThread:7.3 |

<details>
<summary>leave-u2-4, 65000–70000 ms per-second load with 10 s on each side</summary>

```text
2026-11-30T07:41:25.584Z 2.59 21.19 MainThread:123.0 chrome:76.0 chrome:22.0
2026-11-30T07:41:26.579Z 2.59 22.11 MainThread:141.0 chrome:75.0 chrome:20.0
2026-11-30T07:41:27.578Z 2.59 27.88 MainThread:136.0 chrome:55.0 MainThread:43.0
2026-11-30T07:41:28.587Z 2.59 29.66 MainThread:144.0 chrome:63.0 node-MainThread:28.0
2026-11-30T07:41:29.579Z 2.46 27.93 chrome:62.0 MainThread:56.0 chrome:23.0
2026-11-30T07:41:30.579Z 2.46 28.38 MainThread:149.0 chrome:73.0 node-MainThread:51.0
2026-11-30T07:41:31.579Z 2.46 26.30 MainThread:144.0 chrome:77.0 node-MainThread:31.0
2026-11-30T07:41:32.585Z 2.46 22.00 MainThread:138.0 chrome:51.0 chrome:18.0
2026-11-30T07:41:33.579Z 2.46 41.32 chrome:93.0 chrome:65.0 MainThread:55.0
2026-11-30T07:41:34.586Z 2.51 23.12 MainThread:148.0 chrome:54.0 chrome:22.0
2026-11-30T07:41:35.581Z 2.51 21.79 MainThread:153.0 chrome:49.0 chrome:19.0
2026-11-30T07:41:36.579Z 2.51 20.48 MainThread:141.0 chrome:49.0 chrome:23.0
2026-11-30T07:41:37.579Z 2.51 27.71 MainThread:136.0 chrome:61.0 MainThread:59.0
2026-11-30T07:41:38.582Z 2.51 22.17 MainThread:103.0 chrome:55.0 chrome:19.0
2026-11-30T07:41:39.579Z 2.47 24.14 MainThread:145.0 chrome:51.0 chrome:20.0
2026-11-30T07:41:40.579Z 2.47 21.63 MainThread:142.0 chrome:55.0 chrome:19.0
2026-11-30T07:41:41.580Z 2.47 19.72 MainThread:136.0 chrome:57.0 chrome:19.0
2026-11-30T07:41:42.587Z 2.47 23.41 MainThread:138.0 chrome:82.0 chrome:21.0
2026-11-30T07:41:43.588Z 2.47 27.54 MainThread:147.0 chrome:75.0 MainThread:23.0
2026-11-30T07:41:44.580Z 3.71 31.21 MainThread:140.0 chrome:60.0 chrome:49.0
2026-11-30T07:41:45.580Z 3.71 39.78 chrome:237.0 MainThread:145.0 chrome:23.0
2026-11-30T07:41:46.580Z 3.71 18.52 MainThread:66.0 chrome:34.0 chrome:19.0
2026-11-30T07:41:47.579Z 3.71 29.04 MainThread:151.0 chrome:103.0 chrome:22.0
2026-11-30T07:41:48.582Z 3.71 22.57 MainThread:155.0 chrome:53.0 chrome:22.0
2026-11-30T07:41:49.592Z 3.57 27.10 MainThread:141.0 chrome:60.0 MainThread:31.0
```

</details>

<details>
<summary>leave-u2-6, 65000–75000 ms per-second load with 10 s on each side</summary>

```text
2026-11-30T07:55:21.671Z 1.03 9.39 chrome:72.0 chrome:20.0 plymouthd:3.0
2026-11-30T07:55:22.669Z 1.03 14.99 chrome:65.0 MainThread:37.0 chrome:17.0
2026-11-30T07:55:23.674Z 1.03 11.64 chrome:49.0 chrome:19.0 claude:11.0
2026-11-30T07:55:24.669Z 0.94 7.89 chrome:52.0 chrome:18.0 plymouthd:6.0
2026-11-30T07:55:25.671Z 0.94 9.06 chrome:52.0 chrome:19.0 claude:7.0
2026-11-30T07:55:26.671Z 0.94 19.83 chrome:78.0 chrome:22.0 MainThread:18.0
2026-11-30T07:55:27.670Z 0.94 36.48 MainThread:189.0 chrome:70.0 chrome:22.0
2026-11-30T07:55:28.670Z 0.94 31.18 MainThread:171.0 chrome:60.0 chrome:22.0
2026-11-30T07:55:29.670Z 1.11 21.81 MainThread:52.0 chrome:46.0 chrome:18.0
2026-11-30T07:55:30.671Z 1.11 24.62 MainThread:187.0 chrome:56.0 chrome:18.0
2026-11-30T07:55:31.670Z 1.11 21.84 MainThread:169.0 chrome:52.0 chrome:16.0
2026-11-30T07:55:32.741Z 1.11 59.38 chrome:78.8 MainThread:45.9 MainThread:44.9
2026-11-30T07:55:33.769Z 1.11 98.07 chrome:127.9 MainThread:86.0 chrome:51.0
2026-11-30T07:55:34.734Z 2.46 98.24 chrome:120.0 MainThread:83.0 chrome:49.0
2026-11-30T07:55:35.780Z 2.46 97.57 chrome:116.9 chrome:48.0 MainThread:47.0
2026-11-30T07:55:36.724Z 2.46 95.97 chrome:103.0 MainThread:88.0 MainThread:84.0
2026-11-30T07:55:37.675Z 2.46 52.81 chrome:98.0 chrome-headless:86.0 chrome-headless:29.0
2026-11-30T07:55:38.677Z 2.46 31.62 chrome:79.0 MainThread:26.0 chrome:25.0
2026-11-30T07:55:39.675Z 2.42 17.82 chrome:67.0 chrome-headless:38.0 chrome:20.0
2026-11-30T07:55:40.676Z 2.42 20.92 chrome:58.0 chrome-headless:33.0 chrome:24.0
2026-11-30T07:55:41.677Z 2.42 16.12 chrome:54.0 chrome-headless:46.0 chrome:18.0
2026-11-30T07:55:42.683Z 2.42 24.26 chrome:66.0 MainThread:44.0 chrome-headless:35.0
2026-11-30T07:55:43.681Z 2.42 22.01 chrome:65.0 chrome-headless:47.0 chrome:23.0
2026-11-30T07:55:44.675Z 2.31 16.62 chrome:51.0 chrome:21.0 chrome-headless:16.0
2026-11-30T07:55:45.675Z 2.31 13.17 chrome:58.0 chrome:20.0 chrome-headless:15.0
2026-11-30T07:55:46.676Z 2.31 13.17 chrome:56.0 chrome:19.0 chrome-headless:13.0
2026-11-30T07:55:47.675Z 2.31 12.40 chrome:51.0 chrome:19.0 chrome-headless:12.0
2026-11-30T07:55:48.676Z 2.31 15.48 chrome:52.0 chrome:18.0 MainThread:9.0
2026-11-30T07:55:49.676Z 2.12 15.95 chrome:54.0 chrome:18.0 MainThread:9.0
2026-11-30T07:55:50.677Z 2.12 9.99 chrome:53.0 chrome:17.0 chrome-headless:9.0
```

</details>

<details>
<summary>fixed34-u2-7, 45000–50000 ms per-second load with 10 s on each side</summary>

```text
2026-11-30T07:58:36.695Z 4.56 26.09 chrome:60.0 MainThread:37.0 chrome:22.0
2026-11-30T07:58:37.692Z 4.56 27.59 chrome:45.0 node-MainThread:23.0 chrome:20.0
2026-11-30T07:58:38.692Z 4.56 18.89 chrome:52.0 chrome:21.0 chrome-headless:5.0
2026-11-30T07:58:39.692Z 4.43 20.89 chrome:56.0 chrome:23.0 chrome-headless:8.0
2026-11-30T07:58:40.692Z 4.43 17.85 chrome:31.0 chrome:20.0 node-MainThread:7.0
2026-11-30T07:58:41.693Z 4.43 15.04 chrome:29.0 chrome:18.0 claude:8.0
2026-11-30T07:58:42.692Z 4.43 16.39 chrome:32.0 chrome:19.0 MainThread:6.0
2026-11-30T07:58:43.692Z 4.43 16.99 chrome:64.0 chrome:18.0 python3:5.0
2026-11-30T07:58:44.692Z 4.24 21.02 chrome:66.0 chrome:19.0 chrome-headless:6.0
2026-11-30T07:58:45.692Z 4.24 14.72 chrome:62.0 MainThread:42.0 chrome:21.0
2026-11-30T07:58:46.692Z 4.24 10.64 chrome:79.0 chrome:19.0 chrome:4.0
2026-11-30T07:58:47.693Z 4.24 9.90 chrome:50.0 chrome:20.0 python3:7.0
2026-11-30T07:58:48.699Z 4.24 8.81 chrome:44.0 chrome:19.0 gh:4.0
2026-11-30T07:58:49.693Z 3.98 10.91 chrome:41.0 chrome:17.0 MainThread:7.0
2026-11-30T07:58:50.693Z 3.98 33.17 chrome:276.0 chrome:21.0 ssh:16.0
2026-11-30T07:58:51.693Z 3.98 8.46 chrome:50.0 chrome:18.0 chrome-headless:11.0
2026-11-30T07:58:52.696Z 3.98 9.40 chrome:50.0 chrome:20.0 plymouthd:7.0
2026-11-30T07:58:53.693Z 3.98 8.06 chrome:50.0 chrome:19.0 plymouthd:6.0
2026-11-30T07:58:54.693Z 3.66 9.15 chrome:42.0 chrome:17.0 plymouthd:6.0
2026-11-30T07:58:55.693Z 3.66 21.42 chrome:82.0 node-MainThread:56.0 MainThread:49.0
2026-11-30T07:58:56.700Z 3.66 9.92 chrome:72.0 chrome:19.0 chrome-headless:5.0
2026-11-30T07:58:57.700Z 3.66 9.88 chrome:58.0 chrome:17.0 chrome-headless:10.0
2026-11-30T07:58:58.693Z 3.66 9.07 chrome:46.0 chrome:21.0 MainThread:6.0
2026-11-30T07:58:59.694Z 3.37 12.94 chrome:59.0 MainThread:20.0 chrome:18.0
2026-11-30T07:59:00.693Z 3.37 19.73 MainThread:122.0 chrome:51.0 chrome:20.0
```

</details>

## Stage 6 wall times and user services

Stage 6 captures have a wall-clock start and a fixture-page clock. On the page clock, Enter is `ux.acts[mid].t − ux.acts[mid].sinceGone − ux.goneAfterEnter`. To place that clock on UTC, add the median of the stage 7 fixed34 offsets from harness start to the inferred page origin. The offset is 7771.7 ms [6932.4–10593.2], from 4 replays. Bounds below use that observed range.

| Run | Capture start UTC | Page-clock Enter (ms) | Estimated Enter UTC | Bin after Enter (ms) | Estimated start UTC | Estimated end UTC | Earliest start to latest end UTC | Callbacks | Median (ms) | Threshold (ms) | Nearby high callback span (ms) | Estimated high callback span UTC |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fixed34-u2-1 | 2026-11-30T07:04:44.633Z | 30424.9 | 2026-11-30T07:05:22.829Z | 85000–90000 | 2026-11-30T07:06:47.829Z | 2026-11-30T07:06:52.829Z | 2026-11-30T07:06:46.990Z to 2026-11-30T07:06:55.651Z | 11 | 89.7 | 72.8 | 85612.9–89469.9 | 2026-11-30T07:06:48.442Z to 2026-11-30T07:06:52.299Z |
| fixed34-u2-3 | 2026-11-30T07:22:18.409Z | 29651.1 | 2026-11-30T07:22:55.831Z | 85000–90000 | 2026-11-30T07:24:20.831Z | 2026-11-30T07:24:25.831Z | 2026-11-30T07:24:19.992Z to 2026-11-30T07:24:28.653Z | 7 | 86.8 | 62 | 86899.8–90548 | 2026-11-30T07:24:22.731Z to 2026-11-30T07:24:26.379Z |

Service finishes within 30 s of the estimated stretch. Distance is seconds from the nearer edge, negative before the stretch and zero within it. Journal times are local (UTC−5).

| Run | Finish local | User service | Distance (s) |
| --- | --- | --- | --- |
| fixed34-u2-1 | 2026-11-30T02:06:29.883198-05:00 | bili-album-update.service | -17.95 |
| fixed34-u2-3 | 2026-11-30T02:24:47.643850-05:00 | bili-album-update.service | 21.81 |

## Jump

Stage 6 columns and extractor. Blank frames are the longest consecutive run with at least one of seven sampled points on a veiled, opacity-0 or skipped block. “First text” is the first rendered, unveiled point sampled at frame start. Frame 2 render lists render time and its LoAF duration in parentheses. Total blocks in view is unavailable from the seven-point samples.

| Run | Completion frame (ms) | Write after completion (ms) | Flags on block 306 | Blank frames (ms) | Write → first text (ms) | Write → clear (ms) | Frame intervals 1→2, 2→3, 3→clear (ms) | Frame 2 render (ms) | Settle (ms) / anchor block | Jumps >4 px drawn / at frame start | Veiled before completion | scrollTop before → after (px) | scrollHeight write → end (px) | Held / nearby blocks | Centre block at end | Blocks in view after jump | Stored opts before | PASS / FAIL |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [fixed34-u2-4](fixed34-u2-4.log) | 676.2 | 2072.4 | 15 | 2 (311.9) | 27 | 338.9 | 62, 249.9, 0 | 140.1 (170.3) | 338.9 / 307 | 0 / 0 | 566 | 9754 → 27655 | 46906 → 47218 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [leave-u2-4](leave-u2-4.log) | 764.6 | 2032.3 | 15 | 3 (270) | 203.5 | 291.2 | 48.4, 133.9, 87.7 | 72.6 (96.6) | 203.5 / 320 | 0 / 0 | 567 | 9754 → 50875 | 95488 → 90693 | 20 / 21 | 322 | — | `null` | 13 / 0 |
| [fixed34-u2-5](fixed34-u2-5.log) | 730.6 | 2054.7 | 15 | 2 (370) | 31.9 | 401.9 | 48.1, 321.9, 0 | 201.5 (231.8) | 401.9 / 307 | 0 / 0 | 567 | 9754 → 27655 | 46888 → 47200 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [leave-u2-5](leave-u2-5.log) | 754 | 2038.7 | 15 | 3 (268.6) | 216.2 | 284.5 | 33.7, 166.6, 68.3 | 71 (86.1) | 216.2 / 320 | 0 / 0 | 565 | 9754 → 50875 | 95582 → 90787 | 20 / 21 | 322 | — | `null` | 13 / 0 |
| [fixed34-u2-6](fixed34-u2-6.log) | 666.8 | 2039.9 | 15 | 2 (286.4) | 25.4 | 311.8 | 60.1, 226.3, 0 | 142.1 (181.6) | 311.8 / 307 | 0 / 0 | 567 | 9754 → 27655 | 46906 → 47218 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [leave-u2-6](leave-u2-6.log) | 756.3 | 2044.8 | 15 | 3 (252.2) | 193.4 | 269.4 | 33.8, 142.4, 76 | 70.5 (85.7) | 193.4 / 320 | 0 / 0 | 567 | 9754 → 50875 | 95488 → 90693 | 20 / 21 | 322 | — | `null` | 13 / 0 |
| [fixed34-u2-7](fixed34-u2-7.log) | 773.4 | 2094 | 15 | 2 (320) | 38.8 | 358.8 | 55.8, 264.2, 0 | 143.8 (172.2) | 358.8 / 307 | 0 / 0 | 567 | 9754 → 27655 | 46906 → 47218 | 20 / 21 | 307 | — | `null` | 13 / 0 |
| [leave-u2-7](leave-u2-7.log) | 688.3 | 2042.5 | 15 | 3 (244.7) | 223.3 | 273.7 | 32.8, 161.5, 50.4 | 69.1 (85.2) | 223.3 / 320 | 0 / 0 | 567 | 9754 → 50875 | 95650 → 90855 | 20 / 21 | 322 | — | `null` | 13 / 0 |

Median [min–max] by build. Render summaries use matching LoAF entries.

| Run | Completion frame (ms) | Write after completion (ms) | Flags on block 306 | Blank frames (ms) | Write → first text (ms) | Write → clear (ms) | Frame intervals 1→2, 2→3, 3→clear (ms) | Frame 2 render (ms) | Settle (ms) / anchor block | Jumps >4 px drawn / at frame start | Veiled before completion | scrollTop before → after (px) | scrollHeight write → end (px) | Held / nearby blocks | Centre block at end | Blocks in view after jump | Stored opts before | PASS / FAIL | Total LoAF blocking (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Stage 7 · fixed34 (4) | 703.4 [666.8–773.4] | 2063.55 [2039.9–2094] | 15 [15–15] | 2 [2–2] (315.95 [286.4–370]) | 29.45 [25.4–38.8] | 348.85 [311.8–401.9] | 57.95 [48.1–62], 257.05 [226.3–321.9], 0 [0–0] | 142.95 [140.1–201.5] (176.9 [170.3–231.8]) | 348.85 [311.8–401.9] / 307 [307–307] | 0 [0–0] / 0 [0–0] | 567 [566–567] | 9754 [9754–9754] → 27655 [27655–27655] | 46906 [46888–46906] → 47218 [47200–47218] | 20 [20–20] / 21 [21–21] | 307 [307–307] | — | `null` | 13 [13–13] / 0 [0–0] | 2359.4 [1916.2–3097.8] |
| Stage 7 · leave (4) | 755.15 [688.3–764.6] | 2040.6 [2032.3–2044.8] | 15 [15–15] | 3 [3–3] (260.4 [244.7–270]) | 209.85 [193.4–223.3] | 279.1 [269.4–291.2] | 33.75 [32.8–48.4], 151.95 [133.9–166.6], 72.15 [50.4–87.7] | 70.75 [69.1–72.6] (85.9 [85.2–96.6]) | 209.85 [193.4–223.3] / 320 [320–320] | 0 [0–0] / 0 [0–0] | 567 [565–567] | 9754 [9754–9754] → 50875 [50875–50875] | 95535 [95488–95650] → 90740 [90693–90855] | 20 [20–20] / 21 [21–21] | 322 [322–322] | — | `null` | 13 [13–13] / 0 [0–0] | 2291.5 [1899.5–3912.8] |
| Stages 6 and 7 · fixed34 (7) | 730.6 [666.8–789.3] | 2055.1 [2039.1–2094] | 15 [15–15] | 2 [2–2] (311.9 [265.9–370]) | 31.9 [25.4–68.7] | 338.9 [293.3–432.5] | 55.9 [48.1–86.7], 249.9 [212.2–321.9], 0 [0–0] | 143.8 [140.1–201.5] (181.1 [170.3–231.8]) | 336.6 [155.4–401.9] / 307 [307–307] | 0 [0–0] / 0 [0–1] | 567 [566–567] | 9754 [9754–9754] → 27655 [27655–27655] | 46906 [46888–46906] → 47218 [47200–47218] | 20 [20–20] / 21 [21–21] | 307 [307–307] | — | `null` | 13 [13–13] / 0 [0–0] | 2546 [1916.2–5240] |
| Stages 6 and 7 · leave (7) | 754 [670.2–946.4] | 2042.5 [2032.3–2055.7] | 15 [15–15] | 3 [3–3] (262.1 [242.1–284.1]) | 216.2 [193.4–236.3] | 284.5 [258.3–300] | 33.8 [32.4–64.2], 159.5 [133.9–172.6], 68.3 [50.2–87.7] | 70.5 [67.9–72.6] (86.1 [85.1–115.3]) | 216.2 [193.4–236.3] / 320 [320–320] | 0 [0–0] / 0 [0–0] | 567 [565–567] | 9754 [9754–9754] → 50875 [50875–50875] | 95582 [95488–95650] → 90787 [90693–90855] | 20 [20–20] / 21 [21–21] | 322 [322–322] | — | `null` | 13 [13–13] / 0 [0–0] | 2120.8 [1871.4–3912.8] |

## Completion and veil

| Run | Frame start after Enter (ms) | Duration (ms) | Blocking (ms) | Script (ms) | rAF (ms) | Render (ms) | Veiled before completion | ChatGPT rAF forced (ms) | veil-effective |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fixed34-u2-4 | 105049.5 | 676.2 | 625.4 | 618.8 | 46 | 11.4 | 566 | 7.5 | PASS veil-effective |
| leave-u2-4 | 105043.6 | 764.6 | 714 | 712.5 | 40.9 | 11.2 | 567 | 8.5 | PASS veil-effective |
| fixed34-u2-5 | 105064.4 | 730.6 | 679.8 | 677.6 | 41.5 | 11.5 | 567 | 6.7 | PASS veil-effective |
| leave-u2-5 | 105034.6 | 754 | 703.5 | 702.4 | 39.2 | 12.4 | 565 | 6.7 | PASS veil-effective |
| fixed34-u2-6 | 105031.4 | 666.8 | 616.1 | 608.2 | 46.3 | 12.3 | 567 | 8.2 | PASS veil-effective |
| leave-u2-6 | 105040 | 756.3 | 705.7 | 703.7 | 40.1 | 12.5 | 567 | 7 | PASS veil-effective |
| fixed34-u2-7 | 105039.9 | 773.4 | 722.2 | 724.2 | 37.7 | 11.5 | 567 | 6.6 | PASS veil-effective |
| leave-u2-7 | 105036.1 | 688.3 | 637.7 | 627.2 | 45.8 | 15.3 | 567 | 7.3 | PASS veil-effective |

## What the load log shows

Runs with matching callback data and no qualifying bin were 3/4 fixed34 and 2/4 leave.

- `leave-u2-4` at 65000–70000 ms, 1 callback sample across 3 recorded frames. Mean CPU busy was 23.26% versus 22.88% in the rest of the run (+0.38 percentage points). Mean 1 min load was 2.50 versus 3.54 (-1.03).
- `leave-u2-6` at 65000–75000 ms, 17 callback samples across 45 recorded frames. Mean CPU busy was 59.42% versus 18.63% in the rest of the run (+40.79 percentage points). Mean 1 min load was 2.05 versus 1.74 (+0.31).
- `fixed34-u2-7` at 45000–50000 ms, 1 callback sample across 1 recorded frame. Mean CPU busy was 14.69% versus 24.40% in the rest of the run (-9.72 percentage points). Mean 1 min load was 4.14 versus 3.92 (+0.22).
