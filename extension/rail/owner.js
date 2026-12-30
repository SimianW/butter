// Isolated world. Who has the pointer over the rail (`ButterRailOwner`), for rail/frames.js: the page's own
// ticks, as in a rail without frames, or the pointer sheets above them, in the extension's process.
// The sheets have it only while a jump the reader started is under way and the focus is on a rail stop: that is
// when ChatGPT blocks the page and the reader slides over the rail. A jump is over once the chat has
// landed and the page has then been calm for a while, with no press held on the rail and its card's
// list at rest, or at once when it is
// cancelled. (A press on one side whose release came to the other: rail/press.js.)
// A press on a sheet reaches the page as a message, which a key struck after it can overtake: the key then
// acts on what had the focus before. On a stop that does no harm. If the focus leaves it during a jump, for
// the composer say, the sheets lose the pointer; but Chrome sends it elsewhere only once the page has drawn
// again. So until the sheet has said that every press was sent (`unsure`), an Enter that would send a draft is
// dropped, never held nor struck again. A press heard of late takes the focus, as it would have, unless the
// reader has gone on since: typed, sent, or pressed elsewhere.
// test/rail-owner.test.mjs drives it; test/rail-frame-stall-chromium.test.mjs and
// test/rail-frame-click-chromium.test.mjs in Chromium.
(() => {
  const CALM = 500, // ms after a landing without a frame later than GAP: ChatGPT has done rendering
    GAP = 50,
    LONGEST = 3000, // and no longer than this
    STILL = 150, // ms without a scroll: the card's list has come to rest
    LIMIT = 2000; // ms after which a sheet that never answers is taken to have nothing to say

  // `root`: the shadow root of `host`. `keys`: the page's (rail/keys.js); `change(sheets)`: the sheets have the
  // pointer from now on, or the page; `settled()`: Chrome sends it there by now; `ask(n)`: has a sheet say
  // (`answer`) when it has sent every press it got; `slack()`: ms by which the frames' clock may be wrong.
  function ButterRailOwner({ host, root, keys, change, settled, ask, slack }) {
    let running = false, // the frame draws
      jumping = false,
      calm = 0, // the wait for it after a landing
      sheets = false, // they have the pointer
      down = false, // a press in the page is not over
      held = false, // nor one on a sheet
      rolling = 0, // the card's list scrolls, on either side
      typed = -Infinity, // when the reader last typed or sent something
      pressed = -Infinity, // and pressed something in the page
      heard = 0, // counts the presses heard of
      unsure = false, // a press made on the sheet may still be on its way
      holding = false, // an Enter that was dropped is still held down
      asked = 0,
      last = 0, // the question whose answer makes sure
      limit = 0,
      waiting = null; // what waits for an answer: { n, heard, run }
    const mine = (e) => e.isTrusted !== false;
    const clock = (e) => performance.timeOrigin + e.timeStamp;
    const onStop = () => document.activeElement === host && keys.onStop();

    const certain = () => {
      clearTimeout(limit);
      unsure = false;
      last = 0;
    };
    const look = () => {
      const now = running && jumping && onStop();
      if (now === sheets || (now && (down || rolling))) return;
      sheets = now;
      if (now) last = 0;
      else {
        unsure = true;
        clearTimeout(limit);
        limit = setTimeout(certain, LIMIT);
        // The page's next frame tells Chrome, which has drawn it by the one after.
        const n = (last = ++asked);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (last !== n) return;
            settled();
            ask(n);
          }),
        );
      }
      change(now);
    };

    // ---- The jump.
    const over = () => {
      cancelAnimationFrame(calm);
      calm = 0;
      jumping = false;
      look();
    };
    const landed = () => {
      let start, since, was; // the times of frames
      const step = (now) => {
        start ??= since = now;
        if (down || held || now - was > GAP) since = now;
        was = now;
        if ((now - since >= CALM && !rolling) || now - start >= LONGEST) over();
        else calm = requestAnimationFrame(step);
      };
      calm = requestAnimationFrame(step);
    };

    const rolls = () => {
      clearTimeout(rolling);
      rolling = setTimeout(() => {
        rolling = 0;
        look();
      }, STILL);
    };
    root.addEventListener('scroll', rolls, { capture: true, passive: true });

    // In the capture phase, before any script of the page hears of it.
    const on = (type, hear) => addEventListener(type, hear, { capture: true, passive: true });
    on('focusin', look);
    // From a stop to a row and back: the page outside the shadow root hears nothing of that.
    root.addEventListener('focusin', look);
    on('focusout', (e) => e.relatedTarget || queueMicrotask(look));
    on('blur', (e) => e.target === window && setTimeout(look, 0)); // to a frame of the page, say
    on('pointerdown', (e) => {
      if (!mine(e)) return;
      down = true;
      pressed = clock(e);
    });
    const released = () => {
      down = held = false;
      look();
    };
    for (const type of ['pointerup', 'pointercancel', 'dragend'])
      on(type, (e) => mine(e) && setTimeout(released, 0)); // its click comes in the same task
    on('pointermove', (e) => down && mine(e) && !e.buttons && released()); // let go outside the window

    // ---- The keys.
    const types = (e) =>
      e.isComposing ||
      e.keyCode === 229 ||
      (!e.altKey && (e.ctrlKey || e.metaKey ? /^v$/i.test(e.key) : [...e.key].length === 1));
    // An Enter that sends what is written: not a line break, not an input method's, not a field's, a control's
    // or a dialog's.
    const sends = (e) => {
      const el = e.composedPath()[0];
      return (
        !(e.shiftKey || e.altKey || e.isComposing || e.keyCode === 229) &&
        (el.isContentEditable || el.localName === 'textarea') &&
        !el.closest('dialog, [role="dialog"], [aria-modal="true"]')
      );
    };
    const struck = (e) => {
      if (!mine(e)) return;
      if (e.key === 'Enter' && (unsure || (e.repeat && holding)) && sends(e)) {
        holding = true;
        e.preventDefault();
        e.stopImmediatePropagation();
      } else if ((e.key === 'Enter' && !e.shiftKey) || types(e)) typed = clock(e);
    };
    addEventListener('keydown', struck, { capture: true });
    on('keyup', (e) => {
      if (e.key === 'Enter') holding = false;
    });

    return {
      // The frame draws from now on, or no more: then the page has everything.
      run(on) {
        running = on;
        look();
        if (on) return;
        certain();
        waiting = null;
      },
      // A jump is under way, or no more: it has landed.
      jump(flying) {
        if (flying) {
          cancelAnimationFrame(calm);
          calm = 0;
          jumping = true;
          look();
        } else if (jumping && !calm) landed();
      },
      cancelled: over,
      rolls,
      // The reader's press on a sheet began or ended, or the end there of one in the page.
      sheet(type) {
        if (type === 'pointerdown')
          held = sheets; // else its end came to the page, perhaps before this
        else if (type === 'pointerup' || type === 'pointercancel') released();
      },
      // The pointer pressed the stop `id` on a sheet (null: beside the stops) at `at`, on the page's clock.
      press({ id, at }) {
        heard++;
        const t = at + slack();
        if (pressed > t || (typed > t && document.activeElement !== host)) return;
        keys.press(id);
      },
      answer({ n }) {
        if (n === last) certain();
        if (n !== waiting?.n) return;
        const { run, heard: then } = waiting;
        waiting = null;
        if (then === heard) run();
      },
      // `run()`, for a bookmark deleted by a key: at once, or if a press may be on its way, as soon as the sheet
      // says that none came before the key. After one, the key was not this row's.
      once(run) {
        if (!unsure) return run();
        waiting = { n: ++asked, heard, run };
        ask(waiting.n);
      },
    };
  }
  globalThis.ButterRailOwner = ButterRailOwner;
})();
