# Why the popup says Smoother streaming is "Unavailable for now" — 2026-11-28

**Question:** the owner's popup (0.1.0-alpha.23, Chrome on macOS, a finished project chat) shows
Smoother streaming as "Unavailable for now. ChatGPT may have changed its page; Butter resumes on
its own." Did ChatGPT change its page, and if not, what sets the fault?

The diagnosis below ran on the release with no extension code changed; [the fix](#the-fix) and
its checks came after. Lab 2, fixture `ats12`, one outer lock
(`stream-unavailable-1128`, no perf lock: nothing was timed), taken 04:20:31 UTC on 2026-11-29
(23:20 local on 11-28), released 04:37:41: 17 min, 6 harness runs. The send guard was on in every
connection and no message was sent (`PASS no-escape`, `PASS server-unchanged` in all four replays).
Build: `0.1.0-alpha.23`, the release, unpacked at `~/snap/chromium/common/freeze-1128/a23/butter`.
Raw logs and per-run JSON stay in `~/.local/share/chatgpt-lab/captures/2026-11-28-stream-unavailable/`.

## Result

**ChatGPT's page did not change. The fault is a false alarm from the popup's own probe.**

1. **All three mechanisms of Smoother streaming work on today's page** with alpha.23: the
   container computes `normal`, the turns and the streaming answer's blocks compute
   `content-visibility: auto`, and the throttle matches ChatGPT's smoother callback (368 frames, a
   publish about every 266 ms). The popup's status poll said `ok` for all three through a whole
   107 s streamed answer and recorded no failure ([status-stream-ats12.log](status-stream-ats12.log),
   [replay-a23-ats12.verdicts.log](replay-a23-ats12.verdicts.log)).
2. **The probe records a failure while an answer has started but writes no text yet.** The throttle
   probe (`extension/shared/settings.js`) counts as exercised once a turn has been
   `data-talvt-turn-state="in_progress"` for 2 s, and as failed while no smoother callback has
   matched on this page. ChatGPT's smoother only runs while answer text is arriving. With the
   replay holding 20 s after the assistant message starts and before its first text (as a model
   that thinks first), the poll went `idle` → `fail` 2 s into the wait and stayed there for the
   whole wait, then `ok` at the first text ([status-hold6-ats12.log](status-hold6-ats12.log)):

   ```text
   REPORT t=9.2  states container=ok cv=ok throttle=idle failures={} … "busy":true,"busyBlocks":1,"stats":{"smootherFrames":0,"published":0}
   REPORT t=11.2 states container=ok cv=ok throttle=fail failures={"throttle":true} … "busy":true,"busyBlocks":1,"stats":{"smootherFrames":0,"published":0}
   REPORT t=30.4 states container=ok cv=ok throttle=ok failures={} … "busy":true,"busyBlocks":3,"stats":{"smootherFrames":5,"published":4}
   ```

