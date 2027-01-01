// The rail booted whole over the fake DOM (test/helpers/rail-dom.mjs): every script under rail/ in
// manifest order with a scroller of planted turns, a conversation's first page, a manual clock for
// frames and timers, and helpers to drive it. test/rail.test.mjs uses it. The rail's view runs in its
// frame, in a script context of its own (test/helpers/rail-frames.mjs): `host`, `select`, `ticks` and
// the rest read it there; `pageHost` is the page's own host, with the trip's placeholder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import bookmarks from '../../extension/bookmarks/model.js';
import { RAIL_SCRIPTS } from '../../lab/harness/rail-scripts.mjs';
import { FakeElement, fakeEvents, fakeObservers } from './rail-dom.mjs';
import {
  ChromeURL,
  FakeMessageChannel,
  drain,
  fakeFrames,
  microtask,
  viewOf,
} from './rail-frames.mjs';

// The leave gesture and the rail's scripts under rail/ in manifest order, the adapter last (its
// other dependency, the bookmark rules, is given as a global).
const sources = [
  'shared/theme.js',
  'shared/leave-gesture.js',
  ...RAIL_SCRIPTS.filter((f) => f.startsWith('rail/')),
].map((f) => [f, fs.readFileSync(new URL(`../../extension/${f}`, import.meta.url), 'utf8')]);
export const conversation = '12345678-1234-1234-1234-123456789abc';

