**Verdict (ii) — the evidence favors a 34 px build effect on this replay, and H is refuted as an explanation of the sustained cost.** After excluding the two streams with outside Chromium bursts, median blocking was 28,521.6 ms on main and 28,905.7 ms on 34 px (+384.1 ms, overlapping ranges). Both builds had 23 blocks rendered around the 76 s timer. Forced style/layout in ChatGPT ResizeObserver callbacks was 640.3–644.6 ms on main and 869.5–929.0 ms on 34 px in the unflagged streams.

## Stream blocking

| Run | Pair / order | Exit | Stream LoAFs | Blocking (ms) | Before completion frame (ms) | Outside load |
| --- | --- | --- | --- | --- | --- | --- |
| [r01-main](r01-main.log) | 1 / 1 | 0 | 351 | 28711.4 | 28175.8 | outside stream |
| [r02-fixed34](r02-fixed34.log) | 1 / 2 | 0 | 350 | 28692.4 | 28152.1 | outside stream |
| [r03-fixed34](r03-fixed34.log) | 2 / 1 | 0 | 352 | 29289.9 | 28767.5 | outside stream |
| [r04-main](r04-main.log) | 2 / 2 | 0 | 349 | 28521.6 | 27965.8 | outside stream |
| [r05-main](r05-main.log) | 3 / 1 | 0 | 348 | 28340.4 | 27825.8 | — |
| [r06-fixed34](r06-fixed34.log) | 3 / 2 | 0 | 347 | 28905.7 | 28371.0 | — |
| [r07-fixed34](r07-fixed34.log) | 4 / 1 | 0 | 349 | 29646.1 | 29094.9 | stream |
| [r08-main](r08-main.log) | 4 / 2 | 0 | 346 | 28789.5 | 28246.4 | stream |

| Subset | Main n | Main median [range] (ms) | 34 px n | 34 px median [range] (ms) | Median gap (ms) | Ranges overlap |
| --- | --- | --- | --- | --- | --- | --- |
| All usable | 4 | 28616.5 [28340.4–28789.5] | 4 | 29097.8 [28692.4–29646.1] | +481.3 | yes |
| Stream free of outside load | 3 | 28521.6 [28340.4–28711.4] | 3 | 28905.7 [28692.4–29289.9] | +384.1 | yes |
| Whole invocation free of outside load | 1 | 28340.4 [28340.4–28340.4] | 1 | 28905.7 [28905.7–28905.7] | +565.3 | no |

Within-pair gaps (34 px minus main) in pair order are -19.0 ms, +768.3 ms, +565.3 ms, +856.6 ms. Median of paired differences is +666.8 ms.

## Host load

Before the first replay (19 samples), host busy was 1.7 / 7.8 / 12.0% (median / p95 / max), and one-minute load was 0.6 [0.5–0.7]. Outside process CPU was 14.0 / 28.0 / 85.0% of one core.

| Run | Stream UTC start | Stream samples | Stream busy % median / p95 / max | Whole busy % median / p95 / max | Stream 1-min load median [range] | Stream outside % core median / p95 / max | Stream / whole flagged seconds |
| --- | --- | --- | --- | --- | --- | --- | --- |
| r01-main | 2026-12-07T00:45:51.745+00:00 | 107 | 9.6 / 18.9 / 26.8 | 11.0 / 24.0 / 43.5 | 0.9 [0.7–1.1] | 11.0 / 28.0 / 85.0 | 0 / 2 |
| r02-fixed34 | 2026-12-07T00:50:27.931+00:00 | 107 | 10.2 / 15.9 / 26.6 | 10.8 / 24.1 / 50.5 | 0.9 [0.8–1.2] | 12.0 / 38.0 / 63.0 | 0 / 1 |
| r03-fixed34 | 2026-12-07T00:55:08.309+00:00 | 107 | 9.9 / 18.5 / 32.1 | 10.8 / 24.0 / 53.8 | 1.1 [1.0–1.9] | 11.0 / 54.0 / 99.0 | 0 / 2 |
| r04-main | 2026-12-07T00:59:47.752+00:00 | 107 | 9.8 / 18.3 / 26.7 | 10.6 / 24.0 / 44.2 | 1.1 [0.9–1.5] | 12.0 / 43.0 / 85.0 | 0 / 3 |
| r05-main | 2026-12-07T01:04:21.984+00:00 | 107 | 10.5 / 15.8 / 27.2 | 10.9 / 23.4 / 56.6 | 1.3 [1.0–1.5] | 11.0 / 31.0 / 70.0 | 0 / 0 |
| r06-fixed34 | 2026-12-07T01:08:58.424+00:00 | 106 | 10.4 / 17.8 / 26.0 | 10.7 / 24.2 / 61.2 | 1.1 [1.0–1.5] | 12.0 / 56.0 / 93.0 | 0 / 0 |
| r07-fixed34 | 2026-12-07T01:13:39.736+00:00 | 107 | 10.0 / 15.2 / 25.2 | 10.8 / 25.2 / 56.0 | 1.3 [1.1–1.6] | 13.0 / 34.0 / 91.0 | 1 / 16 |
| r08-main | 2026-12-07T01:18:19.877+00:00 | 107 | 9.9 / 17.7 / 43.1 | 10.6 / 24.8 / 46.1 | 1.2 [1.0–1.3] | 12.0 / 35.0 / 92.0 | 1 / 2 |

