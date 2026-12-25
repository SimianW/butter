// A chat or side chat closes and ChatGPT takes its scroller out of the page: the rail lets go of it,
// or the whole detached chat stays in memory until another one shows. What only looks closed (a
// hidden chat) is kept, a scroller put back is followed again, and a jump under way ends cleanly.
// test/helpers/rail-boot.mjs boots the rail over a fake DOM; test/rail-release-chromium.test.mjs
// counts the nodes left in a real browser.
import assert from 'node:assert/strict';
import test from 'node:test';
import { conversation, setup } from './helpers/rail-boot.mjs';

const SIDE = 'abcdefab-1234-1234-1234-123456789abc',
  OTHER = 'fedcbafe-1234-1234-1234-123456789abc',
  CHAT = `/c/${conversation}`;
// The whole rail, with the chat's tracker and model as the dev build's trace hook gets them.
const boot = (options) => {
  let rail;
  const nav = setup({ ...options, trace: (step, fields) => step === 'rail' && (rail = fields) });
  return { ...nav, turns: rail.turns, model: rail.model };
};
const hosts = (nav) => nav.document.body.children.filter((x) => x.tagName === 'chatgpt-butter-nav');
const shown = (nav) => hosts(nav).map((h) => h.getAttribute('data-on') === '');
const names = (host) =>
  host.shadowRoot.querySelector('.ticks').children.map((t) => t.getAttribute('aria-label'));
const click = (host, i) =>
  host.shadowRoot
    .querySelector('.rail')
    .emit('click', { detail: 0, target: host.shadowRoot.querySelector('.ticks').children[i] });
const settle = (nav) => {
  nav.flush();
  nav.advanceClock(150); // the turn tracker's reconcile
  nav.runTimers();
  nav.flush();
};
const poll = (nav, path = CHAT) => nav.navigate(path); // the rail's 700 ms poll
const connect = (el, on) => {
  el.isConnected = on;
  for (const child of el.children) connect(child, on);
};
// ChatGPT takes a scroller out; Chrome's ResizeObserver reports it unless it was hidden before.
const takeOut = (nav, s) => (connect(s, false), nav.resize(s, 0));
const putBack = (nav, s) => {
  connect(s, true);
  s.querySelectorAll('[data-turn-key]').forEach(nav.mount);
  nav.resize(s);
};
// The rail's observers that watch scroller `s` or its turns, `[position and lit band, all others]`.
const watching = (nav, s) => {
  const own = (el) => s.contains(el);
  return [
    nav.intersectionObservers.filter((o) => o.options.root === s && !o.disconnected).length,
    nav.resizeObservers.filter((o) => [...o.observed].some(own)).length,
  ];
};
const sidePage = (conv, ids) => ({
  type: 'page',
  conv,
  before: null,
  hasPrev: false,
  items: ids.map((id) => ({ id, q: `Side ${id}` })),
});

test('a closed side chat is let go and read no more; the chat keeps its rail, scroller and lit ticks', () => {
  const nav = boot();
  nav.send(sidePage(SIDE, ['s0', 's1']));
  const s = nav.sideChat(['s0', 's1']).scroller;
  settle(nav);
  const main = watching(nav, nav.scroller);
  assert.deepEqual(watching(nav, s), [2, 1]);
  takeOut(nav, s);
  settle(nav);
  assert.deepEqual(watching(nav, s), [0, 0]);
  let scans = 0;
  s.querySelectorAll = () => (scans++, []);
  for (let i = 0; i < 5; i++) poll(nav);
  assert.equal(scans, 0, 'the poll no longer scans the closed side chat');
  assert.deepEqual(shown(nav), [true, false]);
  assert.equal(nav.turns.scroller, nav.scroller);
  assert.deepEqual(watching(nav, nav.scroller), main);
});

test("the chat closed: its rail lets go of it, and an open side chat's rail goes on", () => {
  const nav = boot();
  const side = nav.sideChat(['s0', 's1', 's2']);
  settle(nav);
  takeOut(nav, nav.scroller);
  assert.equal(nav.turns.scroller, null);
  assert.deepEqual(watching(nav, nav.scroller), [0, 0]);
  poll(nav, '/');
  settle(nav);
  assert.deepEqual(shown(nav), [false, true]);
  assert.deepEqual(watching(nav, side.scroller), [2, 1]);
  click(hosts(nav)[1], 2);
  assert.equal(side.scroller.scrollTop, side.turns[2].top - 64);
});

