// The pointer changes hands between ChatGPT's page and the pointer sheets while something is under way: a scroll
// of the bookmark card's list, a card that opens or closes, the pointer on its way, a bookmark added or removed. With
// the real extension in Chromium (test/helpers/rail-frame-page.mjs; extension/rail/pointer.js, owner.js). Afterwards
// the page's card, which takes the clicks, stands just as the frame's, which the reader sees; and both as in a page
// without frames, where EXTENSION=<dir> runs the same tests.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

const STORE = [0, 2, 3, 4, 5, 6, 7].map((i) => mark(6, i));

/* global document -- run in the page and in the frame */
const card = () => {
  const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
    el = root.querySelector('.card.show.qb');
  if (!el) return null;
  const rows = [...root.querySelectorAll('.it')],
    { top, height } = el.getBoundingClientRect();
  return {
    top: Math.round(root.querySelector('.rows').scrollTop),
    rows: rows.map((r) => r.querySelector('.go').textContent),
    over: rows.findIndex((r) => r.matches('.over, :hover')),
    x: !!root.querySelector('.x.over, .x:hover'),
    place: [Math.round(top), Math.round(height)],
  };
};

const open = async () => {
  const t = await rail.open({ store: STORE, dots: 1 }),
    { ticks } = await t.rail(),
    { mouse, keyboard } = t.page;
  await mouse.move(ticks[6].x, ticks[6].y);
  await pause(350);
  const { rows } = await t.tickCard();
  await mouse.move(rows[1].x, rows[1].y);
  await pause(80);
  const x = (await t.tickCard()).rows[1].xAt.x;
  await mouse.move(700, 300);
  await pause(400);
  // The pointer is on row `i` of tick 7's card during a jump that has just landed.
  const onRow = async (i, dy = 0) => {
    await t.jumping(0, 6);
    await pause(150);
    await mouse.move(rows[i].x, rows[i].y + dy);
    await pause(60);
    if (t.framed) assert.equal(await t.owner(), 'sheets');
  };
  // Both sides, once all has come to rest and the page has the pointer.
  const stands = async (what) => {
    await pause(900);
    assert.equal(await t.owner(), 'page', what);
    const [page, seen] = [await t.page.evaluate(card), await t.view.evaluate(card)];
    assert.deepEqual(page, seen, `${what}: the page’s card is not the one the reader sees`);
    return seen;
  };
  const gone = async () => {
    const left = await t.stored();
    return STORE.flatMap((b, i) => (left.some((s) => s.time === b.time) ? [] : [i]));
  };
  return {
    ...t,
    ticks,
    rows,
    x,
    onRow,
    stands,
    gone,
    move: (x, y) => mouse.move(x, y),
    escape: () => keyboard.press('Escape'),
    wheel: (dy) => mouse.wheel(0, dy),
  };
};

test(
  'the pointer stays with the sheets while the card scrolls, and the list goes on under it',
  { skip },
  async () => {
    const t = await open();
    await t.onRow(1);
    // Longer than the page needs to be calm.
    for (let i = 0; i < 12; i++) {
      await t.wheel(i % 2 ? -30 : 30);
      await pause(70);
    }
    if (t.framed) assert.equal(await t.owner(), 'sheets');
    await t.wheel(30);
    const { top, over } = await t.stands('after the scroll');
    assert.deepEqual([top > 20, over], [true, 2]);
    await t.page.mouse.down();
    await t.page.mouse.up();
    await pause(900);
    assert.ok(Math.abs((await t.block(6, 3)).fromTop - 64) < 8, 'the row under the pointer');
  },
);

