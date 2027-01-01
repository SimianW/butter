// Isolated world, no DOM, no timers, no frames: the rail presentation model (`ButterRailModel`).
// It privately owns what the rail shows: the conversation's questions (rail/conversations.js) and
// each tick's identity, the rail's geometry, the hover wave's progress per question, which ticks
// are lit (opening, a jump's target, the lit band, pinned), which part of a long rail shows
// (rail/window.js), the card (rail/card-state.js) and the bookmark dots. Each half of the rail holds
// one. The view's (rail/view.js, its DOM adapter) is fed the page half's facts, the pointer and time;
// the view patches the DOM from what it returns (the card through rail/card.js, which measures
// what only layout knows: the card's height), schedules frames while it says something moves, and runs
// focus. The page half's (rail/rail.js) has the conversations and the scroller's box; the jump
// (rail/jump.js) reads the questions and marks from it and publishes its status (flying, pinned, the
// active question, the busy tick, the earlier wait) back.
// test/rail-model.test.mjs and test/rail-card.test.mjs drive it through this interface.
(() => {
  const B = () => globalThis.ButterBookmarks || require('../bookmarks/model.js');
  const grid = globalThis.ButterRailGrid || require('./grid.js');
  const strings = (zh) =>
    zh
      ? {
          label: '对话中的问题',
          more: '回到第一个问题，途中加载更早的内容',
          zh: true,
          del: (t) => `删除书签：${t}`,
        }
      : {
          label: 'Questions in this chat',
          more: 'Go to the first question. Earlier ones load on the way.',
          zh: false,
          del: (t) => `Delete bookmark: ${t}`,
        };
  const PITCH_MAX = 14,
    PITCH_MIN = 6, // closer ticks can't be told apart or aimed at: the rail shows a window of them
    COUNT_H = 14, // the room above and below the window for how many ticks it hides (.count in rail/style.js)
    PAD = 10,
    PAD_X = 6, // the rail's padding above and beside its stops (.rail in rail/style.js)
    MORE_H = 16,
    RAIL_W = 52,
    BAR_H = 2; // a tick's bar is BAR_H px high (.bar in rail/style.js)
  const HEADER = 52,
    COMPOSER = 140; // ChatGPT's fixed header and composer overlap the scroller
  const OVERLAY_SCROLLBAR_GAP = 8; // overlay thumbs have no measured gutter; keep their strip clear
  const SIGMA = 20,
    SWELL = 1.6, // hover wave: width in px, extra width at the pointer
    NEAR = 0.75; // the most opacity it gives the ticks beside the pointer's
  const REST = { s: 1, o: 0.4 },
    ACTIVE = { s: 1.75, o: 1 };
  // Earlier history that isn't loaded yet: its key in the marks and its index are both EARLIER
  // (-1, the three dots' index; ButterBookmarks.EARLIER).
  const EARLIER = -1;
  // The three dots' span from the ticks' right end: their 2 px padding, three 3 px dots and two
  // 3 px gaps (see .more in rail/style.js).
  const DOTS_W = 17;

  // `convs`: the conversations, for a side chat's rail those `beside()` the chat's model.
  function ButterRailModel(
    convs = (globalThis.ButterRailConversations || require('./conversations.js'))(),
  ) {
    const wave = (globalThis.ButterRailWave || require('./wave.js'))();
    const win = (globalThis.ButterRailWindow || require('./window.js'))((id) => idxOf.get(id));
    const State = globalThis.ButterRailCardState || require('./card-state.js');
    let TXT = strings(false),
      box = null; // the scroller's measured box: { top, bottom, left, right, gutter, width }
    // The questions and their index as of the last render: re-derived one frame after the items
    // change, as the ticks are.
    let qs = Object.freeze([]),
      idxOf = new Map(),
      geo = null; // { y: rail top, dots: the three dots' centre, top: the ticks' top, size: their height,
    // pitch } in viewport px; null while off
    // The pointer over the rail, the stop the keyboard is on (a question's id or EARLIER), and the
    // questions in the lit band, taken once per kick.
    let pointerY = null,
      lastX = 0,
      focusId = null,
      litIds = new Set();
    // What lights a tick besides the band: the opening prediction and the jump.
    let opening = false,
      activeId = null,
      active = -1,
      flying = false,
      pinned = false,
      busyId = null,
      wait = null; // the bookmark key an earlier trip loads pages for
    // Bookmarks: question id or EARLIER -> { count, fresh, bookmarks, stale, land, landed, remove },
    // the items revision they were worked out from, and the ids with a dot drawn.
    let marks = new Map(),
      marksRev = -1;
    const dotIds = new Set();
    const tickY = (i) => geo.top + win.y(i);
    const inset = (innerWidth) =>
      box ? Math.round(innerWidth - box.right + 4 + (box.gutter ? 0 : OVERLAY_SCROLLBAR_GAP)) : 0;
    // Tick under a viewport y, from the rail's own geometry. -1 = the three dots, -2 = none.
    const indexAt = (y) => {
      if (!geo) return -2;
      return onDots(y) ? EARLIER : win.index(y - geo.top);
    };
    const onDots = (y) => convs.hasPrev && y >= geo.dots - MORE_H / 2 && y < geo.dots + MORE_H / 2;
    // The stop at `x` in the rail and the viewport's `y`, as `indexAt`; null beside the stops.
    const stopAt = (x, y) =>
      geo &&
      x >= PAD_X &&
      x < RAIL_W - PAD_X &&
      (onDots(y) || (y >= geo.top && y < geo.top + geo.size))
        ? indexAt(y)
        : null;
    // The y of stop `i`'s centre (EARLIER: the three dots) once the window is where it is going.
    const stopY = (i) => (i === EARLIER ? geo.dots : geo.top + win.end(i));
    const idAt = (i) => (i === EARLIER ? EARLIER : qs[i]?.id);
    // A mark's index, or null while it has no place: the three dots show only while earlier
    // history isn't loaded.
    const markAt = (id) => (id === EARLIER ? (convs.hasPrev ? EARLIER : null) : idxOf.get(id));
    // Whether index `i` (a tick, or EARLIER for the three dots) holds bookmarks.
    const holds = (i) => (i === EARLIER ? markAt(EARLIER) != null : i >= 0) && marks.has(idAt(i));
    // Whether tick j is lit: the opening prediction, a jump's target, the band.
    const lit = (j) =>
      opening
        ? j === qs.length - 1
        : flying
          ? j === active
          : litIds.has(qs[j].id) || (pinned && j === active);
    // Where the wave is: the y of its crest and the stop there, the pointer's before the keyboard's; null for
    // none.
    const crest = () => {
      if (pointerY !== null) return { y: pointerY, stop: indexAt(pointerY) };
      const stop = focusId === null ? null : markAt(focusId);
      return stop == null ? null : { y: stop === EARLIER ? geo.dots : tickY(stop), stop };
    };
    // What each tick goes to with the wave at `at`: `[s, o, t]`.
    const targetOf = (at) => (j) => {
      const on = lit(j);
      let s = on ? ACTIVE.s : REST.s,
        o = on ? ACTIVE.o : REST.o,
        t = 1;
      if (at) {
        const d = (tickY(j) - at.y) / SIGMA,
          g = Math.exp((-d * d) / 2);
        s = Math.max(s, REST.s + SWELL * g);
        o = j === at.stop ? 1 : Math.max(o, REST.o + (NEAR - REST.o) * g);
        t = 1 + 0.6 * g;
      }
      return [s, o, t];
    };
    // Each dot's right edge 4 px left of its tick's current length, centred on the tick's row: the
    // wave's frames place them with the ticks' widths, so a dot needs no motion of its own. Earlier
    // history's dot sits the same way beside the three dots, which don't move.
    const place = () => {
      const out = [];
      if (!geo) return out;
      const half = B().DOT / 2;
      for (const id of dotIds) {
        if (id === EARLIER) {
          out.push([id, `${-B().dotBeside(DOTS_W)}px ${(geo.dots - geo.y - half).toFixed(2)}px`]);
          continue;
        }
        const j = idxOf.get(id);
        if (j == null || wave.scale(j) == null) continue;
        out.push([
          id,
          `${(-B().dotRight(wave.scale(j))).toFixed(2)}px ${(tickY(j) - geo.y - half).toFixed(2)}px`,
        ]);
      }
      return out;
    };
    const api = {
      lang(zh) {
        TXT = strings(zh);
      },

      // ---- The conversation (rail/conversations.js).
      // Shows conversation `c`; on a change, forgets its marks and the active question. False when it is already in view.
      open(c) {
        if (!convs.open(c)) return false;
        marks = new Map();
        marksRev = -1;
        activeId = null;
        active = -1;
        return true;
      },
      beside: () => convs.beside(),
      holding: (keys) => convs.holding(keys),
      page: (m) => convs.page(m),
      send: (m) => convs.send(m),
      reconcile: (runs, text) => convs.reconcile(runs, text),
      // A question's index in the last render's questions, the tick under a y, a tick's centre.
      index: (id) => idxOf.get(id),
      indexAt,
      stopAt,
      tickY,
      stopY,
      holds,

      // ---- Measured facts.
      measure(b) {
        box = b;
      },
      // The rail's right inset from the viewport's right edge, as drawn (`--r`); 0 before a box.
      inset,

      // ---- Render, in the adapter's order: `questions()`, then whether it `shows(off)`; then
      // `hide()`, or `layout(innerWidth, devicePixelRatio)` once the DOM is built.
      questions() {
        const first = qs[0]?.id;
        qs = Object.freeze(convs.items.filter((x) => x.q != null));
        idxOf = new Map(qs.map((x, i) => [x.id, i]));
        card.moved(idxOf.get(first) ?? 0);
        return qs.length;
      },
      shows(off) {
        const [only, other] = qs; // one question alone has nowhere else to go
        return (
          !off &&
          !!box &&
          box.width >= 560 &&
          !!only &&
          (!!other || convs.hasPrev || marks.has(only.id))
        );
      },
      hide() {
        geo = null;
      },
      // Where the rail sits at device pixel ratio `dpr`: its top `y`, height and `right` inset, and the
      // CSS of the trip's layers (`trip`). The page half places the pointer sheet by it: none of it depends on
      // where the window is.
      seat(innerWidth, dpr = 1) {
        const n = qs.length;
        active = idxOf.get(activeId) ?? -1;
        // Centered in the part of the chat that isn't under the header or the composer.
        const top = box.top + HEADER,
          bottom = box.bottom - COMPOSER,
          moreH = convs.hasPrev ? MORE_H : 0,
          free = bottom - top - 2 * PAD - moreH,
          fit = (free * 0.85) / n,
          long = fit < PITCH_MIN,
          least = grid.atLeast(PITCH_MIN, dpr);
        // As layout keeps it, so the ticks are where it puts them.
        const pitch = long ? least : Math.max(least, grid.snap(Math.min(PITCH_MAX, fit), dpr)),
          count = long ? COUNT_H : 0,
          shown = long ? Math.floor(Math.min(free * 0.85, free - 2 * count) / pitch) : n,
          size = Math.max(1, shown) * pitch;
        const height = 2 * PAD + moreH + 2 * count + size;
        const y = Math.round(((top + bottom) / 2 - height / 2) * dpr) / dpr; // on a device pixel
        geo = { y, dots: y + PAD + MORE_H / 2, top: y + PAD + moreH + count, size, pitch };
        win.fit(
          qs.map((x) => x.id),
          { pitch, size, dpr },
        );
        const colW = Math.min(760, box.width - 96); // the text column, for the three dots' lines
        return {
          y,
          height,
          right: inset(innerWidth),
          trip: [
            ['--wl', `${Math.round((box.left + box.right - colW) / 2)}px`],
            ['--ww', `${Math.round(colW)}px`],
            ['--wt', `${Math.round(top)}px`],
            ['--wh', `${Math.round(bottom - top)}px`],
          ],
        };
      },
      // The ticks now at device pixel ratio `dpr` (rail/grid.js): the rail's top `y`; per bar its style
      // (`[transform, opacity]`), nudge (CSS px down) and whether it is busy; the three dots hidden;
      // the host's CSS.
      layout(innerWidth, dpr = 1) {
        const { y, right, trip } = api.seat(innerWidth, dpr),
          n = qs.length;
        // While a chat is opening the bars show the prediction at once, in step with the ticks
        // moving; new bars start at rest.
        const bars = wave.carry(
          qs.map((x) => x.id),
          (j, kept) => {
            const a = j === n - 1 ? ACTIVE : REST;
            return opening ? [a.s, a.o, 1] : (kept ?? [REST.s, REST.o, 1]);
          },
        );
        return {
          y,
          bars,
          nudges: qs.map((_, i) => grid.nudge(tickY(i) - BAR_H / 2, BAR_H, dpr)),
          busy: qs.map((x) => x.id === busyId),
          moreHidden: !convs.hasPrev,
          css: [
            ['--r', `${right}px`],
            ['--y', `${y}px`],
            ['--pitch', `${geo.pitch}px`],
            ['--size', `${geo.size}px`],
            ...trip,
          ],
        };
      },

      // ---- The wave. `band(ids)`: the questions in the lit band now; `kick(now)`: true when a frame
      // must be scheduled (none is, and the rail shows). `frame(now)`: one frame's bar styles
      // (`[j, transform, opacity]`, changed bars only) and dot places, and whether to schedule the
      // next; null once the rail went off.
      band(ids) {
        litIds = new Set(ids);
      },
      kick: (now) => !!geo && wave.start(now),
      frame(now) {
        // The rail went off after this frame was queued: the questions may have changed but not the
        // bars, and the ticks have no geometry. The next kick starts the wave again.
        if (!geo) {
          wave.stop();
          return null;
        }
        // The bars' targets depend on where the window has come to.
        let to = null;
        const { bars, moving } = wave.frame(now, (j) => (to ??= targetOf(crest()))(j), win.glide);
        return { bars, dots: place(), moving };
      },

      // ---- The window of a long rail. `view`: what it shows now, or null when every tick shows. It goes after
      // the lit ticks (`follow`), to stop `i` (`reveal`), by a wheel event, or to a `spot` another view tells of
      // (`aim`), easing in the wave's frames; `settle`: it is there. Under the pointer it always is.
      get view() {
        return geo && win.long ? { offset: win.offset, above: win.above, below: win.below } : null;
      },
      follow() {
        if (!geo || !win.long) return;
        const on = api.lit;
        if (on.length) win.follow(on[0], on.at(-1));
      },
      reveal: (i) => void (geo && win.reveal(Math.max(0, i))),
      wheel: (e) => void win.wheel(e),
      aim(spot) {
        win.aim(spot);
        if (pointerY !== null) win.settle();
      },
      settle: () => win.settle(),
      // The opening prediction: the latest question stays lit until rail.js sees the chat settle.
      opening(on) {
        opening = on;
      },

      // ---- The jump's status. `setActive(id)`: true when the active tick moved.
      setActive(id) {
        activeId = id;
        const i = idxOf.get(id) ?? -1;
        if (i === active) return false;
        active = i;
        return true;
      },
      // Any of `{ flying, pinned, busy: question id or null, wait: bookmark key or null }`.
      journey(s) {
        if ('flying' in s) flying = s.flying;
        if ('pinned' in s) pinned = s.pinned;
        if ('busy' in s) busyId = s.busy;
        if ('wait' in s) wait = s.wait;
      },
      busyAt: (i) => qs[i]?.id === busyId,

      // ---- The pointer and the card.
      // The pointer at (x, y) over the rail. True when it heads left while a bookmark card shows:
      // on its way to the card it crosses other ticks, and within the card's height the card stays.
      move(x, y) {
        pointerY = y;
        win.settle();
        const was = lastX;
        lastX = x;
        return card.rows && x < was;
      },
      // The pointer left the rail (or a setting took it away). True when a bookmark card stays
      // while the pointer crosses the gap onto it.
      leave() {
        pointerY = null;
        return card.rows;
      },
      // The keyboard is on stop `id` (a question's id or EARLIER), its ring showing; null: on none. True when
      // that is news.
      focusAt(id) {
        if (id === focusId) return false;
        focusId = id;
        return true;
      },
      // ---- Bookmarks. `setMarks(revision, groups)` from the bookmark session; `decorate()` the
      // ticks' and the three dots' names and the dots to drop (`[id, fade]`), create or update
      // (`{ id, create, fresh, q, size, look }`, look null beside the three dots) and place.
      setMarks(revision, groups) {
        marks = groups;
        marksRev = revision ?? -1;
      },
      mark: (id) => marks.get(id),
      decorate() {
        const labels = qs.map((x) => B().tickLabel(x.q, marks.get(x.id)?.bookmarks, TXT.zh));
        const more = B().moreLabel(TXT.more, marks.get(EARLIER)?.bookmarks, TXT.zh);
        const drop = [],
          dots = [];
        for (const id of dotIds)
          if (!marks.has(id) || markAt(id) == null || !geo) {
            dotIds.delete(id);
            drop.push([id, markAt(id) != null && !!geo]);
          }
        if (!geo) return { labels, more, drop, dots, place: [] };
        for (const [id, m] of marks) {
          const i = markAt(id);
          if (i == null) continue;
          const create = !dotIds.has(id);
          dotIds.add(id);
          // Beside the three dots always solid, as bookmarks in unloaded history count as live.
          const look = i === EARLIER ? null : B().dotLook(m.bookmarks);
          dots.push({ id, create, fresh: m.fresh, q: i, size: B().DOT, look });
        }
        return { labels, more, drop, dots, place: place() };
      },
      // The question the bookmark `key` is under now, other than the three dots; null while none.
      placed(key) {
        for (const [id, m] of marks)
          if (id !== EARLIER && idxOf.has(id) && m.bookmarks.some((b) => b.key === key)) return id;
        return null;
      },
      // Whether the marks are those of the items as they are now (an earlier trip waits for it).
      synced: () => marksRev >= convs.rev,
    };
    const card = State(api);
    Object.assign(api, card.intents);
    // What the model publishes, read only.
    const published = {
      text: () => TXT, // the strings in the page's language
      conv: () => convs.conv, // the conversation in view (rail/conversations.js)
      items: () => convs.items, // its items, frozen
      hasPrev: () => convs.hasPrev, // earlier history is still unloaded
      rev: () => convs.rev, // its items revision
      qs: () => qs, // the questions as of the last render, frozen
      box: () => box, // the scroller's measured box
      marks: () => marks, // question id or EARLIER -> its mark
      moving: () => wave.moving, // a frame is scheduled
      flying: () => flying, // the jump's status as it published it
      pinned: () => pinned,
      busy: () => busyId,
      activeId: () => activeId, // the active question, whether or not it has a tick
      wait: () => wait, // the bookmark key an earlier trip loads pages for
      active: () => active, // the active tick's index, -1 for none (the dev build's bug file)
      lit: () => qs.flatMap((_, j) => (lit(j) ? [j] : [])), // the lit ticks' indexes
      spot: () => win.spot, // where the window is going; null without one
      current: () => qs.findIndex((_, j) => lit(j)), // the lit tick nearest the top of the view; -1 for none
      pointing: () => pointerY !== null, // the pointer is over the rail
      pointed: () => (pointerY === null ? null : indexAt(pointerY)), // and the stop it is on
      shown: () => card.shown, // the card's stop (-2: none) and whether it lists bookmarks
      shownBm: () => card.rows,
      held: () => card.held, // a click or Escape put the card away (`hold`)
    };
    for (const [name, get] of Object.entries(published)) Object.defineProperty(api, name, { get });
    return api;
  }
  Object.assign(ButterRailModel, {
    RAIL_W,
    BAR_H,
    PAD,
    MORE_H,
    COUNT_H,
    HEADER,
    COMPOSER,
    REST,
    EARLIER,
  });
  globalThis.ButterRailModel = ButterRailModel;
  if (typeof module !== 'undefined') module.exports = ButterRailModel;
})();
