// Isolated world. The jump (`ButterRailJump`): moving the chat to a question or a bookmark from
// the rail, as a glide when the question is near and mounted, otherwise as a trip (rail/trip.js)
// while ChatGPT renders it, loading earlier pages first for the three dots. A turn ChatGPT hasn't
// mounted has no element to scroll to: go where it should be (the turn tracker's estimate), let
// ChatGPT mount it, then align once the readiness waits (rail/readiness.js) pass. A target ChatGPT
// unmounts again during those waits is looked for again, twice at most.
// It privately owns the jump in progress: its token, the journey (a far jump's deadline and
// readiness, carried over when a new click takes the trip over), the pin keeping the clicked
// question aligned until the user scrolls, the bookmark landing, the busy tick and the earlier
// wait. It publishes its status to the rail presentation model: `flying` (only its target is lit),
// `pinned`, the active question (`setActive`), the busy tick and the earlier wait; the model
// decides what is lit. rail/rail.js builds it with `trip()`, the trip once the rail is built (or
// null), and `view`, the rail effects a jump has:
// - `kick()`: what is lit may have changed;
// - `busy()`: the ticks' busy classes follow the model's busy tick;
// - `wait(on)`: an earlier trip loads pages for a bookmark (the three dots blink, their card
//   refills);
// - `found(i, keyboard)`: that bookmark is under question `i` now: focus follows a keyboard trip to
//   its tick, and the dots' card goes away;
// - `trace(step, fields)` (optional): the dev build's trace hook, given each step of a jump
//   (dev/rail-trace.js); `fields()` runs only in the dev build.
// test/rail-jump.test.mjs drives it directly; test/rail-jump-slide.test.mjs, through its slide-in.
(() => {
  const TOP_INSET = 64; // a jumped-to question lands this far below the scroller's top
  const PAGE_AT = 240; // ChatGPT loads earlier messages when scrolled within ~230px of the top
  const MAX_EARLIER = 50; // at most 100 older turns / 60s per click; another click continues
  const MAX_TRIP = 12000;
  const NUDGE = 24; // px a far jump without a drawn question scrolls as the chat comes back
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // `model`: the rail presentation model (rail/model.js); `turns`: the turn tracker (rail/turns.js).
  function ButterRailJump(model, turns, trip, view) {
    const sc = () => turns.scroller;
    const trace = view.trace ?? (() => {});
    const setActive = (id) => {
      if (model.setActive(id)) view.kick();
    };
    // `wait` is the bookmark an earlier trip loads pages for: the dots blink and its row shows a
    // spinner. `waitKeyboard`: that trip came from the keyboard.
    let wait = null,
      waitKeyboard = false;
    const setWait = (next) => {
      wait = next;
      model.journey({ wait: next?.key ?? null });
      view.wait(!!wait);
    };

    let jumpTok = 0,
      goal = null, // where the last jump goes: a question's id, and a bookmark's key
      journey = null;
    const landedAt = () => {
      model.journey({ flying: false });
      view.kick();
    };
    // Stops a jump in progress and shows the chat again at once. `cause`: why (the dev build's trace).
    const cancel = (cause) => {
      trace('cancel', () => ({ tok: jumpTok, cause }));
      jumpTok++;
      journey = null;
      model.journey({ flying: false });
      unpin();
      trip()?.end();
      if (busyTok) setBusy(null);
      if (wait) setWait(null);
    };
    // From a click until the user scrolls, the clicked question stays the current one (`pinned`).
    let anchor = null;
    // Delayed KaTeX or a remounted neighbour can grow even after arrival. While the tick is pinned,
    // size changes keep its question aligned; no polling or layout reads while the chat is idle.
    const follow = (id, tok, off = 0) => {
      anchor?.ro.disconnect();
      const observe = (el) => {
        ro.observe(el);
        if (el.getAttribute('data-turn-key') === id)
          for (let p = el.parentElement; p && p !== sc(); p = p.parentElement) ro.observe(p);
      };
      const ro = new ResizeObserver((entries) => {
        // A remount gets observed by the turn tracker (rail/turns.js); retain the logical id, not the old element.
        for (const e of entries) if (!e.target.isConnected) ro.unobserve(e.target);
        // While the slide-in runs, a write would stop its smooth scroll short (#160); see `arrive` below.
        if (tok !== jumpTok || !model.pinned || anchor.sliding) return;
        align(id, anchor.off);
      });
      anchor = { ro, observe, off };
      turns.each(observe);
    };
    const unpin = () => {
      anchor?.ro.disconnect();
      anchor = null;
      if (!model.pinned) return;
      model.journey({ pinned: false });
      view.kick(); // back to lighting what is on screen; the set kept up to date while pinned
    };
    // A bookmark jump lands on the bookmarked text instead of the question: `land(turn)`, px below the
    // turn's top, or null when the bookmark is stale; `landed()` once the chat has stopped.
    let landing = null;
    const landOff = (el) =>
      (landing && el.getAttribute('data-turn-key') === landing.id && landing.land(el)) || 0;
    // On a live bookmark, not on its question: its own marker shows it (bookmarks/marker.js), so the
    // question's bubble doesn't flash. A stale bookmark lands with the flash, as a question jump does.
    const onBookmark = (el) =>
      !!landing && el.getAttribute('data-turn-key') === landing.id && landing.land(el) != null;
    const targetTop = (el, off = 0) =>
      Math.max(
        0,
        Math.min(
          sc().scrollHeight - sc().clientHeight,
          sc().scrollTop +
            el.getBoundingClientRect().top -
            sc().getBoundingClientRect().top -
            TOP_INSET +
            off +
            landOff(el),
        ),
      );
    // Puts question `id`'s turn, if mounted, `off` px past its landing spot, unless within 2 px.
    const align = (id, off = 0) => {
      const el = turns.el(id),
        t = el && targetTop(el, off);
      if (el && Math.abs(t - sc().scrollTop) > 2) sc().scrollTop = t;
    };
    // Where the turn tracker's estimate puts question `i` at its landing spot (it is not mounted).
    const estimatedTop = (i) => Math.max(0, turns.estimate(i) - TOP_INSET);
    const waits = (globalThis.ButterRailReadiness || require('./readiness.js'))(
      model,
      turns,
      targetTop,
    );
    const gesture = globalThis.ButterLeaveGesture || require('../shared/leave-gesture.js');

    // What a trip to question `i` shows (rail/trip.js `depart`), `el` its turn if mounted, `at` the
    // question the chat is at. No question is drawn for a bookmark's text, nor for one that ChatGPT
    // shows with more than its text (a file, say: `extra`); nor is its look taken from such a one.
    const plain = (turn) => !model.qs[model.index(turn.getAttribute('data-turn-key'))]?.extra;
    const showing = (i, el, at) => {
      const { q, extra } = model.qs[i],
        drawn = { text: q, el, y: el ? null : turns.estimate(i), inset: TOP_INSET, plain };
      return {
        ...{ n: Math.max(1, Math.abs(i - at)), inset: TOP_INSET },
        question: landing || extra ? null : drawn,
      };
    };
    // The question the chat is at: the last jump's, else the one on screen nearest to question `i`.
    const nearest = (i) => {
      const on = model.pinned ? [model.activeId] : turns.onScreen();
      const seen = on.map((id) => model.index(id)).filter((j) => j != null);
      return seen.reduce((a, b) => (Math.abs(b - i) < Math.abs(a - i) ? b : a), seen[0] ?? i);
    };

    // `want`: an earlier trip for a bookmark (its key) on the dots. Pages load only until bookmarks/
    // content.js places it under a question, then the trip lands on its text as a bookmark jump does.
    const jump = async (i, earlier = false, spot = null, want = null) => {
      // Repeated input for the current destination, the question or one bookmark under it, keeps its
      // in-progress readiness work.
      // (Not during an earlier-dots trip: its target moves to older questions as pages arrive.)
      const to = `${model.qs[i].id} ${spot?.key ?? ''}`;
      if (!earlier && trip().active && !journey?.earlier && model.busy && goal === to)
        return trace('repeat', () => ({ i }));
      goal = to;
      landing = spot && !earlier ? { id: model.qs[i].id, ...spot } : null;
      const max = earlier ? 60000 : MAX_TRIP,
        flight = journey ?? { end: performance.now() + max, ready: new Map() };
      flight.earlier = earlier;
      const tok = ++jumpTok,
        end = flight.end,
        live = () => tok === jumpTok && performance.now() < end;
      setWait(want ? { key: want, tok } : null);
      anchor?.ro.disconnect();
      anchor = null;
      let id = model.qs[i].id;
      const at = nearest(i);
      // A click during a trip takes the trip over (its jump is no longer live). Ending it would fade the
      // chat in and out again while the page is busy, showing whatever half-rendered part it is at.
      const relay = trip().take(tok);
      trace('jump', () => ({ tok, i, earlier }));
      setBusy(null);
      model.journey({ flying: true });
      setActive(id);
      model.journey({ pinned: true });
      view.kick(); // setActive kicks only when the index changes
      let el = turns.el(id);
      // Close by: glide there. The path is decided from where the chat was before the gesture's step.
      const from = sc().scrollTop,
        close =
          !earlier &&
          !relay &&
          el &&
          Math.abs(targetTop(el) - from) < sc().clientHeight * 1.5 &&
          !(model.hasPrev && targetTop(el) < PAGE_AT);
      // Before the target can mount and grow: ChatGPT stops following the end (shared/leave-gesture.js).
      const shown = gesture.leave(sc(), earlier ? 0 : el ? targetTop(el) : estimatedTop(i));
      trace('leave', () => ({ tok, shown }));
      if (close) {
        trip().end(); // one still arriving
        journey = null;
        trace('path', () => ({ tok, path: 'glide' }));
        await glide(el, live);
        trace('end', () => ({ tok, landed: tok === jumpTok, el: turns.el(id) }));
        if (tok === jumpTok) landedAt();
        if (live() && model.pinned) follow(id, tok);
        else if (tok === jumpTok) unpin();
        return;
      }
      // Farther away the turn is unmounted or skipped by content-visibility, and rendering it takes the
      // page a second or more (more if arriving at the top makes ChatGPT load earlier messages), during
      // which nothing can paint; scrolling through the real turns in between would render each of them.
      // So the trip is played on the compositor, which keeps animating while the page is busy: the
      // chat fades out, the clicked question comes in, and the chat fades in under it once ChatGPT
      // has rendered the target.
      // Content moves down when going up. Which side the target is on comes from the question the chat
      // is at (a takeover's: the one it replaces). Without another one there, it comes from the mounted
      // turns, whose positions are read now, rather than from records that may be stale.
      journey = flight;
      const seen = new Set();
      const [, b] = turns.measure(seen);
      const m = earlier
        ? 1
        : i !== at
          ? Math.sign(at - i)
          : -(Math.sign(el ? targetTop(el) - from : b < 0 ? turns.estimate(i) - from : i - b) || 1);
      const what = { max, ...(earlier ? { n: 1, lines: true } : showing(i, el, at)) };
      trace('path', () => ({ tok, path: relay ? 'takeover' : 'trip', m }));
      setBusy(want ? null : id, tok); // a bookmark's trip blinks the dots instead
      let landed = false,
        target = want && model.placed(want);
      try {
        if (live())
          await (relay
            ? trip().redirect(m, tok, what)
            : trip().depart(el ?? sc().querySelector('[data-turn-key]'), m, tok, what));
        if (!live()) return;
        if (earlier) {
          const loadEnd = end - 10000; // reserve time to align/reveal after the loading bound
          for (
            let pages = 0;
            !target &&
            model.hasPrev &&
            pages < MAX_EARLIER &&
            live() &&
            performance.now() < loadEnd;
            pages++
          ) {
            // Leave and re-enter the paging band: a prepend can keep the sentinel intersecting.
            sc().scrollTop = PAGE_AT + 32;
            await frame();
            await frame();
            if (!live()) return;
            const page = waits.nextPage(Math.min(10000, loadEnd - performance.now()), live); // arm before scrolling
            sc().scrollTop = 0;
            if (!(await page)) break; // stalled/offline: reveal the oldest loaded question
            await frame();
            id = model.items.find((x) => x.q != null)?.id;
            // The fetch hook reports before React commits. Don't start another page in that gap.
            const until = performance.now() + 2000;
            while (live() && !turns.el(id) && performance.now() < until) {
              sc().scrollTop = 0;
              await frame();
            }
            if (want) {
              await waits.synced(live);
              target = model.placed(want);
            }
          }
          await frame();
          if (!live()) return;
          if (target) {
            // The bookmark's answer is loaded: land on its text (at its question's start if stale).
            id = target;
            i = model.index(id);
            const on = (fn) => {
              const m = model.mark(id),
                b = m?.bookmarks.find((x) => x.key === want);
              return b ? fn(m, b) : null;
            };
            landing = {
              id,
              land: (turn) => on((m, b) => m.land(turn, b)),
              landed: () => on((m, b) => m.landed(b)),
            };
            // Focus follows a keyboard trip to the bookmark's tick; the dots' card goes away.
            setWait(null);
            view.found(i, waitKeyboard);
          } else {
            setWait(null);
            i = 0;
            id = model.qs[0]?.id;
          }
          el = turns.el(id);
          setActive(id);
          setBusy(id, tok);
        }
        const pendingMath = () => waits.pendingMath(id);
        // ChatGPT can unmount the target again after it mounted, and move the chat elsewhere. Lost
        // during the readiness waits, it is looked for again from where the turns are now: at most
        // two more rounds of mount tries and waits, within the deadline. `tried`: this jump's tries.
        let tried = 0,
          lead = 0;
        for (let round = 0; ; round++) {
          if (round) turns.measure(seen);
          el = turns.el(id);
          for (let tries = 0; tries < 8 && !el && live(); tries++) {
            i = model.index(id); // earlier pages may have changed the question's index
            if (i == null) return;
            // Where the records put the target, it didn't mount: measure again and move toward it.
            if (tries) turns.retarget(i, seen);
            const estimate = turns.estimate(i),
              written = estimatedTop(i),
              n = tried++;
            sc().scrollTop = written;
            trace('write', () => ({ tok, tries: n, estimate, written }));
            let f = 0;
            for (; f < 30 && live() && !(el = turns.el(id)); f++) await frame();
            trace('mount', () => ({ tok, frames: f, el, live: live() }));
          }
          if (!el || !live()) return;
          sc().scrollTop = targetTop(el);
          let ready = flight.ready.get(id);
          const top =
            sc().scrollTop + el.getBoundingClientRect().top - sc().getBoundingClientRect().top;
          if (!ready || ready.el !== el || Math.abs(ready.top - top) > 2 || ready.geometry.lost) {
            ready = { el, top, geometry: {} };
            flight.ready.set(id, ready);
          }
          // `here()`: live, and the target not lost (`g.lost`), in every wait from here on.
          const g = ready.geometry,
            here = () => live() && !waits.lost(id, g);
          if (!ready.page) {
            if (!earlier && model.hasPrev && sc().scrollTop < PAGE_AT) {
              trace('waiting', () => ({ tok }));
              await waits.nextPage(4000, here);
              if (!g.lost) await new Promise((r) => setTimeout(r, 150));
              trace('wait', () => ({ tok, wait: 'page', live: live(), lost: g.lost }));
            }
            if (!live()) return;
            ready.page = !g.lost;
          }
          if (!g.lost && (!ready.math || pendingMath())) {
            trace('waiting', () => ({ tok }));
            for (
              const end = performance.now() + 3000;
              here() && performance.now() < end && pendingMath();

            )
              await frame();
            trace('wait', () => ({
              tok,
              wait: 'math',
              live: live(),
              pending: pendingMath(),
              lost: g.lost,
            }));
            if (!live()) return;
            ready.math = !pendingMath();
          }
          // Missing now, the target is being replaced (back within LOST ms) or lost.
          while (!(el = turns.el(id)) && here()) await frame();
          if (!live()) return;
          if (g.lost) {
            el = null; // the next round looks for it; after the last, the jump ends
            if (round === 2 || !model.pinned) break;
            continue;
          }
          lead = reduced() || trip().asked ? 0 : m * NUDGE;
          follow(id, tok, lead); // keep correcting while hidden, during reveal, and across remounts
          // Quiet frames and stable target geometry overlap. Recheck after quiet: it can outlast the
          // geometry check while ChatGPT renders another neighbour. Unrelated total-height growth is OK.
          const hold = { off: lead, state: g };
          trace('waiting', () => ({ tok }));
          const waited = (wait) => () =>
            trace('wait', () => ({ tok, wait, live: live(), lost: g.lost }));
          await Promise.all([
            ready.quiet ? null : waits.quiet(here, 4000).then(waited('quiet')),
            waits.steady(el, here, hold).then(waited('steady')),
            trip().rest(),
          ]);
          if (!live()) return;
          if (!g.lost) {
            ready.quiet = true;
            el = await waits.steady(el, here, hold);
            waited('recheck')(); // since quiet and steady
          }
          if (!g.lost || round === 2 || !model.pinned) break;
        }
        if (!live() || !el?.isConnected || !model.pinned) return;
        if (!trip().asked) flash(el); // else its arrival showed which question it is
        landed = true;
        anchor.off = 0;
        // The pin holds off while a slide-in runs (arrive scrolls with a lead, from 1 px away or more):
        // its write would stop the slide and land the rest in one frame (#160). Once stopped, align at
        // once, also past the deadline, when settle doesn't. Any way out replaces or drops the anchor.
        const slide = anchor;
        slide.sliding = !!lead && Math.abs(targetTop(el) - sc().scrollTop) >= 1;
        await trip().arrive(lead, () => targetTop(el), el);
        slide.sliding = false;
        if (tok === jumpTok && model.pinned) align(id);
        if (tok === jumpTok) {
          landedAt(); // stopped moving; settle only nudges by a few px
          trace('arrived', () => ({ tok }));
          landing?.landed();
        }
        await settle(el, live);
      } finally {
        const expired = tok === jumpTok && performance.now() >= end;
        // A takeover inherits the first click's deadline. At expiry keep a mounted, aligned target;
        // otherwise reveal where ChatGPT got to and release the anchor, without another render.
        if (expired && !landed) {
          el = turns.el(id);
          if (el) {
            // `follow` may still hold it `lead` px short of the landing spot: align it before the reveal.
            const t = targetTop(el);
            if (model.pinned) sc().scrollTop = t;
            landed = Math.abs(t - sc().scrollTop) <= 2;
            if (landed) {
              if (!trip().asked) flash(el);
              landing?.landed();
            }
          }
        }
        trace('end', () => ({ tok, landed, expired, el: turns.el(id), pinned: model.pinned }));
        trip().end(tok);
        if (busyTok === tok) setBusy(null);
        if (wait?.tok === tok) setWait(null);
        if (tok === jumpTok) {
          journey = null;
          landedAt();
          if (landed && model.pinned) follow(id, tok);
          else unpin();
        }
      }
    };

    // The scroll's own end, not the leave gesture step's: that comes first, the chat not moved yet.
    const scrollEnd = (s = sc(), from = s.scrollTop) =>
      new Promise((r) => {
        const wait = () => s.addEventListener('scrollend', end, { once: true });
        const end = () => (s.scrollTop === from ? wait() : r());
        wait();
        setTimeout(r, 1500);
      });
    // The browser's smooth scrolling runs on the compositor: it keeps going if the page is busy.
    const glide = async (el, live) => {
      flash(el);
      // Already there: smooth scrolling won't move, so no scrollend would come.
      const top = targetTop(el);
      if (Math.abs(top - sc().scrollTop) >= 1) {
        const done = scrollEnd();
        sc().scrollTo({ top, behavior: 'smooth' });
        await done;
      }
      if (live()) {
        trace('arrived', () => ({ tok: jumpTok }));
        landing?.landed();
      }
      await settle(el, live);
    };
    // A few quiet frames don't mean neighbouring answers have finished mounting/typesetting. Keep
    // following the question through arrival, including a replacement of its virtualized element.
    const settle = (el, live) => waits.steady(el, live, { max: 2000, span: 350 });
    let busyTok = 0;
    const setBusy = (id, tok = 0) => {
      model.journey({ busy: id });
      busyTok = tok;
      view.busy();
    };

    const flash = (el) => {
      const b = el.querySelector('[data-user-message-bubble]');
      if (!b || onBookmark(el)) return;
      b.removeAttribute('data-butter-flash');
      void b.offsetWidth;
      b.setAttribute('data-butter-flash', '');
      setTimeout(() => b.removeAttribute('data-butter-flash'), 1600);
    };

    return {
      // Jumps to question `i` (a tick's click).
      go: (i) => jump(i),
      // Jumps to bookmark `b`, of `mark` (the model's marks of question `i`): lands on its text.
      bookmark: (i, mark, b) =>
        jump(i, false, {
          key: b.key,
          land: (turn) => mark.land(turn, b),
          landed: () => mark.landed(b),
        }),
      // Loads earlier pages: with bookmark `b` (a row on the dots' card), until its answer is known
      // and mounted, then lands on its text; without, the previous page (a click on the three dots:
      // ChatGPT loads it when the top of the chat comes into view).
      earlier(b, keyboard) {
        if (!sc() || !model.qs.length) return;
        if (b) waitKeyboard = keyboard;
        jump(0, true, null, b ? b.key : null);
      },
      cancel,
      // A turn mounted in the visible scroller (the turn tracker's `mounted`): followed while pinned.
      observe: (el) => anchor?.observe(el),
    };
  }
  globalThis.ButterRailJump = ButterRailJump;
  if (typeof module !== 'undefined') module.exports = ButterRailJump;
})();
