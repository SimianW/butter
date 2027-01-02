// The rail's focus and keys (`ButterRailKeys`), for rail/view.js.
// The focus is always in ChatGPT's page, on the page's own view of the rail, whose ticks are there unseen
// while the rail frame draws: so every key is the page's own and goes where it goes on any page, and no
// frame ever has to pass one on. The frame's view shows what the page's tells it (`keys`):
// `{ stop, ring, card }`, by question id or EARLIER, and the pointer's part (rail/pointer.js `look`): the focused
// stop, whether the browser would draw a focus ring, and the stop whose card is open. Null where there is none.
//
// `view`: the view's elements (`root`, `rail`, `more`, `ticks()`), its `model`, its `card()` and `pointer()`,
// and `post` and `tell`. `framed`: in the frame. test/rail-frame-keys-chromium.test.mjs drives it.
(() => {
  const { EARLIER } = globalThis.ButterRailModel;
  function ButterRailKeys(view, framed) {
    const { root, rail, more, ticks, model, card, pointer, post, tell } = view;
    // A stop is the index of a tick, or EARLIER for the three dots; it goes by its question's id.
    const stopAt = (t) => (t === EARLIER ? more : ticks()[t]);
    const idAt = (t) => (t === EARLIER ? EARLIER : (model.qs[t]?.id ?? null));
    const stopOf = (id) =>
      id === EARLIER ? EARLIER : id == null ? null : (model.index(id) ?? null);
    const indexOf = (el) => (el === more ? EARLIER : ticks().indexOf(el));
    const common = { idAt, indexOf, stopOf };

    if (framed) {
      let keys = { stop: null, ring: false }, // as last heard
        ringed = null;
      const show = () => {
        ringed?.classList.remove('ring');
        ringed = keys.ring ? stopAt(stopOf(keys.stop)) : null;
        ringed?.classList.add('ring');
      };
      return {
        ...common,
        show,
        focusStop() {}, // the page's to do
        hear({ keys: now }) {
          keys = now;
          pointer().led(now, stopOf(now.card));
          show();
        },
      };
    }

    // ---- In the page.
    let told = null, // the last `keys`, as JSON; null: nobody hears them
      pressing = false; // the focus moves by a press, which opens no card
    const outside = (el) => !el || !(rail.contains(el) || card().holds(el));
    const focused = () => (outside(root.activeElement) ? null : root.activeElement);
    const show = () => {
      if (told === null) return;
      const el = focused(),
        keys = {
          stop: rail.contains(el) ? idAt(indexOf(el)) : null,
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
      // Whether the focus is on a stop.
      onStop: () => stops().includes(root.activeElement),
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
    };
  }
  globalThis.ButterRailKeys = ButterRailKeys;
})();
