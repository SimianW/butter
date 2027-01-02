// Isolated world, no DOM, no timers: which stop's card shows and what is on it (`ButterRailCardState`),
// which rail/model.js holds and publishes as its own. A stop is the index of a tick, or EARLIER for the three
// dots. It reads the questions, the bookmarks and each stop's place from the `model`; rail/card.js draws
// the card. test/rail-card.test.mjs drives it through the model.
(() => {
  const B = () => globalThis.ButterBookmarks || require('../bookmarks/model.js');
  const EARLIER = -1,
    NONE = -2;
  const HELD = -2; // no stop's index: the card is held away on all of them
  const EDGE = 8; // px a card stays clear of the chat's top and bottom
  const PAGE = 10; // stops PageUp and PageDown go past
  const cut = (q) => (q.length > 400 ? `${q.slice(0, 400)}…` : q);

  function ButterRailCardState(model) {
    // The stop whose card shows; whether it lists bookmarks; the stop a click or Escape put it away on (null:
    // none; HELD: every stop) until the pointer or the keyboard comes back.
    let shown = NONE,
      rows = false,
      held = null;
    const zh = () => model.text.zh;
    // The three dots' card: their meta line ("Earlier questions · k bookmarks", or "Loading
    // earlier questions…" while messages load for one of them), then the bookmarks.
    const fillEarlier = () => {
      const c = B().card(model.mark(EARLIER).bookmarks, { earlier: true }, zh()),
        { wait } = model,
        title = wait ? c.wait : c.meta;
      return { id: EARLIER, card: c, meta: title, group: title, wait };
    };
    // A tick's card when its question holds bookmarks: the question's text, then its bookmarks.
    const fillQuestion = (i) => {
      const { qs, hasPrev, wait } = model,
        { id, q } = qs[i],
        at = hasPrev ? { back: qs.length - i } : { n: i + 1, total: qs.length },
        c = B().questionCard(q, model.mark(id).bookmarks, at, zh());
      return { id, card: c, text: c.text, group: c.group, wait };
    };
    // Where the card of stop `i` goes: its centre `cy`, level with the stop, and the `top` and `bottom` it
    // stays between.
    const placeOf = (i) => ({
      cy: model.stopY(i),
      top: model.box.top + EDGE,
      bottom: model.box.bottom - EDGE,
    });

    return {
      get shown() {
        return shown;
      },
      get rows() {
        return rows;
      },
      get held() {
        return held !== null;
      },
      // `by` questions came in above the first.
      moved(by) {
        if (shown >= 0) shown += by;
        if (held >= 0 && held !== null) held += by;
      },
      intents: {
        // The card for stop `i` (-2: none), or null when nothing changes: `inert` (it takes no
        // pointer), and either `hide` or how to show it: `instant` (appear in place rather than slide),
        // `qb`/`bare` (its bookmark looks), the fill (`earlier`, or `meta`, `metaHidden`, `text` and a
        // `question` fill), and where it goes (`placeOf`).
        hover(i) {
          const bm = model.holds(i);
          if (i === shown && bm === rows) return null;
          if (held !== null && i !== NONE) {
            if (held === HELD || i === held) return null;
            held = null; // the reader has gone on to another stop
          }
          const was = shown;
          shown = i;
          rows = bm;
          if (i === NONE) return { inert: true, hide: true };
          const out = { inert: !bm, instant: was === NONE, qb: bm, bare: bm && i === EARLIER };
          if (out.bare) return Object.assign(out, { earlier: fillEarlier() }, placeOf(i));
          const { qs, hasPrev, text } = model,
            dots = i === EARLIER,
            back = () => B().sentence(B().fromLatest(qs.length - i, zh()));
          return Object.assign(
            out,
            {
              meta: dots ? '' : hasPrev ? back() : `${i + 1} / ${qs.length}`,
              metaHidden: dots,
              text: dots ? text.more : cut(qs[i].q),
              question: bm ? fillQuestion(i) : null,
            },
            placeOf(i),
          );
        },
        // A click or Escape put the card away (true) until the pointer goes on to another stop or comes back
        // to the rail; with the pointer off the rail, on every stop. Or the pointer or the keyboard came back
        // (false).
        hold(on) {
          held = on ? (model.pointed ?? HELD) : null;
        },
        // Forgets which card shows, so that the next hover fills it afresh; the stop it showed.
        unshow() {
          const i = shown;
          shown = NONE;
          return i;
        },
        // The card open on the three dots or a tick follows its bookmarks (a deletion, or one leaving
        // the three dots as its answer loads), keeping keyboard focus on the same row (`at`, -1 when
        // none). Null, `{ back: i }` (the card no longer holds any: hide it and focus stop `i` back
        // if focus was in it), or the new fill with the `row` to focus.
        refill(at) {
          if (!rows || shown === NONE) return null;
          if (!model.holds(shown)) return { back: shown };
          const fill = placeOf(shown);
          if (shown === EARLIER) fill.earlier = fillEarlier();
          else fill.question = fillQuestion(shown);
          const count = (fill.earlier ?? fill.question).card.rows.length;
          return Object.assign(fill, { row: Math.min(Math.max(at, 0), count - 1) });
        },
        // Keys on stop `t`, the one at `at` of `count` in order, the three dots first while shown. ArrowLeft on
        // one that holds bookmarks enters its card (`{ card: t }`); the others go to another stop (`{ stop }`,
        // its place in that order).
        railKey(key, t, at, count) {
          if (key === 'ArrowLeft' && model.holds(t)) {
            held = null;
            return { card: t };
          }
          const to = {
            ...{ ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + PAGE, PageUp: at - PAGE },
            ...{ Home: 0, End: count - 1 },
          }[key];
          if (to === undefined) return null;
          held = null;
          return { stop: Math.max(0, Math.min(count - 1, to)) };
        },
        // Keys in a bookmark card, on row `at` of `count`: arrows between rows, Delete removes one,
        // ArrowRight or Escape go back to the tick or the three dots (`back`); while earlier messages
        // load for it, Escape also puts the three dots' card away (`hide`); the loading goes on.
        cardKey(key, at, count) {
          if (!rows) return null;
          const d = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0;
          if (key === 'Escape' || key === 'ArrowRight')
            return { back: shown, hide: key === 'Escape' && shown === EARLIER && !!model.wait };
          if (at >= 0 && d) return { row: Math.max(0, Math.min(count - 1, at + d)) };
          if (at >= 0 && (key === 'Delete' || key === 'Backspace')) return { remove: at };
          return null;
        },
      },
    };
  }
  globalThis.ButterRailCardState = ButterRailCardState;
  if (typeof module !== 'undefined') module.exports = ButterRailCardState;
})();
