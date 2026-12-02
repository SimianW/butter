# Butter

Butter is a Chrome extension that keeps long ChatGPT chats fast and adds a question rail, a seek
preview, bookmarks and Ask in branch. These are the words its docs, code and tests use. `_Where_`
paths are relative to `extension/` unless they begin with `docs/`; [docs/how-it-works.md](docs/how-it-works.md)
describes the behaviour behind each term.

## Conversation

**Conversation**:
One ChatGPT chat, identified by its `/c/<id>`; its messages, bookmarks and layout records are kept
per conversation.
_Avoid_: chat thread, session
_Where_: `rail/conversations.js`, `branch/logic.js`

**Message**:
One user or assistant record with its own id. A question is one kind of message; a turn holds
several.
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

**Answer root**:
The element whose children are an answer's blocks: the markdown root, or the nested Dil response
root in ChatGPT's Dil renderer; the wrappers around it are not blocks.
_Where_: `page/reader.js`, `page/reader-main.js`

**Dil source wrapper**:
The one child of a Dil answer's markdown root, marked `data-dil-source-message-id`, holding the
wrapper layers around the Dil response root; it is never a block, so it is never skipped.
_Where_: `stream/containment.css`, `stream/offscreen.js`

**Page reader**:
How Butter reads ChatGPT's answer structure, one adapter per script world under the same contract.
The isolated-world `page/reader.js` serves bookmarks, Ask in branch and the pill: answer roots and
their message ids, turns, paragraphs, replies, and ChatGPT's own "Ask ChatGPT" button. The
MAIN-world `page/reader-main.js` serves seek: blocks, preview items, markdown columns and a turn's
message id. Where two features read a fact differently, each reading is its own function; one
contract suite checks both adapters against the same fixtures.
_Avoid_: page adapter (Ask in branch's run's page, `branch/page.js`)
_Where_: `page/reader.js`, `page/reader-main.js`, `test/fixtures/page/`

**Paused**:
Butter's main switch off: every feature stops, though the fetch wrapper stays installed.
_Avoid_: disabled
_Where_: `popup/popup.js`

**Experimental page**:
The popup's second page, with the unfinished features: Smoother scrolling and Remember long-chat
layouts (`ButterStatus.experimental`), each off until the user switches it on. Its title is the back
button. Held in memory only; the popup always opens on the main page.
_Avoid_: settings page, advanced page
_Where_: `shared/status.js` (`experimental`, `migrate`), `popup/popup.js`

**Experimental row**:
The main page's button, under the feature card, that opens the Experimental page. It counts the
experimental switches that are on ("2 on"), paused or not, and shows no count at zero.
_Avoid_: more row, experimental toggle
_Where_: `popup/popup.js`

