// Isolated world. Who has the pointer over the rail (`ButterRailOwner`), for rail/frames.js: the pointer
// sheets, in the extension's process, or the page's own ticks beneath them. The focus decides.
// A press on a sheet reaches the page as a message, which a key struck after it can overtake while either
// process is busy: the key then acts on what had the focus before the press. So the sheets have the
// pointer only while no key can do harm there: the focus is on a tick or the three dots, or on nothing.
// With the focus on anything else (an editor, a control, a dialog, a row of the bookmark card) the
// page has the pointer: its press moves the focus itself, in order with its keys. No key is ever held.
// The sheets get the pointer back only when a press in the page is over, click and all: right after a
// click on a tick, before ChatGPT's work for the jump begins.
// Chrome sends the pointer elsewhere a frame or two after it was told to; a press that still goes to a
// sheet then is `press`ed here with its time, and takes the focus unless the reader has gone on since.
// test/rail-owner.test.mjs drives it; test/rail-frame-stall-chromium.test.mjs in Chromium.
(() => {
  const SETTLE = 100; // ms by which Chrome surely sends the page what a sheet has given up
  const MODIFIER = /^(Shift|Control|Alt|AltGraph|Meta|CapsLock|Fn|NumLock)$/;

  // `keys`: the page's (rail/keys.js); `change(sheets)`: the sheets have the pointer from now on, or the
  // page; `ask(n)`: has a sheet say (`answer`) when it has sent every press it got; `slack()`: ms by which
  // the frames' clock may be wrong.
  // `root`: the shadow root of `host`.
  function ButterRailOwner({ host, root, keys, change, ask, slack }) {
    let running = false,
      sheets = false, // they have the pointer
      down = false, // a press in the page is not over
      acted = -Infinity, // the reader's last key or press in the page
      heard = 0, // counts the presses heard of
      sure = true, // no press made on a sheet is still on its way
      asked = 0,
      last = 0, // the question whose answer makes sure
      waiting = null; // what waits for that: { n, heard, run }
    const mine = (e) => e.isTrusted !== false;
    const active = () => document.activeElement ?? null;
    const nothing = (el) => !el || el === document.body || el === document.documentElement;
    const harmless = () => {
      const el = active();
      return nothing(el) || (el === host && keys.onStop());
    };
    const look = () => {
      if (!running) return;
      const now = harmless();
      if (now === sheets || (now && down)) return;
      sheets = now;
      if (!now) {
        sure = false;
        setTimeout(() => sure || ask((last = ++asked)), SETTLE);
      }
      change(now);
    };
    const over = () => {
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
    on('pointerover', look);
    on('pointerdown', (e) => {
      if (!mine(e)) return;
      down = true;
      acted = performance.timeOrigin + e.timeStamp;
    });
    for (const type of ['pointerup', 'pointercancel', 'dragend'])
      on(type, (e) => mine(e) && setTimeout(over, 0)); // its click comes in the same task
    on('pointermove', (e) => down && mine(e) && !e.buttons && over()); // let go outside the window
    on('keydown', (e) => {
      if (mine(e) && !MODIFIER.test(e.key)) acted = performance.timeOrigin + e.timeStamp;
    });

    return {
      // The frame draws from now on, or no more: then the page has everything.
      run(on) {
        running = on;
        sheets = false;
        sure = true;
        waiting = null;
        look();
      },
      // The pointer pressed the stop `id` on a sheet (null: beside the stops) at `at`, on the page's clock.
      press({ id, at }) {
        heard++;
        const el = active();
        if (!nothing(el) && el !== host && acted > at + slack()) return;
        keys.press(id);
      },
      answer({ n }) {
        if (n === last) sure = true;
        if (n !== waiting?.n) return;
        const { run, heard: then } = waiting;
        waiting = null;
        if (then === heard) run();
      },
      // `run()`, for a bookmark deleted by a key: at once, or if the sheets had the pointer a moment ago, as
      // soon as they say that no press came before the key. After one, the key was not this row's.
      once(run) {
        if (sure) return run();
        waiting = { n: ++asked, heard, run };
        ask(waiting.n);
      },
    };
  }
  globalThis.ButterRailOwner = ButterRailOwner;
})();
