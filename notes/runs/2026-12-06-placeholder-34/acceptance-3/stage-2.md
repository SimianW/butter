# Acceptance-3 stage 2 · Direct scrollbar drag (#131)

The verdict compares the three direct-drag medians for each build. Brackets give the observed minimum and maximum.

```text
FAIL 4. Direct drag, fix strictly under one-quarter of main. backward drawn frames 62 [59–62] vs 33 [31–34]. backward px 11614.4 [11595.2–11800.2] vs 888.4 [796.1–933.8]. max thumb gap px 9545.5 [9545.5–9646] vs 127.2 [127.2–186].
```

The 34 px build met the threshold for backward distance and thumb gap. Its backward-frame median was 53.2% of main.

Then vs now (main vs fix medians) — backward frames 59 vs 33 → 62 vs 33, backward px 11,420.6 vs 898 → 11,614.4 vs 888.4, max gap px 9,538.1 vs 127.2 → 9,545.5 vs 127.2. [Acceptance-2 report](../acceptance-2/report.md)

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay with rail and bookmarks. Main `07c2e31` used 120 px and fix `1acf95e` used 34 px. Both unpacked extension trees matched their pinned commits byte for byte. The shared checkout stayed on `main` and its harness diff against `1ca7216` was empty. One lab and performance lock covered all six runs. Restore and release returned 0 after 26 min 55 s. Another task acquired lab 2 and the performance lock before the final listing. [Commands and output](commands.md#stage-2)

## Scrollbar drag

Direct drag started after the replay and the jump to the end, before any wheel sweep. Drawn samples count all recorded drawn samples. The harness frame tally counts samples tagged with the upward drag direction. Backward px sum drawn motion against the drag direction. Thumb gaps use the measured track.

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

## Host load

Idle baseline (19 samples), host busy 2.2 / 5.7 / 7.7%, outside CPU 13.0 / 58.0 / 58.0% of one core, one-minute load 1.1 / 1.2 / 1.2. Values are median / p95 / max.

Flagged seconds across each full invocation, in run order: 7 / 48 / 2 / 2 / 5 / 0. The sampler flags 75% of a core in one outside process, 100% in aggregate, or three consecutive samples at 50% in aggregate.

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 6/6 attempts.

| Run | Exit | Guard-blocked non-GET (run JSON, through the reload; the log line prints before it) | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [main-drag-1](main-drag-1.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-drag-1](fixed34-drag-1.log) | 0 | 22 | 0 | 5 | 5 | yes |
| [fixed34-drag-2](fixed34-drag-2.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [main-drag-2](main-drag-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [main-drag-3](main-drag-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-drag-3](fixed34-drag-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
