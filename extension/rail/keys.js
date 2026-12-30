// The rail's focus and keys (`ButterRailKeys`), for rail/view.js.
// The focus is always in ChatGPT's page, on the page's own view of the rail, which is there unseen
// while the rail frame draws: so every key is the page's own and goes where it goes on any page, and no
// frame ever has to pass one on. The frame's view shows what the page's tells it (`keys`): the ring, the
// row's look and the card.
// `keys` is `{ stop, row, x, ring, card }` and the pointer's part (rail/pointer.js `look`): the focused stop
// (a question id or EARLIER), or the focused row of the card and whether its × has it; whether the
// browser would draw a focus ring; and the stop whose card is open here, by the keyboard, or by the
// pointer while the page has that. Null where there is none.
//
// `view`: the view's elements (`root`, `rail`, `more`, `bmc`, `ticks()`), its `model`, its `card()` and
// `pointer()`, and `post` and `tell`. `framed`: in the frame. test/rail-frame-keys-chromium.test.mjs drives it.
(() => {
  const { EARLIER } = globalThis.ButterRailModel;
  const NONE = Object.freeze({
    ...{ stop: null, row: null, x: false, ring: false, card: null },
    ...{ page: true, at: null, over: null, hot: false, top: 0 },
  });

  function ButterRailKeys(view, framed) {
    const { root, rail, more, bmc, ticks, model, card, pointer, post, tell } = view;
    let keys = NONE; // as last told, or in the frame heard
    // A stop is the index of a tick, or EARLIER for the three dots; it goes by its question's id.
    const stopAt = (t) => (t === EARLIER ? more : ticks()[t]);
    const idAt = (t) => (t === EARLIER ? EARLIER : (model.qs[t]?.id ?? null));
    const stopOf = (id) =>
      id === EARLIER ? EARLIER : id == null ? null : (model.index(id) ?? null);
    const indexOf = (el) => (el === more ? EARLIER : ticks().indexOf(el));
    const rows = () => [...bmc.querySelectorAll('.it')];
    const common = { idAt, indexOf, stopOf };

    if (framed) {
      let hearing = false,
        had = []; // the elements that show the focus, each with the class for it
      const put = (el, name) => {
        el.classList.add(name);
        had.push([el, name]);
      };
      const show = () => {
        // The sheet's pointer put away the card the keyboard opened, or opened another in its place.
        if (!hearing && !keys.page && keys.card != null && model.shown !== stopOf(keys.card)) {
          keys = { ...keys, row: null, card: null };
          post('drop');
        }
        for (const [el, name] of had) el.classList.remove(name);
        had = [];
        const it = keys.row == null ? null : rows()[keys.row],
          el = it ? it.querySelector(keys.x ? '.x' : '.go') : stopAt(stopOf(keys.stop));
        if (it) put(it, 'at');
        if (el && keys.ring) put(el, 'ring');
        const under = keys.over && rows()[keys.over[0]];
        if (under) put(under, 'over');
        if (under && keys.over[1]) put(under.querySelector('.x'), 'over');
      };
      return {
        ...common,
        show,
        focusStop() {}, // the page's to do
        hear({ keys: now }) {
          const was = keys,
            i = stopOf(now.card);
          keys = now;
          hearing = true;
          if (pointer().led(now, was)) {
            if (card().waiting) card().placed();
            if (i != null) model.hold(false);
            card().show(i ?? -2);
          } else if (!now.page && i == null) {
            if (was.card != null && !was.page && (now.stop != null || !model.pointing))
              card().show(-2);
          } else if (!now.page && (now.card !== was.card || now.stop !== was.stop)) {
            model.hold(false);
            if (now.card !== was.card) card().show(-2);
            card().show(i);
          }
          show();
          hearing = false;
          const list = now.page && now.top !== null && bmc.querySelector('.rows');
          if (list) list.scrollTop = now.top;
        },
        // The page has made its clicks land on a card itself; or the page's sheet over it has yet to come.
        ready: () => keys.page,
        inCard: () => keys.row != null,
      };
    }

    // ---- In the page.
    let told = null, // the last `keys`, as JSON; null: nobody hears them
      pressing = false; // the focus moves by a press, which opens no card
    const outside = (el) => !el || !(rail.contains(el) || card().holds(el));
    const focused = () => (outside(root.activeElement) ? null : root.activeElement);
    const show = () => {
      if (told === null || pointer().opening()) return;
      const el = focused(),
        row = el ? rows().findIndex((it) => it.contains(el)) : -1,
        stop = el && row < 0 ? indexOf(el) : null;
      keys = {
        stop: idAt(stop),
        row: row < 0 ? null : row,
        x: row >= 0 && el.className === 'x',
        ring: !!el && !rail.classList.contains('pressed') && el.matches(':focus-visible'),
        card: model.shown === -2 ? null : idAt(model.shown),
        ...pointer().look(),
      };
      const now = JSON.stringify(keys);
      if (now === told) return;
      told = now;
      tell('keys', { keys });
    };
    const soon = () => told === null || queueMicrotask(show);
    const stops = () => [...(more.hidden ? [] : [more]), ...ticks()];
    // Arrows walk the earlier-history dots and the ticks. ArrowLeft on one that holds bookmarks enters
    // its card (#70, #72).
    const railKey = (key, target) => {
      const all = stops(),
        at = all.indexOf(target);
      if (at < 0) return false;
      const k = model.railKey(key, indexOf(target), at, all.length);
      if (!k) return false;
      if (k.card == null) all[k.stop].focus();
      else card().enter(k.card);
      return true;
    };
    rail.addEventListener('focusin', (e) => {
      if (pressing) return;
      if (outside(e.relatedTarget) && !model.pointing) post('reach');
      card().show(indexOf(e.target));
    });
    rail.addEventListener('focusout', (e) => {
      if (!model.pointing && !card().holds(e.relatedTarget)) card().show(-2);
    });
    rail.addEventListener('keydown', (e) => {
      if (railKey(e.key, e.target)) e.preventDefault();
    });
    const anyKey = (e) => {
      rail.classList.remove('pressed');
      card().escape(e);
      if (focused()) soon(); // the ring
    };
    addEventListener('keydown', anyKey, { capture: true });
    for (const el of [rail, view.cardEl])
      for (const type of ['focusin', 'focusout']) el.addEventListener(type, soon);

    return {
      ...common,
      show,
      hear() {},
      ready: () => true,
      heard: () => told !== null, // by a frame, which draws
      inCard: () => card().holds(root.activeElement),
      // Whether the focus is on a stop; whether the card open is that stop's.
      onStop: () => stops().includes(root.activeElement),
      opened: () =>
        rail.contains(root.activeElement) && model.shown === indexOf(root.activeElement),
      focusStop: (t) => stopAt(t)?.focus(),
      // Whether a frame shows the keys from now on.
      told(on) {
        told = on ? '' : null;
        show();
      },
      // The stop `id` was pressed in the frame: it takes the focus as a button does by itself, without
      // the ring the keyboard gives it; null: nothing keeps the focus.
      press(id) {
        rail.classList.add('pressed');
        pressing = true;
        if (id === null) (root.activeElement ?? document.activeElement)?.blur();
        else stopAt(stopOf(id))?.focus({ preventScroll: true });
        pressing = false;
        card().show(-2);
        show();
      },
      // The card is gone in the frame, or shows another stop: its row can't keep the focus.
      drop() {
        if (card().holds(root.activeElement)) root.activeElement.blur();
        card().show(-2);
      },
    };
  }
  globalThis.ButterRailKeys = ButterRailKeys;
})();
