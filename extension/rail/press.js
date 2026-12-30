// Rail frame. One click out of a press on one side and its release on the other (`ButterRailPress`), for
// rail/pointer.js. As the pointer changes hands between ChatGPT's page and the pointer sheets, the press can go to
// one and the release to the other: neither document has the click, so it is made here, as a browser would.
// Both sides tell of each press and release, in either order: { press, by, on, button, x, y, at }, `by` a sheet,
// the page, or the page as the pointer was on a sheet (`stray`), `on` the rail, its card or neither, at (x, y) in
// the page. A press and a release on one side are the browser's own click. test/rail-pointer.test.mjs drives it.
(() => {
  // `pressed(press)`: a press on the card in the page, to note what it is on, as the card may move before the
  // release; the sheet's own is noted as it comes. `click(release)`: a click, let go there.
  function ButterRailPress({ pressed, click }) {
    let held = null, // the last press, until it is let go
      loose = null, // a release whose press is still to be heard of
      last = 0; // when the last press was let go: what comes from before that is over
    const join = (from, to) => {
      last = to.at;
      if (from.on && from.on === to.on) click(to);
    };
    return (now) => {
      if (now.at < (held?.at ?? last)) return;
      if (now.button) {
        // Another button's press while the left one is held: a browser makes no click of it any more.
        if (now.press && held) held = { ...held, on: null };
        return;
      }
      if (!now.press) {
        const from = held;
        held = null;
        if (!from) loose = now;
        else if (from.by === now.by) last = now.at;
        else join(from, now);
        return;
      }
      const to = loose;
      loose = null;
      if (to && to.by !== now.by && now.at < to.at) {
        // What stood on the card at the time of the press can't be told any more.
        if (now.on === 'rail') join(now, to);
        return;
      }
      held = now;
      if (now.by !== 'sheet' && now.on === 'card') pressed(now);
    };
  }
  globalThis.ButterRailPress = ButterRailPress;
})();
