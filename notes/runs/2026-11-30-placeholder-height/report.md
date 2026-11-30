# A streamed answer's placeholder height (#131): what it costs a reader, and three candidates

**Question.** A finished streamed answer is more than twice its real height until its blocks
render (#131). What does a reader see because of it, and which fix, if any, is worth making?

**Answer.** Change the placeholder of a never-rendered answer block from 120 px to **34 px**, one
value in `extension/stream/containment.css`. Do not size it from the blocks that rendered.

- **What the wrong height costs today.** Wheeling shows almost nothing: ChatGPT corrects scrollTop
  before each frame is drawn. A **scrollbar drag** through the finished answer does show it: 56
  and 57 drawn frames with the text moving against the drag, up to 286 px in a frame, and the page
  ends 6,619 px from where the thumb points. The scroll range is wrong the whole time (the answer
  is 85,148 px against 36,911 px).
- **34 px** puts the answer at 0.99 and 1.04 of its real height on the two replayed answers, and
  between 0.90 and 1.11 of it on every surveyed answer with held blocks. The same drag has
  backward frames of at most 54 px (1,007 and 1,114 px in total against 7,388 and 7,402 px) and
  is never more than 285 px from where the thumb points.
- **What it costs.** A jump into held blocks in the first seconds after completion stays blank
  about 50 ms longer (312 against 262 ms, 7 runs each), because more blocks fit in the view; it
  then stays on the block it aimed at instead of drifting 16 blocks on. The first find was 120
  against 101 ms in the one run a build. The veil is not affected: its verdicts pass with 566 to
  567 blocks veiled, the completion frame is 666 to 720 ms against 635 to 713 ms, and no real
  block of 15,133 surveyed has a 34 px content height.
- **Sizing from the rendered blocks (adaptive) is worse and costs more.** It needs code in the
  marker, set its placeholder to 53.6 and 54.5 px in two runs of the same replay, and left the
  answer at 1.29 and 1.30 of its real height.
- **What 34 px does not fix.** A drag still has small backward frames, because every block
  differs from any one number (mean error 10.6 px a block against 88.9 px today). Only rendering
  or measuring the blocks removes those.

Lab 2, fixtures `ats12` and `math9`, 2026-11-30 UTC. Nothing was sent: every replay printed
`PASS no-escape` and `PASS server-unchanged`. No file under `extension/` changed; the candidates
are lab variants ([lab/variants/placeholder](../../../lab/variants/placeholder/README.md)).

## Verdict lines

The harness scripts' own lines, per the lab README. The comparisons between builds in this report
had no rule set beforehand, so they are `REPORT`, not `PASS` or `FAIL`.

| Stage | Runs | Exit | Verdict lines |
|---|---|---|---|
| [1 survey](stage-1-survey/summary.md) | 4 | 0, 0, 0, 0 | `PASS collected <fixture>` ×7 |
| [2 reader](stage-2-reader/summary.md) | native ×2 | 1, 1 | 7 PASS each; `FAIL veil-none-rendered` (1 of 122 and 2 of 119 samples, no extension loaded) |
| | leave ×3 | 0, 0, 0 | 14 PASS each |
| [3 candidates](stage-3-candidates/summary.md) | leave, fixed 42.5 ×2, adaptive ×2 | 0 ×5 | 14 PASS each |
| [4 held](stage-4-held/summary.md) | native | 1 | 7 PASS; `FAIL veil-none-rendered` (2 of 116 samples) |
| | leave ×2, fixed 34 ×2, adaptive | 0 ×5 | 14 PASS each |
| [5 fixed 34](stage-5-fixed34/summary.md) | fixed 34 ×2 (`ats12`) | 0, 0 | 14 PASS each |
| | second recording, `math9`: native | 1 | 6 PASS; `FAIL veil-none-rendered` (6 of 129 samples) |
| | second recording: leave | 1 | 12 PASS; `FAIL veil-none-rendered` (1 of 137 samples) |
| | second recording: fixed 34 | 0 | 13 PASS |
| [6 jump and find](stage-6-jump-find/summary.md) | leave ×4, fixed 34 ×4 | 0 ×8 | 13 PASS each |
| [7 slow stretch](stage-7-slow-stretch/summary.md) | leave ×4, fixed 34 ×4 | 0 ×8 | 13 PASS each |

**The failed verdicts.** `veil-none-rendered` failed on all four runs with no extension, which has
no veil, and on one run of today's unchanged build on `math9`. The verdict cannot tell Butter's
veil from ChatGPT's own opacity 0 ([#187](https://github.com/SimianW/butter/issues/187)); both
cases named there are on `math9` too. No run of a candidate failed it. The `leave` failure is not
explained further here: the capture does not record whose opacity it found.

## What a reader sees today

`ats12`, the replayed 612-block answer, today's build (`leave`, `main` at `7f31108`) against no
extension. 565 to 567 of the 612 blocks are held at completion.

| | No extension | Today |
|---|---:|---:|
| The answer's height at completion | 36,911 px | 84,986 to 85,148 px (2.30 to 2.31×) |
| The chat's scrollHeight | 47,381 px | 95,488 to 95,650 px |
| Scrollbar thumb, proportional length on an 871 px track | 17 px | 8.5 px (both under the 20 px minimum) |
| Thumb position with the view at the new question | 21% down | 10% down |
| **Wheel up from the end**, 55 to 60 steps: drawn frames with text against the wheel | 0 | 1 (33 px, above the answer) |
| the same: frames where a block in view changed height | 0 | 0 |
| the same: first step | 700 px | 190 px (510 px short), every run |
| the same: steps where scrollTop moved beyond the step | 0 | 48 of 60, median 810 to 874 px, up to 1,515 px |
| the same: ChatGPT's own `scrollTo` calls | 0 | 222 |
| **Read down from the question**, 30 steps: frames against the wheel, reflow in view, blank blocks | 0, 0, 0 | 0, 0, 0 |
| the same: scrollHeight while reading | 47,381 px throughout | 95,488 to 95,650 → 65,484 to 65,646 px |
| **Scrollbar drag** up 200 px of track from the end: drawn frames with text against the drag | 0 | 56 and 57 |
| the same: backward motion in total, and the largest frame | 0 px | 7,388 and 7,402 px; 286 px |
| the same: scrollTop against the thumb's position, largest gap | 5 px | 6,619 px |
| the same: scrollHeight during the drag | unchanged | 62,031 → 54,806 px |
| Jump to the end | lands at the end | lands at the end; the answer shrinks 3,012 px as its last blocks render |

- **Wheeling is clean.** With the new per-frame measure, which follows on-screen blocks only, no
  frame showed a block in view changing height, on any build. ChatGPT's correction of scrollTop
  lands before the frame is drawn.
- **The older measure overstated it.** The harness's `view shift up` line still reports 12 to 13
  of 60 steps over 4 px on today's build (433 to 1,261 px), and three or four steps of −700 px with no
  extension. The veil report's named limit 6 ("12 of 60 wheel-up steps shift the view") came from
  that line. The per-frame measure finds two such steps: the first (510 px short) and one of
  33 px above the answer, which every Butter build shows, the candidates too.
- **The drag is where it shows.** While the thumb is dragged, held blocks above the view render
  and shrink by 85 px each on average, the scroll range shrinks under the pointer, and the text
  is drawn moving backward. One move of the drag scrolls 267 px with no extension; the largest
  backward frame is 286 px. The drag started with 178 blocks still held (the read-down before it
  had rendered the rest), so a drag straight after completion crosses more of them.

## The candidates

Same fixture and replay. `fixed 42.5` was the first estimate (stage 3); `fixed 34` is the
corrected one (stages 4 and 5). Ranges are over the runs named in the last row.

| | Leave (120 px) | Fixed 42.5 px | **Fixed 34 px** | Adaptive |
|---|---:|---:|---:|---:|
| Answer height at completion (native 36,911 px) | 84,986 to 85,148 px | 41,205 px | **36,386 to 36,404 px** (all 12 `ats12` runs) | 47,495 and 48,009 px |
| the same, against native | 2.30 to 2.31 | 1.12 | **0.99** | 1.29 and 1.30 |
| Second recording (`math9`, 675 blocks, native 37,120 px) | 91,642 px, 2.47 | not run | **38,580 px, 1.04** | not run |
| Wheel up: drawn frames against the wheel | 1 (33 px) | 0 and 1 (98 px) | 1 (33 px) | 0 and 3 (281 px the largest) |
| Wheel up: steps off by more than 4 px (px) | −510, −33 | −98, −33 | −6, −61, +237, −33 | −178 to −187, −282, −207, −33 |
| Wheel up: steps where scrollTop moved beyond the step | 48 of 60, median 810 to 874 | 37 of 60, median 78 | 28 of 54, median 7 | 40 of 60, median 181 and 211 |
| Wheel down, read down: frames against the wheel, reflow in view | 0, 0 | 0, 0 | 0, 0 | 0, 0 |
| Read down: scrollHeight while reading | 95,488 to 95,650 → 65,484 to 65,646 | not run | 46,888 to 46,898 → 47,070 to 47,080 | 58,511 → 51,450 |
| Drag: drawn frames against the drag | 56 and 57 | not run | 35 and 39 | 50 |
| Drag: backward motion in total; largest frame | 7,388 and 7,402 px; 286 px | not run | 1,007 and 1,114 px; 50 and 54 px | 3,048 px; 122 px |
| Drag: largest gap to the thumb's position | 6,619 px | not run | 285 px | 1,840 px |
| Blocks veiled before completion | 566 to 567 | 567 | 566 to 567 | 567 |
| `veil-effective`, forced in ChatGPT's callback | PASS, 6.4 to 7.3 ms | PASS, 6.3 and 6.7 ms | PASS, 6.3 to 8.0 ms | PASS, 6.4 to 6.8 ms |
| `veil-none-rendered` | PASS ×6 on `ats12` | PASS ×2 | PASS ×5 | PASS ×3 |
| Completion frame, median (range) | 672 ms (635 to 713) | 620 and 647 ms | 676 ms (666 to 720) | 663 ms (610 to 718) |
| Blocking over the stream, median (range) | 1,587 ms (1,446 to 1,695) | 1,595 and 1,725 ms | 1,604 ms (1,565 to 1,743) | 1,525 ms (1,519 to 1,557) |
| Runs | 6 | 2 | 4 (+1 on `math9`) | 3 |

No extension, for scale: completion frame 742 to 786 ms, blocking over the stream 35.0 to 35.9 s.

- **Height.** Fixed 34 px is the only candidate within 5% on both recordings.
- **Wheel up.** No candidate is clean and none is bad. Today one step is 510 px short. With 34 px
  one step is 61 px short and one 237 px long, neither drawn as a backward frame. ChatGPT's
  corrections fall from 48 steps of about 850 px to 28 steps of about 7 px.
- **Drag.** 34 px leaves a seventh of today's backward motion, and the gap to the thumb falls from
  6,619 to 285 px.
- **The veil keeps its gain on every candidate.** For the adaptive variant that rests on when it
  sets its value: once, before the answer's first block is veiled. The height watch unveils a
  block whose height leaves the placeholder it first reported
  (`extension/stream/offscreen.js:62-75`), so a value changed after blocks are veiled would
  unveil them. No run here changed it later; that case is argued from the code, not measured.
- **Adaptive's value is not repeatable.** 53.6 and 54.5 px on the same replay. Its sample is the
  blocks that had rendered when the first block was skipped: headings and the first paragraphs,
  with their padding, measured mid-stream.

### A jump into the middle and a find (stages 6 and 7)

With 34 px about three times as many held blocks fit in one view, so a jump or a find into held
blocks has more to render at once. The veil acceptance's jump stage (a scrollTop write onto held
block 306 of 612, 2 s after completion) and find stage, on today's build against 34 px:

