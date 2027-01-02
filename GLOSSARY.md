# Butter

Butter is a Chrome extension that adds a question rail, bookmarks, the selection pill and keyboard
commands to ChatGPT, and makes long answers stream with less page lag. `_Where_` paths are relative
to `extension/` unless they begin with `docs/`; the header comments of the files they name describe
the behaviour behind each term.

## Conversation

**Conversation**:
One ChatGPT chat, identified by its `/c/<id>`; its messages and bookmarks are kept per
conversation.
_Avoid_: chat thread, session
_Where_: `rail/conversations.js`

**Message**:
One user or assistant record with its own id.
_Where_: `rail/rail.js`, `bookmarks/model.js`

**Question**:
A visible user message, the unit the rail counts: one question, one tick.
_Avoid_: prompt
_Where_: `rail/rail.js`, `history/conversation-main.js`

**Turn**:
ChatGPT's on-page block of one question and its answer, keyed by the question's id (the turn key).
_Avoid_: message, row
_Where_: `rail/turns.js`

**Mounted**:
A turn that exists in the page now; ChatGPT keeps only about five mounted and unmounts the rest.
_Avoid_: loaded (that means fetched; see Earlier)
_Where_: `rail/turns.js`

**Hidden chat**:
A conversation opened earlier in the same tab that ChatGPT keeps as an invisible copy and can show
again without remounting.
_Where_: `rail/turns.js`

**Side chat**:
ChatGPT's second chat in a panel beside the chat, opened with "Ask in side chat". It is a
conversation of its own, which the URL never names; it has its own rail, without bookmarks.
_Avoid_: branch, side panel
_Where_: `rail/turns.js`, `rail/rail.js`

**Earlier**:
History ChatGPT has not fetched yet, loaded page by page as you scroll up or click the three dots;
also the bookmark group (`EARLIER`) shown beside those dots.
_Avoid_: older history, unloaded messages
_Where_: `history/conversation-main.js`, `bookmarks/model.js`

**Project page**:
A ChatGPT project's own page, `/g/g-p-<id>/project` (or with the project's slug after the id); with
no turns it is the new chat inside that project, its composer labelled "New chat in <project>".
_Where_: `new-chat/logic.js`

**Project chat**:
A saved conversation that belongs to a project, under `/g/g-p-<id>/c/<id>`.
_Avoid_: project conversation
_Where_: `new-chat/logic.js`

**Work mode**:
ChatGPT's mode whose composer's form has `data-composer-placement` without `data-chatgpt-composer`,
or whose composer is labelled "Work with ChatGPT"; the new chat command does nothing there.
Bookmarks and the pill work there as in any chat.
_Where_: `page/reader.js` (`workMode`), `new-chat/logic.js`

**Answer root**:
The element whose children are an answer's blocks: the markdown root, or the nested Dil response
root in ChatGPT's Dil renderer; the wrappers around it are not blocks.
_Where_: `page/reader.js`

**Page reader**:
How Butter reads ChatGPT's answer structure, under a contract tested against hand-written pages.
_Where_: `page/reader.js`, `test/fixtures/page/`

**Paused**:
Butter's main switch off: every feature stops, though the fetch wrapper stays installed.
_Avoid_: disabled
_Where_: `popup/popup.js`

**Partly working**:
The popup's master state (`partial`) in a connected chat where a switched-on feature has failed. Smoother
streaming never counts, as it is best effort. Only the working state drips.
_Where_: `shared/status.js` (`masterState`, `brokenGroups`), `popup/popup.js`

**Shortcuts strip**:
The popup's line with Butter's keys as Chrome has them, above the footer; hidden while a row is faulted or
where it does not fit.
_Where_: `popup/popup.js`

