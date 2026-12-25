// The selection pill (#77): extension/selection/pill.js over a small fake page. Bookmarks register
// a cell; the pill shows it while its switches are on and its predicate holds, 4 px right of
// ChatGPT's selection toolbar, inside <body>. test/native-toolbar.test.mjs checks the pill after
// the real page reader's toolbar box.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const source = fs.readFileSync(require.resolve('../extension/selection/pill.js'), 'utf8');

// Enough of a node for pill.js: tree links, attributes, styles and listeners.
function node(tag) {
  const attrs = {},
    listeners = {};
  const n = {
    tagName: tag.toUpperCase(),
    parentNode: null,
    children: [],
    style: {
      props: {},
      setProperty(k, v) {
        this.props[k] = v;
      },
      removeProperty(k) {
        delete this.props[k];
      },
    },
    classList: { contains: () => false },
    innerHTML: '',
    textContent: '',
    offsetWidth: 0,
    append(...items) {
      for (const item of items) {
        if (typeof item !== 'object') continue;
        item.parentNode?.children.splice(item.parentNode.children.indexOf(item), 1);
        item.parentNode = n;
        n.children.push(item);
      }
    },
    replaceChildren(...items) {
      for (const c of n.children) c.parentNode = null;
      n.children = [];
      n.append(...items);
    },
    remove() {
      if (!n.parentNode) return;
      n.parentNode.children.splice(n.parentNode.children.indexOf(n), 1);
      n.parentNode = null;
    },
    setAttribute: (k, v) => (attrs[k] = String(v)),
    getAttribute: (k) => attrs[k] ?? null,
    hasAttribute: (k) => k in attrs,
    removeAttribute: (k) => delete attrs[k],
    toggleAttribute(k, force = !(k in attrs)) {
      if (force) attrs[k] = '';
      else delete attrs[k];
      return force;
    },
    matches: () => false,
    addEventListener: (type, fn) => (listeners[type] ||= []).push(fn),
    // Fires `type` at this node; returns the event, with `prevented` set by preventDefault.
    fire(type, init = {}) {
      const e = {
        type,
        button: 0,
        detail: 1,
        ...init,
        prevented: false,
        preventDefault() {
          e.prevented = true;
        },
        stopPropagation() {},
      };
      for (let t = n; t; t = t.parentNode) (t.listeners?.[type] || []).forEach((fn) => fn(e));
      return e;
    },
    listeners,
    attachShadow: () => (n.shadow = node('#shadow-root')),
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
  };
  return n;
}

const NATIVE = { left: 300, top: 420, right: 410, bottom: 450, width: 110, height: 30 };
const STYLE = {
  backgroundColor: 'rgb(48, 48, 48)',
  color: 'rgb(255, 255, 255)',
  borderRadius: '8px',
  boxShadow: 'rgba(0, 0, 0, 0.18) 0px 2px 8px 0px',
};

