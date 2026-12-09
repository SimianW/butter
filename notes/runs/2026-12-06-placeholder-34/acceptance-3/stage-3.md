# Acceptance-3 stage 3 · C2 jump and native reader (#131)

The verdicts compare main, fix and native in that order where native was run. Values are medians [min–max]. Completion heights for the extension builds come from [stage 1](stage-1.md).

```text
PASS 1. Completion height px 84222.1 [84222.1–84222.1] vs 35993.8 [35993.8–35993.8] vs 36519.3 [36519.3–36519.3]. Fix deviations from native % -1.44 / -1.44 / -1.44. Limit ±10%.
FAIL 5. C2 jump. blank frames 3 [3–3] vs 2 [2–2]. blank time ms 247.6 [229.7–331.8] vs 317.8 [301.6–363.8]. drawn jumps >4 px 1 [1–1] vs 1 [1–1]. end error blocks 16 [16–16] vs 5 [5–5].
```

## Method

Lab 2, fixture `ats12`, stock `en-t09.json` local replay. Main `07c2e31` used 120 px and fix `1acf95e` used 34 px. Both unpacked trees matched their pinned commits byte for byte. The shared checkout stayed on `main` and its harness diff against `1ca7216` was empty. The jump runs used rail and bookmarks and aimed at block 306. The native reader used an empty `EXT` and the veil probe. One lab and performance lock covered the sequence. [Commands and output](commands.md#stage-3)

Run order — [main-jump-1](main-jump-1.log), [fixed34-jump-1](fixed34-jump-1.log), [fixed34-jump-2](fixed34-jump-2.log), [main-jump-2](main-jump-2.log), [native-reader-1](native-reader-1.log), [main-jump-3](main-jump-3.log), [fixed34-jump-3](fixed34-jump-3.log).

The native reader ran before pair 3 to reserve its 900-second timeout within the stage budget.

## C2 jump

Blank frames and time use the longest contiguous veiled, skipped or opacity-zero interval. Drawn jumps use the post-draw anchor. The jump is signed and runs the other way on the fix: every main run moved the anchor by −724.3 px and every fix run by +487 px, so #218's acceptance should check both directions, not only that the jump shrinks. End error is the absolute distance in blocks from the aimed index.

| Run | Target | Centre at end | End error | Blank frames | Blank ms | Drawn jumps >4 px | Max post-draw move px |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [main-jump-1](main-jump-1.log) | 306 | 322 | 16 | 3 | 247.6 | 1 | 724.3 |
| [fixed34-jump-1](fixed34-jump-1.log) | 306 | 301 | 5 | 2 | 317.8 | 1 | 487 |
| [fixed34-jump-2](fixed34-jump-2.log) | 306 | 301 | 5 | 2 | 363.8 | 1 | 487 |
| [main-jump-2](main-jump-2.log) | 306 | 322 | 16 | 3 | 229.7 | 1 | 724.3 |
| [main-jump-3](main-jump-3.log) | 306 | 322 | 16 | 3 | 331.8 | 1 | 724.3 |
| [fixed34-jump-3](fixed34-jump-3.log) | 306 | 301 | 5 | 2 | 301.6 | 1 | 487 |

## Native reader

Height is the last turn just before the jump to the end. Stream blocking sums the full blocking duration of LoAFs that start before `in_progress` disappears, including the completion-crossing frame. The completion frame's duration and blocking are shown separately.

| Run | Exit | Height px | Scroll height px | Blocks | Held | Veiled | Effective | None rendered | Completion ms | Completion blocking ms | Stream blocking ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [native-reader-1](native-reader-1.log) | 1 | 36519.3 | 46857 | 612 | 0 | 0 | no | no | 1641.9 | 1561.8 | 79289 |

Native exited 1 on `veil-none-rendered`, the expected sole harness FAIL with an empty `EXT`.

## Comparison with acceptance-2

Then vs now (main vs fix medians) — C2 blank time 245.3 vs 307.5 → 247.6 vs 317.8 ms, drawn jumps >4 px 1 vs 1 → 1 vs 1, end error blocks 16 vs 5 → 16 vs 5. [Acceptance-2 C2 jump](../acceptance-2/report.md#c2-jump)

Then vs now (native) — height 36,519.3 → 36,519.3 px, stream blocking 76,430.6 → 79,289.0 ms, completion frame 1,347.2 → 1,641.9 ms. [Acceptance-2 reader and timing](../acceptance-2/report.md#reader-and-timing)

## Host load

Idle baseline (19 samples), host busy 2.3 / 8.4 / 8.6%, outside CPU 13.0 / 36.0 / 39.0% of one core, one-minute load 1.4 / 1.6 / 1.6. Values are median / p95 / max.

Flagged seconds across each full invocation, in run order — 2 / 1 / 1 / 0 / 0 / 1 / 3. The sampler flags 75% of a core in one outside process, 100% in aggregate, or three consecutive samples at 50% in aggregate.

## Send guard and reload

Verified the local replay hook, non-GET guard, zero conversation POST escapes and unchanged server turn count on reload in 7/7 attempts.

| Run | Exit | Guard-blocked non-GET (run JSON, through the reload; the log line prints before it) | Conversation POST escapes | Server turns before | After reload | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [main-jump-1](main-jump-1.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-jump-1](fixed34-jump-1.log) | 0 | 7 | 0 | 5 | 5 | yes |
| [fixed34-jump-2](fixed34-jump-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [main-jump-2](main-jump-2.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [native-reader-1](native-reader-1.log) | 1 | 6 | 0 | 5 | 5 | yes |
| [main-jump-3](main-jump-3.log) | 0 | 10 | 0 | 5 | 5 | yes |
| [fixed34-jump-3](fixed34-jump-3.log) | 0 | 12 | 0 | 5 | 5 | yes |
