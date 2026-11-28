# Real-use test

The test a release waits for ([releasing.md](releasing.md)). An agent runs it on the user's
MacBook with computer use: real Chrome, the user's ChatGPT account, the real trackpad path and a
real GPU. It looks for what the lab cannot show: how the build feels in use.

## What computer use can and cannot judge

You act in steps that are seconds apart, so you cannot feel a freeze of 0.1 s or see a flash of one
frame. Do not report "smooth" from screenshots.

- **Freezes** come from a recording: before each scroll step, paste
  [capture-scroll-freeze.js](../../notes/diagnostics/capture-scroll-freeze.js)
  into the DevTools Console and keep its JSON. In the dev build, also press the bug-file shortcut
  (Option+Shift+B) right after anything that looks wrong.
- **Flashes and jumps** come from a screen recording of the step (macOS screen recording), which
  you then read frame by frame.
- **Wrong places and wrong states** (the chat lands on another question, a control is missing or
  does nothing) you judge directly from the screen.

## Rules

- Chat text is private: never copy, quote or save it. Screenshots and recordings stay on the
  MacBook; the report holds times, counts and what you saw, in your own words.
- Send messages only in a chat made for this test, and at most the one message step 4 names.
- Change no ChatGPT setting. Put Butter's settings back as you found them.

## Set-up

1. In the repo on the MacBook: `git fetch`, check out the commit the user was given, and run
   `python3 scripts/package.py --dev`.
2. In `chrome://extensions`, note the installed Butter's version and settings, remove it, and load
   the unzipped `butter/` folder unpacked.
3. Record Chrome's version, the build's `version_name` from the popup, and which Butter switches
   are on.

## Steps

Run every step with the settings the user normally has, then steps 1 and 2 again with Smoother
scrolling switched the other way.

1. **Scroll a long chat.** Open a chat of ten or more turns with long answers. Scroll up with the
   trackpad for 30 s in several separate gestures, then back down. Look for a pause as a gesture
   starts, a blank or flashing area, and the view jumping.
2. **Scrollbar and rail.** Drag the scrollbar thumb to three places and let go; click three rail
   ticks, including the first question. The chat must end on the question shown or clicked, and
   stay there for 10 s.
3. **Open and reload.** Reload the chat, then open another long chat from the sidebar. Each opens
   at its end, with the rail filled in.
4. **A streamed answer.** In the test chat, send one message that asks for a long answer with
   formulas. While it streams, scroll up and down and type in the message box. When it finishes,
   scroll up through the whole answer at once, then again 15 s later.
5. **This release's changes.** Try each bullet under `## [Unreleased]` in `CHANGELOG.md` once, as
   a reader would meet it.
6. **Everything else once.** Ask in branch, both shortcuts, a bookmark added and removed, and both
   popup pages.

## Report

One line per step: passed, or what went wrong, with the recording's file name and the capture's
numbers for that moment (frame length, whether a turn was coming into the page, whose script it
was). End with the build, Chrome's version and the settings used. Then reinstall the Butter that
was there before, with its settings.
