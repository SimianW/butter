// Isolated world. The look of a real question bubble (`ButterRailLook`), read from ChatGPT's page for the
// question a trip draws (rail/trip.js): the CSS of its box and its text, and where it sits.
// test/rail-trip-chromium.test.mjs drives it through the trip.
(() => {
  const BUBBLE = '[data-user-message-bubble]';
  // What makes text look and wrap as it does; all inherited, so the text's own element has them.
  const TEXT =
    `color font-family font-size font-weight font-style font-stretch font-size-adjust font-kerning
    font-optical-sizing font-feature-settings font-variation-settings font-variant-ligatures
    font-variant-caps font-variant-numeric font-variant-east-asian font-variant-alternates
    font-variant-position font-variant-emoji font-palette letter-spacing word-spacing line-height
    text-align text-indent text-transform text-rendering text-shadow white-space text-wrap-style
    tab-size overflow-wrap word-break line-break hyphens text-autospace
    text-spacing-trim -webkit-font-smoothing -webkit-text-fill-color -webkit-text-stroke-width
    -webkit-text-stroke-color`.split(/\s+/);
  const SIDES = ['top', 'right', 'bottom', 'left'];
  const BOX = [
    'box-sizing',
    'max-width',
    'box-shadow',
    'border-top-left-radius',
    'border-top-right-radius',
    'border-bottom-left-radius',
    'border-bottom-right-radius',
    ...SIDES.flatMap((s) => ['width', 'style', 'color'].map((p) => `border-${s}-${p}`)),
  ];
  const copied = (style, names) =>
    names.map((name) => `${name}:${style.getPropertyValue(name)};`).join('');
  const px = (v) => parseFloat(v) || 0;
  const inner = (el, style, side) =>
    px(style.getPropertyValue(`border-${side}-width`)) +
    px(style.getPropertyValue(`padding-${side}`));
  // The element that holds a bubble's text, or null when it holds more than one run of plain text.
  const textOf = (bubble) => {
    let el = bubble;
    while (el.childElementCount === 1 && el.textContent === el.firstElementChild.textContent)
      el = el.firstElementChild;
    return el.childElementCount || !el.textContent.trim() ? null : el;
  };
  // The CSS of the colour a bubble shows on the page: a translucent one on top of what is behind it,
  // since the drawn one must hide the real one.
  const backgroundOf = (bubble) => {
    const over = [];
    let color = 'Canvas';
    for (let el = bubble; el; el = el.parentElement) {
      const own = getComputedStyle(el).backgroundColor;
      if (own === 'rgba(0, 0, 0, 0)') continue;
      if (/^rgb\(/.test(own)) {
        color = own;
        break;
      }
      over.push(`linear-gradient(${own},${own})`);
    }
    return `background-color:${color};background-image:${over.join() || 'none'};`;
  };
  // How far a turn's bubble sits below the turn's top.
  const belowOf = (turn) =>
    turn.querySelector(BUBBLE).getBoundingClientRect().top - turn.getBoundingClientRect().top;
  // The look of the bubble in `turn`: the CSS of its box and its text, where its column is and at
  // which side of it bubbles sit, and how far below the turn's top. Null without a plain-text bubble.
  const lookOf = (turn) => {
    const bubble = turn.querySelector(BUBBLE),
      text = bubble && textOf(bubble);
    if (!text) return null;
    const b = bubble.getBoundingClientRect();
    if (!b.width) return null;
    let block = text;
    while (block !== bubble && /^inline/.test(getComputedStyle(block).display))
      block = block.parentElement;
    const style = getComputedStyle(bubble),
      own = getComputedStyle(text),
      at = getComputedStyle(block),
      t = block.getBoundingClientRect();
    const gap = (side, d) =>
      d - px(style.getPropertyValue(`border-${side}-width`)) + inner(block, at, side);
    const pads = [
      gap('top', t.top - b.top),
      gap('right', b.right - t.right),
      gap('bottom', b.bottom - t.bottom),
      gap('left', t.left - b.left),
    ];
    // The column: the nearest box around the bubble that isn't shrunk to it.
    let column, left, right;
    for (let el = bubble.parentElement; ; el = el.parentElement) {
      const r = el.getBoundingClientRect(),
        s = getComputedStyle(el);
      column = s;
      left = r.left + inner(el, s, 'left');
      right = r.right - inner(el, s, 'right');
      if (right - left - b.width > 1 || el === turn) break;
    }
    const rtl = column.direction === 'rtl',
      gaps = { left: b.left - left, right: right - b.right },
      side = Math.abs(gaps.left - gaps.right) < 1 ? (rtl ? 'left' : 'right') : null;
    const end = side ?? (gaps.left < gaps.right ? 'left' : 'right');
    const dir = text.closest('[dir]'),
      inBubble = dir && bubble.contains(dir);
    return {
      box:
        copied(style, BOX) +
        backgroundOf(bubble) +
        `padding:${pads.map((p) => `${Math.max(0, p).toFixed(2)}px`).join(' ')};`,
      text: copied(own, TEXT) + (inBubble ? '' : `direction:${own.direction};`),
      dir: inBubble ? dir.getAttribute('dir') : null,
      lang: text.closest('[lang]')?.getAttribute('lang') ?? '',
      column: { left, width: right - left },
      rtl,
      end,
      gap: gaps[end],
      below: belowOf(turn),
    };
  };
  globalThis.ButterRailLook = { BUBBLE, belowOf, lookOf };
})();
