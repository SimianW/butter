# Which rule of containment.css freezes the end of a long answer with Butter off, and does the fix cost anything with every option on? — 2026-12-06 (#202)

Lab run on the live page; the fix under test is the branch `t3/disable-containment-css-when-off` (head `d4cace3`). Lab 2, Chromium 157.0.8103.50, viewport 1599×912, Butter `0.1.0-alpha.23`. Completion stages use fixture `hunt18` (the 18-question chat) with `lab/harness/long-frame-live.mjs`, `PHASES=completion`; replays use fixture `math9` with `lab/harness/stream-replay-live.mjs`. Nothing was sent: every run that reached its end printed `PASS no-escape` and `PASS server-unchanged`. The traces, manifests and raw logs stay in `~/.local/share/chatgpt-lab/captures/2026-12-issue-202/`.

## Question

#202: with Smoother streaming or the master switch off, which rule of `extension/stream/containment.css` makes the completion freeze about 1 s longer than with no extension, and does the fix remove it without costing anything with every option on?

## Result

1. **The rule is the pair of `[data-talvt-turn-state="in_progress"] … > :not(...)` selectors** (the streaming answer's blocks, one for the markdown root's children, one for a Dil response root's children). With those two selectors removed from a lab copy of the build, the master switch off gives the longest completion task of **569.6 and 565.4 ms**, against **574.5 ms with no extension**; the same build with only the `contain-intrinsic-size: auto 120px` rule removed stays at **1785.0 ms** (stage 3).
2. **The fix removes it.** Longest completion task on `hunt18`, two runs per arm, in stage 4 (build `d4cace3`):

| Arm | Runs | Longest completion task (ms) | Forced style and layout in it (ms) |
|---|---|---|---|
| No extension | `N-1`, `N-2` | 548.3, 574.2 | 193.9, 198.7 |
| Fix, master switch off | `Xf-1`, `Xf-2` | 574.2, 575.3 | 191.6, 191.6 |
| Fix, Smoother streaming off | `Mf-1`, `Mf-2` | 583.5, 584.7 | 197.3, 195.7 |
| Fix, every option on | `Af-1`, `Af-2` | 500.7, 476.5 | 107.9, 107.3 |
| Main (`f742d9c`), every option on | `Am-1`, `Am-2` | 629.0, 632.0 | 256.7, 258.9 |

   Before the fix, the same arms on `main` (`ca05c88`, stage 1) were 1618.6 and 1768.3 ms (master off) and 1628.6 ms (Smoother streaming off).
3. **Done-when of #202:** master switch off and Smoother streaming off are each within 250 ms of no extension in the same stage (largest gap: 584.7 − 574.2 = 10.5 ms in stage 4; 36.4 ms against the lower no-extension run, 548.3). With every option on the task is 477–501 ms, no longer than main's 629–632 ms in the same stage (and below the 745–866 ms the issue quoted from the earlier trace). `stream-replay-live.mjs` passes with all nine options on, twice on the fix `d4cace3` (`R-fix-all` and `R-fix-all-2` in stage 4b) and once on round 1 `4ee6612` (`R-fix-all` in stage 3, before `data-butter-streamed`): `cv-blocks`, `seen-marks`, `veil-none-rendered` (0 of 121–122 samples), `veil-effective` (567 blocks veiled before completion, the completion frame forced 0.3 ms).

## Verdict lines

- Stages 1, 2a, 3, 4a, 4b: 0 `FAIL` lines in every harness run (the counts are the `SUMMARY … 0 FAILs` lines in each `commands.md`); 146 `PASS` verdicts over the eight stage-4a runs.
- The only `FAIL` in the six stages is `veil-none-rendered` in stage 2b's `R-main` (1 of 122 samples, a build of `main`, not of the fix). See the caveats.

## What ran

| Stage | Build | Runs | What | Harness checkout |
|---|---|---|---|---|
| [1](s1/commands.md) | `main` `ca05c88` plus lab copies | `N-1`, `X-1`, `Vcss-1`, `Vnocv-1`, `M-1`, `Vnonot-1`, `N-2`, `X-2` | Control: no extension against master off; coarse bisection by removing parts of the stylesheet | `ca05c88` |
| [2a](s2a/commands.md) | fix round 1 (`4ee6612`, Dil root by attribute) and `main` `f742d9c` | `N-1`, `Xf-1`, `Mf-1`, `Af-1`, `Am-1`, `N-2`, `Xf-2`, `Mf-2` | Does round 1 help with options off, and cost anything all-on? | `f742d9c` (the first attempt timed out waiting for the lock) |
| [2b](s2b/commands.md) | `4ee6612` and `f742d9c` | `R-fix`, `Af-2`, `Am-2`, `R-main` | Replay verdicts and a second all-on pair; the replays' options were wrong, see the caveats | `f742d9c` |
| [3](s3/commands.md) | `4ee6612` plus two lab copies | `Vp-1`, `N-1`, `V120-1`, `Vp-2`, `Xf-1`, `R-fix-all` | Bisection: the two in-progress selectors against the 120 px rule; a replay with all nine options on | `f742d9c` |
| [4a](s4a/commands.md) | `d4cace3` and `f742d9c` | `N-1`, `Xf-1`, `Mf-1`, `Af-1`, `Am-1`, `N-2`, `Xf-2`, `Mf-2` | Final verification of the fix, interleaved with no extension and `main` | `f742d9c` |
| [4b](s4b/commands.md) | `d4cace3` and `f742d9c` | `R-fix-all`, `Af-2`, `Am-2`, `R-fix-all-2` | Replays with all nine options on, and a second all-on pair | `f742d9c` |

Arms (the `OPTS` of each run are in the stage logs): **No extension** `N`; **master off** `X`/`Xf` (`enabled:false`, every option stored on); **Smoother streaming off** `M`/`Mf` (`enabled:true`, `container`, `cv` and `throttle` off); **all on** `Af`/`Am` (`fix`/`main`); `V…` lab copies of the build under `~/snap/chromium/common/issue-202-s1/` and `…-s3/`, not in the repo. A run restarts the browser with exactly its extension, stores the arm's `butter` value and puts it back (`options-put-back`); a stage holds one lab lock and runs its arms interleaved.

## Stage 1: control and coarse bisection

Build: `origin/main` at `ca05c88`. Variants cut from `extension/stream/containment.css`: `v-nocss` (emptied), `v-nocv` (the `content-visibility` rules and what goes with them removed, 4 of 9 rules left), `v-nonot` (the 120 px rule and the in-progress rules removed, 8 of 9 left); the variants are in the lab run's `PASS stylesheet variants and manifest injection` check.

| Arm | Run | Longest completion task (ms) | Offset (ms after `in-progress-gone`) | Forced style and layout in it (ms) | Dirty/total |
|---|---|---:|---:|---:|---:|
| No extension | `N-1` | 572.5 | −546.2 | 200.0 | 711/59290 |
| Master off, `main` | `X-1` | 1618.6 | −1592.5 | 1233.8 | 705/59302 |
| Master off, stylesheet emptied | `Vcss-1` | 602.0 | −577.2 | 191.0 | 703/59306 |
| Master off, no `cv` rules | `Vnocv-1` | 586.4 | −556.9 | 192.5 | 714/59284 |
| Smoother streaming off, `main` | `M-1` | 1628.6 | −1603.8 | 1257.7 | 716/59331 |
| Master off, no 120 px or in-progress rules | `Vnonot-1` | 576.5 | −551.6 | 191.6 | 724/59264 |
| No extension | `N-2` | 658.5 | −622.2 | 260.7 | 709/59294 |
| Master off, `main` | `X-2` | 1768.3 | −1741.4 | 1329.9 | 720/59272 |

The control reproduces #202 (1618.6 and 1768.3 ms against 572.5 and 658.5 ms), Smoother streaming off gives the same task as the master switch off, and an empty stylesheet removes it. Taking out the `cv` rules, or just the 120 px rule and the in-progress rules, removes it too, so the cost sits in the rules both of them carry: the 120 px rule and the in-progress rules.

## Stage 2: round 1 of the fix did not help with options off

Round 1 named the Dil response root by an attribute (`data-butter-dil-root`, set by `stream/offscreen.js`) instead of `[class*='DilResponseRoot']`; build `4ee6612` (the branch merged with `main`).

| Arm | Run | Longest completion task (ms) | Forced (ms) | Layouts | Dirty/total |
|---|---|---:|---:|---:|---:|
| No extension | `N-1` (2a) | 567.6 | 213.4 | 1 | 720/59272 |
| Fix 1, master off | `Xf-1` | 1593.3 | 1228.6 | 1 | 708/59296 |
| Fix 1, Smoother streaming off | `Mf-1` | 1626.6 | 1253.1 | 1 | 713/59337 |
| Fix 1, all on | `Af-1` | 705.9 | 290.0 | 2 | 493/26915 |
| `main`, all on | `Am-1` | 635.3 | 262.1 | 2 | 493/26915 |
| No extension | `N-2` | 606.0 | 201.9 | 1 | 715/59282 |
| Fix 1, master off | `Xf-2` | 1609.4 | 1227.4 | 1 | 715/59282 |
| Fix 1, Smoother streaming off | `Mf-2` | 1717.7 | 1315.4 | 1 | 704/59355 |
| Fix 1, all on | `Af-2` (2b) | 656.6 | 270.2 | 2 | 492/26924 |
| `main`, all on | `Am-2` (2b) | 652.2 | 266.7 | 2 | 493/26924 |

With options off the freeze is as long as on `main` (1593–1718 ms against 567–606 ms with no extension); all-on is within the spread of `main` (706 and 657 against 635 and 652 ms). The round-1 change had fixed the class selector only.

## Stage 3: the two in-progress selectors

Lab copies of the round-1 build `4ee6612`, master switch off: `v-noprog` has the two `[data-talvt-turn-state="in_progress"] [data-markdown-text-style="assistant-message"] … > :not(…)` selectors removed (the markdown root's children and a Dil response root's children); `v-no120` has the one `contain-intrinsic-size: auto 120px` rule removed (the script asserts that exactly two selectors, respectively exactly one rule, were removed).

| Arm | Run | Longest completion task (ms) | Offset (ms) | Forced (ms) | Layouts | Dirty/total | Layout (ms) | `UpdateLayoutTree` (ms) | Task ends after the mark (ms) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `v-noprog`, master off | `Vp-1` | 569.6 | −543.6 | 190.0 | 1 | 710/59292 | 167.8 | 22.1 | 26.0 |
| No extension | `N-1` | 574.5 | −544.6 | 201.8 | 1 | 717/59278 | 178.0 | 23.8 | 29.9 |
| `v-no120`, master off | `V120-1` | 1785.0 | −1760.1 | 1382.1 | 1 | 714/59284 | 1369.4 | 12.7 | 24.9 |
| `v-noprog`, master off | `Vp-2` | 565.4 | −539.9 | 192.2 | 1 | 716/59280 | 170.2 | 21.9 | 25.5 |
| Round-1 fix, master off | `Xf-1` | 1681.3 | −1655.0 | 1277.7 | 1 | 718/59276 | 1266.4 | 11.2 | 26.3 |

Without the two selectors the task is the no-extension task (569.6 and 565.4 ms against 574.5 ms); without the 120 px rule it is as long as the unfixed stylesheet (1785.0 ms). The 120 px rule is innocent. `R-fix-all` (round-1 build, all nine options on) passed 13 verdicts, 0 `FAIL`.

## Stage 4: the final fix

Build `d4cace3` (`data-butter-streamed` on a streaming answer's blocks), against no extension and `main` `f742d9c`, interleaved in one lock.

| Arm | Run | Build | Longest completion task (ms) | Offset (ms) | Forced (ms) | Layouts | Dirty/total |
|---|---|---|---:|---:|---:|---:|---:|
| No extension | `N-1` | — | 548.3 | −523.5 | 193.9 | 1 | 711/59290 |
| Fix, master off | `Xf-1` | `d4cace3` | 574.2 | −548.3 | 191.6 | 1 | 703/59306 |
| Fix, Smoother streaming off | `Mf-1` | `d4cace3` | 583.5 | −558.9 | 197.3 | 1 | 710/59343 |
| Fix, all on | `Af-1` | `d4cace3` | 500.7 | −470.2 | 107.9 | 2 | 493/26915 |
| `main`, all on | `Am-1` | `f742d9c` | 629.0 | −599.1 | 256.7 | 2 | 490/26915 |
| No extension | `N-2` | — | 574.2 | −544.1 | 198.7 | 1 | 707/59298 |
| Fix, master off | `Xf-2` | `d4cace3` | 575.3 | −549.5 | 191.6 | 1 | 711/59290 |
| Fix, Smoother streaming off | `Mf-2` | `d4cace3` | 584.7 | −559.5 | 195.7 | 1 | 711/59341 |
| Fix, all on | `Af-2` (4b) | `d4cace3` | 476.5 | −446.1 | 107.3 | 2 | 492/26915 |
| `main`, all on | `Am-2` (4b) | `f742d9c` | 632.0 | −601.2 | 258.9 | 2 | 492/26915 |

Replays with all nine options on (`data-butter-off null` in each `opened` line, stored values verified): `R-fix-all` and `R-fix-all-2` in 4b, both 0 `FAIL`; `veil-none-rendered` 0 of 122 and 0 of 121 samples, `veil-effective` forced 0.3 ms in the completion frame in both.

## The mechanism

The completion's long task is ChatGPT's own task: it flips `data-talvt-turn-state` away from `in_progress` and then forces one layout. The `in-progress-gone` mark falls inside that task, and the task ends 24.9–29.9 ms after the mark in the five stage-3 runs (26.0, 29.9, 24.9, 25.5, 26.3 ms), so the freeze is the state flip's own restyle and layout.

The selectors the stylesheet had were of the shape `html:not([data-butter-off~='cv']) [data-talvt-turn-state="in_progress"] [data-markdown-text-style=…] > :not(…):not(…):not(…)` (and the same with `[class*='DilResponseRoot']`). Two things in them:

- An ancestor in the selector is an attribute ChatGPT changes: `data-talvt-turn-state` at completion, or `class` for `[class*='DilResponseRoot']`.
- The rightmost compound is only `:not(…)`s, which Chromium cannot narrow on (no tag, class, id or attribute to look up).

When such an ancestor attribute changes, Chromium cannot tell which descendants the selector might now match, so it restyles the element's whole subtree, whatever the `html:not([data-butter-off~='cv'])` gate says (the gate does not stop the invalidation, it only makes the rule not match afterwards). This is why the cost is there with `cv` off and with the master switch off, where no rule can match.

The inline-size container around the conversation defers that restyle into Layout. A trace therefore shows it as Layout time with a tiny `UpdateLayoutTree` count: 1369.4 ms of Layout and 12.7 ms of `UpdateLayoutTree` for `V120-1`, against 167.8–178.0 ms and 21.9–23.8 ms without the cost. The number of dirty layout objects (703–724 of about 59,300 in every `cv`-off run) is the same with and without the cost, so it does not show it either.

## The fix

- `stream/offscreen.js` names the Dil response root `data-butter-dil-root` (always, cv on or off: it is one attribute write per root as it enters the page), and the stylesheet's selectors use `[data-butter-dil-root]` instead of `[class*='DilResponseRoot']`.
- A streaming answer's blocks are named `data-butter-streamed` by `stream/offscreen.js`, as they enter a streaming turn and for every block of a turn that starts streaming, before their first style pass. The streaming rules (`content-visibility: auto`, the veil's opacity) name that mark instead of any child of the answer root: `[data-talvt-turn-state="in_progress"] … > [data-butter-streamed]:not(…)`. The mark is set only while `cv` is on, so with `cv` off no block carries it. It stays after completion, so the completion writes no attribute for it.
- `shared/settings.js` (which copies these selectors to decide whether `cv` is effective) follows.

After the fix a change to an attribute or class named in an ancestor position restyles only the elements below it that carry the rightmost compound's mark.

## Headless seam tests

`test/stream-class-invalidation.test.mjs` and `test/stream-dil-root-chromium.test.mjs` run Butter's real `containment.css` and `offscreen.js` on a synthetic page in Playwright's Chromium and count the elements restyled (the `elementCount` of every `UpdateLayoutTree` trace event, a count and not a time). Counts from `node --test test/stream-class-invalidation.test.mjs`, re-run on dev-5600 (Chromium 158 headless) on the fix and, with `BUTTER_EXTENSION=<dir>/`, on a `git archive` of the earlier build's `extension/`: the class-change "before" column is `ca05c88` (`main`), the completion "before" column is `4ee6612` (the round-1 fix, Dil root only; `main` has the same in-progress selectors). Each "before" count failed its assertion (`… elements restyled (limit 10)` or `(limit 130)`); every "after" count passed:

| Change | Before the fix | After the fix |
|---|---:|---:|
| An answer completes (`data-talvt-turn-state` flips), master switch off | 2289 | 0 |
| An answer completes, every option on | 1533 | 120 |
| A class change on a large subtree, master switch off (three subtrees) | 2285, 770, 8436 | 1 |
| A class change on a large subtree, every option on (two subtrees) | 989, 1004 | 1 |

With every option on the 120 after the fix are the answer's streamed blocks (`streamed: 120` in the test's shape); they carry the rightmost compound's mark, as designed.

