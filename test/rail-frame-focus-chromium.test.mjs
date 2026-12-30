// Who has the pointer over the rail, with the real extension in Chromium (test/helpers/rail-frame-page.mjs;
// extension/rail/owner.js): the pointer sheets only during a jump, the page at all other times; and what the
// reader sees and clicks as it changes hands. And a finger's and a pen's press.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global document, requestAnimationFrame -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

test(
  'with no jump under way the page has the pointer, wherever the focus is and however it came there',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    if (!t.framed) return;
    const { page } = t;
    const { x, y } = (await t.rail()).ticks[6];
    const over = async (what) => {
      await page.mouse.move(600, 300);
      await page.mouse.move(x, y);
      await pause(80);
      assert.equal(await t.owner(), 'page', what);
      assert.equal((await t.tickCard()).text, t.QUESTION(6), `${what}: and the rail works`);
      await page.mouse.move(600, 300);
      await pause(260);
    };
    await over('after a load');
    await page.evaluate(() => document.activeElement.blur());
    await over('the focus on nothing');
    await page.mouse.click(x, y);
    await pause(200);
    assert.equal(await t.owner(), 'sheets', 'a jump is under way');
    await page.mouse.move(600, 300);
    await pause(2500);
    assert.equal((await t.focused()).label.slice(0, 18), t.QUESTION(6).slice(0, 18));
    await over('on a tick, long after its jump');
    await page.evaluate(() => {
      const b = document.body.appendChild(document.createElement('button'));
      b.focus();
      b.remove();
    });
    await over('after a focused element was taken out');
    await page.evaluate(() => {
      const d = document.body.appendChild(document.createElement('dialog'));
      d.showModal();
      d.close();
      d.remove();
      document.activeElement?.blur();
    });
    await over('after a dialog');
    await page.focus('#composer');
    await over('in the composer');
  },
);

test(
  'during a jump the sheets have the pointer while the focus is on a stop; it ends as the page is calm, or at once',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    if (!t.framed) return;
    const { page } = t;
    await t.jumping(6);
    for (const [what, step, expected] of [
      ['the next tick', () => page.keyboard.press('ArrowDown'), 'sheets'],
      ['a letter: the composer', () => page.keyboard.type('a'), 'page'],
      ['nothing', () => page.evaluate(() => document.activeElement.blur()), 'page'],
    ]) {
      await step();
      await pause(40);
      assert.equal(await t.owner(), expected, what);
    }
    // Calm for half a second after the landing, and not before.
    await t.jumping(1);
    const seen = [];
    for (let k = 0; k < 60 && (await t.owner()) === 'sheets'; k++) {
      seen.push(Math.abs((await t.questionTop(1)) ?? 1e4 - 64) <= 3);
      await pause(50);
    }
    assert.ok(seen.length > 8 && seen.length < 60, `${seen.length} looks`);
    // The reader's own scrolling ends it.
    await t.jumping(9);
    await page.mouse.move(600, 300);
    await page.mouse.wheel(0, 40);
    await pause(60);
    assert.equal(await t.owner(), 'page', 'the wheel');
  },
);

// What the frame draws from now on for `ms`: each different look, in order.
const looks = (t, ms) =>
  t.view.evaluate(
    (ms) =>
      new Promise((done) => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
          seen = [],
          end = performance.now() + ms;
        const look = () => {
          const wide = [...root.querySelectorAll('.bar')].map(
              (b) => b.getBoundingClientRect().width,
            ),
            card = root.querySelector('.card.show');
          const now = JSON.stringify([
            root.querySelector('.rail').classList.contains('hot'),
            wide.indexOf(Math.max(...wide)),
            card?.querySelector('.text').textContent ?? null,
            [...root.querySelectorAll('.it')].findIndex((r) => r.matches('.over')),
          ]);
          if (seen.at(-1) !== now) seen.push(now);
          if (performance.now() < end) requestAnimationFrame(look);
          else done(seen);
        };
        look();
      }),
    ms,
  );

test(
  'the end of a jump under a pointer that rests on a tick or on a card changes nothing the reader sees',
  { skip },
  async () => {
    for (const where of ['tick', 'row', 'tick with a card']) {
      const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
      if (!t.framed) return;
      const { page } = t,
        i = where === 'tick' ? 3 : 6;
      await t.jumping(9, i);
      await pause(120);
      if (where === 'row') {
        const { rows } = await t.tickCard();
        await page.mouse.move(rows[1].x - 40, rows[1].y, { steps: 6 });
      }
      await pause(240); // the wave has come to rest
      assert.equal(await t.owner(), 'sheets', where);
      const seen = await looks(t, 2000);
      assert.equal(await t.handedBack(), 'page', `${where}: the jump is over`);
      assert.equal(seen.length, 1, `${where}: ${seen.join(' ')}`);
      if (where === 'row') {
        await page.mouse.down();
        await page.mouse.up();
        await pause(1800);
        assert.ok(Math.abs((await t.block(6, 2)).fromTop - 64) <= 3, 'and its row jumps');
      } else {
        // The pointer leaves: what the page took over goes too.
        await page.mouse.move(600, 300);
        await pause(500);
        const [hot, , card] = JSON.parse((await looks(t, 50))[0]);
        assert.deepEqual([hot, card], [false, null], where);
      }
    }
  },
);

