// Rail frame. The bookmark card's side of its pointer sheet (`ButterRailOverCard`): the frame itself
// never takes the pointer, so what the sheet over the card says (rail/sheet.js, `port`) is done to the
// card here, in `root`, the rail's shadow root. CSS sees no hover: the row and the button under the
// pointer get the class `over`. A click goes to the button under it if the press was on that very
// button, as in a browser. The sheet scrolls in place of the
// card's list of rows, and is told where that is (`lay`).
// rail/view.js calls it; rail/frame.js makes it. test/rail-frame-motion-chromium.test.mjs drives it.
(() => {
  function ButterRailOverCard(root, port) {
    const list = () => root.querySelector('.bmc .rows');
    let spot = null, // where the pointer is on the card, in the frame; null: not on it
      had = [], // what has the class from here
      from = null, // where the sheet last scrolled the list
      pressed = null; // the button the last press was on
    const point = () => {
      const el = spot && root.elementFromPoint(spot.x, spot.y),
        under = ['.it', '.x'].map((s) => el?.closest(s)).filter(Boolean);
      for (const was of had) if (!under.includes(was)) was.classList.remove('over');
      for (const now of under) now.classList.add('over');
      had = under;
      const cursor = el?.closest('button') ? 'pointer' : 'default';
      port.postMessage({ type: 'cursor', cursor });
      return el;
    };
    let say = () => {}; // tells the sheet how the list stands
    return {
      say: () => say(),
      // Where the pointer is on the card, in the frame.
      at: () => spot,
      // The card shows at `box` with its rows as they are now, or doesn't take the pointer (null).
      lay(box) {
        const rows = box && list();
        say = () =>
          port.postMessage({
            type: 'rows',
            box: rows && {
              left: rows.offsetLeft + 1, // the card's border
              top: rows.offsetTop + 1,
              width: rows.offsetWidth,
              height: rows.offsetHeight,
            },
            full: rows?.scrollHeight,
            top: rows?.scrollTop,
          });
        say();
        // The keyboard and the page scroll it too. What came from the sheet is not said back: it may have
        // scrolled on, smoothly, and would stop.
        if (rows)
          rows.onscroll = () => {
            if (rows.scrollTop === from) return;
            from = null;
            say();
          };
        if (!box) spot = null;
        point();
      },
      // The pointer is elsewhere; whether it was on the card.
      leave() {
        const was = !!spot;
        spot = null;
        if (was) point();
        return was;
      },
      // The pointer is at (x, y) in the frame.
      move(x, y) {
        spot = { x, y };
        point();
      },
      press() {
        pressed = point()?.closest('button') ?? null;
      },
      click() {
        const at = point()?.closest('button');
        if (at && at === pressed)
          at.dispatchEvent(
            new MouseEvent('click', { detail: 1, bubbles: true, cancelable: true, composed: true }),
          );
        pressed = null;
      },
      scroll(top) {
        const rows = list();
        if (rows) {
          rows.scrollTop = top;
          from = rows.scrollTop;
        }
        point();
      },
    };
  }
  globalThis.ButterRailOverCard = ButterRailOverCard;
})();
