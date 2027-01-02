// Isolated world, no DOM, no timers: the rail's window (`ButterRailWindow`), which rail/model.js holds. A rail
// with more ticks than fit shows a part of them, `size` px of a strip in which each tick takes `pitch` px. The
// window owns how far down the strip it is, and so where a tick is in it, which one a y is on, and how many it
// hides at each end. A place has two values: where the window is going, and where it is now, which eases there in
// the wave's frames (`glide`) or is there at once (`settle`). What it shows is on a whole device pixel, so that
// every bar stays as thick as the others (rail/grid.js). test/rail-window.test.mjs drives it.
(() => {
  const FADE = 24; // px at an end that hides ticks in which they fade (.window in rail/style.js)
  const LINE = 16; // px of a wheel event that counts in lines

  // `indexOf(id)`: the index now of a question's tick.
  function ButterRailWindow(indexOf) {
    let ids = [],
      pitch = 0,
      size = 0,
      dpr = 1,
      to = 0,
      now = 0,
      rest = 0, // what the wheel moved less than a device pixel
      placed = false; // it has a place in this chat; else the next one it gets is its first
    const snap = (px) => Math.round(px * dpr) / dpr;
    const last = () => Math.max(0, Math.ceil((ids.length * pitch - size) * dpr - 1e-6) / dpr);
    const go = (px) => {
      const was = to;
      to = Math.max(0, Math.min(last(), snap(px)));
      if (!placed) now = to;
      placed = true;
      return to !== was;
    };
    const offset = () => snap(now);
    const above = () => Math.max(0, Math.ceil(offset() / pitch - 0.5 - 1e-6));
    const below = () =>
      Math.max(0, ids.length - 1 - Math.floor((offset() + size) / pitch - 0.5 + 1e-6));
    const clear = () => Math.min(FADE, size / 4);

    return {
      // The questions' ids in order, and the room for their ticks. The window stays on the question at its top,
      // whatever came in above it, or the nearest one left; with none of its questions left it waits for a
      // first place.
      fit(next, room) {
        const top = Math.floor(to / (pitch || 1)),
          here = (id) => indexOf(id) !== undefined,
          kept = ids.slice(top).find(here) ?? ids.slice(0, top).findLast(here);
        const by = kept === undefined ? 0 : indexOf(kept) * room.pitch - ids.indexOf(kept) * pitch;
        placed = kept !== undefined && (placed || last() === 0);
        ids = next;
        ({ pitch, size, dpr } = room);
        if (!placed) to = now = 0;
        else {
          go(to + by);
          now = Math.max(0, Math.min(last(), now + by));
        }
      },
      // Whether there are ticks it does not show.
      get long() {
        return last() > 0;
      },
      // How far down the strip it is, and how many ticks are above and below it.
      get offset() {
        return offset();
      },
      get above() {
        return above();
      },
      get below() {
        return below();
      },
      // Tick i's centre from the window's top, now and where the window is going; the tick at y, of those it shows.
      y: (i) => (i + 0.5) * pitch - offset(),
      end: (i) => (i + 0.5) * pitch - to,
      index: (y) =>
        Math.max(above(), Math.min(ids.length - 1 - below(), Math.floor((y + offset()) / pitch))),

      // ---- Moving it. Each says whether it has another place to go to.
      // Just so far that the ticks from `a` to `b` are in its middle half; those nearest `a` if it is too small.
      follow(a, b) {
        const low = (b + 1) * pitch - 0.75 * size,
          high = a * pitch - 0.25 * size;
        if (!placed) return go((low + high) / 2);
        return go(Math.min(Math.max(to, low), high));
      },
      // Just so far that tick i is clear of the fades.
      reveal: (i) =>
        go(Math.min(Math.max(to, (i + 1) * pitch - size + clear()), i * pitch - clear())),
      // By a wheel event, at once.
      wheel({ deltaY, deltaMode = 0 }) {
        const want = to + rest + deltaY * [1, LINE, size][deltaMode],
          moved = go(want);
        rest = to > 0 && to < last() ? want - to : 0;
        now = to;
        return moved;
      },
      // Where it is going as a question at its top and px below that question's top, which stands for the same
      // ticks in another list of them; `aim` goes there, if that question is in this one.
      get spot() {
        const top = Math.min(ids.length - 1, Math.floor(to / (pitch || 1)));
        return last() > 0 && placed ? { id: ids[top], px: snap(to - top * pitch) } : null;
      },
      aim(spot) {
        const i = spot ? indexOf(spot.id) : undefined;
        return i !== undefined && last() > 0 && go(i * pitch + spot.px);
      },
      settle() {
        now = to;
      },
      // Goes the share `k` of what is left. True while it has not arrived.
      glide(k) {
        now += (to - now) * k;
        if (Math.abs(to - now) < 0.5 / dpr) now = to;
        return now !== to;
      },
    };
  }
  ButterRailWindow.FADE = FADE;
  globalThis.ButterRailWindow = ButterRailWindow;
  if (typeof module !== 'undefined') module.exports = ButterRailWindow;
})();
