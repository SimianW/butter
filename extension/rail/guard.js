// Isolated world. Keeps a key struck right after a press on the rail from going where it would not go
// without frames (`ButterRailGuard`), for rail/frames.js.
// A press on the rail lands in the pointer sheet, in the extension's process; the page moves the focus to
// the pressed tick when it hears of it, a few milliseconds later, or much later while either process is
// busy. A key struck in between reaches whatever had the focus before. For nearly every key that comes to
// the same: a letter goes to ChatGPT's composer either way. But Enter would send the draft.
// The page can't see the press, but it does see, in order with its own keys, that the pointer went onto
// the sheet. So:
// - an Enter (or a Space on a button) struck while the pointer may be on the sheet waits until the
//   sheet has said that it has no press from before it (`ask`, `answer`). Then it presses the tick, or is
//   struck on what had the focus: the only key Butter ever strikes itself, and only then;
// - so that this stays rare, typing takes the pointer from the sheet (`hush`) until it next moves: from
//   then on a press is the page's own event, and Enter needs no question.
// - a press the page hears of late (`press`) takes the focus only if the reader has not gone on
//   since: a letter typed, or a press in the page. Rail keys struck meanwhile are made up for.
// Times are on the page's clock, right to `slack()` ms.
(() => {
  const SETTLE = 100; // ms until Chrome sends the pointer to the page once the sheet lets go of it
  const KEPT = 64; // keys remembered
  const MODIFIER = /^(Shift|Control|Alt|AltGraph|Meta|CapsLock|Fn|NumLock|Dead|Process)$/;

  // `keys`: the page's (rail/keys.js); `sheet()`: the pointer sheet over the rail, or null without
  // frames or while the rail is off; `ask(n)`: asks it for the `n`-th answer; `hush(on)`: takes the pointer from it, or gives it back.
  function ButterRailGuard({ host, keys, sheet, ask, hush, slack }) {
    const { editable, types, strike } = globalThis.ButterRailInput;
    let on = null, // the pointer may be on the sheet; null: the page can't tell
      quiet = 0, // 1: the sheet was hushed; 2: and has no press that the page has not heard of
      asked = 0,
      quietAt = 0, // the question that tells
      timer = 0,
      held = null, // the key that waits for an answer
      crossed = -Infinity, // when the page last saw the pointer come onto something
      pressed = -Infinity, // the last press in the page itself
      lately = []; // the keys struck: { at, key, shift, text, el, n, passed }
    const clock = (e) => performance.timeOrigin + e.timeStamp;
    const mine = (e) => e.isTrusted !== false;
    const active = () => keys.focused() ?? document.activeElement;

    const over = (e) => {
      if (!mine(e)) return;
      crossed = clock(e);
      // Also over the page's own ticks: they are under the sheet, which may have the pointer by now.
      on = e.composedPath().includes(host);
    };
    const press = (e) => {
      if (mine(e)) pressed = clock(e);
    };
    // The pointer moves again: the sheet has it from the page's next frame on.
    const wake = (e) => {
      if (!mine(e)) return;
      on = e.composedPath().includes(host);
      rest();
    };
    const rest = () => {
      clearTimeout(timer);
      removeEventListener('pointermove', wake, { capture: true });
      if (quiet) hush(false);
      quiet = 0;
    };
    const still = () => {
      if (quiet) return;
      quiet = 1;
      hush(true);
      addEventListener('pointermove', wake, { capture: true });
      timer = setTimeout(() => ask((quietAt = ++asked)), SETTLE);
    };

    const swallow = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const strikes = (e) => {
      if (!mine(e) || !sheet() || MODIFIER.test(e.key)) return;
      if (held) {
        if (e.repeat && e.key === held.key) return swallow(e);
        held.passed = true;
      }
      const el = active(),
        key = { at: clock(e), key: e.key, shift: e.shiftKey, text: types(e), el };
      lately.push(key);
      if (lately.length > KEPT) lately.shift();
      if (on === false || quiet === 2 || e.isComposing || e.keyCode === 229) return;
      const own = !!keys.focused(),
        text = !own && editable(el);
      if (text) still();
      if (!el || el === document.body) return;
      if (e.key !== 'Enter' && (e.key !== ' ' || own || text)) return;
      swallow(e);
      held = Object.assign(key, { event: e, n: ++asked });
      ask(held.n);
    };
    addEventListener('pointerover', over, { capture: true, passive: true });
    addEventListener('pointerdown', press, { capture: true, passive: true });
    addEventListener('keydown', strikes, { capture: true });

    return {
      // The sheet came, went or changed its place: the pointer may be on it now.
      placed: () => (on = null),
      // The sheet has the pointer since `at`, or lost it then: for a pointer the page saw nothing of, a
      // finger's say, or one that left the window.
      sheetHas(has, at) {
        if (at >= crossed - slack()) on = has;
      },
      // The frames are gone, and with them any answer. A key that waits is dropped: the reader strikes it again.
      reset() {
        rest();
        held = null;
        on = null;
      },
      // The sheet's press on the stop `id` (null: beside the ticks), made at `at`.
      press({ id, at }) {
        if (pressed > at + slack()) return;
        const later = lately.filter((k) => k.at > at + slack()),
          text = later.findIndex((k) => k.text);
        if (text >= 0 && editable(active())) {
          if (later.indexOf(held) >= 0 && later.indexOf(held) < text) held = null; // the tick's
          return;
        }
        keys.press(id);
        for (const k of later)
          if (k === held) k.el = keys.focused();
          else keys.key(k.key, k.shift);
      },
      answer({ n }) {
        if (n === quietAt && quiet) quiet = 2;
        if (n !== held?.n) return;
        const { el, passed, event } = held;
        held = null;
        if (keys.holds(el)) el.click();
        // Another key has overtaken it, or the focus has moved: struck now, it could send too much.
        else if (el && !passed && el === active()) strike(el, event);
      },
    };
  }
  globalThis.ButterRailGuard = ButterRailGuard;
})();
