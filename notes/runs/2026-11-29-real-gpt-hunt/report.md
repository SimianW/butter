# Live bug and perf hunt with real sends: Butter against a control on two labs — 2026-11-29

Lab run only; no file under `extension/` changed. Build: `0.1.0-alpha.23` (main at `7f31108`), every Butter option on, including Smoother scrolling and layout consent. The harness (`lab/harness/hunt-live.mjs`, `hunt-page.mjs`, `hunt-prompts.mjs`) ships with this report; the run used it before its audit moved out of the page. The per-turn numbers are in [summary.json](summary.json) (36 rows, one per turn and arm). No chat text, conversation or account id, URL or message id is kept here; the raw JSONL, logs and the reviewer's notes stay local.

## Result

- **Rail after a reload (verdict 1):** the five ticks and the earlier stop are the designed state of the history rail. The later catch-up to the full tick count was a harness artifact: the harness's own read of the conversation passed through Butter's fetch hook and fed the rail the whole conversation.
- **`innerText` of a finished answer (verdict 2):** lower with Butter on 15 of 18 turns (median ratio 0.632 in Run A, 0.746 in Run B; control 0.967 and 0.945). By design: blocks that `content-visibility` skips are not in `innerText`. Copy, Translate and a screen reader were not tested.
- **Performance (verdict 3):** Butter's blocking per second is lower on 18 of 18 paired turns, and the direction survives the swap. The size and the cause are not established, and nothing here says Butter costs nothing (long-frame scripts of extensions are not attributed). Run B has five multi-second frames worth a trace-backed replay.
- **Other (verdict 4):** Ask in branch works; no Butter console error and no backend HTTP error on any turn; select-all text fails its threshold on math answers in both arms.

## What ran

Two labs, each with its own Chromium and ChatGPT account, ran at the same time. The user allowed real sends: lab1's `labs.json` `"sends"` was switched to `"opt-in"` that day, and the harness needs `ALLOW_SENDS=1` as well.

| | Run A (turns 0–8) | Run B (turns 9–17) |
|---|---|---|
| Lab1 | Butter `0.1.0-alpha.23` | no extension (control) |
| Lab2 | no extension (control) | Butter `0.1.0-alpha.23` |