**Storage row**:
A popup row whose second line says what a store holds, then its Clear: Bookmarks ("12 saved, about
7 KB"), on the main page, and Remember long-chat layouts ("14 chats, about 3.4 MB"), on the
Experimental page. In place of that line a row says what it needs while that switch is off: "Needs
the question rail" (Bookmarks with nothing saved), "Needs Smoother scrolling" (layouts).
_Avoid_: storage line, usage bar (the separate line and bar it replaced)
_Where_: `popup/popup.js`, `popup/model.js`

**Clear**:
A storage row's text button that empties its whole store, every account, after asking with the count
("Clear 12 bookmarks?"). Each row has its own clear machine; the bookmark Clear never touches layouts
and the layout Clear never touches bookmarks.
_Avoid_: reset, delete all
_Where_: `popup/popup.js`, `bookmarks/worker.js`, `storage/layout-worker.js`

## Streaming

**Seen block**:
A turn or answer block that has rendered once and so may be skipped off-screen without its height
jumping.
_Where_: `stream/offscreen.js`

**Never-rendered block**:
A streamed block still skipped at the flush, so never drawn; it stays skipped until it comes into
view.
_Avoid_: unseen
_Where_: `stream/offscreen.js`

**Veil**:
The `opacity: 0` that a streamed answer block computes while it is skipped and has never rendered,
so that ChatGPT's paint-readiness telemetry does not read into it. It is off before the block
renders. A block is **veiled** or not; the attribute is `data-butter-veil`.
_Where_: `stream/offscreen.js`, `stream/containment.css`

**Pre-layout**:
Laying out a completed answer's held never-rendered blocks in idle time, a few per idle callback
(on a page that is never idle, a few every 50 ms), without rendering them: they stay skipped, held and veiled, and the page neither grows nor moves.
A later find in page or jump into the answer then finds them laid out. Runs again after web fonts
finish loading, since a late math font invalidates what it laid out.
_Avoid_: late hydration (which renders the blocks and moved the page)
_Where_: `stream/offscreen.js`

## History rail

**Rail**:
The column of ticks at the chat's right edge, one per question, drawn in Butter's own shadow root.
_Avoid_: minimap, scrollbar
_Where_: `rail/rail.js`, `docs/history-rail.md`

**Rail presentation model**:
What the rail shows, worked out with no DOM, timers or frames: the conversation's questions and each
tick's identity, the rail's geometry, the hover wave, which ticks are lit, the card and the dots.
`rail/rail.js` is its DOM adapter: it feeds the model events and frame times (the turn tracker
feeds it measured boxes), patches the shadow DOM from what the model returns (the card through its
own adapter, `rail/card.js`), and schedules frames only while the model says something moves.
_Avoid_: rail state, view model
_Where_: `rail/model.js`, `rail/conversations.js`, `rail/wave.js`, `rail/grid.js`

**Turn tracker**:
What the rail knows of ChatGPT's turns on the page: the visible scroller (following a hidden chat
shown again), the turns mounted in it, which show in the lit band, where each question's turn was
last seen and where an unmounted one should be, and the user's own scrolling (wheel, touch, the
scrollbar, a middle-button press, scroll keys), which stops a jump. It owns all of that;
`rail/rail.js` and `rail/jump.js` read it, and `rail/rail.js` is told through callbacks.
_Avoid_: turn cache, DOM tracker
_Where_: `rail/turns.js`

**Tick**:
One question's line on the rail; it lengthens for the question being read and swells in a wave
under the pointer.
_Avoid_: bar, mark
_Where_: `rail/model.js`, `rail/rail.js`

**Hover wave**:
The ticks around the pointer swelling and easing back, each tick's progress kept with its question
and stepped frame by frame; frames run only while some tick still moves.
_Avoid_: animation
_Where_: `rail/wave.js`, `rail/model.js`

