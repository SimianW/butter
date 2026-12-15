// dev/recorder-main.js in a planted page: a chat switch shows in the file as a `conversation` event,
// after the old chat's events and before the new one's, and the rail part compares the rail's
// questions with the turn order.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { el, getComputedStyle } = require('./helpers/fake-dom.cjs');

// The page's dev scripts, in manifest order, run in one realm as they do in the page.
const SCRIPTS = ['allowlist.js', 'recorder.js', 'sources.js', 'recorder-main.js'].map((name) =>
  fs.readFileSync(path.join(__dirname, '../extension/dev', name), 'utf8'),
);
const CONV_A = '6a1f0c2e-8b7d-4c3e-9f10-2d4b6a8c0e12',
  CONV_B = 'f0e1d2c3-b4a5-4697-8879-6a5b4c3d2e1f';

// A chat with `count` turns, all mounted, each `height` px tall.
function chat(prefix, count, height) {
  const keys = Array.from({ length: count }, (_, i) => `${prefix}-turn-${i}`);
  const turns = keys.map((key, i) =>
    el('article', { attrs: { 'data-turn-key': key }, rect: { top: i * 300, height } }, [
      el('div', { attrs: { 'data-user-message-bubble': '' }, rect: { top: i * 300, height: 40 } }),
    ]),
  );
  turns[0]['__reactFiber$x'] = {
    memoizedProps: { entries: keys.map((turnKey) => ({ turnKey })), RowComponent() {} },
    memoizedState: null,
  };
  const sc = el(
    'div',
    {
      classes: ['thread-scroll-container'],
      clientWidth: 900,
      props: { clientHeight: 800, scrollHeight: count * 300 },
    },
    turns.map((t, i) => el('div', { rect: { top: i * 300, height: height + 20 } }, [t])),
  );
  return { root: el('html', {}, [el('body', {}, [sc])]) };
}

// Loads recorder-main.js against a page on conversation A, and returns controls for the test.
function load() {
  const pages = { [CONV_A]: chat('a', 6, 111), [CONV_B]: chat('b', 14, 258) };
  let conv = CONV_A,
    clock = 1_000;
  const listeners = {},
    intervals = [];
  const page = () => pages[conv];
  const document = {
    querySelector: (s) => page().root.querySelector(s),
    querySelectorAll: (s) => page().root.querySelectorAll(s),
    addEventListener: (type, fn) => (listeners[type] ??= []).push(fn),
    removeEventListener: (type, fn) =>
      (listeners[type] = (listeners[type] || []).filter((x) => x !== fn)),
    dispatchEvent: (e) => (listeners[e.type] || []).forEach((fn) => fn(e)),
  };
  const context = vm.createContext({
    location: {
      get pathname() {
        return `/c/${conv}`;
      },
    },
    document,
    getComputedStyle,
    performance: { now: () => clock },
    setInterval: (fn) => intervals.push(fn),
    CustomEvent: class {
      constructor(type, init) {
        this.type = type;
        this.detail = init?.detail;
      }
    },
    CSS: { escape: (s) => s },
  });
  for (const script of SCRIPTS) vm.runInContext(script, context);
  return {
    tick: (ms) => {
      clock += ms;
      intervals.forEach((fn) => fn());
    },
    switchTo: (c) => (conv = c),
    // dev/rail-trace.js in the isolated world: its events, and its answer to the part request.
    railEvent: (type, fields) =>
      document.dispatchEvent({ type: 'butter-dev-rail', detail: JSON.stringify({ type, fields }) }),
    railAnswers: (part) =>
      (listeners['butter-dev-rail-snapshot-request'] = [
        () =>
          document.dispatchEvent({
            type: 'butter-dev-rail-snapshot-response',
            detail: JSON.stringify(part),
          }),
      ]),
    save() {
      let file;
      listeners['butter-dev-snapshot-response'] = [(e) => (file = e.detail)];
      document.dispatchEvent({
        type: 'butter-dev-snapshot-request',
        detail: JSON.stringify({ bug: 1, round: 1, version: '0.1.0-alpha.15+dev.1' }),
      });
      return { text: file, json: JSON.parse(file) };
    },
  };
}

test("a chat switch shows as a conversation event after the old chat's events, with no ID", () => {
  const p = load();
  p.railEvent('rail-end', { jump: 1, outcome: 'landed', tries: 1 });
  p.tick(1_000);
  p.switchTo(CONV_B);
  p.tick(250); // the recorder's next check
  p.tick(10_000);
  const { text, json } = p.save();
  assert.deepEqual(
    json.events.map((e) => e.type),
    ['rail-end', 'conversation'],
  );
  const change = json.events[1];
  assert.equal(change.conversation, 1);
  assert.equal(change.t, -10_000);
  assert.equal(json.turns.order.count, 14, "the new chat's turns");
  for (const id of [CONV_A, CONV_B]) assert.ok(!text.includes(id), 'no conversation ID');
});

test('the switch is recorded before the next event, even between interval checks', () => {
  const p = load();
  p.railEvent('rail-end', { jump: 1, outcome: 'landed', tries: 1 });
  p.switchTo(CONV_B);
  p.railEvent('rail-end', { jump: 2, outcome: 'landed', tries: 1 });
  const { json } = p.save();
  assert.deepEqual(
    json.events.map((e) => [e.type, e.jump]),
    [
      ['rail-end', 1],
      ['conversation', undefined],
      ['rail-end', 2],
    ],
  );
});

test('a switch detected only at save time is recorded too', () => {
  const p = load();
  p.railEvent('rail-end', { jump: 1, outcome: 'landed', tries: 1 });
  p.switchTo(CONV_B);
  const { json } = p.save();
  assert.deepEqual(
    json.events.map((e) => e.type),
    ['rail-end', 'conversation'],
  );
});

test("the rail trace's events are recorded, and the rail part compares its questions with the order", () => {
  const p = load();
  p.railEvent('rail-end', { jump: 2, outcome: 'never-mounted', tries: 8 });
  // Rail question 2 is not in the virtualizer's order (a-turn-0 … a-turn-5).
  const ids = ['a-turn-0', 'a-turn-1', 'q-elsewhere', 'a-turn-3'];
  p.railAnswers({
    ids,
    state: { questions: 4, active: 1, lit: [1], pinned: true },
    ticks: { pitch: 9.6, devicePixelRatio: 1.25, bars: [{ index: 0, top: 300.4, height: 1.6 }] },
  });
  const { text, json } = p.save();
  assert.deepEqual(
    json.events.map(({ t: _t, ...e }) => e),
    [{ type: 'rail-end', jump: 2, outcome: 'never-mounted', tries: 8 }],
  );
  assert.deepEqual(json.rail.order, { questions: 4, count: 6, fiberFound: true, missing: [2] });
  assert.deepEqual(json.rail.state, { questions: 4, active: 1, lit: [1], pinned: true });
  assert.equal(json.rail.ticks.bars[0].top, 300.4);
  const keys = Object.keys(json);
  assert.equal(keys[keys.indexOf('turns') + 1], 'rail', 'the rail part follows turns');
  for (const id of ids) assert.ok(!text.includes(id), 'no turn key in the file');
});

test('without the rail trace the rail part is unavailable', () => {
  const { json } = load().save();
  assert.deepEqual(json.rail, {
    order: { unavailable: 'missing' },
    state: { unavailable: 'missing' },
    ticks: { unavailable: 'missing' },
  });
});
