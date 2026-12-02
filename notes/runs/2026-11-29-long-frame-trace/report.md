# Long frames in long chats: does a Butter option make them longer than no extension? — 2026-11-29 (#195)

Lab run only; no file under `extension/` changed. Lab 2, fixture `hunt18` (the 18-question chat of the [2026-11-29 real-send hunt](https://github.com/SimianW/butter/pull/197), whose Butter arm showed the frames), Butter `0.1.0-alpha.23` (`7f31108`, the build the hunt ran), Chromium 157.0.8103.50, viewport 1599×912. Nothing was sent: every run that reached its end printed `PASS no-escape` and `PASS server-unchanged` (29 of 29). 32 harness runs in six stages, each stage under one lab lock with the perf lock. The harness is new: `lab/harness/long-frame-live.mjs` ([lab/README.md](../../../lab/README.md)).

All numbers are in [tables.md](tables.md), built by [tables.py](tables.py) from the sanitized run summaries in `stage-*/`. The traces, manifests and raw logs stay in `~/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/`.

## Result

**On this fixture, neither a new install's defaults nor every option on had a longest frame more than the decision margin over no extension's.** What that covers, and what it does not:

- **The margin is wide, and "not over the margin" is not "not slower".** A phase counts as longer when its longest task is above the no-extension maximum by more than the largest of 250 ms, 20% of that maximum, and the no-extension repeat spread. With every option on, the reload's task until the page is ready peaked at 2405 ms against 2207 ms with no extension: 198 ms over, which is more than the no-extension repeat spread (139 ms, 2068–2207 ms in 4 runs) and inside the 441 ms margin (20% of the maximum). The peak is the pilot's (`A-1`); the other two runs gave 2356 and 2195 ms. Three runs against four do not settle whether that rise is real.
- **Few runs.** Defaults have one run; every option on has three per phase (two for the sweep) and no extension four (two for the sweep).
- **The hunt's completion frames are not covered.** Its 2.2–3.0 s frames came with real answers of a thinking model, and the replay did not reproduce them in any arm, so nothing here says whether a Butter option lengthens them.

The multi-second tasks of the phases that have a control were reproduced without Butter: with no extension the same chat has the same 4.1–4.5 s task in the sweep up and the same 3.3–3.4 s task after a reload, in ChatGPT's code. The pilot's whole-chat sweep has no control, and two of its tasks are not settled ("Butter's own scripts" below). The real-send hunt's lower control numbers (1834 ms and 2389 ms) came from another chat on the other lab.

Longest main-thread task per phase, ms (every traced run with the clock sampler; `cv` on in the two Butter arms):

| Phase | No extension | Every option on | New install's defaults |
|---|---|---|---|
| Completion (8 s before the answer completes to 5 s after) | 841, 769, 767, 773 | 754, 770, 792 | 745 |
| Sweep up (120 notches of 700 px) | 4511, 4119 | 4347, 4557 | 4373 |
| Sweep down (back to the end) | 1656, 1655 | 1625, 1739 | 1609 |
| Reload, until the page is ready | 2202, 2207, 2068, 2137 | 2405, 2356, 2195 | 2130 |
| Reload, 12 s after the page is ready | 3384, 3395, 3255, 3265 | 2823, 3033, 3414 | 3191 |

- **Sweep up: Butter removes long frames.** After the 4 s task, no extension has three more tasks of 2.4–3.3 s in both runs; with `cv` on they are 0.3–0.5 s (the layout tree in play is 8–10 thousand objects, not 105 thousand). Per leg: four tasks of 2 s or more with no extension, one with `cv` on.
- **Completion was not reproduced at 2 s in any arm.** The hunt's 2.2–3.0 s frames came 3–4 s before a real answer of a thinking model completed; in the 8 s before the replayed answer completes, the longest frame is 0.84–1.03 s with no extension and 0.70–1.03 s with `cv` on.
- **Switching one option off at a time** (`cv`, Smoother scrolling, layout memory, `throttle`, `container`; one run each) leaves the sweep and reload peaks within the margin of the no-extension peaks. Only `cv` matters: with it off, two of the 2.8–2.9 s sweep tasks are back.

**Two costs are Butter's, and both are large only while `cv` is off** (the popup switches `cv` off with Smoother streaming, or with the master switch). The first puts the completion phase's longest task over the margin. The second is a task of its own that no extension does not have; it is not the reload's longest task, which stays inside the margin with `cv` off (2140–2402 ms).

1. **The injected stylesheet, `extension/stream/containment.css`, makes the completion frame's forced layout four to five times as long** (#202). Longest completion task 1600–1735 ms in 10 of 10 runs with `cv` off, against 767–841 ms with no extension. No option removes it, and it is there with the master switch off (1609, 1639 ms). With the stylesheet emptied it is gone (791, 822 ms). See "The stylesheet" below.
2. **The rail's theme check, `dark` in `extension/rail/rail.js:174`, restyles the page being left on a reload** (#201). With `cv` off it is a 1.65–1.75 s task (about 48,000 elements) in 5 of 5 runs with the rail on, absent with the rail off; with `cv` on it is 0.40–0.47 s (7,634–8,876 elements) in 9 of 9 runs. No extension has no such task. See "The rail" below.

Neither is a multi-second frame in the state the hunt ran (every option on).

## Verdict lines

The harness's checks, over all 32 run logs (`grep -h '^PASS\|^FAIL' stage-*/*.log`):

```text
PASS  send-guard 32, lock-and-browser 32, no-escape 29, server-unchanged 29, foreground-viewport 29,
      replay-hook 28, one-local-submit 28, replay-complete 28, completion-marks 28, profile-coverage 27,
      trace-captured-completion 26, reload-marks 23, options-put-back 22, extension-build 22,
      trace-captured-reload 21, effective-options 21, sweep-marks 16, sweep-endpoints 15,
      trace-captured-sweep-up 13, trace-captured-sweep-down 13
FAIL  trace-captured-sweep-up 1, trace-captured-sweep-down 1, sweep-endpoints 1   (A-1, the pilot)
FAIL  effective-options 1                                                       (V-iso, expected)
```

- `A-1` (the pilot) wheeled 900 notches a leg: its two sweep traces filled up and the up leg stopped 164,725 px from the top. Its sweep is left out of the tables; the sweep was then cut to the hunt's size.
- `V-iso` is the lab variant without Butter's isolated-world scripts, so nothing set the page's `data-butter-off`.
- The analyzer's own verdicts did not count in these runs: the harness printed them as `REPORT analyze <check> PASS|FAIL` lines, so they are not in the counts above (`grep -h '^REPORT analyze' stage-*/*.log`: 6 `FAIL` in 3 runs). `A-1`: `phase-clock` and `profile-sample-alignment` of both sweep legs, from the same full traces. `N-1` and `D-1`: `summary-sanitized`, where the analyzer withheld the summary because a page path stood as an inline script's source; both runs still ended with 0 `FAIL`s. The analyzer was fixed and every run analyzed again from its stored trace (`<run>.analyze.txt`). The harness now counts the analyzer's verdicts, and an analysis that throws, as the run's own: such a run exits 1.
- Three pilot attempts ended in a setup error (exit 2) before any phase: `smoke-N` (a locator), `smoke-N-2` and `smoke-N-3` (the renderer crashed while the fixture loaded, with a second CDP `Network.enable`; removed).

The measurement's conclusions, as `tables.py` prints them from the summaries ([tables.md](tables.md), "Conclusions"). A measurement never fails a run, so they are `REPORT` lines. "Longer" means above the no-extension maximum by more than the margin: the largest of 250 ms, 20% of that maximum, and the no-extension repeat spread. A line that ends `not over the margin` says only that; it does not say the arm is not slower.

<!-- conclusions:begin -->
```text
REPORT completion, cv on (defaults, every option on, one other option off): longest task 745–866 ms in 8 runs; no extension 767–841 ms in 4 runs; margin 250 ms, at most 25 ms over: not over the margin
REPORT completion, cv off (also Smoother streaming off and the master switch off): longest task 1600–1735 ms in 10 runs; no extension 767–841 ms in 4 runs; margin 250 ms, at most 894 ms over: LONGER in every run
REPORT completion, cv off: forced style and layout in that task 1044–1173 ms against 246–277 ms with no extension; with the injected stylesheet emptied (master switch off) the task is 791–822 ms and its forced part 256–258 ms in 2 runs
REPORT sweep-up, cv on: longest task 4102–4557 ms in 7 runs; no extension 4119–4511 ms in 2 runs; margin 902 ms, at most 46 ms over: not over the margin
REPORT sweep-up, cv off: longest task 4445–4476 ms in 2 runs; no extension 4119–4511 ms in 2 runs; margin 902 ms, none over: not over the margin
REPORT sweep-down, cv on: longest task 1591–1739 ms in 7 runs; no extension 1655–1656 ms in 2 runs; margin 331 ms, at most 83 ms over: not over the margin
REPORT sweep-down, cv off: longest task 1661–1716 ms in 2 runs; no extension 1655–1656 ms in 2 runs; margin 331 ms, at most 60 ms over: not over the margin
REPORT reload-nav, cv on: longest task 2130–2405 ms in 8 runs; no extension 2068–2207 ms in 4 runs; margin 441 ms, at most 198 ms over: not over the margin
REPORT reload-nav, cv off: longest task 2140–2402 ms in 7 runs; no extension 2068–2207 ms in 4 runs; margin 441 ms, at most 195 ms over: not over the margin
REPORT reload-ready, cv on: longest task 2460–3414 ms in 8 runs; no extension 3255–3395 ms in 4 runs; margin 679 ms, at most 18 ms over: not over the margin
REPORT reload-ready, cv off: longest task 3014–3554 ms in 7 runs; no extension 3255–3395 ms in 4 runs; margin 679 ms, at most 158 ms over: not over the margin
REPORT sweep-up: tasks of 2000 ms or more per leg: [4] with no extension, [1] with cv on, [3] with cv off
REPORT reload-nav, cv on, the rail on: a task that Butter's own code forces (dark in rail/rail.js, on visibilitychange) in 9 of 9 runs: 399–467 ms, forced 299–364 ms, 7634–8876 elements restyled
REPORT reload-nav, cv off, the rail on: a task that Butter's own code forces (dark in rail/rail.js, on visibilitychange) in 5 of 5 runs: 1651–1752 ms, forced 1555–1656 ms, 48054–48078 elements restyled
REPORT reload-nav, the rail off, the master switch off or no extension: 0 such tasks in 7 runs
REPORT every other window of every run: 0 tasks of 200 ms or more with 10 ms or more of style or layout forced by Butter's own code, or 50 ms or more of its script time (every task of a window is checked)
REPORT layout forced inside Butter's clientWidth hook, by the page's read (seek/layout-cache-main.js:711; the hook can restore turns' content-visibility just before the read, so whether Butter adds to it is NOT established): 2 tasks of 200 ms or more with 10 ms or more forced there, at most 366 ms, in A-1 sweep-down (the pilot's whole-chat sweep, which has no no-extension run)
REPORT hunt signature, sweep: the longest task of the sweep up is ChatGPT's callback D of 226913.*.js in every one of 11 runs, forced 3230–3673 ms: reproduced with and without Butter
REPORT hunt signature, reload: after the page is ready the longest task is a forced layout in ChatGPT's code in 15 of 19 runs (2399–3163 ms forced) and a layout in the rendering steps in the other 4 (2617–2780 ms lifecycle: M-2, MR-1, MS-1, X-1)
REPORT hunt signature, completion: not reproduced at 2000 ms. Longest frame from 8 s before the answer completes to 5 s after: 841–1027 ms with no extension (6 runs), 703–1027 ms with cv on (10), 1710–1942 ms with cv off (10)
REPORT stream, every option on or defaults, traced: long-animation-frame blocking from Enter to 5 s after completion 18.7–19.8 s in 3 runs (the tracer's start frame left out)
REPORT stream, every option on or defaults, traced, layout reads in the sampler: long-animation-frame blocking from Enter to 5 s after completion 19.3 s in 1 run (the tracer's start frame left out)
REPORT stream, every option on or defaults, untraced: long-animation-frame blocking from Enter to 5 s after completion 17.9 s in 1 run (the tracer's start frame left out)
REPORT stream, no extension, traced: long-animation-frame blocking from Enter to 5 s after completion 60.0–61.3 s in 4 runs (the tracer's start frame left out)
REPORT stream, no extension, traced, layout reads in the sampler: long-animation-frame blocking from Enter to 5 s after completion 61.5 s in 1 run (the tracer's start frame left out)
REPORT stream, no extension, untraced: long-animation-frame blocking from Enter to 5 s after completion 62.4 s in 1 run (the tracer's start frame left out)
```
<!-- conclusions:end -->

## What ran

| Stage | Runs | What |
|---|---|---|
| 1 | `smoke-N`…`-4`, `A-1` | Pilot: the harness on the live page; all-on once, with a whole-chat sweep |
| 2 | `N-1`, `A-2`, `N-2`, `A-3`, `D-1` | No extension against every option on, interleaved, and a new install's defaults |
| 3 | `C-1`, `S-1`, `L-1`, `T-1`, `K-1` | Every option on with one off: `cv`, Smoother scrolling (`older`, `seek`), layout memory, `throttle`, `container` |
| 4 | `A-L`, `N-L`, `M-1`, `N-0`, `A-0` | Layout reads in the frame sampler; Smoother streaming off (`container`, `cv`, `throttle`); no trace |
| 5 | `M-2`, `MR-1`, `MS-1`, `MB-1`, `X-1`, `N-3` | Smoother streaming off, then also the rail, Smoother scrolling, or Ask in branch and Bookmarks off; the master switch off; no extension. Completion and reload only |
| 6 | `V-css`, `V-main`, `V-iso`, `X-2`, `N-4`, `V-css-2` | The master switch off on three lab copies of the build, each without one injected part; completion only |

A run restarts the browser with exactly its extension, stores the arm's complete `butter` value (put back as found afterwards, `options-put-back`), clears Butter's layout store (not put back: the runs used extension directories made for this measurement), opens the fixture, loads all 18 questions, and goes back to the end. Then:

1. **Completion.** A recorded answer (`en-t09.json`, 357 chunks, 105 s) is replayed into the chat through an in-page `fetch` hook. The frame sampler runs from Enter; the trace starts 30 s before the last chunk and ends 5 s after `in_progress` goes.
2. **Sweep**, on the same page, with the replayed answer still in the chat, as in the hunt: 120 wheel notches of 700 px up and up to 160 down, one per 140 ms, a trace per leg. This is the hunt's sweep (80 and 120 notches), a little longer; neither reaches the top of the chat.
3. **Reload**, from the sweep's end: a trace from 1 s before the reload to 12 s after the composer and the last saved answer are attached.

Marks are `performance.mark` calls without a layout read (Enter, first content, last chunk, `in_progress` gone, sweep start and end, reload start, ready, settle). A task counts for the window that holds its middle. The trace holds the renderer timeline with JS stacks and the V8 CPU profile, which samples both the page's world and Butter's isolated world. The commands and their real output are in each stage's `commands.md`.

## The long frames, per phase

Callback, forced layout and stack of each phase's longest task, the same in every arm unless said (the full rows: [tables.md](tables.md), "What the longest task is").

| Phase | Enclosing callback | Forced style and layout | Layout objects, dirty / total | Top forced stack |
|---|---|---|---|---|
| Completion | `TimerFire`, anonymous, `chatgpt:226913.*.js` (the replayed stream's task) | 246–277 ms (no extension), 225–303 ms (`cv` on) | 847 / 60,483–60,493 (no extension); 500 / 26,738–26,748 (`cv` on) | `_@chatgpt:176742.*.js:1:24239 < callback@chatgpt:76629.*.js:17:9867 < aQ@… < g2@chatgpt:226913.*.js:3:145308` |
| Sweep up | `FunctionCall D`, `chatgpt:226913.*.js` (`MessagePort.onmessage` in the long-animation-frame entry) | 3230–3673 ms | 102,754 / 124,662–124,737 | `(anonymous)@chatgpt:176742.*.js:1:34179 < a@chatgpt:155568.*.js:14:764683 < aq@… < g2@…` |
| Sweep down | the same `D` | 1246–1376 ms | 39,632–39,645 / 60,486–60,547 | the same |
| Reload, until ready | `RunMicrotasks`, anonymous, `chatgpt:226913.*.js` | 890–1187 ms | 366–385 (16,414 in one run) / 17,504–17,530 | the same as the sweep's |
| Reload, after ready | `FunctionCall D` (13 runs) or `TimerFire ik` (2 runs: `A-1`, `T-1`), `chatgpt:226913.*.js`, in 15 of 19 runs; in the other 4 (`M-2`, `MR-1`, `MS-1`, `X-1`: stage 5, `cv` off) a callback of `chatgpt:76629.*.js` followed by one layout in the rendering steps | 2399–3163 ms forced; or 108–126 ms forced and 2617–2780 ms lifecycle | 284–667 / 8,833–24,183 forced; 663–698 / 126,659–126,684 lifecycle | `(anonymous)@chatgpt:257798.*.js:46:110502 < g2@… < hj@… < hv@…` (the forced form) |

- **Layout subtree.** Every one of these layouts has the document as its root (`layoutRoots` is `#document` in every task; the nodes were resolved after each window). The sweep's 4 s task is ChatGPT mounting the previous turn as the view reaches it: the mounted turns go from `[17, 18]` to `[16]`, and 102,754 new layout objects are laid out in one forced layout, with and without Butter. The trace cannot name a subtree below the document for them; a run with `TRACE=roots` (invalidation tracking) was not needed for the verdict and was not made.
- **The hunt's callbacks.** The sweep's long frame is the hunt's `MessagePort.onmessage` callback of `226913.*.js` (3.2–3.7 s forced here; 3159 ms in the hunt's Butter arm), in every arm. After a reload the same callback (`D`) holds the longest task in 13 of 19 runs (2.4–3.2 s forced; 2643 ms in the hunt); in 2 more (`A-1`, `T-1`) the same forced layout runs from a timer callback (`ik`) of the same file, and in 4 stage 5 runs with `cv` off the time is a layout in the rendering steps of about the same length. The completion frame is the replay's timer task, where the hunt had ChatGPT's `ReadableStreamDefaultReader.read.then`; the replay delivers chunks from a timer, so the callback's name differs by construction.
- **Butter's own scripts.** With Butter's options on (14 traced runs of stages 2 to 5), self time in `butter:` sources over a whole window is 15–34 ms in the completion window, 36–71 ms in the sweep up, 218–296 ms in the sweep down with `cv` on (the layout cache's observers; 39–43 ms with `cv` off) and 37–83 ms after a reload; inside each phase's longest task it is at most 7.2 ms. The one exception is the rail's `dark` during a reload: the analyzer checks every task of 200 ms or more in every window for 10 ms or more of style or layout forced by Butter's own code, or 50 ms or more of its script time, and finds no other. Not settled: two tasks of the pilot's whole-chat sweep down (`A-1`) hold a layout forced inside Butter's `clientWidth` hook by the page's read (`seek/layout-cache-main.js:711`; 366 ms of a 3611 ms task, and 27 ms). That hook can restore turns' `content-visibility` and intrinsic sizes just before the native read, the stack says who read and not who dirtied the layout, and the whole-chat sweep has no no-extension run, so whether Butter adds to those two tasks is not established. The fixed sweep of the other 13 runs has no such task.
- **While the answer streams**, Butter is lighter, as in the hunt. Long-animation-frame blocking from Enter to 5 s after completion, the tracer's start frame left out: 18.7–19.8 s with every option on or defaults against 60.0–61.3 s with no extension (traced with the clock sampler, 3 and 4 runs), and 17.9 s against 62.4 s untraced. The traced 22 s before the completion window have 0.4–0.5 s of forced layout (`A-2`, `A-3`, `D-1`) against 5.5–6.1 s. With Smoother streaming or the master switch off the blocking is the no-extension figure (60.4–63.4 s).

## The stylesheet: the completion frame with `cv` off (#202)

The completion frame's forced layout comes from ChatGPT's stack above. In the longest task it is 847 dirty objects of 60,483–60,544 over two layouts in every run without `cv`, with or without Butter (`V-iso`: 500 of 60,495 over three), and its duration depends only on whether Butter's stylesheet is in the page:

| Arm | Runs | Completion's longest task (ms) | Forced style and layout in it (ms) |
|---|---|---|---|
| No extension | `N-1`…`N-4` | 841, 769, 767, 773 | 277, 266, 246, 247 |
| `cv` off, the rest on | `C-1` | 1600 | 1044 |
| Smoother streaming off | `M-1`, `M-2` | 1679, 1637 | 1116, 1081 |
| … and the rail off | `MR-1` | 1735 | 1173 |
| … and Smoother scrolling off | `MS-1` | 1651 | 1086 |
| … and Ask in branch and Bookmarks off | `MB-1` | 1634 | 1089 |
| Master switch off | `X-1`, `X-2` | 1609, 1639 | 1069, 1081 |
| Master switch off, no page-world scripts | `V-main` | 1703 | 1108 |
| Master switch off, no isolated-world scripts | `V-iso` | 1620 | 1073 |
| **Master switch off, stylesheet emptied** | `V-css`, `V-css-2` | **791, 822** | **256, 258** |

- **What is established:** the stylesheet as a whole, on this fixture, in the replayed completion. With `cv` off none of its `content-visibility` rules applies, so the cost comes from the rules being in the page, not from what they set.
- **Not established: which rule, and why.** A lead, not tested: the wrapper around the conversation is an inline-size container (natively, and with Butter when `container` is off), which makes Chromium recalculate style inside layout for everything in it, and the stylesheet's rules end in compounds that match almost every element (`> :not([data-dil-source-message-id]):not([data-wide-block]):not([class*='TableFrame-'])`) and are only rejected at `html`. `K-1` (`container` off, `cv` on) has the most forced layout over the stream of any `cv`-on arm (3.8 s in the traced 22 s before the completion window against 0.4–0.7 s in `A-2`, `A-3`, `D-1`, `S-1`, `L-1`, `T-1` and `A-L`; the pilot `A-1`, whose trace began 12 s before completion, is left out).
- **Not established: whether the same cost is there with `cv` on**, hidden behind the smaller layout tree. With every option on or defaults (`A-2`, `A-3`, `D-1`) the same task has 500 dirty of 26,747 objects and 227–241 ms forced (the pilot `A-1`: 26,748 and 225 ms).
- `V-iso` ran with the page-world scripts left without their settings, and they behaved as switched on (blocking over the stream 23.8 s, as with the throttle, against 59.9–63.4 s in the other master-switch-off runs); its completion layout agrees with the other two variants and is not needed for the conclusion.

## The rail: the theme check on a reload (#201)

When the page is left, ChatGPT handles `pagehide` and `visibilitychange`; in the microtasks of that `visibilitychange`, the rail's `MutationObserver` on `<html>`'s `class`, `style`, `data-theme` and `data-appearance-mode` calls `dark`, whose `getComputedStyle(document.documentElement).colorScheme` forces a style recalculation of the whole document that is going away. With no extension that recalculation never happens.

| State | Runs | Task (ms) | Forced (ms) | Elements restyled |
|---|---|---|---|---|
| `cv` on, the rail on (9 runs) | `A-1`, `A-2`, `A-3`, `D-1`, `S-1`, `L-1`, `T-1`, `K-1`, `A-L` | 399–467 | 299–364 | 7,634–8,876 |
| `cv` off, the rail on (5 runs) | `C-1`, `M-1`, `M-2`, `MS-1`, `MB-1` | 1651–1752 | 1555–1656 | 48,054–48,078 |
| The rail off, the master switch off, or no extension (7 runs) | `MR-1`, `X-1`, `N-1`…`N-3`, `N-L`, `smoke-N-4` | none | | |

- The task is in the old document, 0.3–1.9 s after the reload starts, before the new document commits. Option: `rail`. Subtree: the whole document's style (`UpdateLayoutTree` with the stack `dark@butter:rail/rail.js:174:65`).
- Time from the reload to the page being ready: 6.8–7.4 s with `cv` on (9 runs), 7.6–8.2 s with no extension (4 runs; 6.9 s in the reload-only smoke run), and 9.4–9.7 s in 4 of the 5 runs with `cv` off and the rail on (8.0 s in the fifth; 8.1–8.2 s with the rail or the master switch off).

## The measurement's own cost

- **The tracer.** Starting a trace with the V8 profiler stalls the page once for 2.6–3.5 s (a task inside `V8.InvokeApiInterruptCallbacks`). It falls about 30 s before completion in the completion trace, and before the first mark in the sweep and reload traces. The analyzer lists it apart and never scores it, in the tasks or in the blocking totals; the first table of stage 2's own notes was made before this and counted it. Without a trace (`N-0`, `A-0`) the sampler's longest frames are shorter in every phase and the order of the arms is the same: sweep up 3971 ms with no extension and 3704 ms all-on (traced 4452–4850 and 4602–4800), sweep down 1458 and 1458 (1717–1766 and 1695–1809), reload 3286 and 2810 (3761–3898 and 3067–3447), completion 1100 and 767 (1235–1276 and 842–876). So a traced frame is 9–30% longer than an untraced one, in both arms.
- **Layout reads in the frame sampler** (`SAMPLER=layout`: the hunt's per-frame reads of the scroller and the last turn; `N-L`, `A-L`). They add 2.5–3.0 s of forced style and layout to each sweep leg (9.9 against 7.0–7.4 s up with no extension, 7.9 against 4.9–5.1 s all-on; 5.8 against 2.9–3.0 s and 5.0 against 2.2–2.4 s down), and nothing measurable to completion or the reload. No phase's longest task moved out of the spread of the two clock runs in a way that changes a comparison (all-on sweep up 4247 against 4347–4557 ms; no-extension sweep down 1639 against 1655–1656 ms). One task among the five longest of any window had the sampler's own `lfLayoutReads` at the top of its forced stack (271 ms, 48 ms forced, all-on sweep up). The hunt's sampler therefore inflated its sweep totals, not its longest frames.
- **The harness's page code** shows in the sampler as source `other` (Playwright's evaluation scripts); the stream's timer task is the replay hook's, as in `stream-replay-live.mjs`.

## What the replay can and cannot say

- One fixture, one recording, one lab with software rendering; 2 to 4 runs for no extension and all-on, one for defaults and for most other arms. The verdicts are about this chat and this replay, and a difference smaller than the margin (250 ms to 902 ms, by phase) is not judged.
- The hunt's completion frames (2.2–3.0 s, 1.6–2.3 s forced, 3–4 s before a real thinking-model answer completed) were not reproduced, in any arm. A replay of another recording, or a traced real send, would be a separate run; real sends need the user's permission.
- The sweep covers the last 84,000 px of wheel travel (the replayed answer and the turn before it), as the hunt's did, not the whole chat. The pilot's whole-chat sweep with every option on (not comparable, no control) had frames of 3.8–4.8 s through both legs, and the two tasks with layout forced inside Butter's `clientWidth` hook: a whole-chat sweep with and without Butter is what would settle those.
- A rail-jump phase (the 0.86–1.08 s without a frame after a jump's scroll write, [2026-11-24-rail-jump-before](../2026-11-24-rail-jump-before/report.md)) was left out: a rail click has no no-extension control, and it changes the mounted turns the other phases compare. It is still unmeasured.
- Whether disabling the HTTP cache took effect was not checked (the call is made without a second `Network.enable`, which crashed the page); it is the same in every arm.

## Bearing on #131 (placeholder heights of a finished streamed answer)

- The replayed answer adds 82,148 px to the chat with `cv` on (695,697 → 777,845 px) and 36,923 px with no extension or `cv` off (713,521 → 750,444 px): 2.2 times its real height, as #131 says.
- In the sweep up, the same 120 notches (84,000 px of wheel) moved the view 115,283–116,460 px with `cv` on, and exactly 84,002 px with no extension or `cv` off; the chat was 32,953 px shorter at the end of the leg (777,845 → 744,892 px). The placeholders collapse as the reader wheels up through the just-finished answer, and the view moves 31,300–32,500 px further than wheeled.
- The long frames do not depend on it: the sweep's longest task is the same with and without the placeholders.

## Follow-ups

1. **#202, the stylesheet's cost with `cv` off:** find the rule in `extension/stream/containment.css` that lengthens the completion layout while the page keeps its inline-size container, and whether it also costs with `cv` on. `PHASES=completion` on stylesheet variants, about 3 minutes a run.
2. **#201, the rail's theme check when the page is hidden:** `dark` must not force a style recalculation of a document that is being left.
3. Not filed: a second recording or a traced real send for the completion frame; the rail-jump phase; a whole-chat sweep with and without Butter, for the two tasks with layout forced inside Butter's `clientWidth` hook.

## Files

- [tables.md](tables.md), [tables.py](tables.py): every table and the conclusion lines, from the summaries.
- `stage-N/commands.md`: the commands and their real output, with UTC times. `stage-N/<run>.log`: the run's verdict and `REPORT` lines as printed during the run. `stage-N/<run>.summary.json` and `<run>.analyze.txt`: the final analyzer's sanitized summary and output over the stored traces (re-made after the last analyzer changes, so a run's log can show an earlier window or count than its summary).
- `stage-2/`, `stage-3/`, `stage-4/` also hold the runner's own stage notes (`report.md`, `table.md`), written before the last analyzer changes; this report and `tables.md` replace their numbers where they differ (the completion window, the tracer's start, the reload window's end).
- Lab variants (stage 6) are copies of the build under `~/snap/chromium/common/long-frame-195/`, not in the repo: `v-nocss` (the stylesheet emptied), `v-nomain` and `v-noiso` (a `content_scripts` entry removed).
