# How it works

ChatGPT gets slow in long chats because every streamed update makes Chrome restyle and re-lay out
the whole conversation. Butter cuts that work in six places:

| File | Change | Why |
|---|---|---|
| `stream/containment.css` | `container-type: normal` on the thread's inner wrapper. | As a size container around the whole conversation it makes Chrome redo style for everything inside on every streamed update. Most of the win. |
| `stream/containment.css` + `stream/offscreen.js` | `content-visibility: auto` on turns and answer blocks, but only after they have rendered once (`data-butter-seen`); blocks of the answer being streamed get it right away, and are marked only once they have rendered. A streamed block still skipped at the 1 s flush, so never rendered, gets `data-butter-unrendered` and stays skipped after the answer completes, until it comes into view. An answer block skipped since before it ever rendered is veiled (`data-butter-veil`): it computes `opacity: 0` while it stays skipped, and the veil comes off before it renders. Once an answer has completed, its held blocks are laid out in idle time without rendering (pre-layout): they stay skipped, held and veiled, and they are laid out again after web fonts finish loading. While it is on, the browser's scroll anchoring is off on the chat's content. | Off-screen content skips style and layout. Waiting for the first render means the browser already knows each block's real height, so scrolling never jumps. ChatGPT lays out every block that is no longer skipped in the task that completes the answer, so letting never-rendered blocks render then froze the page for about 0.5 s on a long answer. With skipping on, Chromium's scroll anchoring moved a long chat back to its start; without it, the lab measured at most one 7.9 px view shift per load. ChatGPT's paint-readiness telemetry walks the answer and reads style inside every block; inside a skipped block each read forced Chromium to style and lay it out, which made the freeze at the end of a long answer more than twice as long. The walk stops at an element whose computed opacity is `"0"`, so veiled blocks are left out of the telemetry's fingerprint of what is visible: off-screen blocks that were never drawn, and are not painted either way. Butter does not read, block or change the telemetry's requests. Before the veil, that walk also gave every held block its first style and layout; with it, that work (and the relayout the math fonts bring when they arrive) waited for whatever first needed it, such as about 0.9 s in the first find in page on a long math answer. Pre-layout does it in idle time instead, a few blocks at a time with each idle callback stopping after 8 ms (on a page that draws a long frame every frame and so never goes idle, one such callback every 50 ms), so that a later find or jump finds the blocks laid out. The gain depends on that opacity check in ChatGPT's code; if it changes, nothing breaks, but the end of a long answer freezes again for about 1.9 s, with more than 1 s of forced style and layout in ChatGPT's animation-frame callback. |
| `rail/pre-jump.js` | When you send a question while scrolled more than 1.5 screens above the end, jumps to one screen above the end, then lets ChatGPT scroll the new question into place. The jump comes right after ChatGPT's own Enter or click handler, in the same task: jumping before it made that handler lay out the end of the chat before it cleared the composer, so the page froze with the typed text still showing (lab: 3.1 s instead of 0.6 s). Enter and the send button do this; Shift+Enter (a newline) doesn't. | ChatGPT's own scroll to the new question passes every turn in between, and each one it passes is mounted and laid out. In the latest lab benchmark, sending from far up made the new question visible in 3.4 s instead of 13.1 s. |
| `stream/throttle-main.js` (page world) | Lets ChatGPT's stream smoother publish at most every 250 ms instead of every frame. Only the exact callback `()=>{this.frame=void 0,this.publish()}` is touched; anything else passes through. | Each publish re-renders the answer and restyles the page. Text still streams; it arrives in slightly bigger steps. |
| `history/conversation-main.js` + `shared/config-main.js` (page world) | ChatGPT's requests for earlier messages ask for 2 turns per page instead of 10 (`olderPageTurns`). While you hold the thread's scrollbar, those requests wait until you let go. Both follow the `older` switch. | ChatGPT inserts and lays out each page in one long task, during which you can't type. In the latest lab benchmark, the longest frame while earlier messages loaded was 2.3 s instead of 8.4 s. Waiting during a scrollbar drag keeps new pages from changing the thumb's position under your mouse. Wheel, keyboard and history-rail loads start normally. |
| `seek/preview-main.js` + `seek/layout-cache-main.js` (page world) | Holds virtualizer scroll notifications during a native thumb drag and draws cached text instead. | ChatGPT mounts the destination after release, so dragging past many turns does not mount each one. |