test('a hidden chat is kept whole while it is in the page, and let go when it closes hidden', () => {
  const nav = boot();
  const { scroller } = nav,
    box = scroller.getBoundingClientRect;
  scroller.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0 });
  nav.resize(scroller, 0); // hidden: ChatGPT shows its home page
  for (let i = 0; i < 5; i++) poll(nav, '/');
  settle(nav);
  assert.equal(nav.turns.scroller, scroller);
  assert.deepEqual(watching(nav, scroller), [2, 1]);
  scroller.getBoundingClientRect = box; // shown again, nothing mounted anew
  nav.resize(scroller);
  poll(nav);
  settle(nav);
  assert.deepEqual(shown(nav), [true]);
  assert.equal(nav.turns.el('q1').getAttribute('data-turn-key'), 'q1');
  // Hidden again, then taken out: 0 px before and after, so no observer reports it.
  scroller.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0 });
  nav.resize(scroller, 0);
  connect(scroller, false);
  poll(nav, '/');
  assert.equal(nav.turns.scroller, null);
  assert.deepEqual(watching(nav, scroller), [0, 0]);
});

test('a visible scroller is left to its observer: the poll alone neither lets it go nor hides the rail', () => {
  const nav = boot();
  connect(nav.scroller, false); // taken out and put back between two frames
  poll(nav);
  settle(nav);
  assert.equal(nav.turns.scroller, nav.scroller);
  assert.deepEqual(shown(nav), [true]);
});

test('a scroller taken out and put back is followed again, once, with its resizes', () => {
  const nav = boot();
  const { scroller } = nav;
  for (let i = 0; i < 3; i++) {
    takeOut(nav, scroller);
    settle(nav);
    assert.deepEqual([shown(nav), nav.turns.scroller], [[false], null]);
    putBack(nav, scroller);
    settle(nav);
    assert.deepEqual([shown(nav), nav.turns.scroller], [[true], scroller]);
  }
  assert.deepEqual(watching(nav, scroller), [2, 1]);
  for (const type of ['wheel', 'touchstart', 'pointerdown'])
    assert.equal(scroller.listeners.get(type).length, 1, `one ${type} listener`);
  const inset = nav.host.style['--r'];
  scroller.getBoundingClientRect = () => ({ top: 0, bottom: 900, left: 0, right: 900, width: 900 });
  nav.resize(scroller, 900);
  settle(nav);
  assert.equal(parseFloat(nav.host.style['--r']), parseFloat(inset) + 100, 'a later resize counts');
  click(nav.host, 3);
  assert.equal(scroller.scrollTop, 400 - 64, 'its jumps too');
});

test('the same side chat or another one opened later gets its rail', () => {
  const nav = boot();
  const all = { [SIDE]: ['s0', 's1', 's2'], [OTHER]: ['t0', 't1'] };
  for (const [conv, ids] of Object.entries(all)) nav.send(sidePage(conv, ids));
  const chat = names(nav.host);
  for (const conv of [SIDE, SIDE, OTHER, SIDE]) {
    const s = nav.sideChat(all[conv].slice(-2)).scroller; // two turns mounted
    settle(nav);
    assert.equal(hosts(nav).length, 2, 'one rail for every side chat');
    assert.deepEqual(shown(nav), [true, true]);
    assert.deepEqual(
      names(hosts(nav)[1]),
      all[conv].map((id) => `Side ${id}`),
    );
    takeOut(nav, s);
    settle(nav);
    assert.deepEqual(shown(nav), [true, false]);
    assert.deepEqual(names(nav.host), chat);
  }
});

// Runs `nav` for `ms`, continuations included: a rejection anywhere fails the test.
const run = async (nav, ms) => {
  for (const end = nav.now() + ms; nav.now() < end; ) {
    nav.frame();
    nav.runTimers();
    await new Promise((r) => setImmediate(r));
  }
};
const JUMPS = {
  glide: (nav) => click(nav.host, 3),
  trip: (nav) => click(nav.host, 35),
  bookmark: (nav) => {
    nav.setMarks({ q35: [false] });
    nav.host.shadowRoot.querySelector('.rail').emit('focusin', {
      target: nav.ticks()[35],
    });
    const [row] = nav.select('.bmc').children;
    row.children[0].emit('click', { detail: 0 });
  },
  earlier: (nav) => nav.select('.rail').emit('click', { detail: 0, target: nav.select('.more') }),
};
for (const [name, go] of Object.entries(JUMPS))
  test(`${name}: the chat closes at any moment of it, the jump ends and nothing is left faded or pinned`, async () => {
    const options = { count: 40, nested: true, hasPrev: name === 'earlier' };
    let during = 0;
    // Every 48 ms of the first 4 s, then a sample of the rest.
    for (const at of [...Array(84).keys()].map((k) => k * 48).concat(6000, 11_000, 13_000)) {
      const nav = boot(options);
      go(nav);
      await run(nav, at);
      if (nav.model.flying) during++;
      takeOut(nav, nav.scroller);
      const left = () => [nav.model.flying, nav.model.pinned, nav.model.busy, nav.turns.scroller];
      assert.deepEqual(left(), [false, false, null, null], `closed at ${at} ms`);
      const top = nav.scroller.scrollTop;
      await run(nav, 300);
      const content = nav.scroller.children[0];
      for (const a of content.animations ?? [])
        assert.ok(a.cancelled || a.keyframes.at(-1).opacity === 1, `faded at ${at} ms`);
      assert.notEqual(nav.select('.warp').style.visibility, 'visible');
      // Put back: the old jump neither goes on nor holds its question in place.
      putBack(nav, nav.scroller);
      await run(nav, 1700);
      for (const t of nav.scroller.querySelectorAll('[data-turn-key]')) nav.resize(t);
      assert.equal(nav.scroller.scrollTop, top, `closed at ${at} ms: not moved after that`);
      assert.deepEqual(left(), [false, false, null, nav.scroller]);
    }
    assert.ok(during > 5, `closed while the jump travelled ${during} times`);
  });