| Jump, median (range) | Leave (7 runs) | Fixed 34 px (7 runs) |
|---|---:|---:|
| Blank frames after the write | 3 (3 to 3) | 2 (2 to 2) |
| Blank time | 262 ms (242 to 284) | 312 ms (266 to 370) |
| Write to the first text | 216 ms (193 to 236) | 32 ms (25 to 69) |
| Write to no blank point left | 285 ms (258 to 300) | 339 ms (293 to 433) |
| Rendering in the second frame | 71 ms (68 to 73) | 144 ms (140 to 202) |
| Jumps over 4 px after drawing, 16 s | 0 | 0 |
| Block at the view's centre at the end (aimed at 306) | 322 | 307 |
| scrollHeight from the write to the end | 95,582 → 90,787 px | 46,906 → 47,218 px |

- **The cost is about 50 ms of blank time**, in the second frame's rendering, which doubles.
- **The jump holds its target.** On today's build the blocks above the target shrink as they
  render and the view ends 16 blocks further on.
- **Find** (one run a build): the first `window.find` 120 against 101 ms, the two later calls 85
  and 83 against 84 and 84 ms; all found and selected; select-all 35,863 characters on both.
  After `scrollIntoView` on a held block, the block was still in view 90 frames later with 34 px
  (scrollTop 36,682) and had left the view on today's build (scrollTop 72,544), as the veil
  study saw on every build.

