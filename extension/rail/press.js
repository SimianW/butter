// Rail frame. One click out of a press on one side and its release on the other (`ButterRailPress`), for
// rail/pointer.js. As the pointer changes hands between ChatGPT's page and the pointer sheet, the press can go to
// one and the release to the other: neither document has the click, so it is made here, as a browser would.
// Both sides tell of each press and release, in either order: { press, by, on, button, x, y, at }, `by` the sheet,
// the page, or the page as the pointer was on the sheet (`stray`), `on` whether it is on the rail, at (x, y) in the
// page. A press and a release on one side are the browser's own click. test/rail-pointer.test.mjs drives it.
(() => {
  // `click(release)`: a click, let go there.
  function ButterRailPress(click) {
    let held = null, // the last press, until it is let go
      loose = null, // a release whose press is still to be heard of
      last = 0; // when the last press was let go: what comes from before that is over
    const join = (from, to) => {
      last = to.at;
      if (from.on && to.on) click(to);
    };
    return (now) => {
      if (now.at < (held?.at ?? last)) return;
      if (now.button) {
        // Another button's press while the left one is held: a browser makes no click of it any more.
        if (now.press && held) held = { ...held, on: false };
      } else if (now.press) {
        const to = loose;
        loose = null;
        if (to && to.by !== now.by && now.at < to.at) join(now, to);
        else held = now;
      } else {
        const from = held;
        held = null;
        if (!from) loose = now;
        else if (from.by === now.by) last = now.at;
        else join(from, now);
      }
    };
  }
  globalThis.ButterRailPress = ButterRailPress;
})();