**Device-pixel nudge**:
How far, at most half a device pixel, a tick's resting line moves in layout so that its top falls
where Chrome draws it as many device rows thick as every other tick (#115). Recomputed on each
layout, never per wave frame.
_Avoid_: snap, offset
_Where_: `rail/grid.js`, `rail/model.js`

**Three dots**:
The rail's control above the first tick that stands for earlier history; clicking it loads earlier
pages.
_Avoid_: ellipsis, load-more
_Where_: `rail/model.js`, `rail/rail.js`

**Card**:
The panel a tick or the three dots shows on hover or focus: the question's meta line and text, plus
a row per bookmark when it holds any.
_Avoid_: tooltip, popover
_Where_: `rail/model.js`, `rail/card.js`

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
How a far jump looks: the chat speeds off, placeholder lines stream past on the compositor while
ChatGPT renders the target, and the chat slides in and stops on it.
_Avoid_: animation, flight
_Where_: `rail/trip.js`, `rail/jump.js`

**Journey**:
A far jump's bookkeeping behind the trip: its deadline and readiness, carried over when a new click
takes the trip over.
_Where_: `rail/jump.js`

**Readiness waits**:
What a far jump waits for once its target has mounted, with the chat still hidden: ChatGPT's next
earlier page near the top, typeset formulas, frames at a normal pace, and the target's top staying
still. A target unmounted for 250 ms during them is **lost**, and the jump runs its mount tries and
these waits again, in at most two more rounds.
_Avoid_: settle (that is after arrival)
_Where_: `rail/readiness.js`, `rail/jump.js`

**Pinned**:
The clicked question staying current and aligned after a jump until you scroll yourself. While
pinned, the jump keeps it aligned itself.
_Avoid_: locked, sticky
_Where_: `rail/model.js`, `rail/jump.js`

**Journey status**:
What a jump tells the rail presentation model while it runs: whether it is travelling (only its
target lit) or pinned, the question it opens, the busy tick and the bookmark an earlier trip loads
pages for. The model decides what is lit from it.
_Where_: `rail/jump.js`, `rail/model.js`

**Rail trace**:
The dev build's record of each jump in a bug file: its start and path, every mount try, the
readiness waits, what cancelled it and its outcome, plus the rail's state and tick boxes in the
snapshot. The rail only calls an optional hook; the dev build defines it.
_Where_: `dev/rail-trace.js`, `rail/rail.js`, `rail/jump.js`

**Send pre-jump**:
On sending a question from more than 1.5 screens above the chat's end, the jump to one screen above
the end, right after ChatGPT's own send handler, so ChatGPT's scroll to the new question passes no
turns in between. It belongs to the smoother scrolling switch, not the rail's.
_Avoid_: pre-send scroll, send jump
_Where_: `rail/pre-jump.js`

**End pin**:
ChatGPT's own state in which it keeps the chat at its end as the transcript grows. It is
ChatGPT's, and Butter cannot read it; it is not the rail's **pinned**. A script's scrollTop write
never changes it; the reader's own scroll away from the end clears it, and a scroll back to the end
sets it again.
_Avoid_: pinned (that is the rail's), follow mode
_Where_: `shared/leave-gesture.js`, `test/helpers/chatgpt-end-pin.mjs`

**End pull**:
ChatGPT's scroll back to the chat's end while the end pin is set and the transcript grows (an
answer streams, or a turn that mounted replaces its estimated height).
_Avoid_: snap back, reset
_Where_: `test/helpers/chatgpt-end-pin.mjs`

**Leave gesture**:
What Butter shows ChatGPT so that ChatGPT clears its end pin: the scrollbar gesture ChatGPT's own
scroll code takes for the reader scrolling away from the end. A jump shows it with its first move
when it moves the chat away from the end; the seek preview's release supplies its scroll event.
_Where_: `shared/leave-gesture.js` (isolated world), `shared/leave-gesture-main.js` (MAIN world),
`rail/jump.js`, `seek/preview-main.js`

## Bookmarks

**Bookmark**:
A saved passage of an answer, stored as its anchor plus a short excerpt.
_Avoid_: highlight, note, favourite
_Where_: `bookmarks/model.js`

**Paragraph**:
A bookmark's unit of position (`para`): a top-level block of the answer, with each item of a
top-level list counted as its own paragraph.
_Avoid_: block (the seek preview's unit)
_Where_: `page/reader.js`

**Anchor**:
Where a bookmark points: its message, paragraph and UTF-16 start and end within that paragraph. The
same anchor is the same bookmark.
_Where_: `bookmarks/model.js`

**Excerpt**:
The bookmarked text as stored: its first three rendered lines, at most 240 characters. Its first
line's length (`line`) is kept for matching.
_Avoid_: snippet, quote (Ask in branch's word)
_Where_: `bookmarks/model.js`

**Stale**:
A bookmark whose answer changed, so its paragraph no longer holds its first line; an unmounted
answer is not stale. Its dot and row show hollow and "answer changed".
_Avoid_: broken, orphaned, missing
_Where_: `bookmarks/model.js`

**Dot**:
The mark beside a tick (or the three dots) that holds bookmarks: one per question however many it
holds, hollow when all are stale.
_Avoid_: badge, indicator
_Where_: `rail/model.js`, `rail/rail.js`

**Bookmarks switch**:
The Bookmarks row on the popup's main page (the `bookmark` key, group `bookmarks`), on unless
switched off. Bookmarks show only while Butter, the rail and this switch are on; off hides them and
keeps the saved ones.
_Avoid_: bookmark toggle
_Where_: `shared/status.js` (`bookmarksOn`), `popup/popup.js`

**Bookmark session**:
A tab's bookmarks over time: the account and conversation in view, the list read from the store,
raw ids behind hashed ones, staleness last seen, fresh dots, and create, remove and their Undo. It
publishes marks to the rail and hands each save and remove to the notification with its Undo.
_Avoid_: bookmark manager, bookmark state
_Where_: `bookmarks/session.js`

**Items revision**:
The number the rail gives each new list of a conversation's items (`rev`), from one counter for the
tab. Marks are published with the revision they were resolved against, so an earlier trip waits for
marks of the items it now shows.
_Avoid_: version (a ChatGPT answer's word), generation
_Where_: `rail/conversations.js`, `rail/model.js`, `bookmarks/session.js`

**Mark**:
A question's bookmarks as the rail receives them: the group behind one dot, with its stale flag and
its land, wash and remove actions.
_Avoid_: bookmark (one saved passage)
_Where_: `bookmarks/session.js`

**Fresh**:
A bookmark just made in this tab, or just moved from the three dots to its question's tick; its dot
grows in.
_Where_: `bookmarks/session.js`

**Wash**:
The butter-coloured highlight that sweeps over a bookmark's text after a jump lands on it, or one box
over a whole code block or table; it holds, then fades.
_Avoid_: flash (the question bubble's ring), highlight
_Where_: `bookmarks/content.js`, `bookmarks/wash.js`

## Seek preview

**Seek preview**:
The light text preview drawn in place of the real turns while you drag the native scrollbar thumb.
_Avoid_: scrub, fast scroll
_Where_: `seek/preview-main.js`; conversation markdown for turns without a layout record
`seek/preview-texts-main.js`

**Candidate**:
A press on the scrollbar thumb that may become a seek; it activates only once it actually scrolls
with the selection unchanged.
_Where_: `seek/preview-main.js`, `seek/core-main.js`

**Release**:
Letting go of the thumb: the last movement is coalesced, ChatGPT gets one destination scroll (the
commit), and the real chat is revealed once the target is ready. An estimated target that does not
mount where the commit put it (an estimated answer next to it is longer or shorter than estimated)
is looked for from the turns mounted there, at most four times; a stored-layout target is not.
_Where_: `seek/preview-main.js`, `seek/landing-main.js`, `seek/layout-check-main.js` (`findTurn`,
`finder`)

**Landing**:
The part of a release after the commit, run each frame until the chat is revealed: the search for
an estimated target, the move to the previewed text (or its question), the drift and history-block
corrections, then the reveal and the seek outcome.
_Where_: `seek/landing-main.js`

**Layout record**:
A turn's measured geometry, taken only from a complete, typeset, fully rendered snapshot; a
skipped, partial or still-streaming snapshot never replaces it.
_Avoid_: estimate, cache entry
_Where_: `seek/layout-cache-main.js`; stored ones `seek/layout-persistence-main.js`

**Warm**:
A layout record measured in this tab, as opposed to a stored one loaded from the extension's
database.
_Where_: `seek/layout-cache-main.js`

**Lean text**:
A preview item's text as the seek preview draws it: TeX source for math, list bullets, no buttons,
SVG or images, capped at 4000 characters. Kept in page memory, never stored.
_Where_: `seek/layout-lean-main.js`

**Fingerprint**:
The width, font, theme and other facts a stored layout record must match before it is reused.
_Where_: `seek/layout-check-main.js`

**Generation**:
A durable counter bumped by each clear, so delayed writes from other tabs cannot repopulate cleared
data.
_Where_: `storage/layout-worker.js`

**Write epoch**:
A per-conversation counter that keeps stale responses and hashes from reviving a record after the
conversation changed.
_Where_: `seek/layout-persistence-main.js`

## Selection and Ask in branch

**Pill**:
Butter's toolbar beside ChatGPT's own "Ask ChatGPT" button when you select answer text.
_Avoid_: toolbar, popover
_Where_: `selection/pill.js`

**Cell**:
One feature's button in the pill: Ask in branch or Bookmark.
_Where_: `selection/pill.js`

**Command**:
One of Butter's keys as Chrome knows it (`bookmark`, Alt+Shift+M; `branch`, Alt+Shift+Q;
`new-chat`, Alt+Shift+O), rebindable or removable in Chrome's shortcut settings; the worker relays a
press to the tab it was pressed in.
_Avoid_: hotkey
_Where_: `commands/keys.js`, `commands/worker.js`, `manifest.json`

**Key hint**:
A command's current key as a cell's label shows it, in grey after the name, in key symbols
("⌥⇧Q", as Chrome shows keys on a Mac), or Chrome's own words when its modifier names (in the
browser's language) can't be read without guessing; none when the command has no key.
_Where_: `commands/keys.js`, `selection/pill.js`

**Hold**:
A feature keeping the selection while its own UI has focus (Ask in branch's question box), with the
pill hidden.
_Where_: `selection/pill.js`

**Question box**:
Ask in branch's small composer under the quote: the quote on one line, the input and its send
button. Its foot shows only while there is a reason the last Enter didn't go through (pop-up
blocked, hand-over failed), with "Esc close".
_Where_: `branch/ui.js`, `branch/content.js`

**Quote**:
The selected text Ask in branch carries, each formula it touches written as its whole LaTeX source,
and citation tags left out.
_Avoid_: excerpt (a bookmark's word)
_Where_: `branch/logic.js`

**Citation tag**:
ChatGPT's small source pill after a sentence of an answer (a favicon, the truncated source name, a
"+N" count); not the answer's text, so a quote leaves it out.
_Avoid_: citation pill, source chip (the pill is Butter's)
_Where_: `branch/page.js`

**Branch**:
The new conversation ChatGPT's "Branch in new chat" makes; Butter counts it only once the tab shows
a different, rendered conversation.
_Avoid_: fork, copy
_Where_: `branch/run.js`

**Job**:
The one-use, 60-second handoff of quote, question and source conversation from the original tab to
the new tab that makes the branch.
_Avoid_: request, task
_Where_: `branch/worker.js`, `branch/content.js`

**Run**:
The new tab's work from loading to ready: making the branch, verifying it, then sending the quote and
question.
_Where_: `branch/run.js`

**Unsure line**:
The "Not sent" warning a run that ends unsure (quote and question typed, not sent) shows over
ChatGPT's disclaimer row, or 8 px above the composer without one. A run that sends shows no line.
_Where_: `branch/ui.js`, `branch/content.js`

## Lab harness

These `_Where_` paths are relative to `lab/harness/`.

**Scenario**:
One named part of a harness run. In a fixture QA it has its declared start, so `ONLY=<name>` runs it
alone as it runs in a full run; in a live harness it starts from where the ones before it left and
has a precondition.
_Avoid_: section, case
_Where_: `bookmarks/scenarios/`, `branch/scenarios/`, `bookmarks-live/`

**Live harness**:
A harness that drives real ChatGPT in the live lab, under its lock and send guard, as opposed to a
fixture QA's synthetic page. It cannot reset or seed: no store writes, no fixture edits.
_Avoid_: live QA, live test
_Where_: `bookmarks-live.mjs`, `bookmark-selection-live.mjs`, `branch-live.mjs`, `branch-live-edges.mjs`,
`dev-capture-live.mjs`

**Verdict line**:
The line a harness script prints for one check: `PASS <check>` or `FAIL <check>: <why>`. The run
exits non-zero when any `FAIL` was printed; a `REPORT` line is a measurement that cannot fail it.
_Avoid_: result line
_Where_: `lab/README.md` (Rules for lab runs); `rail-tick-thin.mjs`, `dev-capture-live.mjs`

**Recording**:
A GIF of a visible behaviour happening, made by a harness script so the same steps run on another
build. A bug claim has one; a PR with a visible change has a before and an after. The rules are in
`docs/agents/recordings.md`.
_Avoid_: screencast, demo (the demo videos in `docs/media/` are for the store page)
_Where_: `rail-demo.mjs`, `nav-video.mjs`

**Precondition**:
What a live harness's scenario needs from the ones before it (the fixture loaded, two stored test
bookmarks, a top-level list in the fixture), checked against the live page and store after `start`.
When it is unmet the scenario is skipped with the reason; in a full run (no `ONLY`) that fails the
run, unless the fixture itself lacks what the scenario needs.
_Where_: `bookmarks-live/needs.mjs`; the runner's `precondition(t)`

**Runner**:
The code shared by the fixture QAs and bookmarks-live that selects scenarios, runs them, skips those
whose precondition is unmet, prints their counts and, for the fixture QAs, writes `summary.json`
(bookmarks-live writes its own, `bookmarks-live/record.mjs`).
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