**A slow stretch during the stream, on either build.** In two of stage 6's three 34 px jump runs,
about 86 to 91 s after Enter, every frame took 200 to 250 ms instead of about 70 ms, which added
1.8 and 2.9 s of blocking. ChatGPT's own stream timer ran three times slower with no forced
layout, and Butter's block marks and the answer's height in those seconds were the same as in
the other runs. [Stage 7](stage-7-slow-stretch/summary.md) repeated the runs with the machine's
load logged once a second:

| | Leave | Fixed 34 px |
|---|---|---|
| Stage 6 jump runs with a slow stretch | 0 of 3 | 2 of 3 |
| Stage 7 jump runs with a slow stretch | 1 of 4 (65 to 75 s after Enter, 1.8 s of blocking) | 0 of 4 |
| Every `ats12` replay of stages 2 to 7 | 1 of 14 | 2 of 12 |

In stage 7's one case, on today's build, the machine's CPU was 59% busy during the stretch
against 19% in the rest of the run, with another task's headless Chromium among the busiest
processes. So a slow stretch is not the 34 px build's: it happened on today's build under
outside load. That stage 6's two had the same cause is likely and not shown, since no load was
logged then. Blocking over the stream in the runs without a stretch: 1,727 to 2,601 ms (34 px, 5
jump runs) against 1,781 to 2,361 ms (leave, 6 jump runs).

