// Pure geometry for a seek release's landing (seek/landing-main.js): whether a text box is in view,
// the semantic retarget, and the search for an estimated release target that does not mount
// (findTurn, finder; turnRow and findInput read the release's mounted turns).
(function (root) {
  'use strict';
  function visibleRect(r, box, view, tolerance = 0.5) {
    return (
      !!r &&
      [
        r.top,
        r.bottom,
        r.left,
        r.right,
        r.width,
        r.height,
        box.top,
        box.bottom,
        box.left,
        box.right,
        view.top,
        view.bottom,
        view.left,
        view.right,
      ].every(Number.isFinite) &&
      r.width > 0 &&
      r.height > 0 &&
      r.top >= Math.max(box.top, view.top) - tolerance &&
      r.bottom <= Math.min(box.bottom, view.bottom) + tolerance &&
      r.left >= Math.max(box.left, view.left) - tolerance &&
      r.right <= Math.min(box.right, view.right) + tolerance
    );
  }
  function semanticTarget({ scrollTop, realY, previewY, maxScroll, tolerance = 2 }) {
    if (![scrollTop, realY, previewY, maxScroll].every(Number.isFinite) || maxScroll < 0)
      return null;
    const delta = realY - previewY;
    if (Math.abs(delta) <= tolerance) return null;
    const to = Math.max(0, Math.min(maxScroll, scrollTop + delta));
    if (Math.abs(to - scrollTop) <= tolerance) return null;
    return { to, delta, clamped: Math.abs(to - scrollTop - delta) > tolerance };
  }
  // A seek destination's turn did not mount where the frozen model put it: an estimated turn near
  // it is taller or shorter than the model says, and only that one mounts there. Where to look
  // next, from the turns mounted now ({ index, top, bottom } in scroll coordinates, from turnRow):
  // the target's top is after the last one before it, or before the first one after it, moved by
  // the model's spacing (`tops`: its turn tops) between them; the scroll goes `offset` from there
  // (findInput passes -insetTop: the target's top, at the start of whatever slot ChatGPT gives it).
  // Null when none is mounted or they span the target.
  function findTurn({ index, mounted, tops, gap = 0, offset, maxScroll }) {
    if (!mounted.length) return null;
    const first = mounted.reduce((x, y) => (y.index < x.index ? y : x)),
      last = mounted.reduce((x, y) => (y.index > x.index ? y : x));
    if (first.index <= index && last.index >= index) return null;
    const top =
      last.index < index
        ? last.bottom + gap + tops[index] - tops[last.index + 1]
        : first.top - (tops[first.index] - tops[index]);
    return Math.max(0, Math.min(maxScroll, top + offset));
  }
  // A mounted turn's row: its parent's rect, only when that parent is the turn's own row (not the
  // scroller, holding no other turn, taller than 0: not a `display: contents` or shared wrapper).
  // Null otherwise; the search uses no other element's rect.
  function turnRow(turn, sc) {
    const p = turn.parentElement;
    if (!p || p === sc || p.querySelectorAll('[data-turn-key]').length !== 1) return null;
    const r = p.getBoundingClientRect();
    return r.height > 0 ? r : null;
  }
  // findTurn's input for release session `a` (preview-main.js's commit): its destination, the
  // frozen model's turn tops, and the mounted turns that have their own row (turnRow), in scroll
  // coordinates. The offset is -insetTop: the search aims at the target's top.
  function findInput(a) {
    const at = new Map(a.prep.model.map((t) => [t.id, t.index])),
      origin = a.sc.getBoundingClientRect().top - a.sc.scrollTop;
    const mounted = [...a.sc.querySelectorAll('[data-turn-key]')].flatMap((t) => {
      const index = at.get(t.getAttribute('data-turn-key')),
        r = index == null ? null : turnRow(t, a.sc);
      return r ? [{ index, top: r.top - origin, bottom: r.bottom - origin }] : [];
    });
    return {
      index: a.destination.index,
      mounted,
      tops: a.prep.model.map((t) => t.top),
      gap: a.prep.gap,
      offset: -a.insetTop,
      maxScroll: a.sc.scrollHeight - a.sc.clientHeight,
    };
  }
  // The release's search for a destination turn that stays unmounted. `finder()` returns `step`,
  // called each frame with the clock, scrollTop and `look()` (findTurn's input, read only when a
  // search is due). Once scrollTop has stayed put for `frames` consecutive unmounted frames and
  // `ms` ms, it returns where findTurn says to look, at most `limit` times; otherwise null. A
  // scrollTop change, a frame with the target mounted, or a search starts the stillness over.
  function finder({ limit = 4, frames = 5, ms = 250 } = {}) {
    let at = NaN,
      since = 0,
      still = 0,
      found = 0;
    // `top`: NaN on a frame where the target is mounted, which starts the stillness over.
    return (now, top, look) => {
      if (found >= limit) return null;
      if (top !== at) {
        [at, since, still] = [top, now, 0];
        return null;
      }
      if (++still < frames || now - since < ms) return null;
      [since, still] = [now, 0];
      const to = findTurn(look());
      if (!Number.isFinite(to) || Math.abs(to - top) < 1) return null;
      found++;
      at = NaN;
      return to;
    };
  }
  const api = { visibleRect, semanticTarget, findTurn, findInput, finder };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.__butterLandingCheck = api;
})(globalThis);
