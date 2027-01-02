// Isolated world. The rows (`ButterRailRows`): grey lines that stand in for an answer during a trip
// (rail/trip.js) until ChatGPT has rendered it, a light sweeping over them. They come AFTER ms after the
// click, as most answers are there by then. The compositor runs all of it by itself: they come and move
// while the page is busy. The trip says where they are and when they go. `ButterRailRows.CSS` styles them
// in the trip's layer. test/rail-trip-chromium.test.mjs drives them through the trip.
(() => {
  const AFTER = 300, // ms
    SHOW = 200, // ms for them to fade in
    SWEEP = 1300, // ms for the light to cross them
    WIDTHS = [96, 100, 88, 54], // %
    HEIGHT = 12, // of one, px
    PITCH = 28; // from one to the next, px: a line of an answer
  // One mask, so that one light crosses all of them. Its sizes are the element's: the ends stay round.
  const MASK = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">${WIDTHS.map(
      (w, i) => `<rect y="${i * PITCH}" width="${w}%" height="${HEIGHT}" rx="${HEIGHT / 2}"/>`,
    ).join('')}</svg>`,
  )}") 0 0 / 100% 100% no-repeat`;
  const CSS = `.standin { position: absolute; height: ${PITCH * (WIDTHS.length - 1) + HEIGHT}px; overflow: hidden; opacity: 0;
      will-change: opacity; -webkit-mask: ${MASK}; mask: ${MASK}; }
    .standin > i { --row: color-mix(in srgb, currentColor 15%, transparent); position: absolute; top: 0; bottom: 0; left: 0;
      width: 200%; will-change: transform; transform: translateX(-50%);
      background: linear-gradient(100deg, var(--row) 35%, color-mix(in srgb, currentColor 5%, transparent) 50%, var(--row) 65%)
        0 0 / 50% 100%; }`;

  // Draws them in `layer`, at `left` and `top` px in it; `rtl`: they begin at the right; `still`: no light.
  const ButterRailRows = (layer, { left, top, width, rtl, still }) => {
    const el = document.createElement('div'),
      light = document.createElement('i');
    el.className = 'standin';
    el.style.cssText = `left:${left}px;top:${top}px;width:${width}px;${rtl ? 'transform:scaleX(-1);' : ''}`;
    el.append(light);
    layer.append(el);
    const come = el.animate([{ opacity: 0 }, { opacity: 1 }], {
      ...{ delay: AFTER, duration: SHOW, easing: 'ease-out', fill: 'both' },
    });
    if (!still)
      light.animate([{ transform: 'translateX(-50%)' }, { transform: 'none' }], {
        duration: SWEEP,
        iterations: Infinity,
      });
    return {
      el,
      ready: come.ready, // the compositor has them
      // They fade out from where they are, in `ms`.
      go: (ms) =>
        el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], {
          ...{ duration: ms, easing: 'ease-out', fill: 'forwards' },
        }),
    };
  };
  Object.assign(ButterRailRows, { CSS });
  globalThis.ButterRailRows = ButterRailRows;
})();
