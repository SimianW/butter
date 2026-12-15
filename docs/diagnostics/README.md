# Capture a failing seek preview

Each snippet's header says what it records and keeps out; the dev build's recorder, sources and
allowlist (`extension/dev/`) say what a bug file holds. This page holds when to use which, and how
to read what comes back.

Every snippet runs the same way: open Chrome DevTools on the affected ChatGPT tab (macOS:
Command–Option–J), select **Console**, keep the JavaScript context on **top** (the ChatGPT page,
not an extension's isolated context), paste the whole file and press Enter. If the Console refuses
the paste, type `allow pasting` first, as its warning says. Paste the clipboard JSON into a local
file or your reply; share only that JSON, not a full console export or screenshot.

## A seek preview shows the wrong place

Use [capture-press-decision.js](capture-press-decision.js) on a build with the press-decision
hook. Open the affected chat, scroll through the answer, **press and drag the scrollbar slightly,
then release it once**, then run it. A `render: null` means the candidate never rendered a
preview: drag slightly while holding the thumb. The capture is a past decision, so its geometry
can differ from the live page after release.

## Formulas look unrendered

Use [capture-math-pending.js](capture-math-pending.js). Zero formulas without `.katex` means
page-level math readiness is not the cause.

## Scrolling freezes for a moment

Use [capture-scroll-freeze.js](capture-scroll-freeze.js) on the tab where scrolling freezes or
flashes, and scroll as usual for its 60 s. Each capture has a number, printed with its messages
and kept in the JSON, so captures that overlap stay apart. It prints its JSON on its own Console
line every time and also copies it to the clipboard as a shortcut; a later capture's copy
replaces it, so take the JSON from the Console line. For a comparison, reload with Butter's main
switch off and capture again. It was checked on a synthetic page in headless Chromium, not yet on
a live ChatGPT page.

## Bug files from the dev build

The dev build saves what the press-decision and pending-math snippets report, the turn order and
the seek preview's active turn, plus the last 30 s of seek, press and preview decisions and of rail
jumps, as one JSON file per bug, so a dev-build tester does not paste those snippets. The
scroll-freeze capture is the exception: the bug file holds no long frames yet (#192). The snippets
stay for store builds.

To install it: unzip the `python3 scripts/package.py --dev` zip, turn on Developer mode in
`chrome://extensions`, remove any other Butter install, and load the unzipped `butter/` folder
unpacked. On Windows and Linux, set its shortcut in `chrome://extensions/shortcuts` (see
[releasing.md](../releasing.md#dev-build)).

Reading a file: with no conversation event, every recorded event belongs to the active
conversation. At a fractional device pixel ratio, compare the measured bar heights even when
`scaleY` matches. The rail trace's layout reads are mostly ones the jump makes anyway.

Its caps and cost were measured in [the full-snapshot run](https://github.com/SimianW/butter/blob/b32cdf2985fe6f09f000fd8942aaa0ad8bc78b38/notes/runs/2026-11-08-full-snapshot-44/report.md);
the event caps assume one scroll event per frame at 120 Hz (about 3,700 events in 30 s, about
690 KB at the largest event size). The 1.4 MB file cap keeps the download's `data:` URL under
Chrome's 2 MiB URL limit: the tested Chromium saved larger ones, but other Chrome versions may
enforce it.
