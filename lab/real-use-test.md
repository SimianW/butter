# Real-use test

An agent runs this test on the user's MacBook with computer use: real Chrome in a profile kept
for this test, the user's ChatGPT account, the real trackpad path and a real GPU. It looks for what
the lab cannot show: how the build feels in use.

## What computer use can and cannot judge

You act in steps that are seconds apart, so you cannot feel a freeze of 0.1 s or see a flash of one
frame. Do not report "smooth" from screenshots.

- **Freezes** come from a recording: before each scroll step, paste
  [capture-scroll-freeze.js](../docs/diagnostics/capture-scroll-freeze.js)
  into the DevTools Console and keep its JSON. It records for 60 s; a step that takes longer
  starts another. Each capture prints its number when it starts and its JSON on its own Console
  line when it ends: take each JSON from its Console line (the clipboard holds only the last
  capture to end). In a new profile the Console refuses the first paste until you type
  `allow pasting`, as its warning says. Also press the bug-file shortcut (Option+Shift+B) right after anything that
  looks wrong.
- **Flashes and jumps** come from a screen recording of the step (macOS screen recording), which
  you then read frame by frame.
- **Wrong places and wrong states** (the chat lands on another question, a control is missing or
  does nothing) you judge directly from the screen.

## Rules

- Chat text is private: never copy, quote or save it. Screenshots and recordings stay on the
  MacBook; the report holds times, counts and what you saw, in your own words.
- Send messages only in a chat made for this test, and at most the one message step 4 names.
- Work only in the Chrome profile named **Butter test**. Open, change and install nothing in any
  other profile: the user's own Butter is there, with their bookmarks, saved layouts and
  shortcuts, and removing or replacing an extension deletes its data for good.
- Change no ChatGPT setting: the account is the user's own.

## Set-up

1. In the repo on the MacBook, build from a clean copy of the commit: the user's checkout may hold
   uncommitted changes, which `git checkout` carries over and `package.py` would pack. Run this as
   one shell command, with `<sha>` the commit the user was given and `<folder>` a new, empty
   folder: `$dir` does not carry over to a later command, and `git -C ""` or `cd ""` would
   silently use the user's checkout.

   ```sh
   git fetch && dir=$(mktemp -d) && git worktree add --detach "$dir" <sha> &&
     (cd "$dir" && python3 scripts/package.py --dev) && git -C "$dir" rev-parse HEAD &&
     unzip -q "$dir"/dist/butter-*.zip -d <folder> && git worktree remove "$dir"
   ```

   Note the commit it printed.
2. Open Chrome's **Butter test** profile. If there is none, or ChatGPT is not signed in there,
   stop and ask the user: they make the profile and sign in once. Never type their credentials.
3. In that profile's `chrome://extensions`, turn on Developer mode if it is off, remove the
   Butter left from the last test if there is one (in this profile it holds test data only), and
   load the unzipped `butter/` folder unpacked. In
   `chrome://extensions/shortcuts`, check that its four commands have their keys (Option+Shift+M,
   Q, O and B) and set any that is empty.
4. The test build starts with default switches and no bookmarks or saved layouts. Ask the user
   which Butter switches they have on (they read them from both pages of Butter's popup in their
   own profile)
   and set the test build's to match; if they say to use the defaults, keep them.
5. Open ChatGPT in a new tab, and reload any ChatGPT tab that was already open: a tab keeps the
   scripts it loaded with.
6. Record Chrome's version, the build's `version_name` from the popup and the commit from step 1.

## Steps

Run every step with the switches from set-up step 4, then steps 1 and 2 again with Smoother
scrolling switched the other way. Where a step needs a switch that is off (the question rail in
steps 2, 3 and 6; Bookmarks and Ask in branch in step 6), switch it on for that step and off again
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
   scroll up through the whole answer at once, then again 15 s later. Take two captures, which can
   overlap, and note each one's number against what it covered. Set each one's length first:
   `window.__butterFreezeSecs = 180` for the one started just before you send (if the answer
   still streams when it ends, start another), and `= 120` for the one started as the answer
   finishes, which covers both scrolls. After the step, run `delete window.__butterFreezeSecs`.
5. **This release's changes.** Try each bullet under `## [Unreleased]` in `CHANGELOG.md` once, as
   a reader would meet it.
6. **Everything else once.** The three shortcuts: bookmark (Option+Shift+M), Ask in branch
   (Option+Shift+Q) and new chat (Option+Shift+O). For Ask in branch, select text in a reply, open
   the question box and close it with Escape: sending from it would be a second message. Then a
   bookmark added and removed, and both popup pages.

## Report

One line per step: passed, or what went wrong, with the recording's file name and the capture's
numbers for that moment (frame length, whether a turn was coming into the page, whose script it
was). End with the build, Chrome's version and the switches used. Leave the test build in the
Butter test profile; the next test replaces it.
