# Ask in branch from the selected reply

Stage 1, build
`d1eb8bb080120b469ecf5d28ea26cd0622253658` (Butter `0.1.0-alpha.23`), loaded
unpacked from a byte-for-byte copy of the feature worktree's extension. The lab's
main checkout stayed on `main`. [Issue #125](https://github.com/SimianW/butter/issues/125)

## Method

The harness drags over plain text in the original chat and records the full
reply containing that selection. In the destination tab it checks that the last
reply matches by text, including at the instant Butter clicks Send. The revised
comparison collapses whitespace and compares the authored TeX in formulas so
KaTeX's visual and accessibility copies contribute only once. It checks the
draft for the selected quote and question, and verifies that the send pipeline
was blocked. The send guard allowed only ChatGPT's native branch POST to reach
the server. No question was transmitted.

The destination records the first mounted reply keys and first fetched page
independently, then records subsequent page reports and tab visibility. Branch
time starts at the new-tab event and ends at the first navigation to a distinct
chat identity after the native branch request starts. Earlier pages are counted through that navigation, or through the
terminal observation if the run fails. Raw logs and browser artifacts stay local.

## Four positions

Lab 2, `hunt18` fixture. The initial destination mount and initial page
reports establish the selected reply's position.

| Position | Verdict and evidence | Final state observed by the harness | Open to branch | Earlier pages |
|---|---|---|---:|---:|
| Latest (r08) | FAIL. The selected reply matched the branch’s last reply before and after the guarded Send click. The combined check for one click in the new chat with the exact quote and question in the draft failed. | Ready | 11.744 s | 0 |
| Earlier, initially mounted (r05) | FAIL. The menu matched and the guarded question was attempted. The reply text comparison failed. | Timeout | 15.347 s | 0 |
| Earlier, initially unmounted (r05) | FAIL. The initial page contained the target, the initial DOM did not, and More actions opened on the target. The guarded question was attempted. The reply text comparison failed. | Timeout | 15.503 s | 0 |
| Earlier page initially unfetched (r07) | PASS. The last reply matched the selected text before the Send click and after it. The guard stopped the question. | Ready | 23.445 s | 2 |

The r05 and r06 comparisons included generated markup text. The r07
comparison uses authored TeX on both sides and verifies the terminal card
again after collecting the Send evidence. The older FAIL verdicts remain
in the run log and establish the menu and send evidence only. The mounted
and unmounted cases did not get a repeat with the revised comparator within
this stage. In r08 the harness recorded the draft checks as one boolean and
did not preserve which part failed. The script now logs those checks
individually without storing draft text.

The paged reply first appeared in the page report at 8.907 s. A second
earlier page reported at 13.966 s. The target's menu opened at 20.622 s.
The branch route appeared at 23.445 s and the guarded Send click occurred
at 105.715 s. These are individual timings from the headed lab, where
ChatGPT re-rendered the branch route before the Send click.

## Hidden-tab paging

The same target passed again in r07. The destination reported
`document.hidden` at both ends of the 15.009 s hold. No earlier page
reported while it was hidden. The two older pages reported at 29.944 s
and 34.498 s after opening, both after the tab was shown at 15.386 s.
The branch appeared at 48.561 s, the guarded Send click occurred at
133.262 s, and the harness observed Ready at 141.316 s. The reply text
matched before and after the attempt.

The first hidden-tab attempt in r05 used Playwright's default focus
emulation and recorded no hidden interval. The repeat used native tab
visibility with that default override disabled.

## Streaming and turn keys

- **Native branch during a newer server stream — could not check.** The lab kept
  the send guard on. The available replay consumes a recording in the browser,
  remaps message IDs, and does not start a server-side generation. The existing
  replay hook also denies the branch mutation in the replaying tab.
  `EARLIER_WHILE_STREAMING` stayed `false`.
- **Turn key immediately after streaming — could not check.** A locally replayed
  reply is absent from the saved chat fetched by a fresh tab. A completed saved
  reply observed without a reload of its originating tab is needed for this
  check.

## Streaming rule built

The lab could not check a native branch during a live stream under the send
guard (see "Streaming and turn keys" above), so, as the spec says, the run keeps
today's rule: it waits while any reply on the page is still being written, the
selected one or a newer one. The switch for the other rule
(`EARLIER_WHILE_STREAMING`) was removed, with the adapter's own check of the
target reply, which the page-wide check already covered. The turn-key check right
after a stream could not run either; no fallback for a changed turn key was built.

## Tall turn and early reach failures

The earlier mounted run in r05 opened More actions on the selected 65,722 px
turn. The button ended at viewport y = 494 px and the composer began at y =
836 px. In r05 the unmounted target also opened its own menu, with the button
above the viewport at the recorded pointer event.

No case recorded the `reach` failure card. The paged run in r05 received two
successful older-message GETs, then opened the target's menu. The first timing
implementation cut that trace at an unrelated saved-route navigation 5,040 ms
after opening. The native branch POST finished at 26,214 ms and the local
branch appeared at 26,358 ms. The revised timing starts counting branch
navigation after the native branch request begins.

## Cleanup and verification

Eight harness invocations were made. The lab was held for 28 min 46 s,
including the Chromium restart and restore. `lab-restore` exited 0 and
confirmed one home tab with an empty composer and the default extension
set. Release exited 0 and confirmed both the lab lock and the performance
lock were released. No native-stream or post-stream key result was inferred
from the completed-reply cases.

The repository check passed with 1,291 Node tests and 235 Python tests.
The final harness and report were checked with lint, syntax checks, and
`git diff --check`. The review panel was skipped under the brief's
self-only instruction.

## Artifacts

[Harness verdicts and exit codes](verdicts.md) · [Redacted run traces](results.json) · [Commands and observed output](commands.md)

## Stage 2

Lab 2, `hunt18`, with the shared performance lock and the send guard. The
latest-reply comparison used `2753c1b2` (the #125 branch) and `07c2e31e`
(`origin/main`). Each build was archived from its own worktree, then loaded
unpacked in a separate Chromium restart. The main checkout stayed on `main`.

The same harness probe in each copy records entry into each run state, the
start, duration and result of every page adapter call, and elapsed time for
each poll. The browser records the first distinct chat route after the native
branch POST starts, plus the guarded Send click. Browser frame timings identify
busy periods between polls. The probe records classifications and durations
without storing identities, reply text or draft text.

Stage 1's raw timestamps put the route-to-Send interval at 65.405 s for latest
(r08), 82.270 s for paged (r07), and 84.701 s for hidden (r07).

### Latest-reply timing by build

Times are seconds from the destination tab opening. A dash means the state
was never entered. The route time below is the browser's in-document event.

| Build | Loading | Reaching | Waiting for reply | Branching | Verifying | Branch route | Sending | Guarded Send | Ready | Route to Send |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| #125 `2753c1b2` (s2-01) | 0.443 | — | — | 6.167 | 7.098 | 11.698 | 45.909 | 68.589 | 76.701 | **56.891** |
| Main `07c2e31e` (s2-02) | 0.540 | — | — | 6.567 | 7.414 | 11.816 | 46.300 | 68.831 | 76.629 | **57.015** |

Both builds reproduced the delay, within 124 ms of each other on this fixture.
They both entered Ready and attempted exactly one guarded Send in the branch.
The latest-reply text check failed on both. The selected turn's menu opened,
but the comparator read 36,282 characters in the source and 35,502 in the
destination at Send and afterward. The timing comparison therefore describes
two completed runs whose reply-text assertion failed.

| Build | Route to end of verifying | Verification poll requested at | Poll elapsed, requested 100 ms | Overlapping browser frame | Sending to click | `fill()` | Send-button poll elapsed, requested 100 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| #125 | 34.211 s | 11.678 s | 34.194 s | 34.161 s | 22.680 s | 14.762 s | 5.419 s |
| Main | 34.484 s | 11.799 s | 34.464 s | 34.425 s | 22.531 s | 14.809 s | 5.096 s |

The largest share of the gap was a single late poll while verifying. It
started immediately before the route changed and resumed after a 34-second
browser frame, whose blocking time was 34.046 s on
#125 and 34.318 s on main. The first identity poll after that frame saw the
branch. `isRendered()` returned true in 36 ms on #125 and 37 ms on main.
Both tabs were visible throughout, and neither entered `waiting-for-reply`.

Verification calls `waitFor(verified, TIMING.verify)` at line 177 of
[run.js](https://github.com/SimianW/butter/blob/2753c1b2bda38e631fdfb96deb71475b47d0124f/extension/branch/run.js#L177). Its poll yields at line 88
on #125 (line 68 on main). When execution resumes, the predicate runs before
the deadline check at lines 85–87 (main 65–67), so a render that passes the
predicate can complete verification after the nominal 15-second window.
The 1-second stream settle at lines 133–149 (main 85–101) is before branching.
The branch-render predicate is in [page.js](https://github.com/SimianW/butter/blob/2753c1b2bda38e631fdfb96deb71475b47d0124f/extension/branch/page.js#L242)
(main lines 208–214).

The remaining 22–23 s elapsed in sending. On both builds the synchronous
`fill()` call occupied about 14.8 s. It focuses the composer and calls
`document.execCommand('insertText', false, text)` at lines 318–322 of
[page.js](https://github.com/SimianW/butter/blob/2753c1b2bda38e631fdfb96deb71475b47d0124f/extension/branch/page.js#L318) (main 254–258). The first
`sendButton()` result was false and the next was true after a 5-second
poll at [run.js line 256](https://github.com/SimianW/butter/blob/2753c1b2bda38e631fdfb96deb71475b47d0124f/extension/branch/run.js#L256) (main line 206).
The subsequent identity, rendered-state and draft checks took under 100 ms
combined on each build. On main a 22.213 s browser frame overlapped the fill
and send-button wait. The trace has frame durations and adapter timings,
without attribution to individual application scripts or layout operations.

### Earlier replies

The two cases in s2-03 used the revised comparator from stage 1 and the
separate draft checks. Both menus belonged to the selected turn, both runs
reached Ready, and both recorded one guarded click in the branch with the
quote and question present. The source tab checks passed.

| Position | Verdict | Initial destination evidence | Compared reply length (source / at Send / after) | Earlier pages | Route to Send |
|---|---|---|---:|---:|---:|
| Earlier mounted | **FAIL** | Target fetched and mounted, menu opened on the 65,722 px turn | 65,639 / 62,685 / 62,685, unequal text | 0 | 56.811 s |
| Earlier unmounted | **PASS** | Target fetched and absent from the first mount, `reaching` entered at 5.523 s, target menu opened at 9.006 s | 46,164 / 46,164 / 46,164, equal text | 0 | 38.157 s |

The mounted run's menu and draft evidence establishes those parts of the
check. The source and destination DOM text readings differed, so the mounted
case's reply match remains unverified.

### Latest-reply draft check

All three latest-reply observations, including the second feature run
(s2-04), recorded one click in the distinct branch with both the quote and the
question present. Butter's last composer read before the click matched the
job's formatted draft. The draft failure from r08 did not recur. Because r08
recorded only the combined boolean, its failed part is still unknown.

The second feature run took 57.023 s from route to Send and had the same
36,282 versus 35,502 character reply-text mismatch as the cold comparison.
Its longest verification poll took 33.602 s and its composer fill took
14.093 s.

### Paged timing repeat

The paged run (s2-05) passed. It loaded two earlier pages, verified the
selected reply by text, and clicked Send under the guard. Its timeline in
seconds from tab open was loading 0.475, reaching 5.388, branching 14.412,
verifying 15.724, route 19.475, sending 62.873, guarded click 90.431, and
Ready 97.172. It did not enter waiting for reply.

Of the 70.956 s after navigation, 43.398 s was in verifying and 27.558 s in
sending. A 42.942 s verification poll overlapped a 42.908 s browser frame.
The synchronous fill took 12.981 s and the 100 ms Send-button poll took
12.322 s. This reproduced the same delay pattern on the earlier-page case
from stage 1, with a shorter total than r07. The stage 1 hidden trace lacks
these state and call timestamps.

### Cleanup

Five harness invocations covered six cases. The lab was held for 11 min
42 s. `lab-restore` exited 0 and reported one home tab, an empty composer and
the default extension set. Lock release exited 0 and the final status
showed the lab and performance locks free. The send guard blocked every
question attempt. Raw timing events and logs stayed local.

Review-loop was skipped under the self-only test brief. Repository checks
passed with 1,291 Node tests and 235 Python tests.

[Verdict lines and exits](verdicts.md#stage-2) · [Commands and observed output](commands.md#stage-2)

## Stage 3

**Blocked at fixture selection.** The lab copy came from `9ed3cbc8` on
`t3/feat-125-live-lab`. Its extension matched feature head `65c48db7`
before the lab-only timing probe was added. The main checkout stayed on
`main`.

The guarded survey checked each configured fixture at the harness viewport.
Lab 2's `math9`, `demo-en12` and `hunt18` had math in both the latest
reply and the earlier mounted replies. On `math12` and `ats12`, the
latest extracted text was 11 and 8 characters respectively, below the
harness's 24-character drag minimum. Both earlier mounted replies on
each of those fixtures contained math. Lab 1's `math12` did not expose
replies during the guarded survey or the follow-up check.

| Case | Harness verdict and exit | Final state | Route to Send |
|---|---|---|---|
| Latest reply control | Unrun | — | — |
| Earlier reply still mounted | Unrun | — | — |

Zero branch harness invocations were made. There are no reply-match,
draft, or guarded-click verdict lines for this stage. The short-reply
comparator remains unverified. No chat was created and no message was sent.

### Cleanup

`lab-restore` exited 0 on lab 2, leaving its default extension set, one
home tab and an empty composer. Both lab 1 restore attempts exited 3.
They left the default extension set and one tab with an empty composer,
but the configured home chat redirected to the ChatGPT root. Both labs
and the shared performance lock were released. The final lock status
showed all three free.

[Commands and observed output](commands.md#stage-3)
