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

The new chat shortcut differs from ChatGPT's own Ctrl+Shift+O (Command+Shift+O on a Mac), which
always opens a new chat on its home page and so leaves a project and Temporary Chat; ChatGPT's
"New chat in <project>" button and the project link in a project chat's header open the same
project page Butter goes to. On arrival ChatGPT focuses the message box and keeps the unsent text
of the chat you left as that chat's draft.

The marker, the light fill on bookmarked text, is a CSS custom highlight: Butter gives Chrome the
text ranges to paint and adds no element to ChatGPT's page. It sets one attribute,
`data-butter-marker`, on the paragraph that holds the text and takes it off with the bookmark: the
paint's style applies there only, since a style for every element would slow the whole page. A
formula's glyphs overlap and sit at different heights, so a formula gets the attribute too and is
filled whole. In a code block only the code is filled, and in a table only the cells' text.

A bookmark over several paragraphs stores its place in the first one only, so a fill would stop
short of what was selected. It gets the margin dot instead: Butter sets another attribute,
`data-butter-margin-dot`, on that paragraph, and the dot is its `::before`, placed by its margins
alone, so ChatGPT's paragraph keeps its own position and nothing is measured. A jump to such a
bookmark lands on that paragraph's top, so that the dot is in view, and then flashes the dot once:
an animation of the `::before`, with no attribute to clean up. ChatGPT can mount the answer again
just as the jump stops, so for as long as the flash lasts, a dot drawn in new elements flashes too.
Bookmarks saved before Butter recorded this are recognised by an excerpt that goes on past their
paragraph; when the first paragraph alone fills the excerpt, they keep their fill.

Butter works the marker out again when ChatGPT mounts an answer with bookmarks, when such an answer's
content changes (at most every 250 ms) and when the theme changes. In a chat without bookmarks it does
nothing.

Where settings and bookmarks are stored: [storage](storage.md), the
[runtime API](runtime-api.md) and the [privacy policy](../PRIVACY.md#what-butter-saves-on-your-computer).

## Known trade-offs

- Wide tables and visualizations are sized against the app's main content area instead of the
  thread column: about 10 px wider at a 1600 px window.
- Butter depends on ChatGPT's current DOM and on the shape of its conversation API responses. If
  ChatGPT changes them the extension mostly stops helping. Because it wraps `fetch` (to read the
  conversation) and `requestAnimationFrame` (the stream throttle), a partial change could still
  misbehave.
