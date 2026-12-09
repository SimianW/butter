# How it works

ChatGPT gets slow in long chats because every streamed update makes Chrome restyle and re-lay out
the whole conversation. Butter cuts that work in six places, each described in the header comment
of its file under `extension/`: the thread's size container (`stream/containment.css`), skipping
off-screen content (`stream/offscreen.js`), the send pre-jump (`rail/pre-jump.js`), the stream
throttle (`stream/throttle-main.js`), smaller pages of earlier messages
(`history/conversation-main.js`) and the seek preview (`seek/preview-main.js`). The terms are in
the [glossary](../GLOSSARY.md), the measured gains in the [benchmarks](benchmarks.md).

Removing the size container around the whole conversation is most of the win. Skipping off-screen
content comes next, and its veil matters because ChatGPT's paint-readiness telemetry reads style
inside every block it walks: inside a skipped block each read forced style and layout, which made
the freeze at the end of a long answer more than twice as long, and left the first find in page on
a long math answer about 0.9 s of deferred work. The walk stops at an element computing opacity
`"0"`, so the gain depends on that check in ChatGPT's code: if it changes, nothing breaks, but the
end of a long answer freezes again for about 1.9 s.

The layout cache measures nothing while an answer is generated: the measure that used to land
just after a send (about 0.4 s) left every later style recalc of that stream about 30% slower.
Width and font are read from a rendered answer column, because reading one inside a skipped turn
cost about 0.6 s on a long math answer, after every wheel burst and window refocus.

Ask in branch drives ChatGPT's own branch menu; ChatGPT then calls its `new_branch` backend itself.
It branches from the reply your selection is in, not the latest one, so the new chat ends at that
reply. The job the original tab hands over holds the original chat's id, the quote, the question,
its `target`, the turn key of the selected reply's turn, and its `answer`, the selected answer's
message id when it has one. The new tab's run goes loading → reaching → waiting-for-reply →
branching → verifying → sending → ready, reaching and waiting only when needed. Reaching
(`rail/reach.js`) brings the target's turn into the page: a turn ChatGPT has unmounted is scrolled
to by the turn tracker's estimate, and one the tab hasn't fetched yet needs earlier pages loaded
first, one at a time; the card stays on "Creating branch…" meanwhile. The run then opens More
actions of that turn only. It fails as "Couldn't find the reply you selected in this chat" when the
selected answer is not among the turn's visible replies (another version shows instead, a
regenerated one, or no id can be read yet), when the chat holds no such turn and no earlier history
is left, or after 20 s of visible time with no page arriving, and never falls back to the latest
reply. As before, it waits while any reply on the page is still being written, the selected one or a
newer one.
The new chat shortcut differs from ChatGPT's own Ctrl+Shift+O (Command+Shift+O on a Mac), which
always opens a new chat on its home page and so leaves a project and Temporary Chat; ChatGPT's
"New chat in <project>" button and the project link in a project chat's header open the same
project page Butter goes to. On arrival ChatGPT focuses the message box and keeps the unsent text
of the chat you left as that chat's draft. The bookmark landing wash blends with `multiply` in the
light theme and `lighten` in the dark one, so the text under it keeps its own colour.

Where settings, layouts and Ask in branch's handoff are stored: [layout storage data](layout-storage-data.md),
[runtime API](runtime-api.md#layout-storage-api), [backend and permission rationale](layout-storage-design.md)
and the [privacy policy](../PRIVACY.md#what-butter-saves-on-your-computer).

## Known trade-offs

- Holding mounts during a drag moves ChatGPT's first render of the destination area to the
  release, where ChatGPT renders the target turn and its never-rendered neighbours in one task. A
  [drag-release trace](https://github.com/SimianW/butter/blob/b32cdf2985fe6f09f000fd8942aaa0ad8bc78b38/notes/runs/2026-11-04-drag-release/report.md) found that typing right
  after release could wait about 5 s in a long chat, against about 2 s without the preview; time
  until the destination was readable was about the same, and the drag itself stayed smooth
  (held-frame p95 about 30 ms, against 120–1455 ms). In the separate [benchmark](benchmarks.md),
  release readiness was slower with Butter, whose own scripts take about 70 ms of that task.
  Every fix we found changes what you see: skipping the neighbours with estimated heights,
  revealing before they mount, or mounting during the drag.
- Wide tables and visualizations are sized against the app's main content area instead of the
  thread column: about 10 px wider at a 1600 px window.
- Ask in branch's new chat ends at the reply you selected, so it leaves out the turns after it. A
  reply far back in a long chat makes the new tab load earlier pages before it can branch, so
  "Creating branch…" stays up longer.
- Ask in branch depends on ChatGPT's message menu. "Branch in new chat" has no test id or icon, so
  it is matched by its exact English or Simplified Chinese label. When the item isn't found,
  nothing is typed or sent and the new tab shows a failure.
- Butter depends on ChatGPT's current DOM and on the shape of its conversation API responses. If
  ChatGPT changes them the extension mostly stops helping, and because it also wraps fetch, layout
  and scroll events, a partial change could still misbehave.