test(
  'a finger’s or a pen’s press with a draft in the composer, then Enter while the frames are stalled',
  { skip },
  async () => {
    for (const kind of ['touch', 'pen']) {
      const t = await rail.open();
      const cdp = await t.page.context().newCDPSession(t.page);
      const { x, y } = (await t.rail()).ticks[7];
      await t.page.click('#composer');
      await t.page.keyboard.type('draft');
      const stalled = t.view.evaluate(() => {
        for (const from = performance.now(); performance.now() - from < 600; );
      });
      await pause(50);
      if (kind === 'touch') {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        const pen = { button: 'left', clickCount: 1, pointerType: 'pen' };
        t.mouse('mousePressed', x, y, pen);
        t.mouse('mouseReleased', x, y, pen);
      }
      await pause(100);
      await t.page.keyboard.press('Enter');
      await stalled;
      await pause(1800);
      const s = await t.state();
      assert.deepEqual([s.sent, s.typed], [0, 'draft'], kind);
      assert.equal((await t.focused())?.label, t.QUESTION(7), kind);
      assert.ok(Math.abs((await t.questionTop(7)) - 64) <= 3, `${kind}: it jumped`);
    }
  },
);

test(
  'with a draft in the composer the rail works as ever: card, rows, wheel, ×, a row’s jump; the draft keeps the focus',
  { skip },
  async () => {
    const t = await rail.open({ store: [0, 2, 3, 4, 5, 6, 7].map((k) => mark(6, k)), dots: 1 });
    const { page } = t;
    await page.click('#composer');
    await page.keyboard.type('draft');
    const hovered = async () => (await t.tickCard()).rows.findIndex((r) => r.xShown);
    await t.hoverTick(2);
    assert.equal((await t.tickCard()).text, t.QUESTION(2));
    await t.hoverTick(6);
    const c = await t.ontoRow(1);
    assert.deepEqual([c.shown, c.merged, await hovered()], [true, true, 1]);
    await page.mouse.wheel(0, c.rows[0].h * 1.02);
    await pause(400);
    assert.equal(await hovered(), 2, 'the row that came under the pointer');
    // Its ×: the pointer's own deletion, at once.
    const { rows } = await t.tickCard();
    await page.mouse.move(rows[2].xAt.x, rows[2].xAt.y);
    await page.mouse.click(rows[2].xAt.x, rows[2].xAt.y);
    await pause(400);
    assert.equal((await t.stored()).length, 6);
    assert.deepEqual([(await t.tickCard()).shown, (await t.state()).active], [true, 'composer']);
    // Off the card, it goes after its grace; back, and a row jumps.
    await page.mouse.move(600, 300);
    await pause(500);
    assert.equal((await t.tickCard()).shown, false);
    await t.hoverTick(6);
    const { rows: again } = await t.ontoRow(0);
    await page.mouse.click(again[0].x - 40, again[0].y);
    await pause(2500);
    assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3);
    const s = await t.state();
    assert.deepEqual([s.active, s.typed, s.sent], ['composer', 'draft', 0]);
    assert.equal((await t.tickCard()).shown, false);
  },
);

test(
  'the pointer changes hands under a resting or moving pointer: nothing blinks, a clicked tick’s card stays away',
  { skip },
  async () => {
    const t = await rail.open();
    const { page } = t,
      { ticks } = await t.rail();
    const look = async () => {
      const { shown, text } = await t.tickCard();
      return shown ? text : null;
    };
    await page.click('#composer');
    await page.mouse.move(ticks[3].x, ticks[3].y);
    await pause(300);
    assert.equal(await look(), t.QUESTION(3));
    // The click: the card goes and stays away on that tick; it is back as the pointer slides on, from the
    // page to the sheet.
    await page.mouse.down();
    await page.mouse.up();
    for (const dy of [1, 0]) {
      await page.mouse.move(ticks[3].x, ticks[3].y + dy);
      await pause(60);
      assert.equal(await look(), null, 'on the clicked tick');
    }
    for (let i = 4; i < 9; i++) {
      await page.mouse.move(ticks[i].x, ticks[i].y);
      await pause(60);
      assert.equal(await look(), t.QUESTION(i), `sliding, ${i}`);
    }
    const widest = await t.view.evaluate(() => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
      const wide = [...root.querySelectorAll('.bar')].map((b) => b.getBoundingClientRect().width);
      return wide.indexOf(Math.max(...wide));
    });
    assert.ok(Math.abs(widest - 8) <= 1, `the wave is under the pointer: ${widest}`);
    // Away and back: a new visit, from a sheet.
    await page.mouse.move(600, 300);
    await pause(300);
    await page.mouse.move(ticks[5].x, ticks[5].y);
    await pause(300);
    assert.equal(await look(), t.QUESTION(5));
    // A letter takes the focus to the composer and the pointer back to the page: the card stays.
    await page.keyboard.type('a');
    await pause(400);
    assert.equal(await look(), t.QUESTION(5));
    await page.mouse.move(ticks[6].x, ticks[6].y);
    await pause(300);
    assert.equal(await look(), t.QUESTION(6));
    await page.mouse.move(600, 300);
    await pause(400);
    assert.equal(await look(), null);
  },
);

