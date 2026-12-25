// Isolated world. The marker (`ButterBookmarkMarker`): bookmarked text keeps a light butter fill for
// as long as its bookmark exists, and a bookmark that spans several paragraphs, whose place is known
// in the first one only, gets a margin dot beside that one instead. It owns what is marked on the
// page and when that is drawn again. bookmarks/content.js hands it the bookmark session's groups;
// each group's `marker(turn, b, seen)` says what bookmark `b` gets in its question's turn:
// `{ ranges, elements }` or `{ dot }`, or null when it is stale or its answer isn't in the page.
// - `ranges` (static, each inside one text node) cover its text, painted as one CSS custom highlight,
//   so text under two bookmarks is no darker. Only paragraphs near the view are in it: in each frame
//   that changes the page, Chrome goes through every text node a highlight holds, in view or not.
// - `elements` are ChatGPT's own: the paragraph, whose style the highlight takes, and each formula,
//   which is filled whole. They get the attribute `data-butter-marker`, its value the theme.
// - `dot` is ChatGPT's paragraph. It gets `data-butter-margin-dot`, its value the theme too.
// The colours and the dot's place are in bookmarks/marker.css. `flash` rings a margin dot once.
(() => {
  const R = ButterPageReader;
  const FILL = 'data-butter-marker',
    DOT = 'data-butter-margin-dot',
    HIGHLIGHT = 'butter-marker',
    MARGIN = 4000, // px round the view that are near it: as far as Chrome paints ahead of a scroll
    PAUSE = 250, // ms between draws while an answer changes, as when it streams
    FLASH = 1600; // ms, as the question bubble's flash (stream/containment.css)
  let groups = new Map(), // question id -> its bookmarks' group (bookmarks/session.js)
    marked = false, // whether the last draw left anything marked
    watching = false,
    frame = 0,
    timer = 0,
    drawn = 0, // when the last draw was
    highlight = null,
    fills = new WeakMap(), // a marked paragraph -> its ranges, in the highlight or not
    far = new WeakSet(), // the paragraphs left out of the highlight
    trimmed = false, // whether any is
    flash = null; // the margin dot's flash: its bookmark's key, start, end and the elements that have it
  // The turns that hold bookmarks, watched one by one: streaming inserts thousands of nodes, and
  // almost always in a turn without any.
  const changes = new MutationObserver((records) => {
    timer ||= setTimeout(draw, PAUSE);
    if (unfill(records) && performance.now() - drawn > PAUSE) request();
  });
  // The ranges are static, so one whose text node now says something else would fill the wrong words
  // until the next draw: it goes at once, before the next paint. Text added after it leaves it as is.
  // Returns whether any went from the highlight.
  const unfill = (records) => {
    const before = new Map(); // changed text node -> its text before these changes
    for (const { type, target, oldValue } of records)
      if (type === 'characterData' && !before.has(target))
        if (target.parentElement?.closest(`[${FILL}]`)) before.set(target, oldValue);
    let went = false;
    if (before.size)
      for (const p of paragraphs()) {
        const kept = fills.get(p).filter((r) => {
          const { startContainer: n, startOffset: from, endOffset: to } = r;
          if (!before.has(n) || before.get(n).slice(from, to) === n.data.slice(from, to))
            return true;
          went = highlight.delete(r) || went;
          return false;
        });
        fills.set(p, kept);
      }
    return went;
  };
  // The marked paragraphs in the page that have text to fill.
  const paragraphs = () =>
    [...document.querySelectorAll(`[${FILL}]`)].filter((el) => fills.has(el));
  // Told after the paint, so a paragraph is filled until this says it is far. While the page is busy
  // Chrome scrolls on through what it has painted: with a margin of one screen, a fast scroll showed
  // text without its fill. A paragraph without a box is in a hidden chat, which can show again at once.
  const near = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect: box } of entries) {
        const ranges = fills.get(target) ?? [];
        if (isIntersecting) {
          far.delete(target);
          for (const r of ranges) highlight.add(r);
        } else if (box.height || !target.isConnected) {
          far.add(target);
          trimmed = true;
          for (const r of ranges) highlight.delete(r);
        }
      }
    },
    { rootMargin: `${MARGIN}px`, scrollMargin: `${MARGIN}px` },
  );
  // Takes every marked paragraph as near again, until `near` has looked at each anew.
  const forget = () => {
    trimmed = false;
    far = new WeakSet();
    near.disconnect();
  };
  const fillAll = () => {
    if (!trimmed) return;
    forget();
    for (const p of paragraphs()) {
      for (const r of fills.get(p)) highlight.add(r);
      near.observe(p);
    }
  };
  // A scroll that leaps past the margin in one frame is painted before `near` tells. A scroller's first
  // one counts as a leap.
  const tops = new WeakMap(); // scroller -> its scrollTop at its last scroll event
  const scrolled = ({ target }) => {
    const el = target.scrollingElement ?? target,
      top = el.scrollTop,
      leap = Math.abs(top - tops.get(el));
    tops.set(el, top);
    if (!(leap < MARGIN / 2)) fillAll();
  };
  // Before the next paint: a turn is marked in the frame that first shows it.
  const request = () => {
    if (groups.size || marked) frame ||= requestAnimationFrame(draw);
  };

  // Leaves `attribute`, naming the theme, on exactly these elements.
  const label = (attribute, elements, theme) => {
    for (const el of document.querySelectorAll(`[${attribute}]`))
      if (!elements.has(el)) el.removeAttribute(attribute);
    for (const el of elements)
      if (el.getAttribute(attribute) !== theme) el.setAttribute(attribute, theme);
  };

  // A ring round paragraph `block`'s margin dot: it holds, then fades. Nothing moves, so it is the same
  // with reduced motion.
  const ring = (block, theme) => {
    const shadow = (part) =>
      `0 0 0 4px color-mix(in srgb, var(--butter-margin-dot-${theme}) ${part}%, transparent)`;
    return block.animate(
      [
        { boxShadow: shadow(50) },
        { boxShadow: shadow(50), offset: 0.35, easing: 'ease-out' },
        { boxShadow: shadow(0) },
      ],
      { duration: FLASH, pseudoElement: '::before' },
    );
  };

  // Works out everything that should be marked now, then makes the page match. It keeps no turn between
  // draws and paragraphs only weakly, so what ChatGPT unmounted is let go.
  function draw() {
    if (frame) forget(); // more than a change in a marked answer
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    drawn = performance.now();
    changes.disconnect();
    const theme = ButterTheme.dark() ? 'dark' : 'light',
      ranges = new Map(), // paragraph -> its ranges, of all its bookmarks
      elements = new Set(),
      dots = new Set(),
      flashing = new Set();
    for (const turn of groups.size ? R.turns() : []) {
      const group = groups.get(R.turnKeyOf(turn));
      if (!group) continue;
      changes.observe(turn, { childList: true, characterDataOldValue: true, subtree: true });
      const seen = new Map(); // the turn's answers, read once for all their bookmarks
      for (const b of group.bookmarks) {
        const got = group.marker(turn, b, seen);
        if (got?.dot) dots.add(got.dot);
        if (got?.dot && b.key === flash?.key) flashing.add(got.dot);
        if (got?.ranges?.length) {
          const [p] = got.elements;
          if (!ranges.has(p)) ranges.set(p, []);
          for (const r of got.ranges) ranges.get(p).push(r);
        }
        for (const el of got?.elements ?? []) elements.add(el);
      }
    }
    for (const p of paragraphs()) if (!ranges.has(p)) near.unobserve(p);
    fills = new WeakMap(ranges);
    highlight = new Highlight();
    for (const [p, own] of ranges) {
      near.observe(p);
      if (!far.has(p)) for (const r of own) highlight.add(r);
    }
    if (ranges.size) CSS.highlights.set(HIGHLIGHT, highlight);
    else CSS.highlights.delete(HIGHLIGHT);
    label(FILL, elements, theme);
    label(DOT, dots, theme);
    const now = performance.now();
    if (now > flash?.end) flash = null;
    if (flash && flashing.size) {
      // From the first dot drawn. When ChatGPT mounts the answer again meanwhile, it goes on there.
      flash.start ??= now;
      flash.end = flash.start + FLASH;
      for (const el of flashing)
        if (!flash.on.has(el)) {
          flash.on.add(el);
          ring(el, theme).currentTime = now - flash.start;
        }
    }
    marked = elements.size + dots.size > 0;
  }

  // From the first bookmark on: the theme, as the rail follows it (rail/rail.js), and what can bring
  // far text into view, or onto paper, within one frame.
  const watch = () => {
    watching = true;
    document.addEventListener('scroll', scrolled, { capture: true, passive: true });
    for (const type of ['resize', 'beforeprint']) addEventListener(type, fillAll);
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
      if (groups.size && !watching) watch();
      request();
    },
    // The rail's jump to the bookmark with this key has stopped: its margin dot, being small, flashes
    // once. Filled text needs no more, and a stale bookmark has nothing drawn.
    flash(key) {
      flash = { key, end: performance.now() + FLASH, start: null, on: new WeakSet() };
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