// `nested`: turns sit in the virtualizer's content box > wrapper > window, as on ChatGPT, rather
// than straight in the scroller. `width`: the scroller's width (the rail needs 560 px). `trace`:
// the dev build's trace hook (`__butterRailTrace`), defined before the rail starts. `framed` false: no
// extension page to load, so the view is drawn in the page (test/rail-in-page.test.mjs).
export function setup({
  count = 5,
  width = 1000,
  hasPrev = false,
  height = 900,
  gutter = 0,
  nested = false,
  trace,
  framed = !process.env.BUTTER_RAIL_IN_PAGE,
} = {}) {
  let clockReads = 0; // how often the rail read performance.now()
  let now = 10_000,
    nextId = 1,
    rendered = null; // the items revision of the last render
  const frames = new Map(),
    timers = new Map(),
    intervals = [];
  const document = new FakeElement();
  document.createElement = (tag) => (tag === 'iframe' ? extension.iframe() : new FakeElement(tag));
  document.body = new FakeElement('body');
  document.documentElement = new FakeElement('html');
  const window = new FakeElement();
  // `theme()` fires the MutationObservers watching <html>'s attributes.
  const {
    ResizeObserver,
    IntersectionObserver,
    MutationObserver,
    mutationObservers,
    resize,
    insert,
    attribute,
  } = fakeObservers();
  let colorScheme = 'light',
    rootStyleReads = 0; // how often anything asked for <html>'s computed style (#201)
  // What the page's content script and the rail's frames both have.
  const globals = {
    ...fakeEvents(),
    MessageChannel: FakeMessageChannel,
    URL: ChromeURL,
    queueMicrotask: microtask,
    getComputedStyle: (el) => {
      if (el === document.documentElement) rootStyleReads++;
      return { colorScheme, height: '0px' };
    },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    requestAnimationFrame(callback) {
      const id = nextId++;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
    setTimeout(callback, ms) {
      if (!ms) return microtask(callback); // once the frame's callbacks are done
      const id = nextId++;
      timers.set(id, { callback, at: now + ms });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
  };
  const extension = fakeFrames({ ...globals, performance: { now: () => now, timeOrigin: 0 } });
  const ctx = vm.createContext({
    ...globals,
    chrome: framed ? extension.chrome : undefined,
    document,
    ButterBookmarks: bookmarks, // the manifest loads bookmarks/model.js before the rail
    // The bookmark page's side of the rail: the items revision the rail last rendered.
    ButterBookmarkPage: {
      sync: (conv, items, all, rev) => (rendered = rev),
      mounted() {},
    },
    navigator: { language: 'en' },
    location: { pathname: `/c/${conversation}` },
    Element: FakeElement,
    ResizeObserver,
    IntersectionObserver,
    MutationObserver,
    innerWidth: 1200,
    devicePixelRatio: 1,
    performance: { now: () => (clockReads++, now), timeOrigin: 0 },
    addEventListener: window.addEventListener.bind(window),
    removeEventListener: window.removeEventListener.bind(window),
    setInterval: (callback) => intervals.push(callback),
    clearInterval() {},
    ...(trace ? { __butterRailTrace: trace } : {}),
  });
  for (const [filename, source] of sources) vm.runInContext(source, ctx, { filename });
  const frame = (timestamp = now + 16) => {
    // rAF's frame-start timestamp may lag the current performance.now() clock.
    now = Math.max(now, timestamp);
    drain();
    const due = [...frames.values()];
    frames.clear();
    for (const callback of due) callback(timestamp);
    drain();
  };
  const flush = () => {
    for (let i = 0; (extension.load() || frames.size) && i < 150; i++) frame();
    assert.equal(frames.size, 0, 'animation should settle and stop scheduling frames');
  };
  const send = (message) => document.emit('butter-nav', { detail: JSON.stringify(message) });
  const scroller = new FakeElement();
  Object.assign(scroller, {
    className: 'thread-scroll-container',
    scrollTop: 0,
    scrollHeight: 5000,
    clientHeight: height,
    clientWidth: 1000 - gutter,
    offsetWidth: 1000,
    getBoundingClientRect: () => ({ top: 0, bottom: height, left: 0, right: width, width }),
    scrollTo({ top }) {
      this.scrollTop = top;
    },
  });
  // ChatGPT's main pane around the chat; a side chat (`sideChat`) sits outside it.
  const pane = new FakeElement();
  pane.setAttribute('data-app-shell-main-pane', 'true');
  pane.append(scroller);
  let box = scroller;
  if (nested)
    for (const name of ['content', 'wrapper', 'window']) {
      const el = new FakeElement();
      el.name = name;
      box.append(el);
      box = el;
    }
  const turns = Array.from({ length: count }, (_, i) => {
    const turn = new FakeElement('article');
    turn.setAttribute('data-turn-key', `q${i}`);
    turn.top = 100 + 100 * i;
    turn.getBoundingClientRect = () => ({
      top: turn.top - scroller.scrollTop,
      bottom: turn.top + 100 - scroller.scrollTop,
    });
    box.append(turn);
    insert(turn);
    return turn;
  });
  resize(scroller);
  send({
    type: 'page',
    conv: conversation,
    before: null,
    hasPrev,
    items: turns.map((_, i) => ({ id: `q${i}`, q: `Question ${i}` })),
  });
  flush();
  const pageHost = document.body.children[0],
    host = viewOf(pageHost);
  // Where the reader sees it: the trip's layers and a card with bookmark rows in the page.
  const select = (selector) => {
    drain();
    const card = /^\.(card|meta|text|bmc)$/.test(selector),
      rows = card && pageHost.shadowRoot.querySelector('.card').classList.contains('qb');
    return (selector === '.warp' || rows ? pageHost : host).shadowRoot.querySelector(selector);
  };
  const ticks = () => select('.ticks').children;
  // The page's own view, which has the focus and the keys (rail/keys.js); `host` without a frame.
  const inPage = {
    select: (selector) => (drain(), pageHost.shadowRoot.querySelector(selector)),
    ticks: () => inPage.select('.ticks').children,
  };
  // In the template the stops are in the rail; the fake DOM finds each part by itself.
  if (pageHost) inPage.select('.rail').append(inPage.select('.more'), inPage.select('.ticks'));
  // The pointer over the rail at (x, y) in the page (`enter`, `move`, `leave`, `click`): on the page's own
  // rail, which has it but during a jump.
  const point = (type, x = 5, y = 0) =>
    inPage.select('.rail').emit(type === 'click' ? type : `pointer${type}`, {
      ...{ clientX: x, clientY: y, detail: 1, timeStamp: now },
    });
  // A jump started with the focus on its tick: the pointer sheets have the pointer until it is over.
  const jumping = (i) => {
    const target = inPage.ticks()[i];
    document.activeElement = pageHost;
    target.focus();
    inPage.select('.rail').emit('click', { detail: 0, target });
    drain();
  };
  const geometry = () =>
    ticks().map((tick) => {
      const bar = tick.firstChild;
      const match = /^scale\(([^,]+), ([^)]+)\)$/.exec(bar.style.transform ?? 'scale(1, 1)');
      assert.ok(match, `invalid transform: ${bar.style.transform}`);
      const values = [Number(match[1]), Number(bar.style.opacity ?? 0.4), Number(match[2])];
      assert.ok(values.every(Number.isFinite), `non-finite geometry: ${values}`);
      return values;
    });
  // Bookmarks under questions, as the bookmark session publishes them: { id: [stale, …] }, or
  // { stale, key } to give one its key (else `${id}-${k}`); id -1 is earlier history that isn't
  // loaded yet (ButterBookmarks.EARLIER). A jump lands 30 px into its bookmark's turn, 10 px more per
  // bookmark before it in its group.
  const setMarks = (byId, revision = null) =>
    ctx.ButterRail.setMarks(conversation, {
      revision,
      groups: new Map(
        Object.entries(byId).map(([key, flags]) => {
          const id = key === '-1' ? -1 : key;
          const bookmarks = flags.map((f, k) => ({
            key: f?.key ?? `${id}-${k}`,
            excerpt: `Bookmark ${k}`,
            stale: f?.stale ?? f,
          }));
          return [
            id,
            {
              count: bookmarks.length,
              fresh: false,
              bookmarks,
              stale: bookmarks.every((b) => b.stale),
              land: (turn, b) => 30 + 10 * bookmarks.indexOf(b),
              landed() {},
              remove() {},
            },
          ];
        }),
      ),
    });
  // The rail's bookmark dots: per question index, where its right edge sits left of the ticks'
  // right end, its centre below the rail's top, its diameter, and its look.
  const dots = () =>
    select('.marks')
      .children.filter((el) => el.className.startsWith('bdot'))
      .map((el) => {
        const [x, y] = el.style.translate.split(' ').map(parseFloat),
          d = parseFloat(el.style.width);
        return {
          q: Number(el.getAttribute('data-q')),
          right: -x,
          center: y + d / 2,
          d,
          hidden: el.getAttribute('aria-hidden'),
          stale: el.classList.contains('stale'),
          faint: el.classList.contains('faint'),
        };
      });
  // ChatGPT opens a side chat beside the chat, `left` to `right` px, with a turn mounted per key.
  const sideChat = (keys, { left = 600, right = 1200 } = {}) => {
    const panel = new FakeElement(),
      side = new FakeElement();
    panel.setAttribute('data-work-side-chat', 'true');
    panel.append(side);
    Object.assign(side, {
      className: 'thread-scroll-container',
      scrollTop: 0,
      scrollHeight: 3000,
      clientHeight: height,
      clientWidth: right - left,
      offsetWidth: right - left,
      getBoundingClientRect: () => ({
        top: 52,
        bottom: height,
        left,
        right,
        width: right - left,
      }),
      scrollTo({ top }) {
        this.scrollTop = top;
      },
    });
    const add = (key) => {
      const turn = new FakeElement('article');
      turn.setAttribute('data-turn-key', key);
      turn.top = 100 + 100 * side.children.length;
      turn.getBoundingClientRect = () => ({
        top: 52 + turn.top - side.scrollTop,
        bottom: 152 + turn.top - side.scrollTop,
      });
      const bubble = new FakeElement();
      bubble.className = 'bubble';
      bubble.textContent = `Text of ${key}`;
      bubble.getBoundingClientRect = turn.getBoundingClientRect;
      turn.querySelector = (s) => (s === '[data-user-message-bubble]' ? bubble : null);
      side.append(turn);
      insert(turn);
      return turn;
    };
    const turns = keys.map(add);
    resize(side);
    return { scroller: side, turns, add };
  };
  return {
    document,
    pane,
    attribute,
    sideChat,
    setMarks,
    dots,
    runTimers: () => {
      for (const [id, timer] of [...timers])
        if (timer.at <= now) {
          timers.delete(id);
          timer.callback();
        }
    },
    frame,
    flush,
    send,
    select,
    ticks,
    inPage,
    point,
    jumping,
    geometry,
    host,
    pageHost,
    scroller,
    turns,
    resize,
    window,
    pendingFrames: () => frames.size,
    mount: (el) => insert(el), // ChatGPT mounts a turn
    rev: () => rendered,
    // A new URL, as the rail's 700 ms poll sees it.
    navigate: (pathname) => {
      ctx.location.pathname = pathname;
      for (const callback of intervals) callback();
    },
    // ChatGPT switches its theme without a reload: sets `attributes` on <html> (name -> value),
    // and its computed color-scheme becomes `scheme`; observers of those attributes are told.
    theme: (attributes, scheme) => {
      colorScheme = scheme;
      for (const [name, value] of Object.entries(attributes))
        document.documentElement.setAttribute(name, value);
      for (const { observer, target, options } of mutationObservers) {
        if (target !== document.documentElement || !options?.attributes) continue;
        const names = Object.keys(attributes).filter(
          (name) => !options.attributeFilter || options.attributeFilter.includes(name),
        );
        if (names.length)
          observer.callback(
            names.map((attributeName) => ({ type: 'attributes', attributeName, target })),
          );
      }
      drain();
    },
    rootStyleReads: () => rootStyleReads,
    advanceClock: (ms) => {
      now += ms;
    },
    now: () => now,
    clockReads: () => clockReads,
  };
}
