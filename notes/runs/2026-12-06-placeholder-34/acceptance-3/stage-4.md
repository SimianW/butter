# Acceptance-3 stage 4 · D find (#131)

The verdict pools the three find calls from each replay. The fix median must be at or below the greater of twice the main median and the main median plus 150 ms. All six Select All lengths must match. It measures `window.find` finding and selecting the target, and `selectAllChildren` on the last turn; it does not exercise the browser's find bar (Ctrl+F) or a page-wide Ctrl+A.

```text
PASS 6. D find ms 89.6 [81.6–152.6] vs 84.2 [81–94.9], limit 239.6 ms. Select-all chars 35863 / 35863 / 35863 vs 35863 / 35863 / 35863.
```

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay with rail and bookmarks. Main `07c2e31` used 120 px and fix `1acf95e` used 34 px. Both unpacked trees matched their pinned commits byte for byte. The shared checkout stayed on `main` and the harness diff against `1ca7216` was empty. One lab and performance lock covered the sequence. Each replay used `PHASES=stream UX=u4 U4_FINDS=3`. [Commands and output](commands.md#stage-4)

## D find

| Run | Find call times ms | Matching selections | Select-all chars |
| --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 95.3 / 84.7 / 83.3 | 3 | 35863 |
| [fixed34-find-1](fixed34-find-1.log) | 90.9 / 81 / 83 | 3 | 35863 |
| [fixed34-find-2](fixed34-find-2.log) | 94.9 / 87.7 / 84.2 | 3 | 35863 |
| [main-find-2](main-find-2.log) | 89.6 / 81.6 / 152.6 | 3 | 35863 |
| [main-find-3](main-find-3.log) | 90.9 / 89.4 / 93.5 | 3 | 35863 |
| [fixed34-find-3](fixed34-find-3.log) | 89.9 / 82.7 / 83.2 | 3 | 35863 |

## Host load

The 20-second idle baseline and replay windows use the same sampler and thresholds as [stage 1](stage-1.md#host-load). Three-value cells are median / p95 / max.

| Stage | Idle samples | Host busy % | Outside % core | 1-min load |
| --- | --- | --- | --- | --- |
| Find | 19 | 2.2 / 6.3 / 13.6 | 14.0 / 28.0 / 42.0 | 0.5 / 0.6 / 0.6 |

| Run | Estimated Enter UTC | Stream samples | Stream busy % | Whole busy % | Stream 1-min load | Stream outside % core | Whole outside % core | Flagged seconds stream / whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 2026-12-09T03:37:49.934+00:00 | 107 | 10.7 / 16.8 / 30.1 | 10.4 / 22.9 / 46.7 | 0.9 / 1.4 / 1.4 | 13.0 / 37.0 / 92.0 | 13.0 / 38.0 / 92.0 | 0 / 0 |
| [fixed34-find-1](fixed34-find-1.log) | 2026-12-09T03:41:24.438+00:00 | 107 | 10.7 / 18.0 / 26.3 | 10.5 / 24.6 / 43.5 | 1.7 / 2.3 / 2.4 | 12.0 / 37.0 / 91.0 | 12.0 / 47.0 / 159.0 | 1 / 2 |
| [fixed34-find-2](fixed34-find-2.log) | 2026-12-09T03:44:56.886+00:00 | 107 | 11.7 / 26.3 / 36.3 | 11.4 / 26.5 / 45.5 | 1.1 / 1.3 / 1.3 | 18.0 / 101.0 / 218.0 | 19.0 / 79.0 / 218.0 | 10 / 10 |
| [main-find-2](main-find-2.log) | 2026-12-09T03:48:32.656+00:00 | 107 | 10.3 / 18.6 / 25.2 | 10.0 / 25.1 / 53.5 | 1.3 / 1.4 / 1.5 | 12.0 / 54.0 / 86.0 | 12.0 / 54.0 / 93.0 | 3 / 3 |
| [main-find-3](main-find-3.log) | 2026-12-09T03:52:08.115+00:00 | 107 | 10.4 / 17.3 / 22.8 | 10.3 / 22.2 / 50.6 | 1.2 / 1.5 / 1.7 | 11.0 / 26.0 / 60.0 | 12.0 / 38.0 / 85.0 | 0 / 0 |
| [fixed34-find-3](fixed34-find-3.log) | 2026-12-09T03:55:42.091+00:00 | 107 | 10.6 / 18.1 / 27.6 | 10.2 / 25.6 / 49.8 | 1.5 / 1.7 / 1.7 | 10.0 / 34.0 / 107.0 | 11.0 / 44.0 / 107.0 | 1 / 3 |

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 6/6 attempts.

| Run | Exit | Guard-blocked non-GET (run JSON, through the reload; the log line prints before it) | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [main-find-1](main-find-1.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-find-1](fixed34-find-1.log) | 0 | 8 | 0 | 5 | 5 | yes |
| [fixed34-find-2](fixed34-find-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [main-find-2](main-find-2.log) | 0 | 13 | 0 | 5 | 5 | yes |
| [main-find-3](main-find-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
| [fixed34-find-3](fixed34-find-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