The [history rail](history-rail.md) lives in `rail/` and `history/conversation-main.js`.
`history/conversation-main.js` reads the questions out of the conversation responses ChatGPT fetches.
What the rail shows is decided by its presentation model, `rail/model.js`, which has no DOM, timers
or frames of its own: the conversation's questions and their items revisions (`rail/conversations.js`), each
tick's identity and the rail's geometry, the hover wave's progress per question (`rail/wave.js`),
which ticks are lit, the card and the bookmark dots. The turn tracker, `rail/turns.js`, follows the
visible scroller and the turns ChatGPT mounts in it: which are in the lit band, where each was last
seen, and when you scroll yourself. `rail/rail.js` is the model's DOM adapter: it draws the
rail in a shadow root from what the model returns and animates only `transform` and `opacity`, so
hovering never restyles ChatGPT's page. It schedules animation frames only while the model says
something moves, so an idle rail runs no loop. The jump is `rail/jump.js`: it reads layout during a
jump and when size changes move the jumped-to question (scrolling yourself releases that
alignment), reads the questions and marks from the model and tells it what it is doing
(travelling, pinned, the question it opens, the busy tick, an earlier wait), which decides what is
lit. A far jump's look, the trip, is `rail/trip.js`: it fades the chat out, streams placeholder lines
while ChatGPT renders the target, and puts the chat back. The card a tick or the three dots shows is
`rail/card.js`, the card's DOM adapter: it fills the card from the model (a row per bookmark), keeps
a bookmark card for 200 ms after the pointer leaves for it, and handles its keys. The rail's shadow
root CSS is `rail/style.js`.

Bookmarks (`bookmarks/content.js`, `bookmarks/session.js`, `bookmarks/model.js`) show on the rail as one dot beside the tick
of each question that holds them, however many it holds: a 4 px circle on the tick's row, its right
edge 4 px left of the tick's end (`#d39e10` in light theme, `#e3c766` in dark). The rail places the
dots in the frame loop that sets the ticks' widths, so a dot follows its tick as it lengthens for the
question being read or under the pointer; at rest nothing runs. When ticks are under 6 px apart the
dot is the pitch minus 2 px across, never under 2 px. A question whose bookmarks are all stale has a
hollow dot, a 1 px ring (solid at 45 % opacity under 4 px, too small for a ring). A new bookmark's
dot grows in over 180 ms and pulses one 600 ms halo; a question's last bookmark deleted fades its dot
out over 160 ms; under reduced motion neither moves. The dot is no target: it takes no pointer
events, is not focusable and is hidden from screen readers, so the pointer over it is over its tick's
row, and the tick's name says what the question holds. No dots show while the rail or Bookmarks is
off or Butter is paused; switching Bookmarks back on brings them back without a reload. Clear on the
popup's Bookmarks row empties the store for every account, and every open tab drops its bookmarks
at once, so its dots and card rows go. Hovering or focusing a tick that holds bookmarks shows the question's
usual card with its bookmarks under the question: the meta line, the question clamped to two lines,
a divider, then one row per bookmark in answer order, each starting with a 5 px dot (`#d39e10` in
light theme, `#e3c766` in dark; a hollow ring when the bookmark is stale, whose row is grey and says
"answer changed"). Five rows show and the rest scroll; a single bookmark shows up to three lines,
and when it is stale the card ends with a footer saying a click opens the question instead. This
card takes the pointer and focus: it stays open while the pointer crosses to it, a row jumps to its
bookmark and closes the card, × deletes the bookmark, and deleting the last one closes the card.
Clicking the tick still opens the question, and a tick without bookmarks shows its card as before,
inert. ArrowLeft on the tick enters the card. The tick's accessible name adds the bookmarks' count
and text. The card's top sits on a whole pixel so its text draws as crisply as the page's.

