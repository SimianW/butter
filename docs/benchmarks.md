# Benchmarks

This page holds the latest streaming measurement. Earlier results, which measured speed-ups that
later builds removed, are in this file's git history.

## Streaming a long answer (2026-12-15)

With Butter, the page was blocked for 5.9 s in total while a long answer streamed, against 9.0 s
without it. The longest frame was the same 2.4 s in both arms. That frame is the one right after
Enter, and ChatGPT's own script fills it, so Butter does not shorten the pause when you send.

### Results

Each cell is the median [minimum–maximum] of 3 runs per arm.

| Metric | ChatGPT as is | With Butter |
|---|---:|---:|
| Total blocking, Enter to 5 s after the answer ends (ms) | 9035.4 [8799.3–9530.2] | 5929.1 [5896.4–5983.1] |
| Longest frame (ms) | 2396.5 [2351.6–2402.6] | 2429.1 [2408.4–2437.6] |
| Enter-key frame (ms) | 2396.5 [2351.6–2402.6] | 2429.1 [2408.4–2437.6] |
| Long animation frames (count) | 367 [364–398] | 191 [186–193] |

The Enter-key frame was the longest frame in all 6 runs. Its blocking part was 2.3 to 2.4 s in both
arms, so the frames while the answer streams account for the difference: a median of 6.0 s of
blocking without Butter and 2.9 s with it. Butter's stream throttle lets ChatGPT's stream smoother
publish at most once per 250 ms. The answer updated about 980 times per run without Butter and
about 275 times with it, and the count of long animation frames fell by half. The harness records
no frame-time percentiles for this run.

Per run, in the order they ran:

| Run | Arm | Total blocking (ms) | Longest frame (ms) | Enter-key frame (ms) |
|---|---|---:|---:|---:|
| 1 | ChatGPT as is | 9035.4 | 2402.6 | 2402.6 |
| 2 | With Butter | 5929.1 | 2408.4 | 2408.4 |
| 3 | With Butter | 5983.1 | 2437.6 | 2437.6 |
| 4 | ChatGPT as is | 9530.2 | 2396.5 | 2396.5 |
| 5 | ChatGPT as is | 8799.3 | 2351.6 | 2351.6 |
| 6 | With Butter | 5896.4 | 2429.1 | 2429.1 |

### Method

- **Builds:** Butter at commit `b6f55796` (version 0.1.0.24, PR #272), which keeps only the
  container rule and the stream throttle for streaming, with default settings. The control loads
  no extension.
- **Environment:** Chromium 158.0.8127.88 (snap), Linux 7.0.0-44-generic, Intel Core i5-10400,
  Xvfb with software rendering and no GPU acceleration. The lab's perf lock kept other timing runs
  off the machine.
- **Chat:** the lab's nine-question math chat, loaded live from ChatGPT.
- **Answer:** one GPT-6.2 answer recorded on 2026-12-15, 365 stream chunks over 79 s, replayed into
  the page through a fetch hook. Gaps between chunks are capped at 1.5 s. Nothing is sent to
  ChatGPT: the lab's send guard aborts every write request. The recording stays private because it
  holds account data.
- **Runs:** `lab/harness/stream-replay-live.mjs` with `PHASES=stream`, 3 runs per arm in one
  session, interleaved as none, Butter, Butter, none, none, Butter. The harness copy took the
  conversation ID from the stream, because the recording was made in a new chat.
- **Metrics:** total blocking sums the `blockingDuration` of every long animation frame from Enter
  until 5 s after the answer ends. It is many short pauses, not one freeze. The longest frame and
  the Enter-key frame are long animation frame durations.

### Checks

Every run streamed all 365 chunks and ended with the same 27,475-character answer. No write request
escaped the send guard. The Butter runs passed `throttle-matched`. They failed `cv-blocks` and
`seen-marks`, which look for content-visibility skipping, the speed-up that PR #272 removed.

### Limits

These are lab numbers on one Linux machine with software rendering. They do not predict a laptop,
Windows, or macOS. ChatGPT's own page changed between this run and the earlier benchmarks, so do
not compare these numbers with the older ones in git history.