## How tall real blocks are, and why 34 px

[Stage 1](stage-1-survey/summary.md) measured every answer block of the lab's four fixture chats
with no extension: 45 answers, 15,133 blocks, at a 768 px text column, and 2 fixtures again at
599 px. A repeat of `ats12` matched all 754 heights exactly.

- **Real blocks are small.** Mean 38.8 to 42.3 px a fixture, median 26 px; 44% are exactly 26 px
  (one line of text). The issue's "about 60 px" is the answer's height divided by its block
  count, which includes the margins between blocks.
- **The placeholder sizes the content box.** Stage 3's per-block data showed display-math blocks
  (`span`, 32 px of padding) held at 152 px under the 120 px rule, 74.5 px under 42.5 px. They are
  200 of the 567 held blocks of the replayed answer.
- **`<hr>` is never held.** All 20 stayed at 1 px, as
  [2026-11-24-veil-unmarked](../2026-11-24-veil-unmarked/report.md) found.
- **The first simulation missed both**, so its best value, 42 px, was too high
  ([summary.md](stage-1-survey/summary.md)'s simulation sections and `sim-*.log` are that first
  model and are superseded). The corrected simulator
  ([sim2-summary.md](stage-1-survey/sim2-summary.md)) predicts the three answer heights measured
  in stage 3 within 5 px: 85,149 against 85,148 px (120 px), 41,206.5 against 41,205 px (42.5 px),
  47,500 against 47,495 px (53.6 px). Stage 4's 34 px run then came in at 36,386 px against a
  predicted 36,387 px.