Bookmarks in earlier history that isn't loaded yet show the same 4 px dot, always solid, on the
row of the rail's three earlier-history dots, 4 px left of the leftmost. Hovering or focusing the
three dots then shows their bookmarks in a card of the same rows under the meta line "Earlier
questions · k bookmarks" (or "Bookmark · earlier question" with a footer saying a click loads earlier
messages first); without bookmarks they show their hint, as before. Clicking the three dots still
loads earlier messages. A row loads earlier pages until its answer is on the page, with "Loading
earlier questions…" in the card and a spinner on the row (Escape puts the card away and the loading
goes on), then lands on the bookmark and closes the card. Once its history loads, a bookmark moves to
its question's tick, its dot growing in there; the dot beside the three dots goes when none are
left. ArrowLeft on the three dots enters their card, and their accessible name adds the bookmarks'
count and text.

## Seek preview

While you hold and drag the thread's native scrollbar thumb, `seek/preview-main.js` stops its scroll
notifications before ChatGPT's virtualizer sees them. The real turns move off screen and a lightweight
text preview takes their place. `seek/layout-cache-main.js` records complete, typeset turns and their block
positions. Blocks belong to the markdown root in the original renderer, or the nested
`DilResponseRoot` in ChatGPT's Dil renderer; the wrappers around that root are not blocks.
Each display formula is measured at its own `.katex-display` element, including formulas inside
mixed prose blocks, and its height is refreshed even when its cached text stays the same.
Skipped, incomplete or zero-size snapshots never replace a good record. Neither does a
snapshot taken while ChatGPT still reveals a streamed answer (its markdown root carries
`AdaptiveStreaming`, even after the turn reads complete): it would hold only the answer's first
lines. Nor does one where a display formula (or a formula-only block) is taller than its TeX rows allow
(120 px plus 64 px per row): that box belongs to an answer that was only partly in the page. When a removed
turn mounts again at the same width with the same message and blocks, the cache restores its sizes
before ChatGPT's first layout read, as inline `content-visibility`, so only while the cv setting is on.
Nor does one with a block that the streaming rule skipped before it ever rendered: ChatGPT does not
scroll with the stream, so most of a long answer arrives below the fold, and such a block is only its
120 px placeholder (a display formula reads 152 px); such blocks stay so until the user scrolls to
them, and the turn is recorded once all have rendered. A widget wrapped in a `display: contents` block
(learning cards, card rows in long answers) has no box of its own; its children's boxes give its size.
Measuring a turn reads the layout of all its items, so it runs only in idle time, a slice of 24 items
between checks of the idle deadline: a turn first seen during a fast scroll is recorded while it is
still rendered, without taking a scroll frame (a seek press measures anything still waiting). A turn
that is skipped or changes part-way through is dropped or started again. A turn coming back into
view is measured again only if its record was dropped or replaced, or if the turn changed since
(a DOM, size or window-width change); a remounted copy of a recorded message with the recorded turn,
row and block sizes adopts the record without measuring. Nothing is measured while seek, cv and
layout are all off.
While an answer is being generated, from the send (ChatGPT inserts the question as a turn that
reads complete but has no answer yet) until the turn reads complete, the cache leaves that turn
alone: no observers, queries or measuring. It measures nothing else in idle time either: a measure
forces style and layout of a page that every chunk dirties, and the one that used to land just
after the send (the previous answer, about 0.4 s) left every later style recalc of the stream about
30% slower. On completion the turn is watched afresh and everything queued is measured; a send that
never starts streaming stops holding after 15 s. A seek press during a stream still measures.

