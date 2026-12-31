// Isolated world, no timers. Where a jump from the rail lands (`ButterRailLanding`), for rail/jump.js: INSET px
// below the scroller's top, the question's bubble or, for a jump to a bookmark, its text.
// ChatGPT shows a date above some questions, and nothing tells which before the turn mounts. So a question
// lands by its bubble, not by its turn's top; one shown with more than its text (`extra`: a picture, a file)
// lands with that in view. test/rail-jump-question.test.mjs drives it through the jump.
(() => {
  const INSET = 64; // px
  // `model`: the rail presentation model (rail/model.js); `turns`: the turn tracker (rail/turns.js).
  function ButterRailLanding(model, turns) {
    const sc = () => turns.scroller,
      key = (el) => el.getAttribute('data-turn-key'),
      top = (el) => el.getBoundingClientRect().top;
    const land = {
      INSET,
      // A bookmark jump lands on the bookmarked text instead of the question: `{ id, land, landed }`, the
      // question it is under, `land(turn)`, px below the turn's top, or null when the bookmark is stale,
      // and `landed()` once the chat has stopped. Null for a question.
      bookmark: null,
      // On a live bookmark, not on its question: its own marker shows it (bookmarks/marker.js), so the
      // question's bubble doesn't flash. A stale bookmark lands with the flash, as a question jump does.
      onBookmark: (el) =>
        !!land.bookmark && key(el) === land.bookmark.id && land.bookmark.land(el) != null,
      // Whether ChatGPT shows the question in `el` with nothing but its text.
      plain: (el) => !model.qs[model.index(key(el))]?.extra,
      // The scrollTop that puts turn `el` `off` px past its landing spot, or as near as the chat goes.
      targetTop: (el, off = 0) =>
        Math.max(
          0,
          Math.min(
            sc().scrollHeight - sc().clientHeight,
            sc().scrollTop + top(el) - top(sc()) - INSET + off + below(el),
          ),
        ),
      // Puts question `id`'s turn, if mounted, `off` px past its landing spot, unless within 2 px.
      align(id, off = 0) {
        const el = turns.el(id),
          t = el && land.targetTop(el, off);
        if (el && Math.abs(t - sc().scrollTop) > 2) sc().scrollTop = t;
      },
      // Where the turn tracker's estimate puts question `i` at its landing spot (it is not mounted).
      estimatedTop: (i) => Math.max(0, turns.estimate(i) - INSET),
    };
    // How far below the top of turn `el` the part is that lands.
    const below = (el) => {
      if (land.onBookmark(el)) return land.bookmark.land(el);
      const bubble = land.plain(el) && el.querySelector('[data-user-message-bubble]');
      return bubble ? top(bubble) - top(el) : 0;
    };
    return land;
  }
  globalThis.ButterRailLanding = ButterRailLanding;
  if (typeof module !== 'undefined') module.exports = ButterRailLanding;
})();
