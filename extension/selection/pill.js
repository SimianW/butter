// Isolated world. The selection pill (#77): Butter's icon buttons for a selection, in one pill 4 px
// right of ChatGPT's whole selection toolbar, "Ask ChatGPT" and any buttons after it such as "Ask
// in side chat" and "Comment" (flipped to its left when only that side has room), shown and
// hidden with it. ChatGPT's toolbar is never touched. While ChatGPT's button is hovered, pressed or
// focused, the pill keeps the look it copied at rest: background, radius, shadow and text colour.
// Features register cells; today Bookmark (bookmarks/content.js) is the only one. A cell is
// `{ id, feature, icon, label(), keys(), shortcut(), wants(), activate(), reset() }`: `feature` is
// its switch in `data-butter-off`, or a list of switches that must all be on; `label()` its
// accessible name and hover label; `keys()` the key hint shown in the label and `shortcut()` the
// same key for `aria-keyshortcuts` ('' for none); `wants()` whether it shows for the current
// selection (read on selection change); `activate()` runs on a primary pointerdown or a keyboard
// click; `reset()` (optional) when the pill goes. The pill shows the cells whose switch is on and
// that want the selection, in the order they registered.
// Geometry follows the approved mockup: 30 px high, 32 px per cell with a 1 px divider (one cell
// alone 30 × 30), the label 8 px below after 300 ms of hover, switching at once between cells.
// This script loads before the features' scripts, after page/reader.js; ChatGPT's toolbar is found
// through the page reader (ButterPageReader), which is read only once a selection exists.
(() => {
  const GAP = 4, // px between ChatGPT's toolbar and the pill
    EDGE = 8, // px the pill keeps from the window's right edge
    CELL = 32,
    HIGH = 30,
    TIP_AFTER = 300, // ms of hover before a label shows
    TIP_GAP = 8, // px between the pill and its label
    STEADY = 300, // ms the toolbar must keep still before the pill stops looking every frame
    RECHECK = 250; // ms between looks at a toolbar that keeps still
  // What can change the toolbar besides the DOM: hover, focus and a press let go change its look too.
  const WAKES =
    'scroll resize transitionrun animationstart pointerover pointerout pointerup focusin focusout';
  const CSS = `
:host { all: initial; position: fixed; inset: 0 auto auto 0; width: 0; height: 0; z-index: 2147483000;
  --tip-bg: #0d0d0d; --tip-fg: #fff; --tip-keys: #b4b4b4; }
:host([data-dark]) { --tip-bg: #fff; --tip-fg: #0d0d0d; --tip-keys: #6b6b6b; }
.pill { position: fixed; display: none; box-sizing: border-box; height: ${HIGH}px; padding: 0; border-radius: var(--native-radius, 8px);
  background: var(--native-bg, rgb(48 48 48)); color: var(--native-fg, #fff);
  box-shadow: var(--native-shadow, 0 4px 8px -2px rgb(0 0 0 / .1), 0 2px 8px rgb(0 0 0 / .18)); }
:host([data-dark]) .pill { background: var(--native-bg, #3a3a3a); }
.pill[data-on] { display: flex; }
button { all: unset; box-sizing: border-box; width: ${CELL}px; height: ${HIGH}px; display: grid; place-items: center; cursor: pointer;
  color: inherit; -webkit-tap-highlight-color: transparent; }
button + button { border-left: 1px solid color-mix(in srgb, currentColor 14%, transparent); }
button:only-child { width: ${HIGH}px; }
button:first-child { border-radius: var(--native-radius, 8px) 0 0 var(--native-radius, 8px); }
button:last-child { border-radius: 0 var(--native-radius, 8px) var(--native-radius, 8px) 0; }
button:only-child { border-radius: var(--native-radius, 8px); }
button:hover { background: color-mix(in srgb, currentColor 10%, transparent); }
button:focus-visible { outline: 2px solid #3b82f6; outline-offset: -2px; }
svg { display: block; width: 16px; height: 16px; }
.tip { position: fixed; display: none; white-space: nowrap; pointer-events: none; background: var(--tip-bg); color: var(--tip-fg);
  font: 600 12px/1 ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, Arial, "PingFang SC", "Noto Sans CJK SC", sans-serif;
  padding: 7px 9px; border-radius: 8px; }
.tip[data-on] { display: block; }
.tip kbd { font: inherit; color: var(--tip-keys); margin-left: 8px; }
.tip kbd:empty { display: none; }
`;
  const cells = new Map(),
    buttons = new Map();
  let host = null,
    pill,
    tip,
    tipLabel,
    tipKeys;
  let ids = [], // the cells shown for the current selection, in registration order
    range = null, // that selection
    path = '',
    frame = 0,
    restTimer = 0,
    watching = null, // while a selection is shown: aborting it removes the listeners
    drawn = '', // the pill's place and look as last drawn; '' while hidden
    drawnAt = -STEADY, // when that last changed
    look = null, // ChatGPT's toolbar look, as copied at rest
    checkTimer = 0,
    tipFor = null, // the cell whose label shows
    tipTimer = 0,
    hovering = null; // the cell under the pointer

  const off = (feature) => {
    const html = document.documentElement,
      offList = (html?.getAttribute('data-butter-off') || '').split(' ');
    return (
      !html ||
      html.hasAttribute('data-butter-disabled') ||
      [feature].flat().some((f) => offList.includes(f))
    );
  };
  const isDark = ButterTheme.dark;

  const mount = () => {
    if (host) return;
    host = document.createElement('chatgpt-butter-pill');
    const root = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CSS;
    pill = document.createElement('div');
    pill.className = 'pill';
    pill.setAttribute('role', 'group');
    tip = document.createElement('div');
    tip.className = 'tip';
    tip.setAttribute('aria-hidden', 'true');
    tipLabel = document.createElement('span');
    tipKeys = document.createElement('kbd');
    tip.append(tipLabel, tipKeys);
    root.append(style, pill, tip);
    // Keys and clicks inside Butter's UI are not ChatGPT's business (e.g. type-to-focus).
    for (const type of ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'click'])
      host.addEventListener(type, (e) => e.stopPropagation());
    pill.addEventListener('pointerleave', () => {
      hovering = null;
      hideTip();
    });
  };
  // In <body>, re-attached each time it draws: ChatGPT can replace <html> or <body>.
  const attach = () => {
    const parent = document.body || document.documentElement;
    if (host.parentNode !== parent) parent.append(host);
  };

  const activate = (id) => {
    hovering = null;
    hideTip();
    cells.get(id)?.activate();
  };
  const buttonOf = (id) => {
    let b = buttons.get(id);
    if (b) return b;
    b = document.createElement('button');
    b.setAttribute('type', 'button');
    b.setAttribute('data-cell', id);
    b.innerHTML = cells.get(id).icon; // static markup only
    // Act on pointerdown: ChatGPT may hide its own button, and so the pill, before a click lands.
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      activate(id);
    });
    b.addEventListener('mousedown', (e) => e.preventDefault()); // keeps the page selection
    b.addEventListener('click', (e) => {
      if (e.detail === 0) activate(id); // Enter or Space
    });
    b.addEventListener('pointerenter', () => {
      hovering = id;
      if (tipFor) showTip(id);
      else if (!tipTimer)
        tipTimer = setTimeout(() => {
          tipTimer = 0;
          if (hovering) showTip(hovering);
        }, TIP_AFTER);
    });
    b.addEventListener('focus', () => {
      if (b.matches(':focus-visible')) showTip(id);
    });
    b.addEventListener('blur', () => {
      if (tipFor === id && hovering !== id) hideTip();
    });
    buttons.set(id, b);
    return b;
  };
  const render = (next) => {
    mount();
    ids = next;
    pill.replaceChildren(...next.map(buttonOf));
    for (const id of next) {
      const c = cells.get(id),
        b = buttons.get(id),
        keys = c.shortcut?.() || '';
      b.setAttribute('aria-label', c.label());
      if (keys) b.setAttribute('aria-keyshortcuts', keys);
      else b.removeAttribute('aria-keyshortcuts');
    }
    if (tipFor) {
      if (next.includes(tipFor)) showTip(tipFor);
      else hideTip();
    }
  };

  function showTip(id) {
    const c = cells.get(id);
    if (!c || !ids.includes(id) || !pill?.hasAttribute('data-on')) return;
    clearTimeout(tipTimer);
    tipTimer = 0;
    tipFor = id;
    tipLabel.textContent = c.label();
    tipKeys.textContent = c.keys?.() || '';
    tip.setAttribute('data-on', '');
    placeTip();
  }
  function hideTip() {
    clearTimeout(tipTimer);
    tipTimer = 0;
    tipFor = null;
    tip?.removeAttribute('data-on');
  }
  // Centred under its cell, 8 px below the pill, inside the window.
  const placeTip = () => {
    const b = buttons.get(tipFor);
    if (!b) return;
    const r = b.getBoundingClientRect(),
      p = pill.getBoundingClientRect(),
      w = tip.offsetWidth;
    const left = Math.max(EDGE, Math.min(r.left + r.width / 2 - w / 2, innerWidth - EDGE - w));
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(p.bottom + TIP_GAP)}px`;
  };

  // The pill at `anchor` (the box of ChatGPT's toolbar), or hidden with null.
  const draw = (anchor, style) => {
    if (!anchor || !ids.length) {
      pill?.removeAttribute('data-on');
      hideTip();
      return;
    }
    mount();
    attach();
    host.toggleAttribute('data-dark', isDark());
    const st = pill.style;
    if (style) {
      st.setProperty('--native-bg', style.backgroundColor);
      st.setProperty('--native-fg', style.color);
      st.setProperty('--native-radius', style.borderRadius);
      st.setProperty('--native-shadow', style.boxShadow);
    }
    const width = pill.offsetWidth || (ids.length === 1 ? HIGH : ids.length * CELL);
    let left = anchor.right + GAP;
    const flipped = anchor.left - GAP - width;
    if (left + width > innerWidth - EDGE && flipped >= EDGE) left = flipped;
    st.left = `${left}px`;
    st.top = `${anchor.top}px`;
    pill.setAttribute('data-on', '');
    if (tipFor) placeTip();
  };

  // One look at ChatGPT's toolbar. While a selection is shown the pill looks every frame as long as
  // the toolbar changes, then rests: a frame asked for makes Chrome go through the whole page, slow
  // with a long selection even when nothing changed. Whatever can show, move, recolour or hide the
  // toolbar asks for a frame again (`watch`), and the pill is drawn in the frame that shows it. Only a
  // move or a `visibility` that a script sets in a stylesheet alone waits for the timer, up to RECHECK.
  function tick() {
    if (!range) return;
    if (!range.startContainer.isConnected || location.pathname !== path) return hide();
    const live = ids.filter((id) => !off(cells.get(id).feature));
    if (!live.length) return hide();
    if (live.length !== ids.length) render(live);
    const P = globalThis.ButterPageReader;
    if (!P) return hide();
    const native = P.nativeAsk();
    if (native) {
      // While ChatGPT's button is hovered, pressed or focused, keep the look it had at rest.
      if (!look || !P.nativeBusy(native)) look = P.nativeStyle(native);
      draw(native.box.getBoundingClientRect(), look);
    } else {
      look = null;
      draw(null);
    }
    const now = performance.now(),
      next = native ? pill.style.cssText : '';
    if (next !== drawn) drawnAt = now;
    drawn = next;
    if (now - drawnAt < STEADY || P.nativeMoving()) follow();
    // For a change nothing announces. A look from a timer makes no frame; a hidden tab needs none.
    clearTimeout(restTimer);
    if (!frame) restTimer = setTimeout(() => (document.hidden ? follow() : tick()), RECHECK);
  }
  const follow = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      tick();
      // Only here, not in a look `resized` makes: observing during its callback can raise an error.
      if (range)
        for (const b of globalThis.ButterPageReader.nativeButtons())
          if (!sized.has(b)) {
            sized.add(b);
            resized.observe(b);
          }
    });
  };
  // A stylesheet rule alone can show or hide the toolbar, and no event tells. Its button's size then
  // changes, which `resized` hears after that frame's layout and before its paint: look at once.
  const sized = new Set(),
    resized = new ResizeObserver(tick),
    changed = new MutationObserver(follow);
  const watch = () => {
    if (watching) return;
    watching = new AbortController();
    const on = { capture: true, passive: true, signal: watching.signal };
    changed.observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    for (const type of WAKES.split(' ')) addEventListener(type, follow, on);
    // A stylesheet or an image; the window never hears of these.
    document.addEventListener('load', follow, on);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', follow, on);
    globalThis.navigation?.addEventListener('currententrychange', follow, on);
  };

  // The current page selection: which cells want it.
  function check() {
    clearTimeout(checkTimer);
    checkTimer = 0;
    const s = getSelection();
    const next = [...cells.values()].filter((c) => !off(c.feature) && !!c.wants()).map((c) => c.id);
    if (!s || !s.rangeCount || s.isCollapsed || !next.length) return hide();
    range = s.getRangeAt(0).cloneRange();
    path = location.pathname;
    render(next);
    watch();
    follow();
  }
  function hide() {
    clearTimeout(checkTimer);
    checkTimer = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(restTimer);
    watching?.abort();
    changed.disconnect();
    resized.disconnect();
    sized.clear();
    range = look = watching = null;
    drawn = '';
    globalThis.ButterPageReader?.nativeDone();
    draw(null);
    ids = [];
    for (const c of cells.values()) c.reset?.();
  }
  document.addEventListener('selectionchange', () => {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(check, 40);
  });
  document.addEventListener('butter-settings', () => check());

  globalThis.ButterPill = {
    register(cell) {
      cells.set(cell.id, cell);
    },
    // Read the selection, switches and labels again (a cell's predicate or label changed).
    update: () => check(),
    hide,
  };
})();