function page({ width = 1400, toolbar = NATIVE } = {}) {
  const html = node('html'),
    body = node('body');
  html.append(body);
  const docListeners = {},
    timers = [],
    observers = new Set(),
    frames = [];
  let selected = false;
  const range = {
    startContainer: { isConnected: true },
    getBoundingClientRect: () => ({ left: 300, top: 380, right: 700, bottom: 410 }),
    cloneRange() {
      return range;
    },
  };
  const native = { box: { getBoundingClientRect: () => toolbar } };
  const fake = { native, nativeShown: true, nativeBusy: false, nativeStyle: STYLE, activated: [] };
  const ctx = {
    document: {
      documentElement: html,
      body,
      createElement: node,
      addEventListener: (type, fn) => (docListeners[type] ||= []).push(fn),
    },
    location: { pathname: '/c/4b1f7c2a-9d3e-4f60-8a1b-2c3d4e5f6a7b' },
    getSelection: () =>
      selected
        ? { rangeCount: 1, isCollapsed: false, getRangeAt: () => range }
        : { rangeCount: 0, isCollapsed: true },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    getComputedStyle() {
      throw Error('a theme check must not force a style recalc');
    },
    MutationObserver: class {
      constructor(fn) {
        this.fn = fn;
      }
      observe() {
        observers.add(this);
      }
      disconnect() {
        observers.delete(this);
      }
    },
    ResizeObserver: class {
      disconnect() {}
    },
    AbortController,
    addEventListener() {},
    innerWidth: width,
    innerHeight: 900,
    performance: { now: () => 0 },
    setTimeout: (fn, ms) => {
      const t = { fn, ms };
      timers.push(t);
      return t;
    },
    clearTimeout: (t) => {
      if (t) t.fn = null;
    },
    requestAnimationFrame: (fn) => frames.push(fn),
    cancelAnimationFrame: () => frames.splice(0),
    ButterPageReader: {
      nativeAsk() {
        fake.watching = true;
        return fake.nativeShown ? native : null;
      },
      nativeDone: () => (fake.watching = false),
      nativeButtons: () => [],
      nativeMoving: () => false,
      nativeBusy: () => fake.nativeBusy,
      nativeStyle: () => fake.nativeStyle,
    },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(require.resolve('../extension/shared/theme.js'), 'utf8'), ctx);
  vm.runInContext(source, ctx);
  const P = ctx.ButterPill;
  const cell = (id, feature, label, extra = {}) => ({
    id,
    feature,
    icon: `<svg data-icon="${id}"></svg>`,
    label: () => label,
    keys: () => '',
    shortcut: () => '',
    wants: () => true,
    activate: () => fake.activated.push(id),
    ...extra,
  });
  fake.bookmark = cell('bookmark', ['rail', 'bookmark'], 'Bookmark selection', {
    keys: () => '⌥⇧M',
    shortcut: () => 'Alt+Shift+M',
  });
  P.register(fake.bookmark);
  const run = (ms) =>
    timers
      .filter((t) => t.ms === ms && t.fn)
      .splice(0)
      .forEach((t) => {
        const fn = t.fn;
        t.fn = null;
        fn();
      });
  const frame = () => frames.splice(0).forEach((fn) => fn());
  Object.assign(fake, {
    P,
    html,
    body,
    range,
    off(...features) {
      if (features.length) html.setAttribute('data-butter-off', features.join(' '));
      else html.removeAttribute('data-butter-off');
      for (const o of observers) o.fn([]);
    },
    // The reader selects text: selectionchange, the 40 ms settle, then a frame.
    select(on = true) {
      selected = on;
      (docListeners.selectionchange || []).forEach((fn) => fn());
      run(40);
      frame();
    },
    settings() {
      (docListeners['butter-settings'] || []).forEach((fn) => fn());
      frame();
    },
    run,
    frame,
    host: () => body.children.find((c) => c.tagName === 'CHATGPT-BUTTER-PILL') ?? null,
    pill() {
      const root = fake.host()?.shadow;
      return root?.children.find(
        (c) => c.getAttribute('class') === 'pill' || c.className === 'pill',
      );
    },
    tip() {
      const root = fake.host()?.shadow;
      return root?.children.find((c) => c.className === 'tip');
    },
    // The cells shown: none when the pill is hidden.
    cells() {
      const pill = fake.pill();
      if (!pill?.hasAttribute('data-on')) return [];
      return pill.children.map((b) => ({
        name: b.getAttribute('aria-label'),
        keys: b.getAttribute('aria-keyshortcuts'),
        el: b,
      }));
    },
  });
  return fake;
}

test('a selection in an answer shows Bookmark 4 px right of ChatGPT’s toolbar', () => {
  const p = page();
  p.select();
  assert.deepEqual(
    p.cells().map((c) => c.name),
    ['Bookmark selection'],
  );
  const pill = p.pill();
  assert.equal(pill.style.left, `${NATIVE.right + 4}px`);
  assert.equal(pill.style.top, `${NATIVE.top}px`, 'top edges aligned');
  assert.equal(pill.style.props['--native-bg'], STYLE.backgroundColor, 'ChatGPT’s background');
  assert.equal(pill.style.props['--native-radius'], STYLE.borderRadius);
  assert.equal(pill.style.props['--native-shadow'], STYLE.boxShadow);
});

test('the pill’s host mounts inside <body>', () => {
  const p = page();
  p.select();
  assert.equal(p.host().parentNode, p.body);
});

test('the cell’s label is its accessible name; the key hint is in aria-keyshortcuts', () => {
  const p = page();
  p.select();
  const [bookmark] = p.cells();
  assert.equal(bookmark.name, 'Bookmark selection');
  assert.equal(bookmark.keys, 'Alt+Shift+M');
  assert.equal(bookmark.el.getAttribute('type'), 'button');
});

for (const [name, setup, expected] of [
  ['every switch on', () => {}, ['Bookmark selection']],
  ['the rail (bookmarks) off', (p) => p.off('rail'), []],
  ['Bookmarks off', (p) => p.off('bookmark'), []],
  ['Butter paused', (p) => p.html.setAttribute('data-butter-disabled', ''), []],
  ['no bookmark range (a question)', (p) => (p.bookmark.wants = () => false), []],
  ['no "Ask ChatGPT" on the page', (p) => (p.nativeShown = false), []],
])
  test(`cells shown with ${name}`, () => {
    const p = page();
    setup(p);
    p.select();
    assert.deepEqual(
      p.cells().map((c) => c.name),
      expected,
    );
  });

