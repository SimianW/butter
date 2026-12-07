# Host load

**Before the first launch** (19 samples). Host busy 1.8 / 3.3 / 5.2%, outside CPU 14.0 / 25.0 / 54.0% of one core, one-minute load 0.3 / 0.4 / 0.4 (median / p95 / max).

| Run | Estimated stream UTC start | Stream samples | Stream host busy % | Whole host busy % | Stream 1-min load | Stream outside % core | Whole outside % core | Flagged seconds, stream / whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [a-main](a-main.log) | 2026-12-07T01:40:20.930700+00:00 | 107 | 9.8 / 20.0 / 28.6 | 10.6 / 24.2 / 56.7 | 1.1 / 1.4 / 1.4 | 12.0 / 34.0 / 101.0 | 12.0 / 45.0 / 101.0 | 2 / 2 |
| [a-native](a-native.log) | 2026-12-07T01:44:57.690800+00:00 | 109 | 12.1 / 22.6 / 35.6 | 11.0 / 22.9 / 41.7 | 1.8 / 2.1 / 2.9 | 13.0 / 53.0 / 84.0 | 11.0 / 36.0 / 97.0 | 0 / 0 |

The one-second sampler and flag thresholds are from stream-cause. A sample qualifies at 75% of one core for one outside process, 100% in aggregate, or as part of three consecutive samples each at 50% or more in aggregate. Values in three-part cells are median / p95 / max. Host busy is a percentage of all logical CPUs and includes lab work. Outside CPU is a percentage of one core.

For the unmodified harness, the stream start is estimated from file-write timestamps for the hook PASS and first LoAF report. The LoAF observation length is subtracted from the latter, with the hook PASS as a lower bound. The timestamp is approximate, especially at window edges. The probe copy, when run, supplies its own page-clock Enter timestamp.

| Run | Sample UTC | Window | Outside % core | Top outside processes (% core) |
| --- | --- | --- | --- | --- |
| a-main | 2026-12-07T01:41:31.707+00:00 | stream | 96.0 | chrome 86, plymouthd 3, kcompactd0 1 |
| a-main | 2026-12-07T01:41:49.707+00:00 | stream | 101.0 | node-MainThread 64, codex 5, node-MainThread 4 |
