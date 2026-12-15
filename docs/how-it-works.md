# How it works

ChatGPT gets slow in long chats because every streamed update makes Chrome restyle and re-lay out
the whole conversation. Smoother streaming cuts that work in two places, each described in the
header comment of its file under `extension/`: the container rule (`stream/containment.css`) and
the stream throttle (`stream/throttle-main.js`). The terms are in the [glossary](../GLOSSARY.md).

The container rule is most of the win: the thread's inner wrapper stops being a size container,
so Chrome no longer interleaves style and layout for the whole conversation on every update. The
stream throttle lets ChatGPT's stream smoother publish at most once every 250 ms; the smoother
reveals text by elapsed time, so the text arrives in bigger steps, not later. Both are best effort:
each does nothing when it cannot find what it looks for in ChatGPT's page. Neither skips
off-screen content, so pressing Enter in a long chat still costs the one long frame ChatGPT spends
laying out the previous answer.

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

Where settings, bookmarks and Ask in branch's handoff are stored: [storage](storage.md), the
[runtime API](runtime-api.md) and the [privacy policy](../PRIVACY.md#what-butter-saves-on-your-computer).

## Known trade-offs

- Wide tables and visualizations are sized against the app's main content area instead of the
  thread column: about 10 px wider at a 1600 px window.
- Ask in branch's new chat ends at the reply you selected, so it leaves out the turns after it. A
  reply far back in a long chat makes the new tab load earlier pages before it can branch, so
  "Creating branch…" stays up longer.
- Ask in branch depends on ChatGPT's message menu. "Branch in new chat" has no test id or icon, so
  it is matched by its exact English or Simplified Chinese label. When the item isn't found,
  nothing is typed or sent and the new tab shows a failure.
- Butter depends on ChatGPT's current DOM and on the shape of its conversation API responses. If
  ChatGPT changes them the extension mostly stops helping. Because it wraps `fetch` (to read the
  conversation) and `requestAnimationFrame` (the stream throttle), a partial change could still
  misbehave.
