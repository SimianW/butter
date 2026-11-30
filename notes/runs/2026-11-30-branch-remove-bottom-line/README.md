# Ask in branch without its bottom sentences: fixture run

Question: with the "Branched from … · original unchanged" line and the question box's foot hint
removed (approved mockup `mockups/branch-remove-bottom-line.html`, panels `a-after`, `a-unsure`,
`b-after-bare`, `b-reason`), does the new tab leave ChatGPT's disclaimer row uncovered after a
send, does the "Not sent" line keep its place and rules, and does the question box show a foot
only with a reason, inside the viewport near the bottom edge?

Build: `feat/branch-remove-bottom-line` working tree on `main` `7f31108`. Control (before):
`extension/` of `7f31108`, exported with `git archive 7f31108 extension | tar -x -C
lab/harness/scratch/main-7f31108`. Fixture only: Playwright's own headless Chromium 158 over the
synthetic branch page, no ChatGPT requests, no lab lock.

## Commands

| Run | Command | Result |
|---|---|---|
| Fixture QA | `node lab/harness/branch-qa.mjs` | Exit 0, 41 checks in 23 scenarios |
| Before GIF | `EXT_DIR=lab/harness/scratch/main-7f31108/extension OUT=notes/runs/2026-11-30-branch-remove-bottom-line/before.gif node lab/harness/branch-ask-gif.mjs` | Exit 0 |
| After GIF | `OUT=notes/runs/2026-11-30-branch-remove-bottom-line/after.gif node lab/harness/branch-ask-gif.mjs` | Exit 0 |
| Panel shots | `ONLY=panels SHOTS=<dir> node lab/harness/branch-qa.mjs` (here from the full run), files renamed from `<panel>-1280-light.png` | Exit 0 |

Fixture QA (the runner's one line per scenario):

```
pass question-box: 1/1 checks passed (2 s)
pass new-tab: 1/1 checks passed (4 s)
pass lines: 1/1 checks passed (30 s)
pass reply: 1/1 checks passed (10 s)
pass popup-blocked: 2/2 checks passed (5 s)
pass handover-failed: 1/1 checks passed (5 s)
pass panels: 1/1 checks passed (10 s)
pass zh: 1/1 checks passed (28 s)
...
41 checks passed
```

The GIF script's lines, before and after:

```
before                                                    after
REPORT foot "Opens in a new tab · this chat stays         REPORT foot null
  unchangedEsc close"
REPORT line "Branched from “Explain Corpus Meaning” ·     REPORT line null
  original unchanged"
REPORT gif 9.7 s, 800 px, 0.35 MB                         REPORT gif 9.7 s, 800 px, 0.32 MB
PASS gif-duration                                         PASS gif-duration
PASS gif-width                                            PASS gif-width
PASS gif-size                                             PASS gif-size
```

## Files

| File | Shows |
|---|---|
| `before.gif` | `7f31108`: select a reply's text, open the question box (foot: "Opens in a new tab · this chat stays unchanged", "Esc close"), type, Enter; the new tab's working card, then the "Branched from “Explain Corpus Meaning” · original unchanged" line over the disclaimer row. |
| `after.gif` | The same steps on this branch: the box has no foot; after the send the disclaimer row "ChatGPT can make mistakes. Check important info." shows as it is. |
| `a-after.png` | A sent question: the latest reply, the disclaimer row uncovered, the composer. |
| `a-unsure.png` | Not sent (Send held disabled): the unsure line over the disclaimer row, the question in the composer. |
| `b-after-bare.png` | The question box at rest: quote, input, send button, no foot. |
| `b-reason.png` | A blocked pop-up: the foot with the reason in red, wrapping, and "Esc close" on the right. |

Each PNG has its `evidenceShot` sidecar (`.png.json`): 1280 × 800 viewport, device scale 1, zoom 1.

## What the checks cover

- `reply`: after a send, no line of Butter's in any frame from the send to 1 s after the reply
  starts (also with an empty placeholder reply), and a click at the disclaimer's centre reaches it.
- `lines`, `zh`: the unsure line at 1280/390 px, light/dark, covering the disclaimer row; × brings
  the row back; without a disclaimer, 8 px above the composer; the user's own send, leaving the
  conversation, but not ChatGPT saving the branch, remove it.
- `question-box`, `zh`: no foot at rest; the box ends at its 10 px bottom padding under the input.
- `popup-blocked`, `handover-failed`: the foot appears with the reason (`--err`, `role="alert"`,
  whole) and "Esc close" on the right; the next Enter removes it while the box is still open.
  Near the bottom edge (the quote pushed down to leave 20 px under the bare box), the box grown by
  the foot flips above the quote, inside the viewport. The selection pill already places the held
  box every frame, so no new placement code was needed.

## Privacy

Synthetic fixture only: the chat title "Explain Corpus Meaning", its text and the conversation ids
in the sidecars' URLs are the fixture's own. No account name, real chat title or real URL appears;
both GIFs were checked frame by frame.