## What is established, and what is not

Established, on this fixture (`hunt18`, one recorded answer replayed with nothing sent), lab 2, Chromium 157:

- The completion freeze with options off comes from the two in-progress selectors, not from the 120 px rule, the `cv` rules as such, or the page-world scripts (stage 1: emptied stylesheet; stage 3: two selectors removed, 569.6 and 565.4 ms; the 120 px rule removed, 1785.0 ms).
- The fix brings master switch off and Smoother streaming off to the no-extension task (stage 4, two runs per arm, gaps of 0.0–36.4 ms against no extension in the same stage) and costs nothing with every option on (477–501 ms against 629–632 ms for `main` in the same stage).
- Round 1 alone (Dil root by attribute) did not remove it (stage 2).
- The nine replay verdicts pass with every option on (two replays on the fix `d4cace3` and one on round 1 `4ee6612`, none failed).

Not established:

- Whether the mechanism text is the whole story inside Chromium. It is inferred from the selector shape, the trace's Layout against `UpdateLayoutTree` split, and the headless counts; no Chromium source or `SelectorChecker` trace was read.
- Any other fixture, answer, chat length or Chromium version, and any phase other than the completion (the sweep and the reload were not run on these builds).
- Two runs per arm: the spread is a few tens of ms (no extension: 548.3–574.2 ms in stage 4, 572.5–658.5 ms in stage 1), not enough for a claim of a difference of that size, such as `Af` 477–501 ms being below `Am` 629–632 ms (stage 2's all-on pair, round 1, was within the spread of `main`).
- A real answer, sent, with the extension in the user's own browser; the lab only replays.
- The PR's last commit (`4edbf41`, review: switching `cv` off removes every `data-butter-streamed` mark) was not run in the lab; it is covered by the headless tests (`stream-class-invalidation.test.mjs`, a switch-off mid-answer: 120 → 0 elements restyled at completion, and `stream-veil-hr-chromium.test.mjs`).

## Caveats

- **Stage 2b's first replays had `older`, `seek` and `layout` off** (`data-butter-off "older seek layout"` in their `opened` lines): the replay helper merges `OPTS` into the inner `opts` map, and the complete settings blob that was passed to it nested wrongly. `R-fix` and `R-main` in stage 2b are therefore not all-options-on replays. They are superseded by `R-fix-all` in stage 3 and by `R-fix-all` and `R-fix-all-2` in stage 4b, which set the full `butter` value through the extension popup, verified it before the run (`REPORT complete replay settings seeded and verified`), and put it back after.
- **`R-main` in stage 2b had one `veil-none-rendered` `FAIL`** (1 of 122 samples, none after the window). It ran on `main` `f742d9c`, not on the fix, with `older`, `seek` and `layout` off. The same check passes with 0 of 119–122 samples on every fix replay, including the all-nine-on ones. It was not repeated on `main` with every option on; whether it is a rare flake of the veil or a result of the three options being off is not known.
- **Stage 2a's first attempt timed out** waiting for the lab lock (`lab-lock: no lab free within 3600.0s`, exit 75, held by another owner); no run started. The stage was resumed after the lock came, with the harness checkout advanced from `ca05c88` to `f742d9c` (the harness files under `lab/harness/` unchanged between the two, per the stage's check). Stage 2b's recovery replay attempt failed on a refused CDP connection after a browser restart, started no run, and was followed by a clean restore.
- Dirty/total objects (about 59,300) are the same in no extension and every `cv`-off arm; the all-on arms' 26,915 are smaller, as `cv` skips blocks. The count does not show the cost (see the mechanism).
- Lab variants (`v-…`) are copies of the build under `~/snap/chromium/common/`, not in the repo; the stage logs record how they were cut.
- Measurements of the builds and environment recorded, not release qualification.

## Files

- `s1/`, `s2a/`, `s2b/`, `s3/`, `s4a/`, `s4b/`: `commands.md`, curated from the lab's command logs: the commands, the verdict lines, and the `REPORT` lines for the completion window and its longest task, with times in UTC. Long scripts, the issue body, the DOM's button listings and the sampler's per-frame lines are left out; the raw logs, traces and per-run directories stay in the local capture.
