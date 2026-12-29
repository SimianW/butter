// Isolated world. Who has the pointer over the rail (`ButterRailOwner`), for rail/frames.js: the pointer
// sheets, in the extension's process, or the page's own ticks beneath them. The focus decides.
// A press on a sheet reaches the page as a message, which a key struck after it can overtake while either
// process is busy: the key then acts on what had the focus before the press. So the sheets have the
// pointer only while no key can do harm there: the focus is on a tick or the three dots, or on nothing.
// With the focus on anything else (an editor, a control, a dialog, a row of the bookmark card) the
// page has the pointer: its press moves the focus itself, in order with its keys.
// The sheets get the pointer back only when a press in the page is over, click and all: right after a
// click on a tick, before ChatGPT's work for the jump begins.
//
// Chrome sends the pointer elsewhere only once the page has drawn again, so a press can still go to a sheet
// after the focus went to the composer, and the page may hear of it only after an Enter. That Enter would
// send a draft that was not meant to go. So one Enter is dropped, never held nor struck again, while a press
// may be on its way (`unsure`): since the pointer was last on the rail's sheet, until the sheet has
// said that every press was sent. The page knows where the pointer is in order with its keys: it hears of it
// going onto a sheet, and a move that Chrome merged while the page was busy lists the places in between.
// A pointer that was never there drops nothing. After a load Chrome tells nothing of a pointer that
// rests, on the rail perhaps: until the page first hears of it, the page keeps it.
// test/rail-owner.test.mjs drives it; test/rail-frame-stall-chromium.test.mjs in Chromium.
(() => {
  const LIMIT = 2000; // ms after which a sheet that never answers is taken to have nothing to say
  // Whether the page has heard of a pointer, from the content scripts' start on.
  let known = false;
  for (const type of ['pointermove', 'pointerover', 'pointerdown'])
    addEventListener(type, (e) => (known ||= e.isTrusted !== false), {
      capture: true,
      passive: true,
    });
  const MODIFIER = /^(Shift|Control|Alt|AltGraph|Meta|CapsLock|Fn|NumLock)$/;

  // `keys`: the page's (rail/keys.js); `change(sheets)`: the sheets have the pointer from now on, or the
  // page; `settled()`: Chrome sends it there by now; `ask(n)`: has a sheet say (`answer`) when it has sent
  // every press it got; `slack()`: ms by which the frames' clock may be wrong; `rail`: `is(el)`, whether an
  // element of the page is the rail or its sheet, and `at(x, y)`, whether the rail is there.
  // `root`: the shadow root of `host`.
  function ButterRailOwner({ host, root, keys, change, settled, ask, slack, rail }) {
    let running = false,
      sheets = false, // they have the pointer
      going = 0, // counts the times they lost it; 0 once Chrome knows of the last
      down = false, // a press in the page is not over
      acted = -Infinity, // the reader's last key or press in the page
      heard = 0, // counts the presses heard of
      over = false, // the pointer is on the rail, as the page last heard
      unsure = false, // a press made on the sheet may still be on its way
      dropped = false, // an Enter was dropped in this unsure time
      holding = false, // and is still held down
      asked = 0,
      last = 0, // the question whose answer makes sure, 0 with none out
      limit = 0,
      waiting = null; // what waits for an answer: { n, heard, run }
    const mine = (e) => e.isTrusted !== false;
    const clock = (e) => performance.timeOrigin + e.timeStamp;
    const active = () => document.activeElement ?? null;
    const nothing = (el) => !el || el === document.body || el === document.documentElement;
    const harmless = () => {
      const el = active();
      return known && (nothing(el) || (el === host && keys.onStop()));
    };

    // ---- A press that may be on its way.
    const certain = () => {
      clearTimeout(limit);
      unsure = false;
      last = 0;
    };
    // Asks the sheet, if it can get no more presses now: the pointer has left it, or the page has that.
    const settle = () => {
      if (!unsure || last || going || (sheets && over)) return;
      ask((last = ++asked));
      clearTimeout(limit);
      limit = setTimeout(certain, LIMIT);
    };
    // The pointer is on the rail, or was.
    const visited = () => {
      if (!running || (!sheets && !going)) return;
      if (!unsure) dropped = false;
      unsure = true;
      last = 0; // an answer still to come tells nothing of now
    };
    const moved = (e) => {
      if (!mine(e)) return;
      over = e.type === 'pointerout' ? false : rail.is(e.composedPath()[0]);
      const merged = e.type === 'pointermove' ? (e.getCoalescedEvents?.() ?? []) : [];
      if (over || merged.some((m) => rail.at(m.clientX, m.clientY))) visited();
      settle();
    };

    // ---- Who has the pointer.
    const look = () => {
      if (!running) return;
      const now = harmless();
      if (now === sheets || (now && down)) return;
      sheets = now;
      if (now) going = 0;
      else {
        const n = (going = ++asked);
        // The page's next frame tells Chrome, which has drawn it by the one after.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (going !== n) return;
            going = 0;
            settled();
            settle();
          }),
        );
        if (unsure) {
          clearTimeout(limit);
          limit = setTimeout(certain, LIMIT);
        }
      }
      if (over) visited();
      change(now);
    };
    const released = () => {
      down = false;
      look();
    };
    const soon = () => setTimeout(look, 0);
    // In the capture phase, before any script of the page hears of it.
    const on = (type, hear) => addEventListener(type, hear, { capture: true, passive: true });
    on('focusin', look);
    // From a stop to a row and back: the page outside the shadow root hears nothing of that.
    root.addEventListener('focusin', look);
    on('focusout', (e) => e.relatedTarget || queueMicrotask(look));
    // A frame of the page took the focus, or a script moved it while the window was not in use.
    on('blur', (e) => e.target === window && soon());
    on('focus', (e) => e.target === window && soon());
    on('pointerover', (e) => {
      look();
      moved(e);
    });
    on('pointerout', (e) => e.relatedTarget || moved(e)); // out of the window
    on('pointermove', (e) => {
      if (!sheets) look(); // the first one since the load
      moved(e);
      if (down && mine(e) && !e.buttons) released(); // let go outside the window
    });
    on('pointerdown', (e) => {
      if (!mine(e)) return;
      down = true;
      acted = clock(e);
    });
    for (const type of ['pointerup', 'pointercancel', 'dragend'])
      on(type, (e) => mine(e) && setTimeout(released, 0)); // its click comes in the same task

    // ---- The keys.
    // An Enter that sends what is written: not a line break, not an input method's, not a field's or a
    // control's.
    const sends = (e) => {
      const el = e.composedPath()[0];
      return (
        e.key === 'Enter' &&
        !(e.shiftKey || e.altKey || e.isComposing || e.keyCode === 229) &&
        (el.isContentEditable || el.localName === 'textarea')
      );
    };
    const struck = (e) => {
      if (!mine(e) || MODIFIER.test(e.key)) return;
      if (sends(e) && ((e.repeat && holding) || (unsure && !dropped))) {
        dropped = holding = true;
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      acted = clock(e);
    };
    addEventListener('keydown', struck, { capture: true });
    on('keyup', (e) => {
      if (e.key === 'Enter') holding = false;
    });

    return {
      // The frame draws from now on, or no more: then the page has everything.
      run(on) {
        running = on;
        sheets = false;
        going = 0;
        certain();
        waiting = null;
        look();
      },
      // The rail's sheet says it has the pointer: a finger's, say, of which the page hears nothing.
      reached() {
        over = true;
        visited();
      },
      // The pointer pressed the stop `id` on a sheet (null: beside the stops) at `at`, on the page's clock.
      press({ id, at }) {
        heard++;
        const el = active();
        if (!nothing(el) && el !== host && acted > at + slack()) return;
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