- **Crossover:** after Run A the arms were swapped and each lab reopened the same chat it had used, so both labs ran every kind of turn once with and once without Butter, in two orders of chat age.
- **Sends:** 40 real sends in total: 2 smoke-test turn 0 sends on a thinking model, 36 prompt sends (18 prompts × 2 labs, each prompt sent to both arms) and 2 Ask in branch sends (one per Run).
- **Prompts:** 18 prompt kinds in `hunt-prompts.mjs` (math, code, table, prose, CJK math, mixed, multi-code, list, CJK prose, summary). Turn index `i` is the prompt index, and each chat grows by one question per turn.
- **Models:** lab1 answered with `gpt-6-2` on every turn. Lab2 answered with `gpt-6-2-thinking` from turn 1 on (turn 0 was `gpt-6-2` on both). So the control had the slower model in Run A, and Butter had it in Run B.
- **Per turn:** the harness sends the prompt, samples the page while the real answer streams (frames, long animation frames (LoAF), key latency, end-pin and drift probes), checks the finished answer (blocks, veil marks, text coverage, rail ticks, the server's copy of the conversation), and every few turns wheels the whole chat and reloads it.
- **Barrier:** the two labs wait for each other before each turn (`SYNC`), which records arrival, not an exact simultaneous Enter.

### How to rerun

Needs a lab lock you hold on both labs (`lab/README.md`), and the extension copied where the lab's Chromium can read it.

```bash
# Run A: lab1 with Butter, lab2 without, turns 0-8 (start both together; SYNC is a shared dir)
ALLOW_SENDS=1 LAB_ID=1 LAB_OWNER=<owner> EXT=<readable-extension-dir> FROM=0 TO=8 \
  SYNC=<sync-dir> OUT=<out-dir>/A node lab/harness/hunt-live.mjs
ALLOW_SENDS=1 LAB_ID=2 LAB_OWNER=<owner> EXT= FROM=0 TO=8 \
  SYNC=<sync-dir> OUT=<out-dir>/A node lab/harness/hunt-live.mjs

# Run B: swapped, same chats reopened (CHAT=<chat route of that lab>), turns 9-17; BRANCH=1 turns on the Ask in branch check
ALLOW_SENDS=1 LAB_ID=1 LAB_OWNER=<owner> EXT= FROM=9 TO=17 CHAT=<lab1-chat> \
  SYNC=<sync-dir> OUT=<out-dir>/B node lab/harness/hunt-live.mjs
ALLOW_SENDS=1 LAB_ID=2 LAB_OWNER=<owner> EXT=<readable-extension-dir> FROM=9 TO=17 CHAT=<lab2-chat> \
  BRANCH=1 SYNC=<sync-dir> OUT=<out-dir>/B node lab/harness/hunt-live.mjs
```

The harness prints `REPORT` lines per turn and `PASS` / `FAIL` verdict lines, and writes one JSON line per turn to `OUT/lab<N>.jsonl`. It exits 1 on any FAIL and 2 on a setup error. It never restores or releases the lab; the caller does. Check the harness header for the other switches before reusing the commands; the exact values of the original launch are not kept here.

## Results per turn

Each cell is **Butter / control**. Blocking is `1000 × stream.loafBlock / doneMs` (ms of long-animation-frame blocking per second from send to done; the numerator covers the whole observer window). Frames >50 ms is `stream.over50` (a raw count over unequal windows). Key p50 / p95 and frame p95 are in ms (`stream.keyP50`, `stream.keyP95`, `stream.p95`). Nodes is `counts.nodes`, the light-DOM element count at the end of the turn. Turns 0–8 are Run A, 9–17 Run B.

| Turn | Kind | Blocking ms/s | Frames >50 ms | Key p50 | Key p95 | Frame p95 | Nodes |
|---:|---|---:|---:|---:|---:|---:|---:|
| 0 | math | 30.74 / 108.35 | 14 / 617 | 18.9 / 18.1 | 85.5 / 40.9 | 16.8 / 66.8 | 14907 / 23832 |
| 1 | code | 7.99 / 176.07 | 7 / 687 | 16.6 / 18.9 | 36.9 / 67.5 | 16.8 / 99.9 | 16011 / 25797 |
| 2 | table | 19.29 / 246.1 | 5 / 658 | 17.4 / 74.2 | 71.9 / 183.8 | 16.8 / 116.6 | 8108 / 10088 |
| 3 | prose | 21.39 / 326.58 | 34 / 1213 | 38.6 / 62.4 | 200 / 292.8 | 16.8 / 133.4 | 9465 / 12474 |
| 4 | cjk-math | 11.94 / 443.32 | 10 / 1324 | 19.3 / 112.1 | 83.4 / 290.1 | 16.8 / 216.6 | 35246 / 43345 |
| 5 | mixed | 20.34 / 629.8 | 16 / 1187 | 24.7 / 28.1 | 68.1 / 551.5 | 16.8 / 316.6 | 52193 / 29596 |
| 6 | code-multi | 13.4 / 509.07 | 15 / 2174 | 18.5 / 108.2 | 57.7 / 206.6 | 16.8 / 233.3 | 28047 / 35683 |
| 7 | math | 18.15 / 452.16 | 12 / 1718 | 20 / 128.6 | 111.6 / 438 | 16.8 / 216.7 | 61248 / 92554 |
| 8 | list | 26.47 / 727.41 | 46 / 445 | 27.4 / 254.2 | 108.8 / 788.5 | 33.4 / 433.3 | 56462 / 89436 |
| 9 | table | 18.94 / 67.89 | 25 / 92 | 16.9 / 703.2 | 41.5 / 703.2 | 16.8 / 33.4 | 5408 / 4336 |
| 10 | math | 14.29 / 407.66 | 21 / 915 | 18.7 / 96.3 | 55.9 / 357.8 | 16.8 / 200 | 54582 / 44526 |
| 11 | code | 69.51 / 471.75 | 497 / 1882 | 20 / 47.2 | 102.9 / 153.6 | 33.4 / 233.4 | 57265 / 49017 |
| 12 | cjk-prose | 146.39 / 177.88 | 343 / 240 | 22.4 / 1284 | 63.1 / 1284 | 66.7 / 116.6 | 11765 / 10070 |
| 13 | mixed | 110.21 / 399.74 | 912 / 866 | 15.9 / 149 | 46 / 394 | 66.6 / 183.3 | 55225 / 37113 |
| 14 | code | 302.23 / 529.7 | 1120 / 1097 | 21.8 / 131.4 | 72.1 / 650.4 | 116.7 / 233.4 | 11270 / 45100 |
| 15 | prose | 168.37 / 289.46 | 585 / 745 | 26.4 / 112.1 | 55.9 / 415 | 66.7 / 116.7 | 14491 / 13607 |
| 16 | math | 137.68 / 457.02 | 1362 / 1030 | 21.3 / 121.9 | 125.2 / 254.1 | 66.7 / 216.8 | 84945 / 60843 |
| 17 | summary | 242.18 / 687.55 | 1369 / 620 | 32.2 / 118.7 | 223.7 / 263.8 | 83.3 / 333.3 | 15778 / 70749 |

**Medians per half** (Butter / control):

| Half | Blocking ms/s | Frames >50 ms | Key p50 | Key p95 | Frame p95 | Nodes |
|---|---:|---:|---:|---:|---:|---:|
| A (turns 0–8) | 19.29 / 443.32 | 14 / 1187 | 19.3 / 74.2 | 83.4 / 290.1 | 16.8 / 216.6 | 28047 / 29596 |
| B (turns 9–17) | 137.68 / 407.66 | 585 / 866 | 21.3 / 121.9 | 63.1 / 394 | 66.7 / 200 | 15778 / 44526 |

Reading the table:

- Blocking per second and frame p95 favor Butter on 18 of 18 turns. Read by lab across the swap, lab1 goes from 19.29 (Butter, Run A median) to 407.66 (control, Run B) and lab2 from 443.32 (control) to 137.68 (Butter). The sign survives the swap; the chats and answers differ between the Runs.
- Butter's rate climbs through Run B and peaks at turn 14 (302.23). Turn 14 is the only turn whose raw blocking is higher with Butter (95,449 ms against 84,902 ms), over 315.8 s against 160.3 s of `doneMs`.
- Frames >50 ms are higher with Butter on turns 12–14, 16 and 17, counted over unequal windows. Per second of `stream.wallMs` turns 12 and 17 are still worse (3.16 / 2.58 and 6.62 / 4.23 frames/s).
- Turn 0 has worse key latency with Butter (p95 85.5 against 40.9). On turns 9 and 12 the control has one key sample (Enter) against 48; every other turn has 48 per arm.
- Node count is higher with Butter on turn 5 and on seven Run B turns (9, 10, 11, 12, 13, 15, 16). Heap goes the other way in each Run (lower with Butter on 9 of 9 turns in A, higher on 9 of 9 in B), so it follows the lab and the chat age, not the arm.
- Send-to-done is shorter with Butter on all of Run A and longer on all of Run B, which follows the model (the thinking model was on the control in A and on Butter in B). It says nothing about the extension's speed.

Phases outside the answer (Butter / control, five reloads and six sweeps per arm): reload time to load is lower with Butter on three of five and the blocking after load on four of five. Run B turn 17 is the exception, with a 3,139 ms post-load frame against 2,389 ms. Sweeps favor Butter in raw blocking on six of six (for example turn 5: 7,848 / 48,788 ms), but the turn 17 sweep has a longer worst frame (4,209 / 2,406 ms) and more slow frames (104 / 63).

## Verdicts

### 1. Rail after reload: by design; the catch-up was a harness artifact

| Run | `check.ticks` per turn | Questions on the server | `reload.ticks` (turn → ticks) |
|---|---|---|---|
| A | 1, 2, 3, 4, 5, 6, 7, 8, 9 | 1 … 9 | 4 → 5, 8 → 5 |
| B | 6, 6, 12, 13, 14, 15, 6, 17, 18 | 10 … 18 | 9 → 5, 14 → 5, 17 → 5 |

- After a reload the rail starts from the newest page ChatGPT loads and shows five ticks and the earlier stop (the three dots, `button.more`), as designed in `docs/history-rail.md`. It adds earlier ticks as ChatGPT loads older pages; a click on the dots pages them in. A fresh page on Run A showed five ticks and the stop from 4 to 30 s, and six ticks after one wheel to the top of the chat (250 notches; the harness's bound was 80). The `older` option can shrink the first request, so a short rail is expected.
- The jump from 6 ticks to 12 on turn 11 (and 6 → 17 on turn 16) was the harness. Its audit does an in-page `fetch` of the conversation detail route to count questions on the server. That request goes through Butter's MAIN-world fetch hook, whose `PAGE` pattern at `extension/history/conversation-main.js:11` matches the route, so the hook handed the whole conversation to the rail. The check reads `check.ticks` before that request, and a reload in the same turn resets the rail, so the audit of turn 10 or 15 refilled the fresh page after its check. The full count then showed in the next turn's check. The same read also sends `butter-seek-data`.
- The server's question count (`server.users`) is a raw count of text questions in the saved conversation (all branches), not the rail's visible questions on the current path, so equality is not a valid invariant. Each main turn had one saved marker, which explains the deficits.
- Confidence: high for the contract and for the audit's ability to cause the catch-up; moderate for which event caused each single increase, because page events were not logged. Run B's follow-up wheel (600 notches) stopped 61,648 px from the top, so it says nothing about paging at the top.
- **Tested after the run:** on a fresh page the in-page audit refilled the rail (5 → 12 ticks) and the out-of-page audit did not (5 → 5); see Harness flaws. **Not tested:** a click on the dots with the pages logged.

### 2. `innerText` of a finished answer: by design

- `coverage.innerRatio` is below 0.9 with Butter on 15 of 18 turns; the three at or above it are turns 2, 9 and 17. Examples (DOM / `innerText` / selection ratios): turn 0 `0.972 / 0.632 / 0.957`, turn 10 `0.989 / 0.529 / 0.958`. The control can lose text in `innerText` too (turn 11: 0.768).
- Cause: Butter sets `content-visibility: auto` on seen blocks and leaves never-rendered streamed blocks eligible for skipping. The veil hides skipped blocks on screen only (opacity 0, not `display:none`, not `aria-hidden`). Chromium's `innerText` skips locked blocks; `textContent` and a real selection still see them. The same effect was recorded in the 2026-11-24 stream-ux run (U4: 35,863 selected characters, 5,861 by `innerText`).
- Not established: Chrome Translate, third-party text extractors, a screen reader's reading order, ChatGPT's copy button and read-aloud. The run called none of them.

### 3. Performance: Butter lower on every pair, magnitude and cause not established

- Descriptive, high confidence: Butter's blocking per second and frame p95 are lower on 18 of 18 paired turns, and the direction survives the swap.
- Not supported: a size for the gain, a "Butter costs nothing" claim, a leak claim, a throughput claim. One two-lab crossover with different accounts and chats, one order, opt-in settings, a thinking model on one lab from turn 1, and a frame sampler that itself reads layout every frame.
- No `chrome-extension://` script appears in any LoAF (`scriptBySrc.butter` and `butterFns` are empty on every row). LoAF leaves out isolated-world extension scripts and filters extension URLs, and work Butter's CSS induces inside a ChatGPT callback is booked to ChatGPT. Neither the total nor the attribution assigns any frame to Butter or rules it out.
- **Run B outliers.** The heavy frames are ChatGPT's stream reader (`ReadableStreamDefaultReader.read.then`) near the end of the answer, with forced style and layout inside the callback (frame / callback / forced layout, ms):
  - turn 13: 2215 / 2208 / 1555 (about 3.3 s before done);
  - turn 16: 2967 / 2960 / 2331 (about 4.1 s before done);
  - turn 17: 1466 / 1454 / 1371 (about 3.5 s before done);
  - turn 14: 969 / 962 / 104 and 690 / 675 / 470.
- Turn 17's 4.2 s sweep frame and 3.1 s post-load frame both hold a ChatGPT `MessagePort.onmessage` callback (callback / forced layout 3,972 / 3,159 and 2,986 / 2,643 ms). The control's worst sweep has the same callback at 1,834 / 1,812 ms. The five longest frames explain about 3–11% of the blocking per turn in Run B turns 11–17, so they name the outliers and not the aggregate rate.
- Pin and drift: the end-pin probe ran in seven non-empty windows only (`ttftMs` is null on 29 of 36 rows, and the sampler starts from the first-answer detector). Run A turns 0 and 1 show Butter with more frames over 200 px from the end (158 of 349 and 271 of 355; control 35 of 341 and 0 of 347) with maxima of 1,078 and 841 px. That is a lead only: the control's own windows are as large (4,371 px on turn 6; 8,360 and 10,774 px on turns 9 and 12) and Run B Butter has no window. Drift was 0 in all 34 non-empty windows.
- Reload and sweep: all ten reload snapshots end at the chat's end (`fromEnd` 0). Six sweeps per arm found no backward jump over 0.8 viewport and no veiled point; the veil probe samples seven points per notch after 140 ms, so a blank frame in between is not excluded.

### 4. Other results

- **Errors:** `errors.butter` is 0 and `errors.http` is empty on all 36 rows.
- **Ask in branch:** works. Run B waited 70,211 ms, then found the saved branch with the expected last question and a following answer, no active stream, and the original chat's scroll position and route unchanged. Run A's FAIL came at 16,459 ms from a premature check: the loop treated the answer nodes inherited from the original as the branch's answer after 15 s. A later read of the saved conversation found the branch with the expected question and a 178-character answer. The product action had worked; the predicate was repaired.
- **Select-all text:** FAILs on math answers in both arms (turn 7: selection ratio 0.830 / 0.807; turn 16: 0.834 / 0.885, Butter / control). The control's turn 9 also fails the word-in-DOM check (0.889) with Butter off. The score is a word-membership measure that disagrees across KaTeX, separators and whitespace, so it shows no loss unique to Butter.
- **Pin lead on turns 0–1:** inconclusive (see verdict 3).
- **Skipped blocks are never in view:** `check.invisibleInView` is 0 on every row. Butter's snapshots hold 946 (Run A) and 811 (Run B) invisible direct blocks with the veil and unrendered marks; the controls hold none.

## Harness flaws and fixes

| Flaw | Effect | Fix |
|---|---|---|
| The audit read of the conversation runs in the page and passes through Butter's fetch hook | It fed the rail the whole conversation and caused the catch-up in verdict 1 (also in the Run A harness) | Fixed in the PR that shipped this report: `serverAnswer()` reads the route with the context's cookies through Playwright (`context.request`), outside the page, so no page script sees it. The run itself used the in-page audit |
| The composer selector `.ProseMirror` also matched an editable writing block inside an earlier answer | In Run B on lab1 (control), five prompts were typed into that block, not the composer. The server audit confirmed none of the five was sent. The rows are archived apart and excluded from the final JSON; the process and tab were reopened for turns 13–17 | Target the chat composer; assert one saved marker per turn against the server; the final audit found one marker per main turn |
| The Ask in branch wait stopped on inherited answer nodes after 15 s | A false FAIL in Run A | Wait for a saved branch id, the expected last question, an answer after it longer than 20 characters and no stream marker; keep this predicate |
| `doneMs` is send to four idle polls, and the first-answer detector gates the pin sampler | `ttftMs` is null on 29 of 36 rows; phase boundaries are approximate; some `doneMs` exceed six minutes without a timeout; rates are not first-token latency | Time Enter, first content and completion independently in a replay |
| The monitor reads layout each frame, hit-tests during sweeps, and on stop disconnects without draining pending records | rAF counts describe the instrumented page; zero drift and zero veil mean zero under the sampled conditions | Repeat without layout reads in the sampler to estimate its cost |
| The two labs wait at a barrier, so they record arrival, not simultaneous Enter. The control's turns 9–12 came from the old launcher, and the late paired rows are 17–26 minutes apart | Overlap, caches and browser state are not controlled | Interleaved repeats on one lab with a pinned browser |
| Coverage scoring strips TeX only from the server side, compares words and falls back to the latest answer if the id lookup fails | The text-loss flags are not evidence of loss | Paired copy check at the clipboard (follow-up 3) |
| The LoAF classifier needs a `chrome-extension://` source | Extension cost is invisible by construction | Trace with CDP tracing and V8 profiles (follow-up 2) |

**The audit fix, checked live (2026-11-29, after the run).** Lab2 with the same Butter build, send guard on, nothing sent, on fixture `ats12` (12 questions on the server) 10 s after the rail appeared. The new out-of-page read returned 200 with 12 questions; the rail stayed at 5 ticks and `document` saw 0 `butter-nav` events in the 5 s after. Control: the old in-page `fetch` of the same route took the rail from 5 to 12 ticks with 1 `butter-nav` event, the catch-up of verdict 1 reproduced on a fresh page. One try each.

## Follow-ups, ranked

1. **Harness: move the rail audit out of the page's fetch hook.** Done for the audit itself (see Harness flaws); the rest below is still open. Reproduce on a fresh page with five ticks and the earlier stop: run the detail read with no click or scroll and watch `butter-nav` and the tick count change. Then do the audit outside the page, compare the visible question ids on the current path, assert the earlier stop, and click the dots and wait for paging, in place of equality of counts at each checkpoint. Fix in `hunt-live.mjs`, around the in-page `fetch` and the checks that read `check.ticks`.
2. **Performance investigation: completion frames and the last-thread sweep and reload tail.** Filed as [#195](https://github.com/SimianW/butter/issues/195). Run B turns 13 and 16 have 2.2–3.0 s main-thread frames with 1.6–2.3 s of forced style and layout, and turn 17 has a 4.2 s sweep frame and a 3.1 s post-load frame. Replay a saved long chat and a recorded stream under all-on settings, interleaving control, defaults, all-on and selected toggles (veil, throttle, Smoother scrolling, layout consent), with CDP tracing, V8 profiles and renderer events across the isolated and page worlds. Matched mounted turns, cache and viewport, foreground window. This is the step that can assign a Butter regression; the live rates still favor Butter.
3. **Harness: check copy, pin and sweeps at the seams the user touches.** Filed as [#196](https://github.com/SimianW/butter/issues/196). A paired plaintext and HTML copy check with markers in visible and in skipped blocks, plus Ctrl+F, Chrome Translate and the accessibility tree; viewport and anchor geometry through send, completion and remount for the pin lead on Run A turns 0–1; sweep endpoints saved. Keep the fixed composer locator, the one-marker-per-turn assertion and the Ask in branch predicate. No product issue is justified yet.
