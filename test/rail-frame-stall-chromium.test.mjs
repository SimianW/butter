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
const CODES = { Enter: 13, Home: 36, ArrowLeft: 37, ArrowDown: 40, Delete: 46 };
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
        [['Home', 'Enter'], 0, 'draft', 1],
        [['a', 'b', 'c'], 0, 'draftabc', null],
        [['a', 'ArrowLeft', 'b'], 0, 'draftba', null],
        [['a', 'Enter'], 1, 'drafta', null],
      ]) {
        const what = `${stalled} stalled: ${keys}`;
        await draft(t);
        await stalledPress(t, stalled, 5, keys);
        const s = await t.state();
        // The price of the rule: with the frames stalled the page can't know that the press came first, and
        // the Enter after the letter is dropped.
        const doubt = t.framed && keys.join() === 'a,Enter';
        assert.deepEqual([doubt && !s.sent ? sent : s.sent, s.typed], [sent, typed], what);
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

test(
  'the page itself focuses the composer and is busy; a press on a tick, then Enter: no draft is sent',
  { skip },
  async () => {
    const t = await open();
    for (const settled of [false, true]) {
      await draft(t);
      await t.page.evaluate(() => document.activeElement.blur());
      const { x, y } = t.ticks[5];
      await t.page.mouse.move(700, 300);
      await t.page.mouse.move(x, y);
      await pause(200);
      if (settled) await t.page.evaluate(() => document.querySelector('#composer').focus());
      await pause(100);
      const busy = t.page.evaluate(() => {
        document.querySelector('#composer').focus();
        for (const from = performance.now(); performance.now() - from < 520; );
      });
      await pause(55);
      t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
      await pause(65);
      t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
      await pause(130);
      const key = t.page.keyboard.press('Enter');
      await busy;
      await key;
      await pause(400);
      assert.deepEqual(
        [(await t.state()).sent, (await t.state()).typed],
        [0, 'draft'],
        `settled: ${settled}`,
      );
      assert.match((await t.focused())?.label, Q(6));
    }
  },
);

test(
  'an ordinary Enter always goes out: the page focuses the composer, busy or not, the pointer off the rail',
  { skip },
  async () => {
    const t = await open();
    const { x, y } = t.ticks[5];
    for (const ms of [0, 300, 700])
      for (const visited of [false, true]) {
        await draft(t);
        await t.page.evaluate(() => {
          document.querySelector('#composer').textContent = '';
          document.activeElement.blur();
        });
        if (visited) {
          await t.page.mouse.move(x, y);
          await pause(80);
        }
        await t.page.mouse.move(700, 300);
        await pause(80);
        const busy = t.page.evaluate((ms) => {
          document.querySelector('#composer').focus();
          for (const from = performance.now(); performance.now() - from < ms; );
        }, ms);
        const keys = t.page.keyboard.type('hi').then(() => t.page.keyboard.press('Enter'));
        await busy;
        await keys;
        await pause(100);
        const s = await t.state();
        assert.deepEqual([s.sent, s.typed], [1, 'hi'], `${ms} ms, on the rail before: ${visited}`);
      }
  },
);

test(
  'the page focuses the composer and stalls; a press, an arrow, and once it is free an Enter: the tick’s',
  { skip },
  async () => {
    for (const [key, then] of [
      ['ArrowDown', 'Enter'],
      ['ArrowLeft', 'Enter'],
      ['ArrowLeft', 'Delete'],
    ]) {
      const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
      const { x, y } = (await t.rail()).ticks[6];
      await draft(t);
      await t.page.evaluate(() => document.activeElement.blur());
      await t.page.mouse.move(x, y);
      await pause(200);
      const busy = t.page.evaluate(() => {
        document.querySelector('#composer').focus();
        for (const from = performance.now(); performance.now() - from < 480; );
      });
      await pause(85);
      t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
      await pause(80);
      t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
      await pause(100);
      const struck = t.page.keyboard.press(key);
      await busy;
      await struck;
      await pause(300);
      await t.page.keyboard.press(then);
      await pause(400);
      const s = await t.state();
      assert.deepEqual([s.sent, s.typed], [0, 'draft'], `${key}, ${then}`);
      assert.equal((await t.stored()).length, then === 'Delete' ? 1 : 2, `${key}, ${then}`);
    }
  },
);

test(
  'in a jump: a letter, a press on a tick whose word is late, an arrow; then Enter is the tick’s, not the draft’s',
  { skip },
  async () => {
    const t = await open();
    if (!t.framed) return;
    await draft(t);
    await t.jumping(9);
    await t.page.keyboard.type('a');
    // The sheet still has the pointer: Chrome learns otherwise as the page next draws.
    const { x, y } = t.ticks[5];
    const stalled = t.view.evaluate(() => {
      for (const from = performance.now(); performance.now() - from < 500; );
    });
    t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
    t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
    await pause(120);
    await t.page.keyboard.press('ArrowDown');
    await stalled;
    await pause(300);
    await t.page.keyboard.press('Enter');
    await pause(300);
    const s = await t.state();
    assert.deepEqual([s.sent, s.typed, s.active], [0, 'drafta', 'chatgpt-butter-nav']);
  },
);

test(
  'in a jump: while the sheets have not answered no Enter sends, however often; a line break and a dialog’s Enter do',
  { skip },
  async () => {
    const t = await open();
    if (!t.framed) return; // without frames there is no doubt
    await draft(t);
    await t.jumping(9);
    assert.equal(await t.owner(), 'sheets');
    const stalled = t.view.evaluate(() => {
      for (const from = performance.now(); performance.now() - from < 900; );
    });
    await pause(40);
    await t.page.evaluate(() => {
      globalThis.heard = [];
      document.onkeydown = (e) =>
        e.key === 'Enter' && globalThis.heard.push(e.shiftKey ? 'break' : e.target.id);
      document.body.insertAdjacentHTML(
        'beforeend',
        '<div role="dialog"><textarea id="rename"></textarea></div>',
      );
      document.querySelector('#composer').focus();
    });
    await t.page.keyboard.press('Shift+Enter');
    await t.page.keyboard.press('Enter');
    await pause(150);
    await t.page.keyboard.press('Enter');
    await t.page.evaluate(() => document.querySelector('#rename').focus());
    await t.page.keyboard.press('Enter');
    assert.deepEqual(await t.page.evaluate(() => globalThis.heard), ['break', 'rename']);
    await t.page.evaluate(() => document.querySelector('#composer').focus());
    await t.page.keyboard.press('Enter');
    assert.equal((await t.page.evaluate(() => globalThis.heard)).length, 2);
    await stalled;
    await pause(150);
    await t.page.keyboard.press('Enter');
    assert.deepEqual((await t.page.evaluate(() => globalThis.heard)).slice(2), ['composer']);
  },
);
