// A press on the rail and the keys after it while ChatGPT's page, the frames' process or both are stalled,
// with the real extension in Chromium (test/helpers/rail-frame-page.mjs; extension/rail/owner.js). What the
// keys do is what they do in a page without frames, where EXTENSION=<dir> runs the same tables; and
// every key the page hears is the reader's own.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global document -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

const Q = (n) => new RegExp(`^Fixture question ${n} `);
const CODES = { Enter: 13, Tab: 9, ArrowLeft: 37, ArrowDown: 40, Delete: 46 };
const open = async () => {
  const t = await rail.open();
  return { ...t, ticks: (await t.rail()).ticks };
};
// The composer has the focus and holds `draft`, nothing sent.
const draft = async (t) => {
  await t.page.click('#composer');
  await t.page.keyboard.press('Control+a');
  await t.page.keyboard.type('draft');
  await t.page.evaluate(() => (globalThis.sent = 0));
};

// Presses tick `i` while the page or the frames' process is stalled for `ms`, then strikes `keys`, the
// first 150 ms after the press, without waiting for either. Without frames both are the page.
async function stalledPress(t, stalled, i, keys, { ms = 450, press = true, off = false } = {}) {
  const cdp = await t.page.context().newCDPSession(t.page),
    { x, y } = t.ticks[i];
  await t.page.mouse.move(x, y);
  await pause(200);
  const spin = (ms) => {
    for (const from = performance.now(); performance.now() - from < ms; );
  };
  const free = stalled.map((where) => (where === 'page' ? t.page : t.view).evaluate(spin, ms));
  await pause(40);
  if (press) t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
  await pause(60);
  if (press) t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
  if (off) t.mouse('mouseMoved', 700, 300);
  await pause(90);
  for (const key of keys) {
    const letter = key.length === 1,
      event = { key, code: letter ? `Key${key.toUpperCase()}` : key };
    event.windowsVirtualKeyCode = CODES[key] ?? key.toUpperCase().charCodeAt(0);
    const text = letter ? key : key === 'Enter' ? '\r' : '';
    void cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...event, text });
    void cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
    await pause(50);
  }
  await Promise.all(free);
  await pause(400);
}

test(
  'keys right after a press, with the page, the frames or both stalled, are the pressed tick’s',
  { skip },
  async () => {
    const t = await open();
    for (const stalled of [['frames'], ['page'], ['page', 'frames']])
      for (const [keys, sent, typed, label] of [
        [['Enter'], 0, 'draft', 6],
        [['ArrowDown', 'Enter'], 0, 'draft', 7],
        [['Tab', 'Enter'], 0, 'draft', 7],
        [['a', 'b', 'c'], 0, 'draftabc', null],
        [['a', 'ArrowLeft', 'b'], 0, 'draftba', null],
        [['a', 'Enter'], 1, 'drafta', null],
      ]) {
        const what = `${stalled} stalled: ${keys}`;
        await draft(t);
        await stalledPress(t, stalled, 5, keys);
        const s = await t.state();
        assert.deepEqual([s.sent, s.typed], [sent, typed], what);
        if (label) assert.match((await t.focused())?.label, Q(label), what);
        else assert.equal(s.active, 'composer', what);
      }
  },
);

test(
  'Enter in the composer while the pointer rests on the rail sends once, the frames stalled or not',
  { skip },
  async () => {
    const t = await open();
    for (const stalled of [[], ['frames'], ['page']]) {
      for (const keys of [['Enter'], ['a', 'Enter']]) {
        await draft(t);
        await stalledPress(t, stalled, 5, keys, { press: false });
        const s = await t.state();
        assert.deepEqual(
          [s.sent, s.typed, s.active],
          [1, keys.length > 1 ? 'drafta' : 'draft', 'composer'],
          `${stalled}: ${keys}`,
        );
      }
    }
    // With the rail off there is nothing to ask: the reader's own Enter, wherever the pointer rests.
    await t.page.evaluate(() =>
      document.addEventListener('keydown', (e) => (globalThis.own = e.isTrusted), true),
    );
    await draft(t);
    await t.page.mouse.move(t.ticks[5].x, t.ticks[5].y);
    await pause(200);
    await t.settings({ opts: { rail: false } });
    await pause(200);
    await t.page.keyboard.press('Enter');
    await pause(100);
    assert.deepEqual(
      [await t.page.evaluate(() => globalThis.own), (await t.state()).sent],
      [true, 1],
    );
    await t.settings({});
    await pause(400);
    await draft(t);
    await t.page.mouse.move(t.ticks[5].x, t.ticks[5].y);
    await pause(200);
    // A press with the composer focused is the page's own event, on its own tick.
    await t.page.evaluate(() => {
      globalThis.trusted = [];
      for (const type of ['keydown', 'click'])
        document.addEventListener(type, (e) => globalThis.trusted.push(type, e.isTrusted), true);
    });
    await t.page.keyboard.press('Enter');
    t.mouse('mousePressed', t.ticks[5].x, t.ticks[5].y, { button: 'left', clickCount: 1 });
    t.mouse('mouseReleased', t.ticks[5].x, t.ticks[5].y, { button: 'left', clickCount: 1 });
    await pause(1800);
    assert.deepEqual(await t.page.evaluate(() => globalThis.trusted), [
      'keydown',
      true,
      'click',
      true,
    ]);
    assert.ok(Math.abs((await t.questionTop(5)) - 64) <= 3, 'and it jumped');
    // The pointer leaves and comes back: the frame has it, and draws.
    await t.page.mouse.move(700, 300);
    await pause(100);
    await t.page.mouse.move(t.ticks[8].x, t.ticks[8].y);
    await pause(300);
    assert.equal((await t.tickCard()).text, t.QUESTION(8));
  },
);

test(
  'a press during a stall, the pointer moved off the rail, then Enter: no draft is sent',
  { skip },
  async () => {
    const t = await open();
    for (const stalled of [['frames'], ['page'], ['page', 'frames']]) {
      await draft(t);
      await stalledPress(t, stalled, 5, ['Enter'], { off: true });
      const s = await t.state();
      assert.deepEqual([s.sent, s.typed], [0, 'draft'], `${stalled}`);
      assert.match((await t.focused())?.label, Q(6), `${stalled}`);
    }
  },
);

test(
  'a press on another tick during a stall, then Delete: the row that had the keyboard keeps its bookmark',
  { skip },
  async () => {
    for (const stalled of [['frames'], ['page']])
      for (const keys of [['Delete'], ['ArrowLeft', 'Delete']]) {
        const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
        const ticks = (await t.rail()).ticks;
        await t.page.mouse.click(ticks[6].x, ticks[6].y);
        await pause(1500);
        await t.page.mouse.move(700, 350);
        await pause(400);
        if (keys.length === 1) await t.page.keyboard.press('ArrowLeft'); // into its card
        await pause(400);
        assert.match((await t.focused()).cls, keys.length === 1 ? /^go/ : /^tick/);
        await stalledPress({ ...t, ticks }, stalled, 4, keys);
        assert.equal((await t.stored()).length, 2, `${stalled}: ${keys}`);
      }
  },
);
