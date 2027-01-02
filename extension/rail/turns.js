// Isolated world. The turn tracker (`ButterRailTurns`): which of ChatGPT's turns are mounted, in
// which scroller, and where. ChatGPT mounts a window of about five turns; `data-turn-key` is the id
// of the turn's question. A MutationObserver on the document finds every turn ChatGPT mounts.
// It privately owns the visible scroller (following ChatGPT's hidden kept copies), the mounted
// turns, the ones on screen in the lit band, each question's last-seen position, the reconcile with
// the conversation, and noticing that the user scrolls. rail/rail.js and its jump (rail/jump.js)
// read it through the interface below; rail.js is told through its callbacks:
// - `changed()`: what the rail shows may have changed (scroller box, reconciled questions);
// - `kick()`: the lit band changed (not called while a jump travels);
// - `sync(s)`: check which conversation is open (a newly visible scroller, `s`, or turn can precede
//   the URL poll);
// - `scrolled(input)`: the user scrolls by `input` (`wheel`, `touch`, `scrollbar`, `middle` for a
//   middle-button press, `key`): a jump in progress stops;
// - `coasted()`: the chat still moves by a scroll from before the jump (a trackpad's momentum);
// - `mounted(el)`: a turn mounted in the visible scroller;
// - `ignore(target)`: a scroll key aimed here is not the chat's (the rail's own host);
// - `side(el)` (optional): a turn mounted in a side chat, whose scroller this tracker leaves alone.
// A side chat's own tracker takes those turns through `found` and, with `watch` false, doesn't
// observe the document itself.
// test/rail-turns.test.mjs drives it directly.
(() => {
  const TURN = '[data-turn-key]';
  // ChatGPT's panel beside the chat, and the pane the chat itself is in (checked on 2026-12-22).
  // A page without them has no side chat, and its one chat is followed as ever.
  const SIDE_CHAT = '[data-work-side-chat="true"], [data-app-shell-focus-area="right-panel"]',
    MAIN_PANE = '[data-app-shell-main-pane="true"]';
  const EDGE = 40; // a turn showing only this much at the top or bottom isn't lit
  const FLUSH = 64; // px: ChatGPT spaces turns 12 px apart, and the shortest turn is ~170 px tall
  // A jump goes on through wheel events that don't say the reader wants to scroll now: a trackpad's
  // momentum from before the click, which comes with no pause of PAUSE ms and never turns round,
  // and a brush of less than SLIGHT px.
  const PAUSE = 150,
    SLIGHT = 8;
  // Scrolling by keyboard too, unless the key goes to a text field, a button or the rail.
  const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' ']);
  // `model`: the rail presentation model (rail/model.js); this reads its questions, box and
  // journey status, and gives it the scroller's box and the mounted turns to reconcile.
  function ButterRailTurns(
    model,
    {
      changed,
      kick,
      sync,
      scrolled,
      coasted = () => {},
      mounted: onMount,
      ignore,
      side = null,
      watch = true,
    },
  ) {
    const { HEADER, COMPOSER } = globalThis.ButterRailModel || require('./model.js');
    const { isReaderInput } =
      globalThis.ButterLeaveGesture || require('../shared/leave-gesture.js');
    let sc = null,
      ioPos = null,
      ioBand = null,
      pane = null; // the main pane around the scroller
    const onScreen = new Set(); // mounted turn elements with any part in view
    const mounted = new Map(); // question id -> its turn element while mounted
    const pos = new Map(); // question id -> top of its turn in scroll coordinates, last seen
    // A turn ChatGPT unmounted (its virtualizer, or the chat's DOM thrown away) is let go, or its
    // detached subtree stays held for the life of the tab. A new element mounted for the question
    // since then stays. A hidden kept copy's turns are still connected, so they stay too.
    const drop = (el) => {
      const id = el.getAttribute('data-turn-key');
      if (mounted.get(id) === el) mounted.delete(id);
      ioPos?.unobserve(el);
      ioBand?.unobserve(el);
      onScreen.delete(el);
    };
    const mountedEl = (id) => {
      const el = mounted.get(id);
      if (el && !el.isConnected) drop(el);
      return el?.isConnected && sc?.contains(el) ? el : null;
    };

    // ChatGPT keeps chats opened earlier in the tab as hidden copies, each with its own scroller, and
    // shows a copy again without remounting anything: follow whichever scroller is visible.
    // Layout is clean in a ResizeObserver callback, so reading it there is free.
    const scrollers = new WeakSet();
    // A side chat in full view covers the main pane, which ChatGPT then makes inert at full size.
    const paneWatch = new MutationObserver(() => changed());
    const ro = new ResizeObserver((es) => {
      for (const e of es) {
        const s = e.target;
        if (!s.isConnected) {
          ro.unobserve(s);
          if (s === sc) {
            model.measure(null); // its chat closed
            changed();
          }
          continue;
        }
        if (e.contentRect.width > 0 && s !== sc) attach(s);
        if (s !== sc) continue;
        const r = s.getBoundingClientRect();
        model.measure({
          top: r.top,
          bottom: r.bottom,
          left: r.left,
          right: r.right - (s.offsetWidth - s.clientWidth),
          gutter: s.offsetWidth - s.clientWidth,
          width: r.width,
        });
        changed();
      }
    });

    const attach = (s) => {
      sync(s); // a newly visible scroller can precede both its turns and the next URL poll
      ioPos?.disconnect();
      ioBand?.disconnect();
      paneWatch.disconnect();
      sc = s;
      pane = s.closest(MAIN_PANE);
      if (pane) paneWatch.observe(pane, { attributes: true, attributeFilter: ['inert'] });
      model.measure(null);
      onScreen.clear();
      // A turn that has left has an empty box, which would read as "wherever the chat is now": its
      // last real position stays.
      ioPos = new IntersectionObserver(
        (es) => {
          for (const e of es)
            if (!e.target.isConnected) drop(e.target);
            else if (e.boundingClientRect.height > 0)
              pos.set(
                e.target.getAttribute('data-turn-key'),
                e.boundingClientRect.top - e.rootBounds.top + sc.scrollTop,
              );
        },
        { root: sc },
      );
      // Every question showing more than EDGE px between the header and the composer is lit. A jump
      // lands its question TOP_INSET down, so the turn above shows only TOP_INSET - HEADER px under the
      // header (its last line or action buttons) and doesn't light too. Not shown while a jump is travelling.
      ioBand = new IntersectionObserver(
        (es) => {
          for (const e of es)
            if (e.isIntersecting && e.target.isConnected) onScreen.add(e.target);
            else onScreen.delete(e.target);
          if (!model.flying) kick();
        },
        { root: sc, rootMargin: `-${HEADER + EDGE}px 0px -${COMPOSER + EDGE}px 0px` },
      );
      for (const el of mounted.values())
        if (!el.isConnected) drop(el);
        else if (sc.contains(el)) {
          ioPos.observe(el);
          ioBand.observe(el);
        }
      if (!reconcileQueued) {
        reconcileQueued = true;
        setTimeout(reconcile, 150);
      }
    };

    let left = -Infinity, // when the last jump left
      scroll = {}; // the wheel's current scroll: since when, its last event, its way and its length
    const wheeled = ({ timeStamp: at, deltaY }) => {
      const way = Math.sign(deltaY);
      if (!(at - scroll.last <= PAUSE) || (way && scroll.way && way !== scroll.way))
        scroll = { from: at, way: 0, px: 0 };
      scroll.last = at;
      scroll.way ||= way;
      scroll.px += Math.abs(deltaY);
      if (scroll.from < left && (model.flying || model.pinned)) coasted();
      else if (!(model.flying && scroll.px < SLIGHT)) scrolled('wheel');
    };

    let reconcileQueued = false;
    const found = (el) => {
      sync();
      const s = el.closest('.thread-scroll-container');
      if (!s) return;
      if (side && s.closest(SIDE_CHAT)) return side(el);
      if (!scrollers.has(s)) {
        scrollers.add(s);
        ro.observe(s);
        // Any user scroll cancels a jump in progress.
        s.addEventListener('wheel', wheeled, { passive: true });
        s.addEventListener('touchstart', () => scrolled('touch'), { passive: true });
        s.addEventListener(
          'pointerdown',
          (e) => {
            if (s !== sc || !isReaderInput(e)) return; // a jump's own leave gesture goes on
            const box = model.box;
            // The scrollbar, or a middle press anywhere in the chat: Chrome's autoscroll.
            if (e.button === 1) scrolled('middle');
            else if (e.target === s && box && e.clientX >= box.right) scrolled('scrollbar');
          },
          { passive: true },
        );
      }
      // A turn replaced under its key is out of reach of the sweep in reconcile: let it go now.
      const id = el.getAttribute('data-turn-key'),
        prev = mounted.get(id);
      if (prev && prev !== el && !prev.isConnected) drop(prev);
      mounted.set(id, el);
      if (s === sc) {
        onMount(el);
        ioPos.observe(el);
        ioBand.observe(el);
      }
      if (!reconcileQueued) {
        reconcileQueued = true;
        setTimeout(reconcile, 150);
      }
    };
    // Text and KaTeX spans make up most insertions while an answer streams: only an element with
    // element children can hold a turn.
    if (watch)
      new MutationObserver((records) => {
        for (const r of records)
          for (const n of r.addedNodes) {
            if (n.nodeType !== 1) continue;
            if (n.matches(TURN)) found(n);
            if (n.firstElementChild) n.querySelectorAll(TURN).forEach(found);
          }
      }).observe(document, { childList: true, subtree: true });
    addEventListener(
      'keydown',
      (e) => {
        const t = e.target;
        // Escape ends a far jump wherever the focus is; loading for a bookmark goes on (rail/card.js).
        if (e.key === 'Escape' && model.busy && !model.wait) return scrolled('key');
        if (
          !SCROLL_KEYS.has(e.key) ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          !(t instanceof Element) ||
          ignore(t)
        )
          return;
        if (
          t.isContentEditable ||
          t.closest('input, textarea, select') ||
          (e.key === ' ' && t.closest('button, a, [role="button"]'))
        )
          return;
        scrolled('key');
      },
      { capture: true, passive: true },
    );

    // Mounted turns in a run are consecutive in the thread: rail/conversations.js adds any the
    // responses didn't cover and drops questions that sit between two of them (old branch).
    // ChatGPT's virtualizer stacks the turns it mounts FLUSH px apart at most, and can keep a far
    // turn mounted: a wider gap holds unmounted turns and starts a new run.
    const reconcile = () => {
      reconcileQueued = false;
      // The virtualizer unmounts turns as it mounts others: let go of those gone, read or not. Here,
      // once per batch of mounts rather than on each, and before the return below so a hidden copy
      // shown or a box not yet measured doesn't keep them.
      for (const old of mounted.values()) if (!old.isConnected) drop(old);
      if (!sc?.isConnected || !model.box?.width) return; // a hidden copy holds another chat's turns
      const runs = [];
      let below = null;
      for (const t of sc.querySelectorAll(TURN)) {
        const r = t.getBoundingClientRect();
        if (below == null || r.top - below > FLUSH) runs.push([]);
        runs.at(-1).push(t.getAttribute('data-turn-key'));
        below = r.bottom;
      }
      const text = (id) =>
        mounted.get(id)?.querySelector('[data-user-message-bubble]')?.textContent.trim();
      if (model.reconcile(runs, text)) changed();
    };

    // Records where the mounted turns are now, adds them to `seen`, and returns their range in `qs`
    // ([Infinity, -1] if none). A turn that is not mounted starts where the mounted one before it ends,
    // which keeps an estimate below a tall turn from landing inside it again. That one ends where its
    // wrapper does: ChatGPT's virtualizer gives each turn's wrapper the height it reserved, and a turn
    // whose blocks have not rendered since it mounted is shorter than that.
    const measure = (seen) => {
      const qs = model.qs;
      const top = sc.getBoundingClientRect().top - sc.scrollTop;
      const ends = new Map(); // a mounted question's index -> where its turn ends
      for (const [id, el] of mounted) {
        if (!el.isConnected) {
          drop(el);
          continue;
        }
        if (!sc.contains(el)) continue;
        const r = el.getBoundingClientRect();
        pos.set(id, r.top - top);
        seen.add(id);
        const j = model.index(id);
        if (j == null) continue;
        const wrapper = el.parentElement;
        ends.set(j, (wrapper?.style.height ? wrapper.getBoundingClientRect() : r).bottom - top);
      }
      for (const [j, end] of ends)
        if (j + 1 < qs.length && !ends.has(j + 1)) {
          pos.set(qs[j + 1].id, end);
          seen.add(qs[j + 1].id);
        }
      return [Math.min(Infinity, ...ends.keys()), Math.max(-1, ...ends.keys())];
    };

    return {
      // The visible chat's scroller (null before one is seen).
      get scroller() {
        return sc;
      },
      // Whether a side chat in full view covers the chat.
      get covered() {
        return !!pane?.inert;
      },
      // The turn keys mounted in scroller `s` (the visible chat's if none is given).
      keys: (s = sc) =>
        s ? [...s.querySelectorAll(TURN)].map((t) => t.getAttribute('data-turn-key')) : [],
      found,
      // Question `id`'s turn element while it is mounted in the visible scroller, else null.
      el: mountedEl,
      // Ids of the mounted turns showing in the lit band.
      onScreen() {
        const ids = [];
        for (const el of onScreen)
          if (el.isConnected) ids.push(el.getAttribute('data-turn-key'));
          else onScreen.delete(el);
        return ids;
      },
      // A jump starts now: a scroll already under way isn't the reader's wish to stop it.
      leaving() {
        left = performance.now();
      },
      // Forgets where every turn was: earlier messages went in above them, or another chat opened.
      forget() {
        pos.clear();
      },
      // Start the lit set over. An observer reports a turn only when it crosses the band, so turns
      // already in view must be observed afresh: ChatGPT can show a chat kept in the tab, or change
      // the URL after mounting the new chat's turns, and clearing alone left no tick lit until a scroll.
      reband() {
        onScreen.clear();
        if (ioBand)
          for (const el of mounted.values())
            if (!el.isConnected) drop(el);
            else if (sc.contains(el)) {
              ioBand.unobserve(el);
              ioBand.observe(el);
            }
      },
      measure,
      // Where question `i`'s turn should be, in scroll coordinates: last seen there, or
      // interpolated between the nearest questions that were (or the chat's ends).
      estimate(i) {
        const qs = model.qs;
        let lo = i,
          hi = i;
        while (lo >= 0 && !pos.has(qs[lo].id)) lo--;
        while (hi < qs.length && !pos.has(qs[hi].id)) hi++;
        const y = (j) => pos.get(qs[j].id);
        if (lo === i) return y(i);
        const end = sc.scrollHeight;
        if (lo < 0 && hi >= qs.length) return (end * i) / qs.length;
        if (lo < 0) return (y(hi) * i) / hi;
        if (hi >= qs.length) return y(lo) + ((end - y(lo)) * (i - lo)) / (qs.length - lo);
        return y(lo) + ((y(hi) - y(lo)) * (i - lo)) / (hi - lo);
      },
      // Question `i` didn't mount where the records put it: ChatGPT has re-measured turns or
      // inserted earlier messages since they were taken. Measures again (as `measure`), then drops
      // the older records between the turns mounted now and the target, so the next estimate starts
      // from these and moves toward the target. ChatGPT keeps a far turn mounted while text in it is
      // selected, so the target can have mounted turns on both sides. Positions in `seen` (read during
      // this jump) stay: after an overshoot they bound the target from the other side.
      retarget(i, seen) {
        const range = measure(seen),
          { qs } = model,
          stale = (j) => j >= 0 && j < qs.length && !mountedEl(qs[j].id);
        let from = i,
          to = i + 1;
        if (range[1] >= 0) {
          while (stale(from - 1)) from--;
          while (stale(to)) to++;
        }
        for (const { id } of qs.slice(from, to)) if (!seen.has(id)) pos.delete(id);
        return range;
      },
      // Calls `fn(el)` for each turn mounted in the visible scroller.
      each(fn) {
        for (const el of mounted.values())
          if (!el.isConnected) drop(el);
          else if (sc.contains(el)) fn(el);
      },
    };
  }
  globalThis.ButterRailTurns = ButterRailTurns;
  if (typeof module !== 'undefined') module.exports = ButterRailTurns;
})();
