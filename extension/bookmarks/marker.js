// Isolated world. The marker (`ButterBookmarkMarker`): bookmarked text keeps a light butter fill for
// as long as its bookmark exists. It owns what is marked on the page and when that is drawn again.
// bookmarks/content.js hands it the bookmark session's groups; each group's `fill(turn, b, seen)`
// says what bookmark `b` covers in its question's turn: `{ ranges, elements }`, or null when it is
// stale or its answer isn't in the page.
// - `ranges` cover its text, painted as one CSS custom highlight, so text under two bookmarks is no
//   darker.
// - `elements` are ChatGPT's own: the paragraph, whose style the highlight takes, and each formula,
//   which is filled whole. They get the attribute `data-butter-marker`, its value the theme.
// The colours are in bookmarks/marker.css.
(() => {
  const R = ButterPageReader;
  const ATTRIBUTE = 'data-butter-marker',
    HIGHLIGHT = 'butter-marker',
    PAUSE = 250; // ms between draws while an answer changes, as when it streams
  let groups = new Map(), // question id -> its bookmarks' group (bookmarks/session.js)
    marked = false, // whether the last draw left anything marked
    watching = false,
    frame = 0,
    timer = 0;
  // The turns that hold bookmarks, watched one by one: streaming inserts thousands of nodes, and
  // almost always in a turn without any.
  const changes = new MutationObserver(() => {
    timer ||= setTimeout(draw, PAUSE);
  });
  // Before the next paint: a turn is marked in the frame that first shows it.
  const request = () => {
    if (groups.size || marked) frame ||= requestAnimationFrame(draw);
  };

  // Works out everything that should be marked now, then makes the page match. It keeps no turn or
  // element between draws, so what ChatGPT unmounted is let go.
  function draw() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    changes.disconnect();
    const theme = ButterTheme.dark() ? 'dark' : 'light',
      ranges = [],
      elements = new Set();
    for (const turn of groups.size ? R.turns() : []) {
      const group = groups.get(R.turnKeyOf(turn));
      if (!group) continue;
      changes.observe(turn, { childList: true, characterData: true, subtree: true });
      const seen = new Map(); // the turn's answers, read once for all their bookmarks
      for (const b of group.bookmarks) {
        const fill = group.fill(turn, b, seen);
        if (!fill) continue;
        for (const r of fill.ranges) ranges.push(r);
        for (const el of fill.elements) elements.add(el);
      }
    }
    if (ranges.length) CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges));
    else CSS.highlights.delete(HIGHLIGHT);
    for (const el of document.querySelectorAll(`[${ATTRIBUTE}]`))
      if (!elements.has(el)) el.removeAttribute(ATTRIBUTE);
    for (const el of elements)
      if (el.getAttribute(ATTRIBUTE) !== theme) el.setAttribute(ATTRIBUTE, theme);
    marked = elements.size > 0;
  }

  // The theme, as the rail follows it (rail/rail.js), from the first bookmark on.
  const watchTheme = () => {
    watching = true;
    new MutationObserver(request).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ButterTheme.ATTRIBUTES,
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () =>
      setTimeout(request, 50),
    ); // theme "System"
  };

  globalThis.ButterBookmarkMarker = {
    // The bookmarks to mark from now on: the groups of the conversation in view, none when it has no
    // bookmarks or bookmarks are off.
    show(next) {
      groups = next;
      if (groups.size && !watching) watchTheme();
      request();
    },
    // The rail rendered: another copy of the chat may be the one showing.
    redraw: request,
    // ChatGPT mounted `turn`.
    mounted(turn) {
      if (groups.size && groups.has(R.turnKeyOf(turn))) request();
    },
  };
})();