3. **The recorded failure outlives its cause.** Failures are kept in `chrome.storage.session`
   (`butterFailures`), one record for the whole browser, and only a later poll that reads `ok`
   deletes it (`ButterStatus.updateFailures`); `idle` leaves it. Polls run only while the popup is
   open. With the popup closed during the wait and opened again after the answer had finished and
   the chat was loaded again, the poll read `idle` with the failure still stored, and the real
   popup page drew the owner's row ([status-sticky-during.log](status-sticky-during.log),
   [status-sticky-after.log](status-sticky-after.log)):

   ```text
   REPORT t=0.0 states container=ok cv=ok throttle=idle failures={"throttle":true} … "busy":false … "stats":{"smootherFrames":0,"published":0}
   REPORT popup rows: [["Smoother streaming",true,"Unavailable for now. ChatGPT may have changed its page; Butter resumes on its own."],…]
   ```

   ![the popup after the answer finished](popup-after.png)

   (The popup page is opened as a tab here, so its first line reads "Open a ChatGPT chat to
   start"; the rows are the popup's.) In that run the throttle had worked for the whole answer:
   `PASS throttle-matched`, `__butterStats {"smootherFrames":369,"published":368}`.

So the owner's row most likely comes from this sequence: the popup was open, in any tab, for 2 s
or more while an answer had started and no text had arrived (the composer in the screenshot is set
to High, which thinks before it writes); the failure was stored; the popup later opened on a page
where no answer text has streamed since it loaded or since its address changed, where the probe
reads `idle` and so never clears it. It lasts until the popup is open while answer text streams
in a tab, or until Chrome restarts. "Butter resumes on its own" is true of the feature, which
never stopped, and not of the message.

## What this run does not show

- **The GIFs are of a synthetic chat**, not of ChatGPT: the live evidence is the status logs and
  one still of the popup.
- **No real thinking answer was sent.** The wait is a replayed recording held after its assistant
  message starts (`HOLD=6:20000`); a real thinking model also streams its own thought messages,
  which the recording does not have. That a real thinking phase marks the turn `in_progress` is
  inferred from the held replay (the mark came with the in-progress assistant message, not with
  the send: a wait before that message, `HOLD=5:20000`, left the turn unmarked and the probe
  `idle`, [status-hold-ats12.log](status-hold-ats12.log)).
- **The owner's browser was not read.** A real mismatch there (another extension wrapping
  `requestAnimationFrame` so the callback's source no longer matches, or a different ChatGPT
  bundle) would draw the same row. The check that tells them apart: with the popup open while an
  answer is writing text, a false alarm clears within a second; a real mismatch stays. In the
  page's console, `__butterStats.smootherFrames` above 0 after an answer also means the throttle
  matched.

## Side observation

`veil-none-rendered` failed in two of the four replays, both with a hold, on one sample each
(`1 of 140`, `1 of 144`; 0 after the window); the two others passed, one of them with the same
hold. On the fix it failed in one of the three held replays that ran. Not looked into here. It
may be #188 (a block blank for one frame).

## The fix

`extension/shared/settings.js`: the throttle counts as exercised only while the streaming answer's
text keeps growing. Each poll reads the length of the text in the in-progress turn's answer;
the 2 s run from the first poll that finds it longer than the poll before to the last poll that
found new text, and start over once no poll has found new text for 1.5 s, or after a gap of over
1.5 s in the polls themselves (the popup was closed). A turn in progress with no text, or with
text that has stopped, reads `idle`. Text that grows for over 2 s with no
smoother callback matched still reads `fail`: that is the fault the row is for.

Not changed: a failure that is stored stays until a poll reads `ok`, as before. With the fix a
thinking answer no longer stores one; a stored failure is now a real one.

| Before (`origin/main`, `7f31108`) | After |
|---|---|
| ![before](before.gif) | ![after](after.gif) |

Both GIFs are `lab/harness/popup-thinking.mjs`: a synthetic chat (left) and the real popup page
asking it for its status (right). The answer starts, has no text for 4.5 s, then writes.

| Seam | Command | Before | After |
|---|---|---|---|
| Unit | `node --test test/status-throttle-probe.test.mjs` | 4 of 4 failed (the fifth test came with the pause allowance, the sixth and seventh with the PR review below) | 7 of 7 pass |
| Fixture harness | `[EXT_DIR=<origin/main>/extension] node lab/harness/popup-thinking.mjs` | `FAIL thinking-not-a-fault` (the fault in 17 of 36 samples) and `FAIL writing-not-a-fault` (it stays for the first second of the text), exit 1: [fixture-before.log](fixture-before.log) | 3 PASS, exit 0: [fixture-after.log](fixture-after.log) |
| Live lab | held replay (`HOLD=6:20000`) with `popup-status-live.mjs`, as run 4 | `FAIL streaming-never-failed` (19 of 176 polls), exit 1 | `PASS streaming-never-failed`, exit 0; `idle` for the whole wait, `ok` from the first text: [status-fix3-hold6-ats12.log](status-fix3-hold6-ats12.log), [replay](replay-fix3-ats12-hold6.verdicts.log) (0 FAILs) |
| Fixture in the lab browser | `CDP=http://127.0.0.1:9223 node lab/harness/popup-probes.mjs` | (its old check expected `fail` for any turn in progress 2 s) | 7 PASS: [popup-probes-fix3.log](popup-probes-fix3.log) |