| Run | Flag window | Flagged samples | Peak outside % core | Top outside at peak (% core) | Peak relative to Enter (s) |
| --- | --- | --- | --- | --- | --- |
| r01-main | elsewhere | 2 | 138.0 | node-MainThread 111, node-MainThread 5, plymouthd 3 | -4.4 |
| r02-fixed34 | elsewhere | 1 | 95.0 | chrome 83, plymouthd 3, tailscaled 2 | -28.6 |
| r03-fixed34 | elsewhere | 2 | 100.0 | node-MainThread 50, codex 18, node-MainThread 9 | +165.0 |
| r04-main | elsewhere | 3 | 77.0 | node-MainThread 60, node-MainThread 6, plymouthd 3 | +198.6 |
| r07-fixed34 | stream | 1 | 91.0 | chrome 83, plymouthd 4, mysqld 1 | +35.6 |
| r07-fixed34 | elsewhere | 15 | 155.0 | python3 91, node-MainThread 50, plymouthd 3 | +222.6 |
| r08-main | stream | 1 | 92.0 | chrome 84, plymouthd 6, tailscaled 1 | +58.4 |
| r08-main | elsewhere | 1 | 105.0 | node-MainThread 79, codex 5, plymouthd 3 | +180.4 |

See [the per-second host samples](load.tsv) for timestamps and process names.

## Streamed answer block visibility

Snapshots show the number of connected blocks whose last skip-state event signaled rendering. The 76 s and 77 s checkpoints were chosen around the recurring timer frame. Unique counts use DOM element identity.

