// Where a harness finds the question rail, for any page. What the reader sees is drawn in a frame of the
// extension (rail/frame.html), in the shadow root of a `chatgpt-butter-nav` there, but for the card with
// bookmark rows, which is the page's (`cardEval`). The page's own `chatgpt-butter-nav` holds that frame, the pointer
// sheet over it, the trip's layers (the drawn question in `.asked`, the three dots' lines in `.warp`), that card, and
// the page's own ticks, unseen (`data-unseen`) once the frame draws: they have the focus (`railFocus`). It carries `data-on`, `data-dark`, `display` and `inert`. Without the extension (a
// fixture that injects the rail's scripts), and until the frame has drawn, the reader sees the page's
// own, and every helper here reads those.
//
// `side`: the side chat's rail instead of the chat's.
const VIEW = /^chrome-extension:\/\/[^/]+\/rail\/frame\.html/;

// The rail as it starts: waits until the frame draws it, or no frame is there to do so.
const settled = (page) =>
  page
    .waitForFunction(
      () =>
        [...document.querySelectorAll('chatgpt-butter-nav')].every(
          ({ shadowRoot: root, dataset }) => !root?.querySelector('iframe') || !root.querySelector('.rail') || 'unseen' in dataset,
        ),
      null,
      { timeout: 4000 },
    )
    .catch(() => {});

export async function railFrame(page, { side = false } = {}) {
  await settled(page);
  const of = async (frame) => {
    const el = await frame.frameElement().catch(() => null);
    return !!(await el?.evaluate((e) => e.getRootNode().host?.hasAttribute('data-side-chat')).catch(() => null));
  };
  const drawn = await page.evaluate(() => !!document.querySelector('chatgpt-butter-nav')?.shadowRoot?.querySelector('iframe')).catch(() => false);
  const frames = drawn ? page.frames().filter((f) => VIEW.test(f.url()) && !f.isDetached()) : [];
  if (frames.length < 2 && !side) return frames[0] ?? page.mainFrame();
  for (const f of frames) if ((await of(f)) === side) return f;
  return page.mainFrame();
}

// How far right of the page's left edge the rail frame starts. It starts at the page's top.
const offset = (frame) =>
  frame.parentFrame()
    ? frame.frameElement().then((el) => el.evaluate((e) => e.getBoundingClientRect().left))
    : 0;
// Boxes read in the frame, in the page's coordinates: every number under one of these names moves.
const ACROSS = new Set(['x', 'left', 'right', 'dotsLeft']);
const shift = (v, dx) =>
  Array.isArray(v)
    ? v.map((x) => shift(x, dx))
    : v && typeof v === 'object'
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ACROSS.has(k) && typeof x === 'number' ? x + dx : shift(x, dx)]))
      : v;

// `page.evaluate` where the rail is drawn: `document.querySelector('chatgpt-butter-nav').shadowRoot`
// holds the rail there. The boxes it returns are in the page's coordinates.
export async function railEval(page, fn, arg, options) {
  const frame = await railFrame(page, options);
  return shift(await frame.evaluate(fn, arg), await offset(frame));
}
// The same where the card is that the reader sees: in the page when it has bookmark rows.
export const cardEval = async (page, fn, arg) =>
  (await page.evaluate(() => !!document.querySelector('chatgpt-butter-nav[data-unseen]')?.shadowRoot.querySelector('.card.qb')))
    ? page.evaluate(fn, arg)
    : railEval(page, fn, arg);
// `page.waitForFunction` there; waits for the frame first.
export async function railWait(page, fn, arg, { timeout = 30000, ...options } = {}) {
  const end = Date.now() + timeout;
  for (;;) {
    const frame = await railFrame(page, options);
    const left = end - Date.now();
    try {
      return await frame.waitForFunction(fn, arg, { ...options, timeout: Math.max(1, Math.min(left, 1000)) });
    } catch (e) {
      if (Date.now() >= end || !/Timeout|detached|null|undefined/.test(e.message)) throw e;
    }
  }
}
// The rail's element that has the focus: `fn(element)` in the page, whose own ticks and rows have it, or in
// the frame of a build before that. Null without one.
export async function railFocus(page, fn) {
  const read = `(() => { for (const host of document.querySelectorAll('chatgpt-butter-nav')) {
    const a = host.shadowRoot?.activeElement;
    if (a && a.localName !== 'iframe') return (${fn})(a); }
    return null; })()`;
  return (await page.evaluate(read)) ?? (await (await railFrame(page)).evaluate(read));
}
// Whether the page shows the rail's host at all (the rail switched off, or Butter paused, hides it).
export const railShown = (page) =>
  page.evaluate(() => {
    const host = document.querySelector('chatgpt-butter-nav');
    return !!host && getComputedStyle(host).display !== 'none';
  });
// Whether a reader sees anything of the rail: its host shown and on.
export const railOn = async (page) =>
  (await railShown(page)) && page.evaluate(() => document.querySelector('chatgpt-butter-nav').hasAttribute('data-on'));
// After a screenshot with `clip`, Chrome sends the pointer to the page instead of the frame under it
// until the page next draws (measured on Chromium 1254, headed and headless; a whole-window screenshot
// does not do it). Draws once.
export const afterClip = (page) =>
  page.evaluate(async () => {
    const dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;will-change:transform;pointer-events:none';
    const drawn = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    document.documentElement.append(dot);
    await drawn();
    dot.remove();
    await drawn();
  });
