# Real-use test

An agent runs this test on the user's MacBook with computer use: real Chrome in a profile kept
for this test, the user's ChatGPT account and a real GPU. It looks for what the lab cannot show:
how the build feels in use. Computer use cannot do everything a reader does, so the test ends with
a short part the user does by hand ([The user's part](#the-users-part)).

## What computer use can and cannot judge

You act in steps that are seconds apart, so you cannot feel a freeze of 0.1 s or see a flash of one
frame. Do not report "smooth" from screenshots.

- **Scrolling** you do is synthetic, not the trackpad's. How a trackpad scroll feels and looks is
  in the user's part.
- **The selection pill** shows and hides with ChatGPT's own "Ask ChatGPT" button, which is gone
  before your next action lands, so you cannot click the pill. The selection itself stays: press
  the feature's shortcut on it instead. Pill clicks are in the user's part.

- **Freezes** come from a recording: before each step that asks for a capture, paste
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
- Send messages only in a chat made for this test, and at most the one message step 6 names.
- Work only in the Chrome profile named **Butter test**. Open, change and install nothing in any
  other profile: the user's own Butter is there, with their bookmarks and shortcuts, and
  removing or replacing an extension deletes its data for good.
- Change no ChatGPT setting: the account is the user's own.
- Butter fixes only the bugs it causes. When a step goes wrong, switch **Enable Butter** off in the
  popup (Paused), reload the tab, repeat the step, then switch it on and reload. Report both
  results: what also goes wrong while Paused is ChatGPT's. A fault in the rail, bookmarks or Ask in
  branch is Butter's, since Paused turns them off. Never repeat step 6's send.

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
4. The test build starts with every switch on and no bookmarks. Ask the user which of the
   popup's switches they have on in their own profile (**Question rail**, **Bookmarks**, **Ask in
   branch**, **Smoother streaming**) and set the test build's to match, or keep the defaults.
5. Open ChatGPT in a new tab, and reload any ChatGPT tab that was already open: a tab keeps the
   scripts it loaded with.
6. Record Chrome's version, the build's `version_name` from the popup and the commit from step 1.

## Steps

Run every step with the switches from set-up step 4. Where a step needs a switch that is off
(Bookmarks also needs the Question rail), switch it on for that step and off after it, and say so.

1. **Open, reload and scroll.** Open a chat of ten or more turns with long answers, reload it, then
   open another from the sidebar. Each opens at its end, with the rail filled in. Start a capture
   and scroll up and down for 30 s in several gestures. Look for a pause as a gesture starts, a
   blank or flashing area, and the view jumping.
2. **Question rail.** Hover three ticks: each card shows its question. Click three ticks, the first
   question included: the chat must end on the question clicked and stay there for 10 s. If the
   three dots show above the first tick, click them: the chat travels to the earliest question.
   Press Tab until a tick has focus, move with ↑ and ↓, and press Enter: the chat goes there.
3. **Find in page.** Pick a phrase from an answer two or three screens above the end, go back to
   the end, open Chrome's find bar from the menu bar (Edit > Find > Find…) and type it: Command+F
   with the page focused opens ChatGPT's own chat search instead. Chrome must count a match and
   show it on screen, drawn and not blank. Keep the phrase out of the report.
4. **Bookmarks.** Select text in an answer (double-click a word) and press Option+Shift+M; select
   other text and press it again. Each shows "Bookmark saved" and a dot by its question's tick. On a tick's card, click a bookmark row: the chat goes
   to the text and a wash sweeps over it. Remove one with the × on its card. The popup's
   **Bookmarks** row reads "1 saved" and a size; click **Clear** and confirm: the dots go.
5. **Ask in branch and new chat.** Select text in a reply and press Option+Shift+Q: the question
   box opens. Close it with Escape, since sending would be a second message. In a project chat, Option+Shift+O opens a new chat in
   that project; with no project in the account, press it in a plain chat and say so.
6. **A streamed answer.** In the test chat, send one message that asks for a long answer with
   formulas. While it streams, scroll up and down and type in the message box. When it finishes,
   scroll up through the whole answer at once, then again 15 s later. Take two captures, which can
   overlap, and note each one's number against what it covered: set `window.__butterFreezeSecs =
   180` before the one started as soon as the answer begins (if it still streams when the capture
   ends, start another), and `= 120` before the one started as it finishes, which covers both
   scrolls; then run `delete window.__butterFreezeSecs`. A new chat has no scroller until its first
   answer starts, and the capture needs one, so the frame right after Enter is not captured. That
   frame is ChatGPT's own and grows with the chat; this test does not measure it.
7. **The popup.** Switch **Enable Butter** off: the status reads "Paused. ChatGPT runs as is." and
   the rail goes; on again, it comes back. Switch each of the four switches off and on: the rail
   goes and comes back, and with the Question rail off the Bookmarks row reads "Needs the question
   rail". Press Option+Shift+B once in a chat: a bug file downloads and
   the popup's dev card counts it.
8. **This release's changes.** Try each bullet under `## [Unreleased]` in `CHANGELOG.md` once, as
   a reader would meet it.

## The user's part

When steps 1 to 8 are done, stop and ask the user to do these by hand in the Butter test profile,
in a long chat, and to tell you what they saw. Add their answers to the report as step 9.

1. Select text in an answer and click the pill's **Bookmark selection** cell: "Bookmark saved" shows
   and a dot appears by the question's tick. Remove it with the × on its card.
2. Select text and click the pill's **Ask in branch** cell: the question box opens. Close it with
   Escape.
3. Switch **Ask in branch** off in the popup and select text: the pill shows only the bookmark
   cell. Switch it on again.
4. Scroll up and down with the trackpad for 30 s: no pause as a gesture starts, no blank or
   flashing area, no jump.

## Report

One line per step: passed, or what went wrong, with the recording's file name, the capture's
numbers for that moment (frame length, whether a turn was coming into the page, whose script it
was) and the Paused result, then step 9, the user's part, in their words. End with the build,
Chrome's version and the switches used. Leave the test build in the Butter test profile; the next
test replaces it.
