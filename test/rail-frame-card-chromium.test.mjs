// The bookmark card and its pointer sheet, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): a click is a press and a release on the same button, and rows show
// only where their clicks land.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global document, MutationObserver -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

test(
  'a drag inside the card is no click: nothing is deleted, nothing jumps',
  { skip },
  async () => {
    for (const to of ['its ×', 'another row', 'a scroll', 'back']) {
      const t = await rail.open({ store: [0, 2, 3, 4, 5, 6, 7].map((k) => mark(6, k)), dots: 1 });
      const { page } = t;
      await t.hoverTick(6);
      const { rows } = await t.ontoRow(0);
      const top = await t.questionTop(6);
      await page.mouse.down();
      if (to === 'a scroll') await page.mouse.wheel(0, rows[0].h);
      else {
        const goal = to === 'its ×' ? rows[0].xAt : rows[1];
        await page.mouse.move(goal.x, goal.y, { steps: 8 });
        // Back on the button it was pressed on, by another place of it: a click, as in any page.
        if (to === 'back') await page.mouse.move(rows[0].x - 60, rows[0].y, { steps: 8 });
      }
      await pause(200);
      await page.mouse.up();
      await pause(1600);
      assert.equal((await t.stored()).length, 7, `${to}: every bookmark is there`);
      if (to === 'back')
        assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3, 'back: the row jumped');
      else assert.equal(await t.questionTop(6), top, `${to}: the chat stands still`);
    }
  },
);

test(
  'the page blocked: a tick’s bookmark rows show only once their clicks can land',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    const { page } = t;
    const { x, y } = await t.hoverTick(6);
    const [row] = (await t.tickCard()).rows;
    await page.mouse.move(700, 350);
    await pause(500);
    await page.mouse.move(x, y - 14);
    await pause(350);
    const card = () =>
      t.view.evaluate(() => {
        const c = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.card');
        const shown = c.classList.contains('show');
        return (
          shown && { rows: c.classList.contains('qb'), text: c.querySelector('.text').textContent }
        );
      });
    const blocked = t.freeze(1200);
    await pause(120);
    t.mouse('mouseMoved', x, y);
    await pause(300);
    assert.deepEqual(
      await card(),
      { rows: false, text: t.QUESTION(6) },
      'its question, as without bookmarks',
    );
    await blocked;
    await pause(250);
    assert.deepEqual(
      await card(),
      { rows: true, text: t.QUESTION(6) },
      'the rows, once the page is free',
    );
    await page.mouse.move(row.x - 40, row.y, { steps: 6 });
    await page.mouse.down();
    await page.mouse.up();
    await pause(2000);
    assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3, 'and a click lands');
  },
);

test(
  'a card the keyboard opens on a blocked page has its keys at once, and shows once a click lands',
  { skip },
  async () => {
    const card = (t) =>
      t.view.evaluate(() => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
          row = [...root.querySelectorAll('.bmc .go')].indexOf(root.activeElement);
        return { rows: !!root.querySelector('.card.show.qb'), row };
      });
    for (const keys of [
      ['ArrowLeft'],
      ['ArrowLeft', 'ArrowDown'],
      ['ArrowLeft', 'ArrowDown', 'Enter'],
    ]) {
      const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
      const { page } = t;
      const { x, y } = await t.hoverTick(6);
      const [row] = (await t.tickCard()).rows;
      await page.mouse.click(x, y);
      await pause(1500);
      await page.mouse.move(700, 350);
      await pause(500);
      const blocked = t.freeze(1200);
      await pause(120);
      const struck = [];
      for (const key of keys) {
        struck.push(page.keyboard.press(key));
        await pause(120);
      }
      if (keys.at(-1) !== 'Enter')
        assert.deepEqual(
          await card(t),
          { rows: false, row: keys.length - 1 },
          'no rows a click would miss',
        );
      await blocked;
      await Promise.all(struck);
      if (keys.at(-1) === 'Enter') {
        await pause(2000);
        assert.ok(
          Math.abs((await t.block(6, 2)).fromTop - 64) <= 3,
          'Enter jumped to the second bookmark',
        );
        continue;
      }
      await pause(400);
      assert.deepEqual(await card(t), { rows: true, row: keys.length - 1 }, 'the page is free');
      await page.mouse.move(row.x - 40, row.y);
      await page.mouse.down();
      await page.mouse.up();
      await pause(2000);
      assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3, 'and a click lands');
    }
  },
);

test(
  'a free page: the rows are there at the first look, and no other card before them',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2), mark(9, 2)], dots: 2 });
    const ticks = (await t.rail()).ticks;
    await t.view.evaluate(() => {
      const c = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.card');
      const now = () => performance.timeOrigin + performance.now();
      globalThis.looks = [];
      globalThis.moved = [];
      new MutationObserver(() => {
        const shown = c.classList.contains('show') && c.querySelector('.text').textContent;
        globalThis.looks.push([now(), shown, c.classList.contains('qb')]);
      }).observe(c, {
        attributes: true,
        attributeFilter: ['class'],
        subtree: true,
        childList: true,
      });
    });
    const waits = [];
    for (let k = 0; k < 14; k++) {
      await t.page.mouse.move(700, 300);
      await pause(300 + k);
      await t.view.evaluate(() => globalThis.looks.splice(0));
      const from = Date.now();
      await t.page.mouse.move(ticks[6].x, ticks[6].y);
      await pause(250);
      const looks = (await t.view.evaluate(() => globalThis.looks)).filter(([, shown]) => shown);
      assert.ok(looks.length && looks.every(([, , rows]) => rows), 'only the card with its rows');
      waits.push(looks[0][0] - from);
    }
    waits.sort((a, b) => a - b);
    console.log(
      `rows after the move: median ${waits[7].toFixed(0)} ms, worst ${waits.at(-1).toFixed(0)} ms`,
    );
    assert.ok(waits[7] < 60, `the median was ${waits[7]} ms`);
  },
);
