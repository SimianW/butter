// The card with bookmark rows, which is the page's, beside the frame's plain one, with the real extension in
// Chromium (test/helpers/rail-frame-page.mjs): a click is a press and a release on the same button, and the
// reader never sees two cards.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { railEval } from '../lab/harness/driver/rail.mjs';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global document, getComputedStyle, requestAnimationFrame -- run in the page or the frame */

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

// The card the reader sees in the frame: its text; null when there is none.
const plain = (t) =>
  t.view.evaluate(() => {
    const c = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.card');
    if (!c.classList.contains('show') || getComputedStyle(c).visibility === 'hidden') return null;
    return c.querySelectorAll('.it').length ? 'rows' : c.querySelector('.text').textContent;
  });

test(
  'the page blocked in a jump: a stop with bookmarks shows its question; free again, its rows in its place',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    const { page } = t;
    const { x, y } = await t.hoverTick(6);
    const [row] = (await t.tickCard()).rows;
    assert.equal(await plain(t), t.framed ? null : 'rows');
    await t.jumping(1, 5);
    const blocked = t.freeze(1200);
    await pause(120);
    t.mouse('mouseMoved', x, y);
    await pause(300);
    if (t.framed) assert.equal(await plain(t), t.QUESTION(6), 'as without bookmarks');
    await blocked;
    await pause(250);
    if (t.framed) assert.equal(await plain(t), null);
    const card = await t.tickCard();
    assert.deepEqual([card.shown, card.rows.length], [true, 2]);
    await page.mouse.move(row.x - 40, row.y, { steps: 6 });
    await page.mouse.down();
    await page.mouse.up();
    await pause(2000);
    assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3, 'and a click lands');
  },
);

test(
  'keys on a blocked page: the card they open is where they left it once the page is free',
  { skip },
  async () => {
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
      const { shown, rows, active } = await t.tickCard();
      assert.deepEqual([shown, active.text], [true, rows[keys.length - 1].text]);
      await page.mouse.move(row.x - 40, row.y);
      await page.mouse.down();
      await page.mouse.up();
      await pause(2000);
      assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3, 'and a click lands');
    }
  },
);

test(
  'never two cards on a free page, with a jump or without, and the rows are there at once',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2), mark(9, 2)], dots: 2 });
    const { ticks } = await t.rail();
    // Every frame each side draws: whether its card is seen.
    const watch = (rows) => {
      const c = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.card');
      globalThis.looks = [];
      const step = () => {
        const seen = getComputedStyle(c).visibility !== 'hidden' && c.classList.contains('show');
        globalThis.looks.push([
          performance.timeOrigin + performance.now(),
          seen && c.classList.contains('qb') === rows,
        ]);
        requestAnimationFrame(step);
      };
      step();
    };
    await t.page.evaluate(watch, true);
    if (t.framed) await t.view.evaluate(watch, false);
    const looks = (where) => where.evaluate(() => globalThis.looks.splice(0));
    const waits = [];
    for (let k = 0; k < 14; k++) {
      if (k === 7) await t.jumping(0);
      await t.page.mouse.move(700, 300);
      await pause(300 + k);
      await Promise.all([looks(t.page), looks(t.view)]);
      const from = Date.now();
      await t.page.mouse.move(ticks[6].x, ticks[6].y);
      await pause(130);
      const page = await looks(t.page),
        frame = t.framed ? await looks(t.view) : [];
      assert.deepEqual(
        frame.filter(([, seen]) => seen),
        [],
        'no plain card before the rows',
      );
      waits.push(page.find(([, seen]) => seen)[0] - from);
    }
    waits.sort((a, b) => a - b);
    console.log(
      `rows after the move: median ${waits[7].toFixed(0)} ms, worst ${waits.at(-1).toFixed(0)} ms`,
    );
    assert.ok(waits[7] < 60, `the median was ${waits[7]} ms`);
  },
);

test(
  'a list in a 560 px chat: inside it, five rows of two lines, then it scrolls; × comes up and the text stays',
  { skip },
  async () => {
    const t = await rail.open({ store: Array.from({ length: 7 }, (_, k) => mark(6, k)), dots: 1 });
    await t.page.evaluate(() => {
      document.querySelector('.thread-scroll-container').style.width = '560px';
    });
    await pause(600);
    const c = await t.hoverTick(6).then(t.tickCard);
    assert.equal(c.rect.w, 320);
    assert.ok(c.rect.x >= 0 && c.rect.x + c.rect.w < 560, `at ${c.rect.x}`);
    assert.ok(Math.abs(c.rect.y - Math.round(c.rect.y)) < 0.01, `a whole pixel: ${c.rect.y}`);
    const two = c.rows.filter((x) => x.lines === 2);
    assert.ok(two.length >= 5 && c.rows.every((x) => x.lines <= 2));
    assert.ok(Math.abs(c.box.client - 5 * two[0].h) <= 2, `${c.box.client} px high`);
    assert.ok(c.box.scroll > c.box.client);
    assert.deepEqual([c.rows[1].xShown, c.rows[1].xAt.w, c.rows[1].xAt.h], [false, 24, 24]);
    const on = await t.ontoRow(1);
    assert.equal(on.rows[1].xShown, true);
    assert.deepEqual([on.rows[1].w, on.rows[1].h], [c.rows[1].w, c.rows[1].h]);
  },
);

test(
  'in forced colours the ticks, the three dots and the bookmark dots show',
  { skip },
  async () => {
    const t = await rail.open({ scene: { first: 4 }, store: [mark(0, 2), mark(6, 2)], dots: 2 });
    await t.page.emulateMedia({ forcedColors: 'active' });
    await pause(200);
    const shown = await railEval(t.page, () => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
        probe = root.querySelector('.card').appendChild(document.createElement('i'));
      const color = (name) => {
        probe.style.cssText = `forced-color-adjust:none;color:${name}`;
        return getComputedStyle(probe).color;
      };
      const names = { [color('CanvasText')]: 'CanvasText', [color('Highlight')]: 'Highlight' };
      probe.remove();
      return ['.bar', '.more i', '.bdot'].map(
        (s) => names[getComputedStyle(root.querySelector(s)).backgroundColor],
      );
    });
    assert.deepEqual(shown, ['CanvasText', 'CanvasText', 'Highlight']);
  },
);