| Run | Unique false | Still mounted in tail | False / true events | Rendered at 30 / 60 / 76 / 77 / 100 s | Skipped at same times | Unknown at same times | Observed offsets (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| r01-main | 25 | 24 | 25 / 614 | 24/23/23/23/23 | 145/328/413/414/574 | 0/0/0/2/2 | 30000/60129/76163/77224/100197 |
| r02-fixed34 | 25 | 24 | 25 / 616 | 24/23/23/23/23 | 145/328/413/414/573 | 0/0/0/3/2 | 30001/60102/76000/77430/100202 |
| r03-fixed34 | 26 | 24 | 26 / 618 | 24/23/23/23/23 | 145/328/413/413/568 | 0/0/0/4/9 | 30000/60107/76000/77443/100303 |
| r04-main | 25 | 24 | 25 / 607 | 24/23/23/23/23 | 145/328/413/414/574 | 0/1/0/3/2 | 30000/60284/76000/77436/100185 |
| r05-main | 25 | 24 | 25 / 618 | 24/23/23/23/23 | 145/328/413/413/572 | 0/0/0/3/5 | 30000/60000/76089/77363/100321 |
| r06-fixed34 | 25 | 24 | 25 / 616 | 24/23/23/23/23 | 145/328/413/413/574 | 0/0/0/3/2 | 30000/60179/76006/77294/100241 |
| r07-fixed34 | 27 | 24 | 27 / 610 | 24/23/23/23/23 | 145/328/413/413/573 | 0/0/0/3/2 | 30000/60115/76000/77273/100086 |
| r08-main | 25 | 24 | 25 / 615 | 24/23/23/23/23 | 145/328/414/414/572 | 0/0/0/3/4 | 30000/60000/76142/77531/100268 |

- main unique-rendered median 25 [25–25]. Snapshot medians 24 / 23 / 23 / 23 / 23.
- fixed34 unique-rendered median 25.5 [25–27]. Snapshot medians 24 / 23 / 23 / 23 / 23.

## LoAF duration and script breakdown

Duration bins give frame counts and blocking milliseconds in parentheses. Phase and script totals are elapsed milliseconds.

| Run | <100 ms | 100–<200 ms | ≥200 ms | ≥100 ms total | Before render | Render callbacks | Style/layout to end | Median style/layout to end | Frames with scripts | ChatGPT script | Other script | Forced style/layout |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| r01-main | 125 (2786.2) | 174 (15299.1) | 52 (10626.1) | 226 (25925.2) | 10235.5 | 3717.0 | 37653.6 | 97.9 | 101 | 3006.2 | 2555.8 | 3258.8 |
| r02-fixed34 | 118 (2447.7) | 181 (15328.4) | 51 (10916.3) | 232 (26244.7) | 9876.5 | 3304.3 | 37942.8 | 100.2 | 90 | 2781.9 | 2644.0 | 3195.3 |
| r03-fixed34 | 123 (2877.9) | 174 (14529.2) | 55 (11882.8) | 229 (26412.0) | 9880.1 | 4643.4 | 37238.0 | 97.8 | 101 | 4219.0 | 2576.5 | 4407.5 |
| r04-main | 123 (2670.1) | 171 (15077.3) | 55 (10774.2) | 226 (25851.5) | 10154.9 | 3890.0 | 37179.1 | 99.4 | 109 | 3158.4 | 2468.1 | 3195.1 |
| r05-main | 126 (2705.6) | 165 (14471.9) | 57 (11162.9) | 222 (25634.8) | 10157.2 | 3840.1 | 36903.8 | 97.9 | 101 | 3198.6 | 2503.0 | 3455.8 |
| r06-fixed34 | 128 (2851.5) | 162 (14189.9) | 57 (11864.3) | 219 (26054.2) | 9636.1 | 3434.4 | 37934.9 | 98.4 | 94 | 2943.6 | 2613.8 | 3242.0 |
| r07-fixed34 | 124 (2809.7) | 172 (15219.1) | 53 (11617.3) | 225 (26836.4) | 9935.5 | 4481.0 | 37569.2 | 98.4 | 100 | 3938.9 | 2622.8 | 4175.1 |
| r08-main | 126 (2852.2) | 159 (13500.9) | 61 (12436.4) | 220 (25937.3) | 9701.9 | 4397.0 | 36919.9 | 96.3 | 93 | 3663.2 | 2491.5 | 4072.7 |

Selected script-level forced style/layout totals, expressed as milliseconds (attributed script entries with nonzero forced time).

| Run | ChatGPT ResizeObserver | ChatGPT requestAnimationFrame | Other setTimeout |
| --- | --- | --- | --- |
| r01-main | 640.4 (9) | 820.5 (28) | 1606.3 (15) |
| r02-fixed34 | 876.4 (10) | 476.5 (20) | 1665.5 (15) |
| r03-fixed34 | 929.0 (13) | 1629.0 (30) | 1637.6 (15) |
| r04-main | 640.3 (9) | 812.7 (30) | 1563.4 (15) |
| r05-main | 644.6 (9) | 1004.1 (23) | 1631.2 (15) |
| r06-fixed34 | 869.5 (13) | 605.2 (22) | 1592.1 (15) |
| r07-fixed34 | 880.6 (10) | 1484.7 (23) | 1628.7 (15) |
| r08-main | 794.7 (11) | 1494.3 (20) | 1605.3 (15) |

| Run | Frame | Start (s) | Duration (ms) | Blocking (ms) | Before render (ms) | Style/layout to end (ms) | Longest script source/type | Script (ms) | Script forced (ms) | Host busy % near frame | Outside % core near frame |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| r01-main | timer | 76.373 | 744.5 | 693.2 | 713.4 | 8 | other/user-callback | 712 | 576.1 | 15.1/11.3 | 11/8 |
| r01-main | completion | 105.212 | 603.5 | 535.6 | 573.8 | 11.6 | other/user-callback | 555.7 | 223.5 | 14.7/11.7 | 8/22 |
| r02-fixed34 | timer | 76.419 | 739.9 | 688.9 | 722.1 | 6.5 | other/user-callback | 720.9 | 581.3 | 13.1 | 17 |
| r02-fixed34 | completion | 105.248 | 591.3 | 540.3 | 561.8 | 11.1 | other/user-callback | 560.7 | 233.9 | 13.3/10.8 | 7/8 |
| r03-fixed34 | timer | 76.404 | 928 | 876.1 | 736.6 | 8.3 | other/user-callback | 734.6 | 594.8 | 15.1/11.6 | 54/7 |
| r03-fixed34 | completion | 105.354 | 573.9 | 522.4 | 542.9 | 11.5 | other/user-callback | 541.2 | 227.2 | 14.9 | 11 |
| r04-main | timer | 76.290 | 876 | 824.7 | 694.8 | 8.2 | other/user-callback | 693.5 | 556.4 | 9.3/12.3 | 7/7 |
| r04-main | completion | 105.294 | 606.8 | 555.8 | 577.6 | 10.8 | other/user-callback | 576.5 | 233.2 | 26.7/10.6 | 35/10 |
| r05-main | timer | 76.324 | 938.8 | 887.5 | 759.3 | 7.7 | other/user-callback | 757.9 | 623.9 | 10.8/14.7 | 9/20 |
| r05-main | completion | 105.071 | 565.8 | 514.6 | 536.3 | 11.6 | other/user-callback | 534.9 | 218.3 | 13.2/11.4 | 6/11 |
| r06-fixed34 | timer | 76.303 | 893.7 | 842.5 | 714.5 | 8.1 | other/user-callback | 713 | 565.1 | 11.2/10.0 | 15/11 |
| r06-fixed34 | completion | 105.302 | 586.1 | 534.7 | 556.5 | 11.8 | other/user-callback | 555 | 219.7 | 14.0 | 11 |
| r07-fixed34 | timer | 76.289 | 887.7 | 836.1 | 713.9 | 7.8 | other/user-callback | 712.1 | 568.8 | 9.1/11.8 | 11/5 |
| r07-fixed34 | completion | 105.468 | 602.5 | 551.2 | 572.3 | 11.3 | other/user-callback | 570.7 | 230.2 | 12.8/11.6 | 9/12 |
| r08-main | timer | 76.492 | 928.8 | 877.6 | 743.3 | 7.6 | other/user-callback | 741.9 | 604.2 | 17.4 | 25 |
| r08-main | completion | 105.102 | 594.2 | 543.1 | 555.1 | 19 | other/user-callback | 553.8 | 231.5 | 15.7/11.3 | 14/13 |

| Run | 0s | 10s | 20s | 30s | 40s | 50s | 60s | 70s | 80s | 90s | 100s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| r01-main | 845.0 | 821.3 | 1045.8 | 979.2 | 1673.8 | 2409.6 | 2637.3 | 4554.5 | 3810.4 | 6172.1 | 3762.4 |
| r02-fixed34 | 771.2 | 968.0 | 1026.2 | 1114.1 | 1628.4 | 2629.5 | 2454.9 | 4656.0 | 3971.7 | 5944.9 | 3527.5 |
| r03-fixed34 | 857.2 | 887.2 | 1105.4 | 1111.2 | 1694.2 | 2623.0 | 2144.2 | 4832.5 | 3950.3 | 6058.3 | 4026.4 |
| r04-main | 815.2 | 910.8 | 1020.8 | 957.3 | 1777.9 | 2754.8 | 2506.9 | 4457.7 | 3780.7 | 5970.4 | 3569.1 |
| r05-main | 776.9 | 833.0 | 1024.4 | 1031.1 | 1619.7 | 2403.0 | 2439.5 | 4848.7 | 3896.9 | 6098.8 | 3368.4 |
| r06-fixed34 | 745.7 | 868.8 | 1065.2 | 1032.5 | 1625.6 | 2732.2 | 2520.7 | 4798.6 | 3964.8 | 6108.5 | 3443.1 |
| r07-fixed34 | 753.6 | 883.3 | 1220.2 | 1063.0 | 1599.2 | 2680.4 | 2643.9 | 4677.6 | 3961.3 | 6143.6 | 4020.0 |
| r08-main | 712.3 | 888.2 | 1103.9 | 883.4 | 1696.4 | 2507.0 | 2569.8 | 4871.6 | 3794.0 | 6084.0 | 3678.9 |

## Interpretation

- Excluding the fourth pair leaves within-pair changes of −19.0, +768.3 and +565.3 ms. The sole pair without flagged load anywhere in either invocation is +565.3 ms. The flagged Chromium bursts came at 35.6 s on 34 px and 58.4 s on main. The build gap persists after excluding both. The unflagged blocking ranges still overlap by 19.0 ms.
- The unflagged median blocking in frames ≥100 ms rose 393.2 ms (25,851.5 to 26,244.7 ms). Across all eight runs the ranges of that subset are disjoint (25,634.8–25,937.3 versus 26,054.2–26,836.4 ms). The comparison excluding the completion-crossing frame also stays positive (+498.4 ms across all eight). The 76 s timer and completion frames both have overlapping duration ranges.
- Each 34 px run had more ResizeObserver-attributed forced style/layout than every main run, even with the flagged pair included (869.5–929.0 versus 640.3–794.7 ms). The count of such script entries with nonzero forced time also rose in the unflagged streams (9 per main versus 10–13 on 34 px). Other callbacks vary in both directions. Total forced style/layout has overlapping ranges, and its median over the three unflagged runs per arm is 3,258.8 ms on main versus 3,242.0 ms on 34 px.
- The unique event count has a small difference (25 on every main run, 25–27 on 34 px, and 25–26 with the flagged pair excluded). All eight runs have 24 known rendered blocks at 30 s and 23 at every later sample. The actual 76 s and 77 s checkpoints bracket the timer in all eight runs. Their unknown-state counts at 76 s are zero. The timer's own forced style/layout overlaps (556.4–623.9 ms main, 565.1–594.8 ms 34 px) and its all-run median falls from 590.2 to 575.0 ms. The occasional extra unique event on 34 px did not produce a higher rendered count at these checkpoints or a repeatable timer penalty.


## Method

- Used the two existing unpacked copies from acceptance. A recursive diff found only `extension/stream/containment.css`. Its one-line diff changes `contain-intrinsic-size: auto 120px` to `auto 34px`. Each copy's stylesheet hash matched the file in its named revision, main `ca05c88` and fix `9842bdf`.
- Ran the unchanged reader settings from acceptance on lab 2 and fixture `ats12`. The default `en-t09.json` recording drove the local replay, with `READER=heights,wheel,drag`, `VEILPROBE=1` and `OPTS={"rail":true,"bookmark":true}`. The lab stayed under one perf lock. The four adjacent pairs start with main, fix, main and fix respectively. The fixture filter on the auto lock selects the only lab with `ats12`.
- The captures-only harness copy uses the main checkout's original helper modules. It adds a document-start script with a trusted Enter clock and a capture listener for `contentvisibilityautostatechange`. The listener counts unique matching answer-block elements with `skipped: false` while their owning turn is `in_progress`. A weak map stores the latest state. Five page timers count connected blocks by that state using DOM selectors only. The timers print their actual offsets and unknown counts. The probe skips wide tables and other elements excluded by Butter's own content-visibility selector. It makes no geometry or computed-style reads. The regular reader harness keeps its original sampling.
- Under the same lock, sampled host CPU, one-minute load and the busiest process names every second from the 20 s quiet baseline through cleanup. Used CPU tick deltas from `/proc/stat` and `/proc/<pid>/stat`. The sample timestamp marks the end of a one-second interval. A process counts as lab work when it descends from the selected lab's recorded browser or display roots or the current harness command. Process CPU is expressed as a percentage of one logical CPU, and host busy as a percentage of all 12. CPU of processes born or exited between samples can escape process attribution. The replay's Enter wall time comes from the page performance clock and aligns with the harness's `in_progress` transition.
- Marked outside load before inspecting the build comparison. A one-second interval is flagged at 75% of a core in a single outside process or one full core in aggregate. Also flagged runs with at least three consecutive samples at or above half a core of outside CPU. Applied the rule both to the Enter-to-completion interval and the full harness invocation. The LoAF comparison uses the stream window. The whole-invocation exclusion is stricter and treats setup, wheel/drag and reload as potential confounds.
- Matched the [acceptance breakdown](../stream-blocking/report.md). The LoAF stream window keeps the full blocking duration of frames that start before `in_progress` disappears. A separate column excludes the crossing frame. Forced style/layout sums script attributions within the retained LoAFs. The before-render, callbacks and style/layout-to-end columns measure elapsed phase intervals. The interval after style/layout starts can include other work. The source category `other` is the harness's catchall for unavailable or unmatched sources.
- The harness self-tested the local POST hook before each Enter, retained its independent non-GET guard, checked no conversation POST escaped and reloaded to verify the server turn count. See the individual logs and [commands and cleanup output](commands.md).

## What was not established

- The blocking increase is about 1.3% of the unflagged main median in this confirmation. Absolute blocking is about 28–30 s for both builds here, versus about 1.6–1.9 s in acceptance. The earlier triage saw a 17 ms gap. This round did not identify the cause of the large cross-session baseline shift or establish that the same mechanism accounts for the earlier 273.1 ms gap.
- The larger ResizeObserver-attributed total is an observed difference in LoAFs. The run does not causally partition blocking across callbacks or identify the underlying DOM work in the ResizeObserver. The listener counts element identities, so a replaced element can add a unique event. Instantaneous states between the five samples and any unexposed script attribution remain unknown.
- The load cut catches sampled CPU contention from named outside processes. CPU scheduling, short-lived processes and other host effects can vary below that detection level. Three unflagged streams per build and their overlapping blocking ranges leave the precise effect size uncertain. This covers one answer, profile, browser and viewport.
