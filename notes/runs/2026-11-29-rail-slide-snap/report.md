# Rail trip snaps at the end of the slide-in (#160) — 2026-11-29

Unfixed build: `origin/main` at `7f31108` (`0.1.0-alpha.23`), opened in a detached worktree.
The fixture and both live attempts loaded the extension from that build. The live runs used
Snap-readable copies, held the lab and performance locks, and kept the send guard on.

## Fixture control

Ran in the detached worktree, with `node_modules` linked from this checkout.

```sh
git worktree add --detach /tmp/butter-rail-slide-721843 origin/main
ONLY=wash xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/bookmarks-qa.mjs
```

Exit 1. Both markups printed `FAIL wash: a row jump to a paragraph washes it, starting only once the page has stopped`.
Each passed 16 of 17 checks. The failing check measured `moved: 272` in both markups, with the wash
starting 594 ms after the click on `old` and 580 ms on `live`. [Full fixture output](a-wash-main.log)

## Before recording

![The last part of the bookmark jump snaps on the synthetic fixture at one-third playback speed](before.gif)

The chat was at the top of the synthetic `live` markup. I hovered question 5's tick and clicked
its paragraph bookmark in the card, as in the first `wash` check. In the GIF, question 5 appears
as the travelling placeholder fades, then the text jumps upward abruptly and the yellow wash fills
the paragraph. I inspected the extracted GIF frames around five seconds and a contact sheet from
the full recording. The clip contains only fixture text and UI.

```sh
EXT_DIR=/tmp/butter-rail-slide-721843/extension OUT=notes/runs/2026-11-29-rail-slide-snap/before.gif \
  xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/rail-slide-gif.mjs
EXT_DIR=/tmp/butter-rail-slide-721843/extension OUT=/tmp/x.gif \
  xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/rail-slide-gif.mjs
```

Both commands exited 0 and printed `REPORT slide frames=8 largest_step=139 at=119ms`. The saved GIF
is 800 × 514 px, 9.33 s and 2,024,820 bytes. Playback was slowed to one-third speed after capturing
at normal speed. The timing and distances come from the page's animation-frame samples.
[Recording output](b-record.log) · [Rerun output](b-rerun.log) · [Frame positions](before.json)

The sampled scroll position changed from 4,610 to 4,749 px in one frame. The probe saw a direct
write to the landing offset from `ResizeObserver.<anonymous>` in `rail/jump.js:89:64`,
99.2 ms after the smooth scroll began. The next sampled frame, at 118.7 ms, was the first
to show the wash. From that sample onward the measured movement was 0 px. This supports
the issue's observer diagnosis and locates the snap before the wash. The check's `moved`
metric includes 50 ms before the wash, so its 272 px can include multiple frames. The
320 ms constant in `trip.js` applies to the chat's fade-in. Chromium chooses the duration
of the smooth scroll.

## Live control

**No live jump was measured.** Both accounts' math fixture URLs redirected outside their chats.
On lab 1, the `math12` probe timed out waiting for turns with Butter and with no extensions.
A read-only check in the no-extension browser saw the composer on a non-chat page, with zero
turns, chat scrollers and rail hosts. Lab 2 then reported the redirects explicitly for both
`math12` and `math9`, with Butter and again with no extensions. There are no per-jump distances
because the redirects occurred before a rail tick was available. Native ChatGPT has no
question rail action comparable to the bookmark or tick jump. The no-extension run verified
zero rail hosts on the page it could reach. No messages were sent and no live video was captured.

```sh
~/.local/share/chatgpt-lab/bin/lab status
bash notes/runs/2026-11-29-rail-slide-snap/adhoc/run-live.sh /tmp/butter-rail-slide-721843/extension
LAB_TARGET=2 FIXTURES=math12,math9 \
  bash notes/runs/2026-11-29-rail-slide-snap/adhoc/run-live.sh /tmp/butter-rail-slide-721843/extension
```

`lab status` showed Chromium running. The first lab 1 attempt hit `ECONNREFUSED` before CDP was
ready. After adding a readiness wait, the Butter and native attempts each exited 2 because there
were no visible turns. Lab 2 also exited 2 with both extension sets and printed
`HARNESS ERROR: no requested fixture opened with visible turns`. The settings check printed
`REPORT options put back: true` on both accounts. Lab 2 restored with exit 0. On lab 1 the
restore command returned 3 again on a fresh lock because ChatGPT redirected the home chat.
The recheck confirmed the default extensions, one tab and an empty composer. Both lab locks
and their performance locks were released.
[Lab 1 Butter](c-live.log) · [Lab 1 native](c-native.log) · [Lab 1 lock](c-lock.log) ·
[Lab 1 restore recheck](c-restore-recheck.log) · [Lab 2 Butter](lab-2/c-live.log) ·
[Lab 2 native](lab-2/c-native.log) · [Lab 2 lock](lab-2/c-lock.log) · [Lab 2 restore](lab-2/c-restore.log)

## After the fix

The same steps on the fix (this branch's `extension/`), run by the lead after the fixture control
above.

![The same bookmark jump on the fix slides all the way, then the wash starts, at one-third playback speed](after.gif)

```sh
EXT_DIR=extension OUT=notes/runs/2026-11-29-rail-slide-snap/after.gif \
  xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/rail-slide-gif.mjs
ONLY=wash,wash-header,wash-blocks,wash-at-once,wash-earlier,wash-mockup \
  xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/bookmarks-qa.mjs
```

The recording printed `REPORT slide frames=19 largest_step=78 at=82ms`. The slide ran its whole
360 px (4,389 to 4,749) over 19 frames and about 300 ms; its largest step, 78 px, is the smooth
scroll's own fastest frame, which the unfixed build also shows (4,477 to 4,555) before its snap.
No write to `scrollTop` from `rail/jump.js` came during the slide, the wash started 335 ms after
the slide began (119 ms on the unfixed build, right after the snap), and nothing moved once it
showed. [Recording output](e-record-after.log) · [Frame positions](after.json)

The harness exited 0: `wash` 17 of 17, `wash-header` 1 of 1, `wash-blocks` 7 of 7, `wash-at-once`
3 of 3 and `wash-earlier` 1 of 1, in both markups, with `moved` within the check's 2 px.
[Harness output](d-wash-fix.log)

`wash-mockup` is skipped without `BUTTER_BOOKMARKS_DOT_MOCKUP`. With #69's `1-Mockup.html`
(`gh issue artifact download 69 1 -R SimianW/butter`) it fails 3 of its 7 checks, the three
whole-frame comparisons with the mockup, in both markups, and with the same numbers on the unfixed
build and on the fix (`masked` 0.0068, 0.0066 and 0.0098 against a 0.005 limit). It compares a held
wash with still frames, so the slide-in does not reach it: it is a separate failure, older than
this fix. [On `7f31108`](a-wash-mockup-main.log) · [On the fix](d-wash-mockup-fix.log)

No live-lab run was made on the fix: the fixture chats still redirect (see Live control).

## Verification

`npm run lint` exited 0 on `7f31108` with the new recording script added. In the shared
checkout, lint exited 1 with one finding in the concurrent edit to `extension/rail/jump.js`
(502 lines, limit 500). The detached worktree was removed with exit 0.
[Isolated lint output](lint.log) · [Recording script](../../../lab/harness/rail-slide-gif.mjs)
