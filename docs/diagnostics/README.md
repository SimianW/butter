# Capture a failing seek preview

Each snippet's header says what it records and keeps out; the dev build's recorder, sources and
allowlist (`extension/dev/`) say what a bug file holds. This page holds when to use which, and how
to read what comes back.

Every snippet runs the same way: open Chrome DevTools on the affected ChatGPT tab (macOS:
Command–Option–J), select **Console**, keep the JavaScript context on **top** (the ChatGPT page,
not an extension's isolated context), paste the whole file and press Enter. If the Console refuses
the paste, type `allow pasting` first, as its warning says. Paste the clipboard JSON into a local
file or your reply; share only that JSON, not a full console export or screenshot.

Use [capture-preview-record.js](capture-preview-record.js) **before reloading, clearing saved
layouts, or changing Butter settings**. With no preview active it arms: within two minutes, drag
the scrollbar thumb until the bad box appears and **keep holding it still for at least one
second**. Each of its two storage requests can take up to ten seconds. A capture arms once; paste
the snippet again for another attempt. If a viewport straddles two answers, set `TURN_INDEX` at
its top to the answer with the bad box (zero-based: rail question 3 is 2). Do not enable layout
storage just for this capture.

Reading it: `source: restored` means hydrated from storage, not that the recorder's private
remount set holds the element. The `preview` items may include neighbouring answers. DOM rect
reads can force layout of skipped blocks, so the DOM sizes are a fresh observation, not proof of
what the recorder saw earlier. Lab validation and commands:
[run report](https://github.com/SimianW/butter/blob/b32cdf2985fe6f09f000fd8942aaa0ad8bc78b38/notes/runs/2026-11-05-preview-record-capture/report.md).

## A viewed answer still says unseen

Use [capture-record-readiness.js](capture-record-readiness.js) **while not seeking**, before
reloading or changing settings. On the affected Mac, let scrolling stop briefly, run it once,
scroll through the whole answer, wait about a second, and run it again. Then hold the scrollbar
to check the notice. If it persists, take the preview capture above too: the readiness report
describes the current cache, while the seek model is frozen when the scrollbar is pressed.

Its `recordValidation` reruns validation on the accepted record's geometry, so it cannot
reconstruct a rejected snapshot. An attempt interrupted by a mutation or skip does not replace the
recorder's previous outcome.

## Readiness says layout true, but pressing still shows unseen

Use [capture-press-decision.js](capture-press-decision.js) on a build with the press-decision
hook. Open the affected chat, scroll through the answer, **press and drag the scrollbar slightly,
then release it once**, then run it. Share it with the readiness capture taken just before
pressing, and do not reload or clear layouts between the two. A `render: null` means the candidate
never rendered a preview: drag slightly while holding the thumb. The capture is a past decision,
so its geometry can differ from the live page after release.

## Readiness says `math-pending`

Use [capture-math-pending.js](capture-math-pending.js). Zero formulas without `.katex` means
page-level math readiness is not the cause. Up to `0.1.0-alpha.13+unseen-notice.8`, the recorder
also reported `math-pending` for a long answer whose skipped display-math blocks had no geometry
measured while on screen; from `+unseen-notice.9` such blocks get a flagged formula estimate
instead (see the [run report](https://github.com/SimianW/butter/blob/b32cdf2985fe6f09f000fd8942aaa0ad8bc78b38/notes/runs/2026-11-06-math-pending-long-answer/report.md)).

## Scrolling freezes for a moment

Use [capture-scroll-freeze.js](capture-scroll-freeze.js) on the tab where scrolling freezes or
flashes, and scroll as usual for its 60 s. Each capture has a number, printed with its messages
and kept in the JSON, so captures that overlap stay apart. It prints its JSON on its own Console
line every time and also copies it to the clipboard as a shortcut; a later capture's copy
replaces it, so take the JSON from the Console line. For a comparison, reload with Butter's main
switch off and capture again. It was checked on a synthetic page in headless Chromium, not yet on
a live ChatGPT page.

## Bug files from the dev build

The dev build saves what the first four snippets report, except the saved layout variants
(`persisted`), plus the last 30 s of seek, press and preview decisions and of rail jumps, as one
JSON file per bug, so a dev-build tester does not paste those four. The scroll-freeze capture is
the exception: the bug file holds no long frames yet (#192). The snippets stay for store builds.
Use [capture-preview-record.js](capture-preview-record.js) when the saved variants themselves are
needed.

To install it: unzip the `python3 scripts/package.py --dev` zip, turn on Developer mode in
`chrome://extensions`, remove any other Butter install, and load the unzipped `butter/` folder
unpacked. On Windows and Linux, set its shortcut in `chrome://extensions/shortcuts` (see
[releasing.md](../agents/releasing.md#dev-build)).

Reading a file: with no conversation event, every recorded event belongs to the active
conversation. At a fractional device pixel ratio, compare the measured bar heights even when
`scaleY` matches. The rail trace's layout reads are mostly ones the jump makes anyway.

Its caps and cost were measured in [the full-snapshot run](https://github.com/SimianW/butter/blob/b32cdf2985fe6f09f000fd8942aaa0ad8bc78b38/notes/runs/2026-11-08-full-snapshot-44/report.md);
the event caps assume one scroll event per frame at 120 Hz (about 3,700 events in 30 s, about
690 KB at the largest event size). The 1.4 MB file cap keeps the download's `data:` URL under
Chrome's 2 MiB URL limit: the tested Chromium saved larger ones, but other Chrome versions may
enforce it.