test('a switch turned off while the pill shows drops the pill; it comes back when on again', () => {
  const p = page();
  p.select();
  p.off('rail');
  p.frame();
  assert.deepEqual(p.cells(), []);
  p.off();
  p.settings();
  assert.equal(p.cells().length, 1, 'back once the switches are on again');
});

test('the page is watched for ChatGPT’s toolbar only while a selection is shown', () => {
  const p = page();
  p.nativeShown = false;
  p.select();
  assert.equal(p.watching, true, 'also while the toolbar is absent');
  p.select(false);
  assert.equal(p.watching, false, 'the selection went');
  p.select();
  p.off('rail');
  p.frame();
  assert.equal(p.watching, false, 'the switch went off');
});

test('the pill flips to the left of ChatGPT’s toolbar when there is no room on the right', () => {
  const p = page({ width: NATIVE.right + 40 });
  p.select();
  p.pill().offsetWidth = 30;
  p.frame();
  assert.equal(p.pill().style.left, `${NATIVE.left - 4 - 30}px`);
});

test('in a window too narrow for the pill on either side, it stays right of the toolbar', () => {
  // ChatGPT's three-button toolbar, 8 px from the left of a 360 px window.
  const toolbar = { left: 8, top: 200, right: 322, bottom: 232, width: 314, height: 32 };
  const p = page({ width: 360, toolbar });
  p.select();
  p.pill().offsetWidth = 30;
  p.frame();
  assert.equal(p.pill().style.left, `${toolbar.right + 4}px`);
});

test('a cell acts on a primary pointerdown and on a keyboard click, keeping the selection', () => {
  const p = page();
  p.select();
  const bookmark = p.cells()[0].el;
  assert.equal(bookmark.fire('mousedown').prevented, true, 'mousedown keeps the page selection');
  assert.equal(bookmark.fire('pointerdown', { button: 2 }).prevented, false);
  assert.deepEqual(p.activated, [], 'not on a secondary button');
  assert.equal(bookmark.fire('pointerdown').prevented, true);
  assert.deepEqual(p.activated, ['bookmark']);
  bookmark.fire('click', { detail: 1 });
  assert.deepEqual(p.activated, ['bookmark'], 'the pointer’s click does not act twice');
  bookmark.fire('click', { detail: 0 });
  assert.deepEqual(p.activated, ['bookmark', 'bookmark'], 'Enter or Space');
});

test('the label shows 8 px below after 300 ms of hover and goes when the pointer leaves', () => {
  const p = page();
  p.select();
  const [bookmark] = p.cells().map((c) => c.el);
  bookmark.fire('pointerenter');
  assert.equal(p.tip()?.hasAttribute('data-on') ?? false, false, 'not at once');
  p.run(300);
  const tip = p.tip();
  assert.equal(tip.hasAttribute('data-on'), true);
  assert.equal(tip.getAttribute('aria-hidden'), 'true', 'the name is the cell’s own');
  assert.deepEqual(
    tip.children.map((c) => c.textContent),
    ['Bookmark selection', '⌥⇧M'],
  );
  p.pill().fire('pointerleave');
  assert.equal(tip.hasAttribute('data-on'), false);
});

test('a toolbar that comes back already hovered takes its new colours, not the old ones', () => {
  const p = page();
  p.select();
  const pill = p.pill();
  assert.equal(pill.style.props['--native-bg'], STYLE.backgroundColor);
  p.nativeShown = false;
  p.frame();
  // ChatGPT's theme changed while its toolbar was away; it comes back under the pointer.
  p.nativeStyle = { ...STYLE, backgroundColor: 'rgb(255, 255, 255)' };
  p.nativeBusy = true;
  p.nativeShown = true;
  p.frame();
  assert.equal(pill.style.props['--native-bg'], 'rgb(255, 255, 255)');
});

// #225: ChatGPT's in-place theme switch changes data-theme while data-appearance-mode keeps its
// old value until a reload, so data-theme decides.
test('the pill follows data-theme while data-appearance-mode keeps its old value', () => {
  const p = page();
  p.html.setAttribute('data-appearance-mode', 'light');
  p.select();
  assert.equal(p.host().hasAttribute('data-dark'), false);
  p.html.setAttribute('data-theme', 'dark');
  p.select(false);
  p.select();
  assert.equal(p.host().hasAttribute('data-dark'), true, 'dark after the switch to dark');
  p.html.setAttribute('data-theme', 'light');
  p.select(false);
  p.select();
  assert.equal(p.host().hasAttribute('data-dark'), false, 'light after the switch back');
});