test(
  'a bookmark card open as the focus goes to an editor stays open, and its rows take the click',
  { skip },
  async () => {
    for (const how of ['script', 'letter']) {
      const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
      const { page } = t,
        errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await t.hoverTick(6);
      const { rows } = await t.ontoRow(1);
      if (how === 'letter') await page.keyboard.type('a');
      else await page.evaluate(() => document.querySelector('#composer').focus());
      await pause(600);
      const c = await t.tickCard();
      assert.deepEqual([c.shown, c.rows.length, errors], [true, 2, []], how);
      await page.mouse.move(rows[1].x - 44, rows[1].y);
      await pause(100);
      assert.equal((await t.tickCard()).rows[1].xShown, true, `${how}: under the pointer`);
      await page.mouse.click(rows[1].x - 44, rows[1].y);
      await pause(2500);
      assert.ok(Math.abs((await t.block(6, 2)).fromTop - 64) <= 3, `${how}: the row jumped`);
      assert.equal((await t.state()).active, 'composer');
    }
  },
);

test(
  'a scrolled bookmark card keeps its place as the focus goes to the composer: × takes the row it is on',
  { skip },
  async () => {
    for (const stalled of [false, true]) {
      const store = [0, 2, 3, 4, 5, 6, 7].map((k) => mark(6, k)),
        t = await rail.open({ store, dots: 1 }),
        { page } = t;
      await t.hoverTick(6);
      let c = await t.ontoRow(1);
      await page.mouse.wheel(0, 54);
      await pause(400);
      const at = (await t.tickCard()).rows[3];
      await page.mouse.move(at.x - 40, at.y);
      await pause(80);
      const x = (await t.tickCard()).rows[3].xAt;
      await page.mouse.move(x.x, x.y);
      await pause(120);
      const before = (await t.tickCard()).rows.map((r) => Math.round(r.y));
      const busy =
        stalled &&
        t.view.evaluate(() => {
          for (const from = performance.now(); performance.now() - from < 750; );
        });
      await pause(60);
      await page.keyboard.type('a');
      await pause(170);
      if (!stalled) {
        c = await t.tickCard();
        assert.deepEqual(
          c.rows.map((r) => Math.round(r.y)),
          before,
          'nothing moved',
        );
      }
      await page.mouse.down();
      await page.mouse.up();
      await busy;
      await pause(500);
      const left = (await t.stored()).map((b) => b.time);
      const gone = store.flatMap((b, i) => (left.includes(b.time) ? [] : [i]));
      // Sure of the row, it takes that one; else none. Never another.
      assert.ok(gone.every((i) => i === 3) && gone.length <= 1, `stalled ${stalled}: ${gone}`);
      if (!stalled) assert.deepEqual(gone, [3]);
    }
  },
);

test(
  'rows that changed since the frame drew them take no click: a second × in a stall removes nothing',
  { skip },
  async () => {
    const store = [0, 2, 3, 4].map((k) => mark(6, k)),
      t = await rail.open({ store, dots: 1 }),
      { page } = t;
    if (!t.framed) return; // without frames the reader sees the page's own rows
    await page.click('#composer');
    await t.hoverTick(6);
    await t.ontoRow(0);
    const x = (await t.tickCard()).rows[0].xAt;
    await page.mouse.move(x.x, x.y);
    await pause(120);
    const busy = t.view.evaluate(() => {
      for (const from = performance.now(); performance.now() - from < 700; );
    });
    await pause(40);
    for (let i = 0; i < 2; i++) {
      await page.mouse.down();
      await page.mouse.up();
      await pause(200);
    }
    assert.equal((await t.stored()).length, 3, 'the reader still sees the first row there');
    await busy;
    await pause(200);
    const row = (await t.tickCard()).rows[0]; // the card is a row shorter
    await page.mouse.move(row.x, row.y);
    await pause(80);
    const next = (await t.tickCard()).rows[0].xAt;
    await page.mouse.move(next.x, next.y);
    await pause(120);
    await page.mouse.down();
    await page.mouse.up();
    await pause(400);
    assert.equal((await t.stored()).length, 2, 'and now the next');
  },
);