The live run on the fix used a second lock (`stream-unavailable-fix`, 04:54:08–05:03:58 and
05:04:58–05:08:47 UTC), the working tree's `extension/` copied to
`~/snap/chromium/common/stream-unavailable-1128/butter`. Its first replay ran on the fix before
the pause allowance (PASS); the second stopped on a setup error, the fixture chat not loading
within 60 s, and judged nothing; the third
([status-fix-hold6-ats12.log](status-fix-hold6-ats12.log),
[replay](replay-fix-ats12-hold6.verdicts.log)) passed, with `veil-none-rendered` failing on one
sample again (see the side observation). The logs linked in the table are from the same two
commands run again after the last change to the probe (below), on a later lock
(`stream-unavailable-fix3`, 2026-11-30 01:30:36–01:34:38 UTC); the fixture in the lab browser
before that change: [popup-probes-fix.log](popup-probes-fix.log).

## Harness changes

- **`lab/harness/popup-status-live.mjs` (new).** Polls the popup's `butter-status` message once a
  second on live ChatGPT and prints the three streaming states, the stored failures and the page
  facts behind them; `ATTACH=1` polls a tab another script is driving; `SHOT=<png>` screenshots
  the real popup page. `PASS`/`FAIL streaming-never-failed`.
- **`stream-replay-live.mjs`: `HOLD=<chunk index>:<ms>`** waits that long more before a chunk.

- **`lab/harness/popup-thinking.mjs` (new).** The fixture harness above, and the GIFs.
- **`popup-probes.mjs`.** Its check now expects `idle` for a turn in progress with no new text
  and `fail` once the text has grown for over 2 s; `CDP=<url>` picks the lab browser; its master-off
  check counts the switches from `ButterStatus.keys` (it waited for 6, and there are 9).

With the hold, `popup-status-live.mjs` exits 1 on alpha.23: it is the live red command for this bug.

After the review, two verdicts were tightened. `popup-status-live.mjs` now ends in a setup error
(exit 2) when no poll was answered by a page that shows a chat, where it printed `PASS`: on the
fixture chat, 6 of 6 polls and `PASS` ([status-check-chat.log](status-check-chat.log)); on the
lab's home page, 0 of 4 and `SETUP-ERROR` ([status-check-no-chat.log](status-check-no-chat.log)).
It also closes its popup tab on every way out, the setup error included: both logs end with the
lab browser's tabs after the run, read from its CDP list by the shell (1 page, no popup tab).
`popup-thinking.mjs` counts a fault shown while the text is being written against
`writing-not-a-fault`. The runs above were before that; the fixture logs and GIFs are from after.

A review comment on the PR then found two more, both reproduced before they were fixed:

- **A poll that found no new text could be the first to report the failure.** The 2 s ran from the
  first poll that found new text to the current poll, so text seen growing at two polls a second
  apart and then stopping (the model goes on to a tool) read `fail` at the next poll, when that
  poll came over 2 s after the first. The 2 s now end at the last poll that found new text. The
  cost is that a real mismatch is reported up to a second later: after about 3 s of growing text.
  A sixth unit test has the case; it fails on the code before (`fail` at 4100 ms).
- **`popup-thinking.mjs` did not end in a setup error when a step in the chat page threw.** Its
  sampling loop waited for a step that had already failed, and Node ended the process on the
  unhandled rejection: exit 1, which reads as a FAIL, with the temporary profile left behind. With
  the write step replaced by a call that throws, the script before exits 1 on
  `triggerUncaughtException`; now it prints `SETUP-ERROR` and exits 2.

The review of those two fixes found one more in the probe, and asked for a test of the second:

- **Reopening the popup could count the time it was closed as growing text.** Polls come only
  while a popup is open. With the text seen growing at one poll, the popup closed for 10 s and the
  text longer when it reopened, the first poll after read `fail`: its window still started at the
  poll before the gap. After a gap of over 1.5 s in the polls the window now starts over, and the
  first poll only takes the text's length to compare the next one with. A seventh unit test has
  the case (`fail` at 12000 ms on the code before), and shows text that then grows for over 2 s
  still reads `fail`. On a page whose polls come over 1.5 s apart (a main thread that busy), a
  real mismatch is reported late or not at all.
- **The sampling loop is now `lab/harness/runner/sample.mjs`**, with
  `test/harness-sample-until.test.mjs`: a step that rejects ends the sampling and is thrown to the
  caller. With the loop as it was before, that test never finishes.

