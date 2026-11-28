# Real-use test

The test a release waits for ([releasing.md](releasing.md)). An agent runs it on the user's
MacBook with computer use: real Chrome, the user's ChatGPT account, the real trackpad path and a
real GPU. It looks for what the lab cannot show: how the build feels in use.

## What computer use can and cannot judge

You act in steps that are seconds apart, so you cannot feel a freeze of 0.1 s or see a flash of one
frame. Do not report "smooth" from screenshots.

- **Freezes** come from a recording: before each scroll step, paste
  [capture-scroll-freeze.js](../../notes/diagnostics/capture-scroll-freeze.js)
  into the DevTools Console and keep its JSON. It records for 60 s; a step that takes longer
  starts another. Also press the bug-file shortcut (Option+Shift+B) right after anything that
  looks wrong.
- **Flashes and jumps** come from a screen recording of the step (macOS screen recording), which
  you then read frame by frame.
- **Wrong places and wrong states** (the chat lands on another question, a control is missing or
  does nothing) you judge directly from the screen.

## Rules

- Chat text is private: never copy, quote or save it. Screenshots and recordings stay on the
  MacBook; the report holds times, counts and what you saw, in your own words.
- Send messages only in a chat made for this test, and at most the one message step 4 names.
- Change no ChatGPT setting, and nothing in the installed Butter but its on/off switch in
  `chrome://extensions`.

## Set-up

1. In the repo on the MacBook: `git fetch`, check out the commit the user was given, and run
   `python3 scripts/package.py --dev`.
2. Open the installed Butter's popup and note which switches are on, on both of its pages. Then,
   in `chrome://extensions`, switch the installed Butter off. Never remove it: removing an
   extension deletes its data, here the user's bookmarks and saved layouts, and nothing brings
   them back.
3. Load the unzipped `butter/` folder unpacked. The test build has its own empty storage (no
   bookmarks, no saved layouts, default switches): set its switches to the ones noted in step 2.
4. Record Chrome's version and the build's `version_name` from the popup.

## Steps

Run every step with the settings the user normally has, then steps 1 and 2 again with Smoother
scrolling switched the other way. Where a step needs a switch the user has off (the question rail
in step 2, Bookmarks in step 6), switch it on in the test build for that step and off again
after it, and say so in the report.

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
   scroll up through the whole answer at once, then again 15 s later. Take two captures: one
   started before you send, and one started as the answer finishes, with
   `window.__butterFreezeSecs = 120` set first so that it covers both scrolls.
5. **This release's changes.** Try each bullet under `## [Unreleased]` in `CHANGELOG.md` once, as
   a reader would meet it.
6. **Everything else once.** The three shortcuts: bookmark (Option+Shift+M), Ask in branch
   (Option+Shift+Q) and new chat (Option+Shift+O). For Ask in branch, select text in a reply, open
   the question box and close it with Escape: sending from it would be a second message. Then a
   bookmark added and removed, and both popup pages.

## Report

One line per step: passed, or what went wrong, with the recording's file name and the capture's
numbers for that moment (frame length, whether a turn was coming into the page, whose script it
was). End with the build, Chrome's version and the settings used. Then remove the test build and
switch the installed Butter back on.