Seen text uses those recorded positions at half opacity. Display math becomes a single line of TeX
in a placeholder of the recorded height, capped by the same TeX-row limit for rows stored by
earlier builds. Classic wide tables and Dil table frames remain preview items, but do not receive
intrinsic block sizes or block containment. Their cells become row text with spaces between cells;
grid and flex widget cells on the same visual row also stay on one text line. Recording and drawing
both clamp preview items to the answer column. Skipped widgets reuse measured rows only while
their containing box is unchanged; visible widgets refresh row grouping when measured again.
Stored geometry from a previous visit also counts as opened.
A question without measured or stored layout previews from its
beginning, with a bottom fade, and releasing lands at that question's start below the header.
The history rail applies its normal lit band to the preview geometry through a `butter-seek-state`
document event, excluding small tails behind the header or composer. Its existing card follows the
lit question that fills most of the band and shows the question number and then loading progress. Preview
continues to work with the rail switched off. It follows Butter's main switch and the popup's Smoother scrolling group (`opts.seek`),
independently of the question rail.

On release, the last native movement is coalesced and ChatGPT receives one destination scroll;
the landing that follows is `seek/landing-main.js`.
The real turns remain transparent while the destination loads, including behind the header and
around the composer. This preserves their layout and visibility checks. The preview waits for the
target turn, its math and three quiet frames. For known geometry it pins a fully visible text excerpt
and corrects its position after mounting, falling back to the question bubble if no excerpt matches.
Truly unknown questions retain question-start landing. A capped or missing preview block always gets
a source excerpt or a placeholder so the viewport cannot be empty. It then restores the real
turns and fades out over 120 ms in the same frame. Reduced motion removes the fade and spinner animation.
A trusted mouse press must hit the thumb (or the edge band for overlay scrollbars), then actually
scroll with unchanged selection before suppression starts. Wheel, keyboard, lost release, resize,
navigation and data changes keep the prototype's cancellation checks and time limits.
`window.__seekDump()` is an opt-in timing and geometry diagnostic; it contains no chat text.

## Ask in branch

Select text in a ChatGPT reply and Butter's selection pill appears 4 px to the right of ChatGPT's
own **Ask ChatGPT** button: an **Ask in branch** icon cell, then a **Bookmark** cell when the rail
is on (selection/pill.js). Each cell's label shows below the pill after 300 ms of hover. The pill
copies that button's radius, background and shadow from its computed style every frame while a
selection is active, so it moves, shows and hides with it. Those come from the toolbar box that
draws ChatGPT's button, not from the button: ChatGPT's button is transparent at rest and, while
hovered, tints only itself, square and without a shadow. So a hovered, pressed or focused button is
skipped when looking for the box, and Butter keeps the look it copied at rest until ChatGPT's
button is back at rest. Ask in branch's question box opens under the buttons (above the selection
when there is no room below). While the box has focus the page selection moves into it, so ChatGPT
hides its own button; Butter hides the pill, keeps the box anchored where ChatGPT's button was and
paints the quote with the CSS Custom Highlight API. Esc gives the selection back; the
unsent question is kept per tab, per quote. The box is the quote, the input and its send button,
with no foot; when an Enter doesn't go through (pop-up blocked, hand-over failed) a foot appears
with the reason in red and "Esc close", and the next Enter removes it. Since the pill places the
held box every frame, a box that grows by the foot near the bottom edge flips above the quote.

The quote is the selected text. A selection may include formulas: ChatGPT renders them with KaTeX
and keeps each one's LaTeX source in `annotation[encoding="application/x-tex"]`, so the quote
writes each formula it touches, even partly, as its whole source: `$…$` inline, `$$…$$` on its own
line for display math, in document order with the text around it (`ButterBranch.quoteOf`; the
question box shows the same quote on one line). The quote leaves out ChatGPT's citation tags (the
source name and "+N" pill after a sentence), so a selection across or into one quotes the text
around it; their favicons don't count as images. A formula without a source, images and other
non-text regions, editable controls, and selections spanning more than one reply get no button.

There is no button where ChatGPT can't make a branch (`ButterBranch.hiddenReason`, facts from
`branch/page.js`): in Temporary Chat (`?temporary-chat=true`, or its switch shown on), on an
unsaved new chat or unsaved branch (no saved `/c/<uuid>` id), in Work/Codex mode, and when no reply
on the page has a More actions button. Work mode is recognised first by the composer form, which
has `data-composer-placement` in both modes but `data-chatgpt-composer` only in Chat mode; then by
the composer's label ("Work with ChatGPT", "使用 ChatGPT Work") or an "Ask in side chat" button in
ChatGPT's selection toolbar. While the only reply is still streaming (no actions yet), the button
stays available.