**Storage row**:
A popup row whose second line says what a store holds, then its Clear: Bookmarks ("12 saved, about
7 KB"), on the main page.
_Avoid_: storage line, usage bar (the separate line and bar it replaced)
_Where_: `popup/popup.js`, `popup/model.js`

**Clear**:
A storage row's text button that empties its whole store, every account, after asking with the count
("Clear 12 bookmarks?").
_Avoid_: reset, delete all
_Where_: `popup/popup.js`, `bookmarks/worker.js`

## Streaming

**Container rule**:
Smoother streaming's CSS rule that turns the size container around the whole thread into a plain
box (`container-type: normal`), so a streamed update no longer restyles the whole conversation.
_Where_: `stream/containment.css`

**Stream throttle**:
Smoother streaming's wrapper around `requestAnimationFrame` that lets ChatGPT's stream smoother
publish at most once per 250 ms; any other callback, or a smoother it does not match, passes
untouched.
_Where_: `stream/throttle-main.js`

## History rail

**Rail**:
The column of ticks at the chat's right edge, one per question, drawn in the rail frame.
_Avoid_: minimap, scrollbar
_Where_: `rail/rail.js`, `rail/view.js`, `docs/history-rail.md`

**Page half**:
The part of the rail that has to be in ChatGPT's page: the conversations, the turn tracker, the jump
and the trip, and handing the bookmarks over. It tells the view the facts that changed.
_Avoid_: content side, host (the element)
_Where_: `rail/rail.js`, `rail/link.js`

**View**:
Everything the reader sees and touches of the rail (ticks, wave, three dots, dots, card, focus),
with a rail presentation model of its own. It runs in the rail frame, which draws, and in the page
as the keyboard rail; each tells the page half what the reader asked for (its intents).
_Avoid_: frame half, UI
_Where_: `rail/view.js`

**Rail frame**:
The transparent frame of the extension over the chat's right edge in which the view draws the ticks, the
wave and the plain card, in the extension's own process, so that they keep moving while ChatGPT blocks the
page. It never takes the pointer or the focus; the pointer sheet and the keyboard rail do that for it.
_Avoid_: iframe alone, overlay
_Where_: `rail/frame.html`, `rail/frames.js`

**Pointer sheet**:
An empty frame exactly over the rail that takes the pointer for the rail frame during a jump. All around it
the pointer is the chat's.
_Avoid_: hit area, second frame
_Where_: `rail/sheet.js`

**Keyboard rail**:
The view in ChatGPT's page: its ticks hold the focus, take the keys and, but for a jump, the pointer, and
carry the names screen readers read. They are unseen while the rail frame draws, which shows their focus;
before that, and without frames, they are the rail the reader sees. The card that lists bookmarks is always
this one's, seen.
_Avoid_: fallback, shadow copy
_Where_: `rail/view.js`, `rail/keys.js`

**Pointer owner**:
Who has the pointer over the rail: the pointer sheet during a jump, from its click until the page is calm after
the landing and no press is held, while the focus is on a rail stop; the keyboard rail at all other times. A
click counts once, also when its press goes to one and its release to the other.
_Avoid_: key guard, lock
_Where_: `rail/owner.js`, `rail/pointer.js`

**Rail presentation model**:
What the rail shows, worked out with no DOM, timers or frames: the conversation's questions and each
tick's identity, the rail's geometry, the hover wave, which ticks are lit, the card and the dots.
_Avoid_: rail state, view model
_Where_: `rail/model.js`, `rail/conversations.js`, `rail/wave.js`, `rail/grid.js`, `rail/window.js`, `rail/card-state.js`

**Turn tracker**:
What the rail knows of ChatGPT's turns on the page: the visible scroller (following a hidden chat
shown again), the turns mounted in it, which show in the lit band, where each question's turn was
last seen and where an unmounted one should be, and the user's own scrolling (wheel, touch, the
scrollbar, a middle-button press, scroll keys), which stops a jump.
_Avoid_: turn cache, DOM tracker
_Where_: `rail/turns.js`

**Tick**:
One question's line on the rail; it lengthens for the question being read and swells in a wave
under the pointer.
_Avoid_: bar, mark
_Where_: `rail/model.js`, `rail/view.js`