test('a click between the close and the next frame does nothing', async () => {
  const nav = boot({ hasPrev: true });
  nav.setMarks({ q2: [false] });
  takeOut(nav, nav.scroller);
  click(nav.host, 3);
  nav.select('.rail').emit('click', { detail: 0, target: nav.select('.more') });
  await run(nav, 100);
  assert.deepEqual([nav.model.flying, nav.model.pinned, nav.model.busy], [false, false, null]);
});

test("a card and bookmarks' dots shown when the chat closes go, and come back with it", () => {
  const nav = boot();
  nav.setMarks({ q1: [false, true] });
  nav.select('.rail').emit('focusin', { target: nav.ticks()[1] });
  assert.equal(nav.model.shown, 1);
  assert.equal(nav.dots().length, 1);
  takeOut(nav, nav.scroller);
  settle(nav);
  assert.equal(nav.model.shown, -2);
  assert.equal(nav.select('.card').classList.contains('show'), false);
  nav.setMarks({ q1: [false] }); // the bookmark session's answer comes late
  putBack(nav, nav.scroller);
  settle(nav);
  assert.equal(nav.dots().length, 1);
});

test('observer reports and the reconcile still queued when the chat closes do nothing', () => {
  const nav = boot();
  const [pos, band] = nav.intersectionObservers.slice(-2);
  const turn = nav.turns.el('q1'),
    before = nav.turns.estimate(1);
  let reconciled = 0;
  nav.model.reconcile = () => (reconciled++, false);
  const old = nav.scroller;
  takeOut(nav, old);
  nav.flush();
  for (const isConnected of [false, true]) {
    turn.isConnected = isConnected;
    const entry = { target: turn, isIntersecting: true, rootBounds: { top: 0 } };
    pos.callback([{ ...entry, boundingClientRect: { top: 4321, height: 100 } }]);
    band.callback([entry]);
  }
  nav.advanceClock(150);
  nav.runTimers(); // the reconcile queued as the chat opened
  assert.equal(reconciled, 0);
  assert.deepEqual([...nav.turns.onScreen()], []);
  assert.equal(nav.pendingFrames(), 0, 'nothing drawn for them');
  putBack(nav, old);
  assert.equal(nav.turns.estimate(1), before, 'no position recorded');
});

test("the last chat's scroller goes after the next chat opened: its latest question stays lit", () => {
  const nav = boot();
  nav.send(sidePage(OTHER, ['t0', 't1', 't2']));
  poll(nav, `/c/${OTHER}`);
  nav.frame();
  takeOut(nav, nav.scroller);
  nav.frame();
  assert.deepEqual([...nav.model.lit], [2]);
});

test('the scroller replaced by another in one report: a jump goes on in the new one', () => {
  const nav = boot({ count: 40, nested: true });
  click(nav.host, 35);
  const next = Object.assign(Object.create(Object.getPrototypeOf(nav.scroller)), nav.scroller, {
    children: nav.scroller.children,
    listeners: new Map(),
  });
  for (const child of next.children) child.parentElement = next;
  nav.scroller.children = [];
  nav.scroller.isConnected = false;
  next.querySelectorAll('[data-turn-key]').forEach(nav.mount);
  const tracker = nav.resizeObservers.find((o) => o.observed.has(next));
  tracker.callback([
    { target: nav.scroller, contentRect: { width: 0 } },
    { target: next, contentRect: { width: 1000 } },
  ]);
  assert.equal(nav.turns.scroller, next);
  assert.deepEqual([nav.model.flying, nav.model.busy], [true, 'q35']);
});
