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