**Window** (of the rail):
The part of a long rail's ticks that shows, once more than fit at 6 px apart. It follows the lit ticks, and the
wheel and the keyboard move it; the page's view says where it goes and the rail frame's shows the same. An end
that hides ticks fades, and a count there says how many.
_Avoid_: viewport, scroller (the chat's)
_Where_: `rail/window.js`, `rail/keys.js`, `rail/pointer.js`

**Hover wave**:
The ticks around the pointer, or around the stop with the keyboard's ring, swelling and easing back,
each tick's progress kept with its question and stepped frame by frame; frames run only while some
tick or the window still moves.
_Avoid_: animation
_Where_: `rail/wave.js`, `rail/model.js`

**Device-pixel nudge**:
How far, at most half a device pixel, a tick's resting line moves in layout so that its top falls
where Chrome draws it as many device rows thick as every other tick (#115).
_Avoid_: snap, offset
_Where_: `rail/grid.js`, `rail/model.js`

**Three dots**:
The rail's control above the first tick that stands for earlier history; clicking it loads earlier
pages.
_Avoid_: ellipsis, load-more
_Where_: `rail/model.js`, `rail/view.js`

**Card**:
The panel a tick or the three dots shows on hover or focus: the question's meta line and text, plus
a row per bookmark when it holds any.
_Avoid_: tooltip, popover
_Where_: `rail/card-state.js`, `rail/card.js`

**Stop**:
What the pointer or the keyboard can be on in the rail: a tick or the three dots. The whole rail is one Tab
stop, which comes to the current question: the lit one nearest the top of the view.
_Where_: `rail/keys.js`, `rail/card-state.js`

**Lit band**:
The reading region between the header and the composer; the questions showing in it get lit
ticks, excluding small tails behind the header or composer.
_Avoid_: viewport, visible range
_Where_: `rail/turns.js`, `rail/model.js`

**Jump**:
Moving the chat to a question or bookmark from the rail; it plays as a glide or a trip.
_Avoid_: navigation, scroll-to
_Where_: `rail/jump.js`

**Glide**:
A jump to a nearby mounted question: a plain smooth scroll.
_Where_: `rail/jump.js`

**Trip**:
How a far jump looks: the chat fades out, the clicked question comes in at once (the drawn question),
and the chat fades in under it when ChatGPT has rendered the target. For the three dots, placeholder
lines stream past until their pages have loaded.
_Avoid_: animation, flight
_Where_: `rail/trip.js`, `rail/jump.js`

**Drawn question**:
The clicked question as Butter draws it during a trip, in the look of a real question bubble on the
page and where the real one will be; if that was a wrong guess (near the chat's end), it moves over the
real one before the chat fades in. It goes when the real one is there, or as soon as what it copies changes. None is drawn for a question with a file or an image, nor for a jump to a bookmark's
text.
_Avoid_: ghost, clone, placeholder (the three dots' lines)
_Where_: `rail/trip.js`, `rail/look.js`

**Landing**:
Where a jump stops: the question's bubble, or a bookmark's text, 64 px below the chat's top, or as near as
the chat goes. A date ChatGPT shows above the bubble doesn't count; a picture or a file does.
_Avoid_: arrival (that is the chat fading in)
_Where_: `rail/landing.js`

**Coasting**:
The chat still moving by a scroll from before the click (a trackpad's momentum). It does not stop a jump, as
the reader's own new scroll does.
_Avoid_: inertia, kinetic scroll
_Where_: `rail/turns.js`

**Stand-in rows**:
The four grey lines, a light sweeping over them, that stand where an answer will be during a trip. They
come 0.3 s after the click and go as the chat fades in.
_Avoid_: skeleton, placeholder (the three dots' lines)
_Where_: `rail/rows.js`

**Journey**:
A far jump's bookkeeping behind the trip: its deadline and readiness, carried over when a new click
takes the trip over.
_Where_: `rail/jump.js`

**Readiness waits**:
What a far jump waits for once its target has mounted, with the chat still hidden: ChatGPT's next
earlier page near the top, typeset formulas, frames at a normal pace, and the target's top staying
still.
_Avoid_: settle (that is after arrival)
_Where_: `rail/readiness.js`, `rail/jump.js`

**Pinned**:
The clicked question staying current and aligned after a jump until you scroll yourself.
_Avoid_: locked, sticky
_Where_: `rail/model.js`, `rail/jump.js`

**Journey status**:
What a jump tells the rail presentation model while it runs: whether it is travelling (only its
target lit) or pinned, the question it opens, the busy tick and the bookmark an earlier trip loads
pages for.
_Where_: `rail/jump.js`, `rail/model.js`

**Rail trace**:
The dev build's record of each jump in a bug file: its start and path, every mount try, the
readiness waits, what cancelled it and its outcome, plus the rail's state and tick boxes in the
snapshot.
_Where_: `dev/rail-trace.js`, `rail/rail.js`, `rail/jump.js`

**End pin**:
ChatGPT's own state in which it keeps the chat at its end as the transcript grows; Butter cannot
read it, and it is not the rail's **pinned**.
_Avoid_: pinned (that is the rail's), follow mode
_Where_: `shared/leave-gesture.js`, `test/helpers/chatgpt-end-pin.mjs`

**End pull**:
ChatGPT's scroll back to the chat's end while the end pin is set and the transcript grows (an
answer streams, or a turn that mounted replaces its estimated height).
_Avoid_: snap back, reset
_Where_: `test/helpers/chatgpt-end-pin.mjs`

**Leave gesture**:
What Butter shows ChatGPT so that ChatGPT clears its end pin: the scrollbar gesture ChatGPT's own
scroll code takes for the reader scrolling away from the end.
_Where_: `shared/leave-gesture.js`, `rail/jump.js`

## Bookmarks

**Bookmark**:
A saved passage of an answer, stored as its anchor plus a short excerpt.
_Avoid_: highlight, note, favourite
_Where_: `bookmarks/model.js`

**Paragraph**:
A bookmark's unit of position (`para`): a top-level block of the answer, with each item of a
top-level list counted as its own paragraph.
_Where_: `page/reader.js`

**Anchor**:
Where a bookmark points: its message, paragraph and UTF-16 start and end within that paragraph.
_Where_: `bookmarks/model.js`

**Excerpt**:
The bookmarked text as stored: its first three rendered lines, at most 240 characters.
_Avoid_: snippet, quote
_Where_: `bookmarks/model.js`

**Stale**:
A bookmark whose answer changed, so its paragraph no longer holds its first line; an unmounted
answer keeps the state last seen in the tab.
_Avoid_: broken, orphaned, missing
_Where_: `bookmarks/model.js`

**Dot**:
The mark beside a tick (or the three dots) that holds bookmarks: one per question however many it
holds, hollow when all are stale.
_Avoid_: badge, indicator, margin dot (the one in the answer)
_Where_: `rail/model.js`, `rail/view.js`

**Bookmarks switch**:
The Bookmarks row on the popup's main page (the `bookmark` key, group `bookmarks`), on unless
switched off.
_Avoid_: bookmark toggle
_Where_: `shared/status.js` (`bookmarksOn`), `popup/popup.js`

**Bookmark session**:
A tab's bookmarks over time: the account and conversation in view, the list read from the store,
raw ids behind hashed ones, staleness last seen, fresh dots, and create, remove and their Undo.
_Avoid_: bookmark manager, bookmark state
_Where_: `bookmarks/session.js`

**Items revision**:
The number the rail gives each new list of a conversation's items (`rev`), from one counter for the
tab.
_Avoid_: version (a ChatGPT answer's word), generation
_Where_: `rail/conversations.js`, `rail/model.js`, `bookmarks/session.js`

**Mark**:
A question's bookmarks as the rail receives them: the group behind one dot, with its stale flag and
its land, landed, marker and remove actions.
_Avoid_: bookmark (one saved passage)
_Where_: `bookmarks/session.js`

**Fresh**:
A bookmark just made in this tab, or just moved from the three dots to its question's tick; its dot
grows in.
_Where_: `bookmarks/session.js`

**Marker**:
The light butter fill a bookmark's text keeps for as long as the bookmark exists. It covers text only,
in a code block the code and in a table the cells' text, and fills a formula whole. A bookmark that
spans gets a margin dot instead.
_Avoid_: highlight (CSS's name for how it is drawn), mark (a question's bookmarks as the rail
receives them)
_Where_: `bookmarks/marker.js`, `bookmarks/paragraph.js`

**Spans**:
Said of a bookmark whose selection ended in a later paragraph than it started in. Its anchor covers
only the first one's part.
_Where_: `bookmarks/model.js`

**Margin dot**:
The marker of a bookmark that spans: one 6 px dot in the answer's margin, beside the first line of the
paragraph the bookmark starts in, however many start there. It flashes once, a ring round it, when a
jump to such a bookmark stops.
_Avoid_: dot alone (the rail's, beside a tick), bullet (ChatGPT's own, in a list)
_Where_: `bookmarks/marker.js`, `bookmarks/marker.css`

## Selection

**Pill**:
Butter's toolbar after ChatGPT's whole selection toolbar ("Ask ChatGPT" and any buttons beside it,
such as "Ask in side chat" and "Comment") when you select answer text.
_Avoid_: toolbar, popover
_Where_: `selection/pill.js`

**Cell**:
One feature's button in the pill; today only Bookmark.
_Where_: `selection/pill.js`

**Command**:
One of Butter's keys as Chrome knows it (`bookmark`, Alt+Shift+M; `new-chat`, Alt+Shift+O),
rebindable or removable in Chrome's shortcut settings; the worker relays a press to the tab it was
pressed in.
_Avoid_: hotkey
_Where_: `commands/keys.js`, `commands/worker.js`, `manifest.json`

**Key hint**:
A command's current key as a cell's label shows it, in grey after the name, in key symbols
("⌥⇧M", as Chrome shows keys on a Mac), or Chrome's own words when its modifier names (in the
browser's language) can't be read without guessing; none when the command has no key.
_Where_: `commands/keys.js`, `selection/pill.js`

## Lab harness

These `_Where_` paths are relative to `lab/harness/`.

**Scenario**:
One named part of a harness run.
_Avoid_: section, case
_Where_: `bookmarks/scenarios/`, `bookmarks-live/`

**Live harness**:
A harness that drives real ChatGPT in the live lab, under its lock and send guard, as opposed to a
fixture QA's synthetic page.
_Avoid_: live QA, live test
_Where_: `bookmarks-live.mjs`, `bookmark-selection-live.mjs`

**Verdict line**:
The line a harness script prints for one check: `PASS <check>` or `FAIL <check>: <why>`. The run
exits non-zero when any `FAIL` was printed; a `REPORT` line is a measurement that cannot fail it.
_Avoid_: result line
_Where_: `lab/README.md` (Rules for lab runs); `rail-tick-thin.mjs`

**Recording**:
A GIF of a visible behaviour happening, made by a harness script so the same steps run on another
build.
_Avoid_: screencast, demo (the demo videos in `docs/media/` are for the store page)
_Where_: `rail-demo.mjs`, `nav-video.mjs`

**Precondition**:
What a live harness's scenario needs from the ones before it (the fixture loaded, two stored test
bookmarks, a top-level list in the fixture), checked against the live page and store after `start`.
_Where_: `bookmarks-live/needs.mjs`; the runner's `precondition(t)`

**Runner**:
The code shared by the fixture QAs and bookmarks-live that selects scenarios, runs them, skips those
whose precondition is unmet, prints their counts and, for the fixture QAs, writes
`<SHOTS>/summary.json` (bookmarks-live writes its own, `bookmarks-live/record.mjs`).
_Where_: `runner/index.mjs`

**Butter driver**:
The shared code that drives Butter's pill and its cells and selects text in an answer as a reader
does, for any page; each harness binds it to its own page and keeps its feature's helpers apart.
_Avoid_: page object
_Where_: `driver/butter.mjs`

**Evidence shot**:
A screenshot a harness keeps as evidence of how something looks: cropped to the region under test,
cut to the viewport, taken at device scale (one PNG pixel per device pixel), and saved with a
`<file>.json` sidecar that records the page URL, viewport, devicePixelRatio, browser zoom, clip and
the PNG's size in device pixels. A full-page or downscaled screenshot can hide or invent a 1 px fault.
_Avoid_: screenshot (for one kept as evidence)
_Where_: `runner/shot.mjs`