Predicted height at completion against the real height, 38 answers with held blocks, 2700 px
rendered while streaming, 768 px column:

| Rule | Median | Min to max | Within ±15% | Mean error a held block |
|---|---:|---:|---:|---:|
| Fixed 120 px (today) | 2.29 | 1.15 to 2.62 | 0% | 88.9 px |
| Fixed 60.5 px | 1.41 | 1.02 to 1.57 | 10.5% | 31.7 px |
| Fixed 42.5 px | 1.14 | 0.95 to 1.25 | 52.6% | 16.7 px |
| **Fixed 34 px** | **1.03** | **0.91 to 1.10** | **100%** | **10.6 px** |
| Fixed 32.5 px (best) | 1.01 | 0.90 to 1.07 | 100% | 9.7 px |
| Adaptive | 1.11 | 0.93 to 1.33 | 81.6% | 15.4 px |
| Oracle (each answer's own mean, which makes its height exact) | 1.00 | | 100% | 9.1 px |

- The best fixed value is 31 to 32.5 px at every depth (1500, 2700, 4000 px) and both column
  widths; per fixture 28 to 32 px at 2700 px.
- **Why 34 and not 32.5.** The veil's height watch unveils a block when its height leaves the
  placeholder (`extension/stream/offscreen.js:62-75`), so a block whose real content height
  equals the placeholder gets no report (named limit 3 of the veil). 32 px is the content height
  of 2.44% of real blocks and 32.5 px of 1.77%. 34, 34.5, 35, 35.5 and 36 px match none of the
  15,133, at either width; 30.5 and 31 px match none either and sit 1 to 2% under instead of 3%
  over. Any of these is within the survey's noise. 34 px is the one that ran in the lab. Over
  the three depths and two widths its ratio runs from 0.90 to 1.11.
- **A number per answer could do somewhat better a block, not on height.** The oracle gets every
  answer's height exact, with a mean error of 9.1 px a block; 34 px gives 10.6 px. The oracle is
  not the floor for that error: each answer's median held height would give 6.5 px (6.4 px at
  the narrow width; an offline calculation over the same surveys, recorded at the end of
  [sim2-summary.md](stage-1-survey/sim2-summary.md)), at the cost of the height. Both need to know the held blocks' real heights,
  which is what the placeholder stands in for; the adaptive rule, which guesses them from the
  rendered blocks, gives 15.4 px.

## Recommendation

**Make the fix: `contain-intrinsic-size: auto 34px` on the answer-block rule
(`extension/stream/containment.css:30`).** The turn rule (`auto 1500px`) stays.

**Cost.** One CSS value, a comment, and the fix's own lab round. No new code path.

**What it could break, and what the fix's PR must show.**

1. **The veil's height watch (#188).** The watch learns the placeholder from a block's first
   report, so it follows the new value with no change, and the runs show it: 566 to 567 blocks
   veiled, `veil-effective` PASS. If #188 is fixed by knowing the placeholder up front (its first
   candidate), the value must have one home that both the stylesheet and the marker read; and the
   watch sees content heights, so a padded block reports 34 px too, not 66 px. Do the two changes
   in separate PRs, #131 first: it is the smaller.
2. **A real block of exactly 34 px** keeps the veil's one-frame fallback (limit 3). None in the
   survey; with 120 px none either. The surveys cover English and math answers at two widths, not
   code-heavy answers or other font sizes.
3. **More held blocks fit in one view** (about three times as many), so a jump into held blocks
   in the first seconds after completion has more to render at once: about 50 ms more blank time,
   measured (stages 6 and 7). The first find was 120 against 101 ms in one run a build.
