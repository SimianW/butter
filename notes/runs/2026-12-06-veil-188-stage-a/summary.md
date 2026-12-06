# Veil height watch, stage A (#188)

**Question.** On `ats12` with `PHASES=stream` and the default options, are the fix's veiled count
before completion and completion frame within the observed run-to-run spread of the shipped build?

**Answer. Pass.** The median completion frame was 576.8 ms on ship (`ca05c88`) and 589.9 ms on fix
(`7c5c0a9`), a 13.1 ms increase within both builds' spreads. Both builds had a median of 567 veiled
blocks before completion, and the counts matched in all three pairs. All six runs exited 0 with 13
PASS and 0 FAIL each.

Lab 2 ran three interleaved pairs under one performance lock, from 06:56:10 to 07:16:58 UTC on
2026-12-06 (20 min 48 s). Restore and release exited 0. [Commands and execution output](commands.md).

## Per run

The completion frame is the long animation frame the harness selects around the `in_progress gone`
mark. Blocking over the window is LoAF blocking from Enter to five seconds after the harness observes
completion. After gone counts blocking from frames starting after `in_progress gone`. The rAF column
gives ChatGPT's `FrameRequestCallback` duration and its forced style and layout in the completion
frame. The veiled count is from `REPORT veil-effective`, using the last sample before the completion
frame.

| Run                   | Completion frame (ms) | Its blocking (ms) | LoAF blocking over window (ms) | After gone (ms) | Longtask blocking (ms) | LoAF count | rAF duration / forced (ms) | Longest frame (ms) | Frames at least 1 s | Blocks veiled before completion | Verdicts        | Exit |
| --------------------- | --------------------: | ----------------: | -----------------------------: | --------------: | ---------------------: | ---------: | -------------------------: | -----------------: | ------------------: | ------------------------------: | --------------- | ---: |
| `ship-ats12-stream-1` |                 576.8 |             525.8 |                         1699.9 |             0.0 |                   1698 |        147 |                  9.3 / 0.5 |              576.8 |                   0 |                             566 | 13 PASS, 0 FAIL |    0 |
| `fix-ats12-stream-1`  |                 577.3 |             518.9 |                         1644.5 |             0.0 |                   1554 |        144 |                  9.8 / 0.4 |              577.3 |                   0 |                             566 | 13 PASS, 0 FAIL |    0 |
| `ship-ats12-stream-2` |                 573.8 |             523.0 |                         1698.3 |             0.0 |                   1593 |        152 |                  9.6 / 1.1 |              573.8 |                   0 |                             567 | 13 PASS, 0 FAIL |    0 |
| `fix-ats12-stream-2`  |                 589.9 |             539.1 |                         1826.7 |             0.0 |                   1686 |        153 |                 10.0 / 1.2 |              589.9 |                   0 |                             567 | 13 PASS, 0 FAIL |    0 |
| `ship-ats12-stream-3` |                 633.6 |             582.7 |                         1850.7 |             0.0 |                   1744 |        147 |                  9.4 / 0.3 |              633.6 |                   0 |                             567 | 13 PASS, 0 FAIL |    0 |
| `fix-ats12-stream-3`  |                 613.1 |             562.0 |                         1711.3 |             2.1 |                   1585 |        145 |                  9.2 / 0.3 |              613.1 |                   0 |                             567 | 13 PASS, 0 FAIL |    0 |

## Against the issue's acceptance criterion

Each absolute difference between medians is compared with both builds' spreads, measured as maximum
minus minimum across three runs. [Shipping veil comparison](../2026-11-24-veil-acceptance/report.md#after-the-round-the-reviews-fixes-and-the-confirmation-run).

| Metric                          | Ship median [min–max] | Ship spread | Fix median [min–max] | Fix spread | Fix minus ship median | Within both spreads |
| ------------------------------- | --------------------: | ----------: | -------------------: | ---------: | --------------------: | ------------------- |
| Completion frame (ms)           |   576.8 [573.8–633.6] |        59.8 |  589.9 [577.3–613.1] |       35.8 |                 +13.1 | Pass                |
| Blocks veiled before completion |         567 [566–567] |           1 |        567 [566–567] |          1 |                     0 | Pass                |

Median LoAF blocking over the window rose from 1699.9 ms to 1711.3 ms (+11.4 ms), within both
observed spreads (152.4 ms ship, 182.2 ms fix). The completion frame was the longest frame in all six
runs. The fastest and slowest completion frames were both from ship.

## Verdict and log checks

Every run passed `replay-hook`, `replay-streams`, `in-progress`, `cv-blocks`, `seen-marks`,
`throttle-matched`, `stream-no-jump`, `rail-new-tick`, `rail-new-tick-lit`, `veil-none-rendered`,
`veil-effective`, `no-escape` and `server-unchanged`. The `veil-effective` verdict was judged on
all six runs. The harness reported zero escaped conversation POSTs. Each run began with unset stored
options, applied `{"rail":true,"bookmark":true}`, and restored the prior extension storage.