`after.gif`, [fixture-after.log](fixture-after.log) and the live logs in the table are from this
code.

## Runs

| # | Replay | Status poll | Result | Logs |
|---|---|---|---|---|
| 1 | none (fixture loaded fresh) | 15 s | all `ok` or `idle`; `PASS streaming-never-failed`, exit 0 | [status-idle-ats12.log](status-idle-ats12.log) |
| 2 | recording as is | whole stream and the reload | all `ok`; `PASS`, exit 0; replay 0 FAILs | [status-stream-ats12.log](status-stream-ats12.log), [replay](replay-a23-ats12.verdicts.log) |
| 3 | `HOLD=5:20000` (before the assistant message) | first 60 s | turn not in progress during the wait; `PASS`, exit 0; replay 1 FAIL (`veil-none-rendered`) | [status-hold-ats12.log](status-hold-ats12.log), [replay](replay-a23-ats12-hold.verdicts.log) |
| 4 | `HOLD=6:20000` (after it, before its text) | whole stream and the reload | `fail` for the wait, then `ok`; `FAIL streaming-never-failed` (19 of 176 polls), exit 1; replay 1 FAIL (`veil-none-rendered`) | [status-hold6-ats12.log](status-hold6-ats12.log), [replay](replay-a23-ats12-hold6.verdicts.log) |
| 5 | `HOLD=6:20000` | the wait only (16 s) | failure stored; `FAIL` (5 of 17), exit 1; replay 0 FAILs, `PASS throttle-matched` | [status-sticky-during.log](status-sticky-during.log), [replay](replay-a23-ats12-sticky.verdicts.log) |
| 6 | none (after run 5's replay had finished and reloaded the chat) | 6 s, with `SHOT` | `idle` with the failure still stored; the popup draws the fault row; `FAIL` (7 of 7), exit 1 | [status-sticky-after.log](status-sticky-after.log), [popup-after.png](popup-after.png) |

## Commands

`B` is `~/.local/share/chatgpt-lab/bin`, `C` the captures folder above, `H` the build's folder.
Run from the worktree root (`fix/smoother-streaming-unavailable`, on `7f31108`). In runs 2–5 the
replay ran in the background and the poll started 30 s after it.

```sh
$B/lab-lock acquire --lab 2 --owner stream-unavailable-1128 --wait 600
E="LAB_ID=2 LAB_OWNER=stream-unavailable-1128"
env $E EXT=$H FIXTURE=ats12 SECONDS=15 node lab/harness/popup-status-live.mjs                                   # 1
env $E EXT=$H LABEL=a23-ats12 FIXTURE=ats12 PHASES=stream node lab/harness/stream-replay-live.mjs &             # 2
env $E ATTACH=1 SECONDS=150 node lab/harness/popup-status-live.mjs
env $E EXT=$H LABEL=a23-ats12-hold FIXTURE=ats12 PHASES=stream HOLD=5:20000 node lab/harness/stream-replay-live.mjs &    # 3
env $E ATTACH=1 SECONDS=60 node lab/harness/popup-status-live.mjs
env $E EXT=$H LABEL=a23-ats12-hold6 FIXTURE=ats12 PHASES=stream HOLD=6:20000 node lab/harness/stream-replay-live.mjs &   # 4
env $E ATTACH=1 SECONDS=175 node lab/harness/popup-status-live.mjs
env $E EXT=$H LABEL=a23-ats12-sticky FIXTURE=ats12 PHASES=stream HOLD=6:20000 node lab/harness/stream-replay-live.mjs &  # 5
env $E ATTACH=1 SECONDS=16 node lab/harness/popup-status-live.mjs
env $E ATTACH=1 SECONDS=6 SHOT=$C/popup-after.png node lab/harness/popup-status-live.mjs                        # 6, after the replay ended
$B/lab-restore --lab 2 --owner stream-unavailable-1128      # restarted, no extensions, ok true
$B/lab-lock release --lab 2 --owner stream-unavailable-1128
```

The logs here are the scripts' output with the home folder, URLs and ids replaced; the replay
logs are cut to their verdict lines and five `REPORT` lines.