4. **Butter's stored layouts and seek preview** read turn heights. A streamed turn's height is
   wrong by 2.3 times today and by a few percent with 34 px, so they can only get nearer. Not
   measured.
5. **Under instead of over.** With 34 px some answers come out up to 9% short, so their held
   blocks grow when they render instead of shrinking. Stage 5 shows what that looks like: one
   wheel-up step 237 px long. No drawn backward frame came from it.

**Acceptance for the fix's PR.** On `ats12`, three runs a build against `main`, in one lock
sequence: the answer's height within ±10% of native; `veil-effective` and `veil-none-rendered`
PASS with the veiled count unchanged; the completion frame and blocking within the runs' spread;
the drag's backward motion under a quarter of `main`'s. On the veil acceptance's jump stage
(C2), four rules that are new for this fix and not that stage's own, each on the medians of
three runs a build: no more blank frames than `main`; blank time no more than 100 ms over
`main`'s (50 ms over was measured here over seven runs a build; single pairs differed by up to
102 ms); no jump over 4 px after drawing; the view ending within 2 blocks of the block it aimed
at. On its find stage (D), that stage's own rules: the median of a build's nine `window.find`
calls within twice `main`'s or 150 ms over, and the same select-all length in every run of both
builds. A fixture test that the rule's value and any copy of it agree.

**If the answer is "leave it".** Nothing breaks: wheeling and reading are clean today. The drag
stays as measured. The chat's scroll range is about twice too long at completion (95.6k against
47.4k px here, the answer itself 2.3 times) and shrinks as the reader scrolls through the answer
(65.6k px after the 30-step read-down). ChatGPT keeps correcting scrollTop on most wheel steps.

## How this bears on the long-frame trace (#195)

The sibling thread's trace is not finished; its stages 1 to 3 are committed on its own branch
(`notes/runs/2026-11-29-long-frame-trace/`), with no final report to cite yet.

- **Completion frame.** The placeholder's value does not move it here: 672 ms (120 px) against
  676 ms (34 px), medians of 6 and 4 runs, on a 12-question chat. The trace measures a longer
  chat, where its interim tables show a completion task of about 3 s with every option on; this
  report has no evidence about that chat.
- **Sweep.** A sweep through a just-streamed answer renders its held blocks. With 34 px the page
  no longer shrinks as it does so (stage 4's read-down, the first run of each build:
  46,888 → 47,070 px against 95,650 → 65,646 px), and ChatGPT's `scrollTo` corrections on the way up fall from 48 steps of
  about 850 px to 28 of about 7 px. Whether that changes a multi-second sweep frame is the
  trace's question; if the trace finds the sweep's cost in ChatGPT's correction path, this fix is
  a candidate cause to test there.

## Method

**Builds.** `leave`: `main` at `7f31108`, `0.1.0-alpha.23+ph.leave`. `fixed`: the same with
`auto 42.5px` (stage 3) or `auto 34px` (stages 4 to 7). `adaptive`: the rule reads
`var(--butter-ph, 120px)` and the marker sets it once per answer, the mean border-box height of
the blocks that had rendered when the first block was skipped. All built by
`lab/harness/placeholder-variants.mjs` from the patches in `lab/variants/placeholder/`. Options
in every Butter run: `OPTS={"rail":true,"bookmark":true}`, the shipped defaults with the rail on
for the harness.

**Runs.** `lab/harness/stream-replay-live.mjs` replays a recorded answer into a fixture chat:
`en-t09.json` into `ats12` (612 blocks), and in stage 5 `t09.json` into `math9` (675 blocks). One
lock sequence per stage on lab 2, with the perf lock from stage 2 on; each stage's `commands.md`
has the commands, exit codes and the restore and release output. 37 replays and 4 surveys.

**Measures added in this PR.**

