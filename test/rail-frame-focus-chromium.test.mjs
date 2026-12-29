// Who has the pointer over the rail for every kind of focus, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs; extension/rail/owner.js): the pointer sheets only while it is on a
// tick or on nothing. And a finger's and a pen's press, which the page must have as any other.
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

const owner = (t) =>
  t.page.evaluate(() =>
    document
      .querySelector('chatgpt-butter-nav')
      .shadowRoot.querySelector('.over-rail')
      .classList.contains('up')
      ? 'sheets'
      : 'page',
  );

test(
  'the focus decides who has the pointer, whoever moved it, and wherever it went',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    if (!t.framed) return;
    const { page } = t;
    await page.evaluate(() => {
      document.querySelector('#composer').insertAdjacentHTML(
        'afterend',
        `<div style="position:fixed;left:20px;top:80px;z-index:99">
          <textarea id="edit"></textarea><input id="search"><a id="link" href="#">l</a>
          <button id="button">b</button><div id="shadow"></div><iframe id="frame" srcdoc="<input>"></iframe>
          <dialog id="modal"><button id="ok">ok</button></dialog></div>`,
      );
      const root = document.querySelector('#shadow').attachShadow({ mode: 'open' });
      root.innerHTML = '<input id="deep">';
    });
    const focus = (id) => page.evaluate((id) => document.getElementById(id).focus(), id);
    const nothing = () => page.evaluate(() => document.activeElement.blur());
    const steps = {
      'nothing has it': [nothing, 'sheets'],
      'the composer, by a click': [() => page.click('#composer'), 'page'],
      'nothing again': [nothing, 'sheets'],
      'an edited question, by a script': [() => focus('edit'), 'page'],
      'a search field': [() => focus('search'), 'page'],
      'a button': [() => focus('button'), 'page'],
      'a link': [() => focus('link'), 'page'],
      'a tick, by a click': [() => page.mouse.click(t.at.x, t.at.y), 'sheets'],
      'an editor in a shadow root': [
        () =>
          page.evaluate(() =>
            document.querySelector('#shadow').shadowRoot.querySelector('#deep').focus(),
          ),
        'page',
      ],
      'nothing, from there': [
        () =>
          page.evaluate(() => document.querySelector('#shadow').shadowRoot.activeElement.blur()),
        'sheets',
      ],
      'a frame of the page': [() => page.frameLocator('#frame').locator('input').click(), 'page'],
      'a tick, out of that frame': [() => page.mouse.click(t.at.x, t.at.y), 'sheets'],
      'a dialog that opens': [
        () => page.evaluate(() => document.querySelector('#modal').showModal()),
        'page',
      ],
      'the dialog closed, back on the tick': [() => page.keyboard.press('Escape'), 'sheets'],
      'a row of the card, by ArrowLeft': [() => page.keyboard.press('ArrowLeft'), 'page'],
      'its tick again, by Escape': [() => page.keyboard.press('Escape'), 'sheets'],
      'the control before it, by Shift+Tab': [
        async () => {
          for (let k = 0; k < 7; k++) await page.keyboard.press('Shift+Tab');
        },
        'page',
      ],
      'the first tick, by Tab': [() => page.keyboard.press('Tab'), 'sheets'],
      'the composer, by a letter on the tick': [() => page.keyboard.type('a'), 'page'],
    };
    const { x, y } = (await t.rail()).ticks[6];
    t.at = { x, y };
    assert.equal(await owner(t), 'page', 'until the page first hears of a pointer');
    await page.mouse.move(600, 300);
    for (const [what, [step, expected]] of Object.entries(steps)) {
      await step();
      await pause(80);
      assert.equal(await owner(t), expected, what);
    }
    // The focused element taken out of the page: noticed at the latest as the pointer comes to the rail.
    await focus('edit');
    await page.evaluate(() => document.querySelector('#edit').remove());
    await page.mouse.move(600, 300);
    await page.mouse.move(x, y);
    await pause(80);
    assert.equal(await owner(t), 'sheets', 'the focused element is gone');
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
  'the pointer changes hands under a resting or moving pointer: nothing blinks, a held card stays away',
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
    // The click: the card goes and stays away while the pointer slides on, from the page to the sheet.
    await page.mouse.down();
    await page.mouse.up();
    for (let i = 4; i < 9; i++) {
      await page.mouse.move(ticks[i].x, ticks[i].y);
      await pause(30);
      assert.equal(await look(), null, `sliding, ${i}`);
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