The shortcut is **Alt+Shift+Q** (Option+Shift+Q on a Mac), the `branch` command, which you can
change or remove in `chrome://extensions/shortcuts`; the cell's label shows its current key in
grey, in key symbols (⌥⇧Q) on every system, or none when it has no key. When Chrome names the
modifiers in a language whose names Butter can't tell apart (German `Strg+Umschalttaste+Q`), the
label shows Chrome's words instead (`Strg Umschalttaste Q`). The extension worker relays the press to the tab it was made in
(`commands/worker.js`), and the press is the cell's click by key. It reads the selection at that
moment by the cell's rule above (one reply, quotable, a page where ChatGPT can branch), not the
pill's last read, so it works the moment you finish selecting, and also when ChatGPT's button, and
so the pill, isn't showing; the box then opens under the quote. It has three outcomes
(`ButterBranch.shortcutAction`), checked in order: with Ask in branch off, Butter paused or the new
tab's overlay up it does nothing; with the question box open it puts focus back in the box's input;
with a selection that qualifies it opens the box exactly as the cell does, with the same quote,
draft, highlight and keys. Anything else does nothing. Doing nothing is silent: no notice, no
focus change, and the selection is left as it is.

Enter opens a new tab of the same conversation synchronously, inside the key press, so pop-up
blocking doesn't apply. The URL carries only a job id (`#butter-branch=<uuid>`). The quote, the
question and the original conversation id go to the extension worker, which keeps them in
`chrome.storage.session` (memory only) for at most 60 s and hands them out once, to a tab that
shows the same conversation and isn't the original tab.

The new tab is covered by an overlay (scrim and card, tab title "Creating branch…") while
`branch/run.js` drives ChatGPT's menu: More actions of the **latest** reply (not the selected one,
so the branch keeps the whole conversation), Branch conversation, Branch in new chat. ChatGPT then
routes the tab to an unsaved branch, `/c/local-chatgpt:<uuid>` (it calls
`POST /backend-api/conversation/new_branch` itself). Menus are matched by structure first (the
ellipsis icon of More actions, the branch icon of a submenu item), then by English or Simplified
Chinese labels; Branch in new chat (在新聊天中创建分支) has no icon, so only its exact label on a
leaf item counts, never its position next to Branch into Work mode.