- `stream-reader-probe.mjs` (`READER=`): per frame, at the frame's start and after it is drawn,
  the on-screen answer blocks under 7 points and how far they moved. It counts frames with the
  text moving against the reader's motion, frames where blocks in view moved apart, and per step
  the net motion. Phases: the wheel up and down, a read-down from the question with blocks held,
  and a real scrollbar-thumb drag before or after the wheel. `stream-reader-dry.mjs` checks its
  arithmetic on a synthetic page (22 PASS lines).
- `block-heights-live.mjs`: the survey. `placeholder-sim.mjs`: the offline comparison, tested in
  `test/placeholder-sim.test.mjs`. `placeholder-variants-dry.mjs`: the three variants on a
  synthetic stream.

## Not established

- **A drag straight after completion**, before any reading. Stage 4's drag came after a 30-step
  read-down, with 166 to 178 blocks held.
- **The remaining backward frames of a drag with 34 px** (35 and 39 a drag, 50 to 54 px the
  largest) were not looked at on a screen recording; whether a reader notices them is not known.
- **The drag's gap figure depends on a 12 to 20 px calibration drag.** In three stage 3 runs the
  calibration was off (830 px of track against 871 px) and gave a 473 px gap on a page that did
  not change. Stage 4's control gave 5 px. The backward-frame counts do not depend on it.
- **Padding in the survey** was assumed, 32 px for every `span` block, since the survey did not
  record it. 8 `span` blocks of 32 px or less count as never held because of that. The survey
  script records padding from now on.
- **Other content.** No code-heavy answer, table-heavy answer, Dil-renderer answer or non-default
  font size was surveyed. Wide blocks and tables are never held, so they do not take the
  placeholder.
- **The one `veil-none-rendered` FAIL on today's build** (`math9`, second recording, 1 of 137
  samples) has no cause here; see #187.
- **Stage 6's two slow stretches** have no load log; see above.
- **The lab's `main`.** The builds are `main` at `7f31108`. `main` has since moved (#194), which
  changed `extension/shared/settings.js` only; nothing under `extension/stream/`.
- **Spread.** Two to seven runs a build in each comparison (14 `ats12` runs of today's build
  and 12 of 34 px in all). Between runs of today's build the answer's height at
  completion differs by up to 162 px and the held count by up to 2 blocks (a block or two more
  renders before completion in some runs); the 34 px runs differ by up to 18 px, and the
  adaptive variant's three by 514 px, because its value differed. The drag's largest gap and its
  starting scrollHeight were the same in both runs of a build; its ending scrollHeight differed
  by 8 px on 34 px. Timings are noisier (the completion frame's range is about 80 ms a build).
- **Lab 2 renders in software.** Times are for comparing builds, not a reader's machine.
- **Wheel-up on 42.5 px and 34 px came from different lock sequences** (stages 3 and 5).

## Stage folders

| Stage | What | Runs |
|---|---|---|
| [stage-1-survey](stage-1-survey/summary.md) | real block heights, 4 fixtures and a narrow column; the first simulation; [the corrected one](stage-1-survey/sim2-summary.md) | 4 surveys |
| [stage-2-reader](stage-2-reader/summary.md) | today against no extension: heights, wheel, drag after the wheel | 5 |
| [stage-3-candidates](stage-3-candidates/summary.md) | fixed 42.5 px and adaptive against leave | 5 |
| [stage-4-held](stage-4-held/summary.md) | read-down and drag with blocks held: native, leave, fixed 34 px, adaptive | 6 |
| [stage-5-fixed34](stage-5-fixed34/summary.md) | fixed 34 px on the wheel run; a second recording | 5 |
| [stage-6-jump-find](stage-6-jump-find/summary.md) | a jump into the middle and a find: leave against fixed 34 px | 8 |
| [stage-7-slow-stretch](stage-7-slow-stretch/summary.md) | the jump runs again with the machine's load logged | 8 |

Raw captures (per-run JSON with every frame, unstripped logs) stay in
`~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/` and
`~/.local/share/chatgpt-lab/captures/block-heights/`.
