// One click on the rail or its bookmark card while the pointer changes hands between ChatGPT's page and the
// pointer sheets, with the real extension in Chromium (test/helpers/rail-frame-page.mjs; extension/rail/press.js, owner.js). It counts once, on what was pressed, as in a page without frames, where EXTENSION=<dir>
// runs the same tests.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global document, MutationObserver, requestAnimationFrame -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

const STORE = [0, 2, 3, 4].map((i) => mark(6, i));
const LEFT = { button: 'left', clickCount: 1 };
const spin = (ms) => {
  for (const from = performance.now(); performance.now() - from < ms; );
};
const open = async () => {
  const t = await rail.open({ store: STORE, dots: 1 }),
    { ticks } = await t.rail();
  // Every click the page hears of on the rail: the reader's own, or one told of by a sheet.
  await t.page.evaluate(() => {
    globalThis.clicks = 0;
    document.addEventListener('click', () => globalThis.clicks++, true);
  });
  const down = (p) => t.mouse('mousePressed', p.x, p.y, LEFT),
    up = (p) => t.mouse('mouseReleased', p.x, p.y, LEFT);
  const clicks = () => t.page.evaluate(() => globalThis.clicks);
  const at = async (i) => Math.abs((await t.questionTop(i)) - 64) < 8;
  // The chat rests, and the page has the pointer.
  const rest = async () => {
    await pause(1500);
    assert.equal(await t.handedBack(), 'page');
  };
  return { ...t, ticks, down, up, clicks, at, rest };
};
// The x and the row of the card of tick 7's second bookmark, the pointer on it, during a jump.
const overRow = async (t, x) => {
  await t.jumping(0, 6);
  const { rows } = await t.tickCard();
  await t.page.mouse.move(rows[1].x, rows[1].y, { steps: 4 });
  await pause(80);
  const p = x ? (await t.tickCard()).rows[1].xAt : rows[1];
  await t.page.mouse.move(p.x, p.y);
  await pause(60);
  return p;
};
const gone = async (t) => {
  const left = await t.stored();
  return STORE.flatMap((b, i) => (left.some((s) => s.time === b.time) ? [] : [i]));
};

test(
  'a press held as a jump ends keeps the pointer where it is, and its release is the click',
  { skip },
  async () => {
    const t = await open();
    await t.jumping(9, 3);
    t.down(t.ticks[3]);
    await pause(1700);
    if (t.framed) assert.equal(await t.owner(), 'sheets', 'no hand-back under a held press');
    t.up(t.ticks[3]);
    await t.rest();
    assert.deepEqual([await t.at(3), await t.clicks()], [true, 2]);
  },
);

test(
  'the press on a sheet, the release on the page: one click, if it is on what was pressed',
  { skip },
  async () => {
    const t = await open();
    // The jump ends at once, under the press, and the pointer is handed back: by Escape, which also puts a card
    // away, or as the reader touches the chat.
    const escape = () => t.page.keyboard.press('Escape'),
      touch = () =>
        t.page.evaluate(() =>
          document.querySelector('.thread-scroll-container').dispatchEvent(new Event('touchstart')),
        );
    const across = async (from, to, { stall = 0, end = escape } = {}) => {
      const free = stall ? t.view.evaluate(spin, stall) : null;
      if (free) await pause(40);
      t.down(from);
      await pause(50);
      await end();
      await pause(120);
      assert.equal(await t.owner(), 'page');
      if (to !== from) t.mouse('mouseMoved', to.x, to.y, { button: 'left', buttons: 1 });
      t.up(to);
      await free;
      await t.rest();
    };
    for (const stall of [0, 400]) {
      const before = await t.clicks();
      await t.jumping(9, 3);
      await across(t.ticks[3], t.ticks[3], { stall });
      assert.deepEqual([await t.at(3), await t.clicks()], [true, before + 2], `stall ${stall}`);
    }
    await t.jumping(9, 3);
    await across(t.ticks[3], { x: 700, y: 300 });
    assert.equal(await t.at(3), false, 'let go beside the rail');

    const row = await overRow(t, false);
    await across(row, row);
    const landed = async () => Math.abs((await t.block(6, 2)).fromTop - 64) < 8;
    assert.equal(await landed(), false, 'Escape took the card away from under the press');
    await across(await overRow(t, false), row, { end: touch });
    assert.ok(await landed(), 'the row’s bookmark');
    assert.deepEqual(await gone(t), []);

    const x = await overRow(t, true);
    await across(x, { x: x.x, y: x.y + 50 }, { end: touch });
    assert.deepEqual(await gone(t), [], 'let go on another row');
    await across(await overRow(t, true), x, { end: touch });
    assert.deepEqual(await gone(t), [1], 'the pressed row, and no other');
  },
);

test(
  'the press on the page, the release on a sheet: one click, whichever is heard of first',
  { skip },
  async () => {
    const t = await open();
    for (const stall of [0, 300])
      for (const gap of [0, 10, 20, 30, 60]) {
        const what = `stall ${stall}, ${gap} ms after the first click`,
          before = await t.clicks();
        // The page stands still as soon as it has drawn the sheets.
        if (stall && t.framed)
          await t.page.evaluate((ms) => {
            const sheet = document
              .querySelector('chatgpt-butter-nav')
              .shadowRoot.querySelector('.sheet');
            const seen = new MutationObserver(() => {
              seen.disconnect();
              requestAnimationFrame(() =>
                setTimeout(() => {
                  for (const from = performance.now(); performance.now() - from < ms; );
                }, 0),
              );
            });
            seen.observe(sheet, { attributes: true, attributeFilter: ['class'] });
          }, stall);
        t.mouse('mouseMoved', t.ticks[9].x, t.ticks[9].y);
        await pause(60);
        t.down(t.ticks[9]);
        t.up(t.ticks[9]);
        await pause(gap);
        t.mouse('mouseMoved', t.ticks[3].x, t.ticks[3].y);
        t.down(t.ticks[3]);
        await pause(110);
        t.up(t.ticks[3]);
        await pause(stall);
        await t.rest();
        assert.deepEqual([await t.at(3), await t.clicks()], [true, before + 2], what);
      }
  },
);

test(
  'Escape ends a jump that has landed already: the page has the pointer at once',
  { skip },
  async () => {
    const t = await open();
    await t.jumping(0);
    await pause(300);
    await t.page.keyboard.press('Escape');
    await pause(60);
    assert.equal(await t.owner(), 'page');
  },
);
