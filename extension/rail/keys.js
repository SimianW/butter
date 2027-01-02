// The rail's focus and keys (`ButterRailKeys`), for rail/view.js.
// The focus is always in ChatGPT's page, on the page's own view of the rail, whose ticks are there unseen
// while the rail frame draws: so every key is the page's own and goes where it goes on any page, and no
// frame ever has to pass one on. The frame's view shows what the page's tells it (`keys`):
// `{ stop, ring, card, spot }`, by question id or EARLIER, and the pointer's part (rail/pointer.js `look`): the focused
// stop, whether the browser would draw a focus ring, the stop whose card is open, and where the window of a long
// rail is (rail/window.js). Null where there is none.
// Where a ring shows, the rail looks as it does under the pointer: the wave is at the stop, on its background.
// Tab comes to one stop only: the one that had the focus last while the focus is on the rail or its card, else the
// question being read, which is also the one named current.
// The page's view says where the window goes: after the question being read, but not while the pointer is on the
// rail or its card or a ring shows; to a stop that gets the ring; and with the wheel (rail/pointer.js).
//
// `view`: the view's elements (`root`, `rail`, `more`, `ticks()`), its `model`, its `card()` and `pointer()`,
// `kick`, and `post` and `tell`. `framed`: in the frame. test/rail-frame-keys-chromium.test.mjs drives it.
(() => {
  const { EARLIER } = globalThis.ButterRailModel;
  function ButterRailKeys(view, framed) {
    const { root, rail, more, ticks, model, card, pointer, post, tell, kick } = view;
    // A stop is the index of a tick, or EARLIER for the three dots; it goes by its question's id.
    const stopAt = (t) => (t === EARLIER ? more : ticks()[t]);
    const idAt = (t) => (t === EARLIER ? EARLIER : (model.qs[t]?.id ?? null));
    const stopOf = (id) =>
      id === EARLIER ? EARLIER : id == null ? null : (model.index(id) ?? null);
    const indexOf = (el) => (el === more ? EARLIER : ticks().indexOf(el));
    const common = { idAt, indexOf, stopOf };
    // The look of the ring's stop; true when the ring came to another one.
    const wear = ({ stop, ring }) => {
      rail.classList.toggle('focus', ring);
      return model.focusAt(ring ? stop : null) && ring;
    };

    if (framed) {
      let keys = { stop: null, ring: false }, // as last heard
        ringed = null;
      const show = () => {
        ringed?.classList.remove('ring');
        ringed = keys.ring ? stopAt(stopOf(keys.stop)) : null;
        ringed?.classList.add('ring');
        wear(keys);
        pointer().place();
        kick();
      };
      return {
        ...common,
        show,
        update: show,
        focusStop() {}, // the page's to do
        hear({ keys: now }) {
          keys = now;
          pointer().led(now, stopOf(now.card));
          show();
        },
      };
    }

    // ---- In the page.
    let told = '', // the last `keys`, as JSON
      heard = false, // by a frame
      pressing = false, // the focus moves by a press, which opens no card
      tabbed = null, // the stop Tab comes to
      current = null; // the question being read
    const outside = (el) => !el || !(rail.contains(el) || card().holds(el));
    const focused = () => (outside(root.activeElement) ? null : root.activeElement);
    const stops = () => [...(more.hidden ? [] : [more]), ...ticks()];
    const rove = () => {
      const at = focused(),
        now = ticks()[model.current] ?? null,
        all = stops();
      if (now !== current) {
        current?.removeAttribute('aria-current');
        now?.setAttribute('aria-current', 'true');
        current = now;
      }
      const next = [rail.contains(at) ? at : null, at && tabbed, now, tabbed, all.at(-1)].find(
        (el) => el && all.includes(el),
      );
      if (!next || next === tabbed) return;
      if (tabbed) tabbed.tabIndex = -1;
      next.tabIndex = 0;
      tabbed = next;
    };
    // What the focus is on; the window goes along with a ring.
    const look = () => {
      const el = focused(),
        keys = {
          stop: rail.contains(el) ? idAt(indexOf(el)) : null,
          ring: !!el && !rail.classList.contains('pressed') && el.matches(':focus-visible'),
        };
      if (wear(keys)) model.reveal(stopOf(keys.stop) ?? EARLIER);
      return keys;
    };
    const show = () => {
      const keys = look();
      if (!keys.ring && !rail.classList.contains('hot')) model.follow();
      Object.assign(keys, pointer().look(), {
        card: model.shown === -2 ? null : idAt(model.shown),
        spot: model.spot,
      });
      const now = JSON.stringify(keys);
      if (now === told) return;
      told = now;
      kick();
      if (heard) tell('keys', { keys });
    };
    const update = () => {
      rove();
      show();
    };
    const soon = () => queueMicrotask(update);
    // Arrows, PageUp, PageDown, Home and End walk the earlier-history dots and the ticks. ArrowLeft on one
    // that holds bookmarks enters its card (#70, #72).
    const railKey = (key, target) => {
      const all = stops(),
        at = all.indexOf(target);
      if (at < 0) return false;
      const k = model.railKey(key, indexOf(target), at, all.length);
      if (!k) return false;
      if (k.card == null) all[k.stop].focus({ preventScroll: true });
      else card().enter(k.card);
      return true;
    };
    rail.addEventListener('focusin', (e) => {
      if (pressing) return;
      if (outside(e.relatedTarget) && !model.pointing) post('reach');
      look();
      card().show(indexOf(e.target));
    });
    rail.addEventListener('focusout', (e) => {
      if (!model.pointing && outside(e.relatedTarget)) card().show(-2);
    });
    rail.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return; // the browser's, as Alt+ArrowLeft is Back
      if (railKey(e.key, e.target)) e.preventDefault();
    });
    const anyKey = (e) => {
      rail.classList.remove('pressed');
      if (e.key === 'Tab') model.hold(false); // the keyboard comes to the rail anew
      card().escape(e);
      if (focused()) soon(); // the ring
    };
    addEventListener('keydown', anyKey, { capture: true });
    for (const el of [rail, view.cardEl])
      for (const type of ['focusin', 'focusout']) el.addEventListener(type, soon);

    return {
      ...common,
      show,
      update,
      hear() {},
      // Whether the focus is on a stop.
      onStop: () => stops().includes(root.activeElement),
      focusStop: (t) => stopAt(t)?.focus({ preventScroll: true }),
      // Whether a frame shows the keys from now on.
      told(on) {
        heard = on;
        told = '';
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