test(
  'a scroll that goes on after the hand-back: one position, and the click is on what shows',
  { skip },
  async () => {
    for (const x of [false, true]) {
      const t = await open(),
        { mouse } = t.page;
      await t.onRow(1);
      void t.wheel(30);
      await pause(25);
      await t.escape(); // hands the pointer back at once
      const { top, over } = await t.stands('escaped');
      assert.deepEqual([top > 20, over], [true, 2]);
      if (x) await t.move(t.x, t.rows[1].y);
      await pause(80);
      if (x) {
        const now = await t.view.evaluate(card);
        assert.deepEqual(
          [now.top, now.over, now.x],
          [top, 2, true],
          'nothing moves under the pointer',
        );
      }
      await mouse.down();
      await mouse.up();
      await pause(900);
      assert.deepEqual(await t.gone(), x ? [2] : []);
      if (!x) assert.ok(Math.abs((await t.block(6, 3)).fromTop - 64) < 8);
      // From here on the reader scrolls the page's own list.
      if (!x) continue;
      await t.wheel(-60);
      assert.equal((await t.stands('scrolled back')).top, 0);
    }
  },
);

test(
  'the pointer moves on, a card opens or closes, a bookmark comes or goes at the hand-back',
  { skip },
  async () => {
    const t = await open();
    const cases = {
      'on to another row': [
        1,
        () => t.move(t.rows[3].x, t.rows[3].y),
        (c) => assert.equal(c.over, 3),
      ],
      'on to a row’s ×': [
        1,
        () => t.move(t.x, t.rows[2].y),
        (c) => assert.deepEqual([c.over, c.x], [2, true]),
      ],
      'back to the tick': [
        1,
        () => t.move(t.ticks[6].x, t.ticks[6].y),
        (c) => assert.equal(c.over, -1),
      ],
      'to another tick': [
        1,
        () => t.move(t.ticks[3].x, t.ticks[3].y),
        (c) => assert.equal(c, null),
      ],
      'off the card': [1, () => t.move(700, 300), (c) => assert.equal(c, null)],
      'a card just opening': [
        null,
        () => t.move(t.ticks[6].x, t.ticks[6].y),
        (c) => assert.equal(c?.rows.length, 7),
      ],
    };
    for (const [what, [row, act, check]] of Object.entries(cases))
      for (const first of [false, true]) {
        if (row === null) {
          await t.jumping(0);
          await t.move(700, 300);
          await pause(150);
        } else await t.onRow(row);
        if (first) await act();
        await t.escape();
        if (!first) await act();
        check(await t.stands(`${what}, ${first ? 'then' : 'after'} Escape`));
        await t.move(700, 300);
        await pause(400);
      }
    // Its × takes a bookmark away; Undo on the notification brings it back.
    await t.onRow(1);
    await t.move(t.x, t.rows[1].y);
    await pause(60);
    await t.page.mouse.click(t.x, t.rows[1].y);
    await t.escape();
    assert.equal((await t.stands('one fewer')).rows.length, 6);
    await t.move(700, 300);
    await pause(400);
    await t.jumping(0);
    assert.equal(await t.pressNote('undo'), true);
    await t.move(t.ticks[6].x, t.ticks[6].y);
    await pause(60);
    await t.move(t.rows[1].x, t.rows[1].y);
    await t.escape();
    assert.equal((await t.stands('one more')).rows.length, 7);
  },
);

test('the first hand-over waits for the list the page scrolls', { skip }, async () => {
  const t = await open();
  await t.move(t.ticks[6].x, t.ticks[6].y);
  await pause(300);
  await t.page.evaluate(() =>
    document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.tick')[6].focus(),
  );
  await t.move(t.rows[1].x, t.rows[1].y);
  await pause(80);
  void t.wheel(30);
  await pause(25);
  await t.page.keyboard.press('Enter');
  await pause(400);
  const [page, seen] = [await t.page.evaluate(card), await t.view.evaluate(card)];
  assert.equal(seen?.top, page?.top);
  await pause(1200);
  await t.stands('after its jump');
});

test('another button’s press is not remembered as the pressed one', { skip }, async () => {
  const t = await open(),
    { mouse } = t.page;
  await t.onRow(1);
  await mouse.down();
  await t.move(t.x, t.rows[1].y);
  await mouse.down({ button: 'middle' });
  await pause(40);
  await mouse.up({ button: 'middle' });
  await t.escape();
  await pause(120);
  await mouse.up();
  await pause(500);
  assert.deepEqual(await t.gone(), []);
});