If the latest reply is still being written (`data-talvt-turn-state="in_progress"` on its turn, or
ChatGPT's stop button), the card says "Waiting for the reply to finish…" (the tab title too) and
the run waits. It branches once no stream has shown for 1 s, checked again before every menu
attempt, so a stream the new tab picks up late, or one that pauses between thinking and writing,
still isn't branched half-written. Cancel works while waiting.

The run's states are loading, waiting-for-reply, branching, verifying, sending and ready, and the
end states unsure, failed and cancelled. Success is decided by identity, not by menu timeouts: the
tab must show a readable conversation id different from the original, and that conversation must
have rendered (composer, a reply, and message wrappers whose
`data-chatgpt-selection-conversation-id` matches). Before reporting a failure the run re-checks for
3 s whether the tab landed on a branch anyway; a slow step that still made a branch ends in ready.
"Branch in new chat" is pressed at most once per run. Only from a verified branch does it type
`> ` + each quoted line, a blank line and the question into the composer and click ChatGPT's send
button. When it can't be sure (unreadable identity, branch not rendered, no send button) it fills
the composer without sending and says so; when the tab still shows the original conversation it
types nothing. Nothing is ever typed into or sent in the original tab. The page adapter
(`branch/page.js`, which reads replies through the page reader, `page/reader.js`) is the only part
that touches ChatGPT's DOM; the run takes it as a parameter, so
`test/branch-run.test.js` drives it with a fake page.

Once the question is sent the card goes and Butter draws nothing more: the new tab is ChatGPT's
page as it is, its own disclaimer row included. When Butter can't be sure and fills the composer
without sending, the unsure line says "Not sent: couldn't confirm this is a new branch." until
your own send, its × or leaving the conversation (ChatGPT saving the branch, its `local-chatgpt`
id becoming a saved one, is not leaving it). The line takes the row of ChatGPT's own text right on
the composer's top edge, the "ChatGPT can make mistakes" disclaimer: it covers that text's box with
the page's background behind it and copies its font size and line height, so the disclaimer shows
again once the line goes; ChatGPT's DOM is left alone. That text is found by hit-testing a 30 px
band above the composer (`document.elementsFromPoint`), skipping the conversation's turns, so no
selector of ChatGPT's is needed. With no such text, the line sits in its own row 8 px above the composer.

## New chat shortcut

**Alt+Shift+O** (Option+Shift+O on a Mac), the `new-chat` command, starts a new chat where you
are. ChatGPT's own Ctrl+Shift+O (Command+Shift+O on a Mac) always opens a new chat on its home page,
which leaves a project and Temporary Chat; it keeps working as ChatGPT made it. You can change or
remove Butter's key in `chrome://extensions/shortcuts`; there is no popup switch, label or notice,
and Butter paused turns it off. The worker relays the press to the tab it was made in
(`commands/worker.js`); in a tab that isn't ChatGPT it does nothing.

`ButterNewChat.decide` (`new-chat/logic.js`) picks one action from the page at the press, with
these rules checked in order:

1. Butter paused, or the page in Work mode (the test Ask in branch uses): nothing.
2. A **project page** or **project chat** (the path starts with `/g/g-p-<id>`): on the project
   page with no turns shown, focus the message box; otherwise go to the project page,
   `/g/g-p-<id>/project`. That page is the new chat inside the project: ChatGPT's "New chat in
   <project>" button and the project link in a project chat's header open it, and its message box
   reads "New chat in <project>". The project comes only from the `g-p-` segment, so a custom GPT's
   chat (`/g/g-<id>/c/<id>`) is not in a project.
3. Temporary Chat (`temporary-chat=true` in the query): with no turns shown, focus the message
   box; otherwise go to `/?temporary-chat=true`, a new Temporary Chat.
4. The home page `/` with no turns shown: focus the message box.
5. Anywhere else: go to `/`, a normal new chat.

"No turns shown" counts only visible turns: after a client-side navigation ChatGPT keeps the chat
you left in the DOM as a hidden chat, its turns and message box hidden. Focus goes to the visible
message box with the caret at the end of its text, which is left as it is, so a press on a new chat
never loses what you've typed. Going is the client-side navigation ChatGPT's own project link
makes, without a reload: `history.pushState` of the path and then a `popstate` event, run in the
page's main world (`new-chat/go-main.js`) so that ChatGPT's router takes it as its own. ChatGPT
focuses the new chat's message box on arrival. Unsent text in the chat you leave stays as that
chat's draft, as ChatGPT keeps a draft per chat. Chrome takes the key before the page sees it, so
ChatGPT's type-to-focus handler never types an "O" into the chat you leave. A press that does
nothing is silent: no notice, no focus change, nothing typed.

## Landing on a bookmark

When a jump from a bookmark row in the rail's card lands on a live bookmark, `bookmarks/content.js`
washes the bookmarked text in butter for a moment: the paragraph, or for a selection only the
selected text (a selection across paragraphs washes its part in the first one). A bookmarked code
block or table gets one box over the whole block instead. The rail owns the
trip: once the page has stopped (after its smooth scroll, or after the far trip's arrival), it calls
the bookmark's `wash`, and on such a trip the question's bubble doesn't flash. A stale bookmark
lands at its question's start with the bubble flash and no wash; a jump to a question is unchanged.
A jump to a bookmark in earlier, unloaded history gets the wash too, once its messages have loaded
and the page has landed.

The wash is one box per rendered line of the range, 2 px above and below the text, rounded 3 px at
the range's start and end, in `rgb(251 224 122 / .62)` (light) or `rgb(227 199 102 / .3)` (dark).
It sweeps through the lines in reading order, each from its start to its end, in 360 ms under one
`cubic-bezier(.3, .7, .3, 1)` (each line's share of the progress is its share of the width; the
plan is `bookmarks/wash.js`, pure), holds 1.2 s and fades over 0.9 s ease-out, then is removed.
A code block or a table (a paragraph whose text is all in a `<pre>`, ChatGPT's code widget surface
`[data-code-block]`, or a `<table>`) has one box instead: the block's drawn box (the rounded panel
inside ChatGPT's `<pre>`, or the table cut to a viewport that scrolls it sideways) grown 3 px on
every side, its corners the block's own radius plus those 3 px, with the block's own border left
clear between the ring outside it and the fill inside it (the mockup's `l-code-light`). It fades in
over 160 ms ease-out instead of sweeping, then holds and fades the same way.
Under reduced motion it shows at once, holds and fades. A new jump, a conversation change, a
scrollbar drag starting, the rail off or Butter paused, or its text leaving the page removes it at
once.

The boxes are drawn in Butter's own fixed shadow-root layer (`chatgpt-butter-wash`), like the hover
button's; nothing is inserted into ChatGPT's answer. They are measured from the range's text
rectangles and clipped to the chat scroller below ChatGPT's header and above its composer. The
header's edge is found where it is drawn: the fixed or sticky box over the scroller's top, or the
scroller's own top when the scroller starts below the header, as it does in current ChatGPT
(checked live on 2026-11-10); only with neither found is the header taken to overlap the
scroller's first 52 px. The layer
takes no pointer events. It blends with `multiply` in light theme and `lighten` in dark theme, so
the text under it keeps its own colour in both: dark text stays dark on butter, light text stays
light. Only while a wash shows, the scroller's `scroll`, the window's `resize` and a
`ResizeObserver` on the scroller and the paragraph re-measure the boxes, so the wash stays on its
text as the reader scrolls or the chat's width changes; the listeners go with the wash.

## Privacy

Settings live in `chrome.storage.local`. Layouts live in the extension's IndexedDB
`butter-layouts-v1`, behind `storage/layout-worker.js`; the page never opens a layout database.
`storage/layout-bridge.js` passes allowlisted compact geometry and SHA-256 identities from the
ISOLATED world to the worker. The single `seek/layout-cache-main.js` owns measured warm entries,
adoption and restore validation; the stored records it prefetches and matches to their source are
`seek/layout-persistence-main.js`. Preview text stays in page
memory. Disk records contain sizes, positions, typography dictionaries, source block indexes,
math offsets and hashed identities, never chat text or credentials. Bookmarks share the database in
their own `bookmarks` store, the only place chat text is persisted: each keeps at most three rendered
lines (240 characters) of what the user marked, under hashed identities, until the user deletes it
(see [layout-storage-data.md](layout-storage-data.md)).

`history/conversation-main.js` passively selects the user id from `/backend-api/me` or
`/api/auth/session` responses already fetched by ChatGPT, hashes it immediately, and forwards only
that hash. Records are partitioned by this account hash and a hashed conversation id. Unknown
accounts perform no persisted reads or writes. Account switches retire the prior account's warm
entries, source contexts, pending writes and prefetched records. Nothing reads cookies or accesses
auth token fields, and Butter makes no network requests of its own.

On chat open, once the account is known, the cache prefetches only that conversation's records via
the extension bridge, independently of a scrollbar press. Source hashing and layout-hash preparation
happen before a drag. The preview's `prepare` remains synchronous: it reads memory and the current
layout fingerprint, never awaits storage. Content digests, message ids, width, DPR, font, rendered
column width, theme, application assets and the 30-day expiry must all match. Width and font are read from an answer column whose turn is rendered: reading one inside a turn that content-visibility skips forces Chrome to style and lay out that whole turn first (0.6 s for a long math answer, after every wheel burst and window refocus). The seek preview takes its text colour and font from the same column. Adopted entries pass
the same `acceptStored` check at each use. Resize, theme and font events invalidate the cached
fingerprint without a layout read inside the native `clientWidth` hook. A long hold may retire an
unchanged fingerprint; release refreshes it before destination dispatch so stored heights still
restore before React reads layout. Queued writes capture their
measurement identity; conversation write epochs prevent stale responses/hashes from reviving it.
Warm previews still prepare without fetched source after writes.

The worker serializes operations, prunes expired records, and caps serialized record bytes at
50,000,000 across all accounts, evicting least recently used rows first. This is logical payload
size, including stored metadata; IndexedDB's physical/index overhead is browser-dependent.
`unlimitedStorage` removes Chrome's quota/eviction risk; Butter still enforces its own limit.
`ButterStatus.normalize` keeps `opts.layout` off until the user grants `layoutConsent`
by switching layouts on in the popup's Experimental page (the in-page consent card was removed in
#158; an answer given there stays recorded). Pending or declined consent prevents persisted
geometry reads/writes. Setting layout false deletes every account's saved layouts and stops
persisted reads/writes while keeping the in-session cache. Clear increments a durable generation
so delayed writes from other tabs cannot repopulate cleared data. The bridge retires disk-backed
memory on clear. New measurements can subsequently save again if saving remains enabled.

The bridge deletes the old site-origin trial database `butter-seek-cold-geometry-v1` once and marks
success in extension settings. A blocked/failed deletion is retried on a later visit. No old
records are read or imported. See [privacy and clearing instructions](../PRIVACY.md#what-butter-saves-on-your-computer),
the [runtime API](runtime-api.md#layout-storage-api), and the
[backend/permission rationale](layout-storage-design.md).

Ask in branch keeps the selected text, the question and the original conversation id in
`chrome.storage.session` only between the click in the original tab and the new tab's claim (one
claim; expired after 60 s; pruned whenever the worker wakes). Content scripts can't read session
storage; only the worker touches it. No permission was added for it.

## Known trade-offs

- Earlier messages load after you let go of the scrollbar. Loading the whole chat takes several
  times as many requests with 2-turn pages. A missed release stops the wait after 30 seconds;
  requests already in flight can still land during a drag. Seek preview holds mounting during the
  drag; an unmeasured destination may still need alignment when released.
- Holding mounts during a drag moves ChatGPT's first render of the destination area to the
  release. ChatGPT then renders the target turn and its never-rendered neighbours in one task, so
  a separate [drag-release trace](../notes/runs/2026-11-04-drag-release/report.md) found that typing
  right after release could wait about 5 s in a long chat, against about 2 s without the preview
  at a real drag pace. In that trace, time until the destination was readable was about the same;
  the drag itself stayed smooth: held-frame p95 about 30 ms, against 120–1455 ms. These are separate
  measurements from the [latest benchmark](benchmarks.md), where release readiness was slower
  with Butter. Butter's
  own scripts take about 70 ms of that task. Every fix we found changes what you see: skipping the
  neighbours with estimated heights, revealing before they mount, or mounting during the drag.
- Wide tables and visualizations are sized against the app's main content area instead of the
  thread column: about 10 px wider at a 1600 px window.
- A block that streams in while you are scrolled far up is skipped before it's ever drawn; when
  you scroll down to it, content below the viewport may settle by a few pixels.
- Ask in branch depends on ChatGPT's message menu. The "Branch in new chat" item has no test id or
  icon, so it is matched by its exact English label; Chinese labels and the hidden-button rules
  come later. When the item isn't found, nothing is typed or sent and the new tab shows a failure.
- Selectors depend on ChatGPT's current DOM (`data-turn-key`, `data-markdown-text-style`,
  `data-talvt-turn-state`, `data-user-message-bubble`, `.thread-scroll-container`, one Tailwind
  class) and the history rail on the shape of ChatGPT's conversation API responses. If ChatGPT
  changes them the extension mostly stops helping. Because it also wraps fetch, layout and scroll
  events, a partial change could still misbehave. Pausing Butter from the popup disables request
  rewriting and drag deferral; the fetch wrapper stays installed and keeps observing responses.
