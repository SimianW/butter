// The rail while ChatGPT blocks the page, and the pointer on its frames, with the real extension in
// Chromium (test/helpers/rail-frame-page.mjs): what the reader sees and touches of the rail runs in a
// frame of the extension, so the hover wave, the card and a click's look don't wait for the page. The
// first test is what the frames are for: it fails with the rail drawn in the page.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchButter } from '../lab/harness/runner/chromium.mjs';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

/* global document, addEventListener, getComputedStyle -- run in the page */

const BLOCK = 1500;

test(
  'the page blocked for 1.5 s: the wave and the card follow the pointer all the while',
  { skip },
  async () => {
    const t = await rail.open();
    const r = await t.rail(),
      x = r.ticks[0].right - 6,
      from = r.ticks[0].y,
      to = r.ticks.at(-1).y;
    await t.page.mouse.move(x, from);
    await pause(400);
    let sliding = true;
    const slide = (async () => {
      for (let i = 0; sliding; i++) {
        const q = (i % 60) / 60;
        t.mouse('mouseMoved', x, from + (to - from) * (q < 0.5 ? q * 2 : 2 - q * 2));
        await pause(16);
      }
    })();
    const [a, z] = await t.freeze(BLOCK);
    sliding = false;
    await slide;
    const frames = await t.between(a + 30, z - 30);
    const moved = frames.filter((f, i) => i && f.bars !== frames[i - 1].bars),
      gaps = frames.slice(1).map((f, i) => f.at - frames[i].at),
      cards = new Set(frames.map((f) => f.card));
    assert.ok(moved.length >= 45, `${moved.length} frames in which the wave moved`);
    assert.ok(Math.max(...gaps) < 150, `the longest gap was ${Math.max(...gaps)} ms`);
    assert.ok(cards.size >= 8, `the card showed ${cards.size} questions`);
  },
);

test(
  'a click while the page is blocked: its tick blinks and the card goes at once; then the chat jumps',
  { skip },
  async () => {
    const t = await rail.open();
    const { x, y } = (await t.rail()).ticks[9];
    await t.page.mouse.move(x, y);
    await pause(300);
    const blocked = t.freeze(1000);
    await pause(300);
    t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
    t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
    const [a, z] = await blocked;
    const [first] = (await t.between(a, z)).filter((f) => f.busy === 9);
    assert.ok(first, 'the tick blinked before the page was free');
    assert.ok(first.at - a < 500, `${first.at - a} ms into the block, the click at about 300`);
    assert.equal(first.card, null, 'the card is away');
    await t.wait(
      () => !document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.busy'),
    );
    await pause(1500);
    assert.ok(Math.abs((await t.questionTop(9)) - 64) <= 3, 'landed on the question');
  },
);

test('a bookmark card takes the pointer; beside it the chat does', { skip }, async () => {
  const t = await rail.open({
    store: [0, 1, 2, 3, 4, 5].map((k) => mark(6, k + (k > 0))),
    dots: 1,
  });
  const { page } = t;
  await page.evaluate(() => {
    globalThis.got = [];
    for (const type of ['pointerdown', 'wheel'])
      addEventListener(
        type,
        (e) =>
          globalThis.got.push([
            type,
            e.isTrusted,
            e.target.closest('article')?.dataset.testid ?? e.target.localName,
          ]),
        true,
      );
  });
  const got = () => page.evaluate(() => globalThis.got.splice(0));
  await t.hoverTick(6);
  const { rect } = await t.ontoRow(1);
  const top = await page.evaluate(
    () => document.querySelector('.thread-scroll-container').scrollTop,
  );
  await page.mouse.wheel(0, 60);
  await pause(300);
  assert.ok((await t.tickCard()).box.scroll > 0);
  const rows = await t.view.evaluate(
    () => document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.rows').scrollTop,
  );
  assert.ok(rows > 0, 'the wheel scrolls the card’s rows');
  assert.equal(
    await page.evaluate(() => document.querySelector('.thread-scroll-container').scrollTop),
    top,
    'not the chat',
  );
  await got();
  // From the card straight to the chat 30 px under it, within the frame's strip.
  await page.mouse.move(rect.x + 40, rect.y + rect.h + 30, { steps: 5 });
  await pause(60);
  await page.mouse.down();
  await page.mouse.up();
  assert.deepEqual(
    (await got()).map((x) => x.slice(0, 2)),
    [['pointerdown', true]],
    'a press reaches the page itself',
  );
  await pause(350);
  assert.equal((await t.tickCard()).shown, false, 'the card left after its grace');
});

test(
  'beside a bookmark card the pointer is the chat’s at once: a quick click, and its scrollbar',
  { skip },
  async () => {
    const own = [];
    // With scrollbars drawn, which Playwright hides otherwise.
    const browser = await launchRail(
      (f) => own.push(f),
      [],
      (o) => launchButter({ ...o, options: { ignoreDefaultArgs: ['--hide-scrollbars'] } }),
    );
    try {
      const t = await browser.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
      const { page } = t;
      await t.hoverTick(6);
      const { rect } = await t.tickCard();
      const [x, y] = [rect.x + 60, rect.y + rect.h + 35];
      await page.evaluate(
        ([x, y]) => {
          const b = Object.assign(document.createElement('button'), { id: 'under' });
          b.style.cssText = `position:fixed;left:${x - 40}px;top:${y - 15}px;width:80px;height:30px;z-index:3`;
          globalThis.pressed = [];
          for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
            b.addEventListener(type, (e) => globalThis.pressed.push(`${type} ${e.isTrusted}`));
          document.body.append(b);
        },
        [x, y],
      );
      await pause(100);
      // Straight from the tick, without waiting for anyone.
      const button = { button: 'left', buttons: 1, clickCount: 1 };
      t.mouse('mouseMoved', x, y);
      t.mouse('mousePressed', x, y, button);
      await pause(40);
      t.mouse('mouseReleased', x, y, { ...button, buttons: 0 });
      await pause(300);
      assert.deepEqual(
        await page.evaluate(() => globalThis.pressed),
        ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].map((type) => `${type} true`),
      );
      await t.hoverTick(6);
      assert.equal((await t.tickCard()).shown, true);
      const scroller = () =>
        page.evaluate(() => {
          const s = document.querySelector('.thread-scroll-container');
          const { right } = s.getBoundingClientRect();
          return { top: s.scrollTop, bar: s.offsetWidth - s.clientWidth, right };
        });
      const s = await scroller();
      assert.ok(s.bar > 5, `a scrollbar of ${s.bar} px`);
      const bar = s.right - s.bar / 2;
      t.mouse('mouseMoved', bar, 70); // on the thumb, below the header
      t.mouse('mousePressed', bar, 70, button);
      for (let at = 80; at <= 170; at += 10) {
        t.mouse('mouseMoved', bar, at, { button: 'left', buttons: 1 });
        await pause(16);
      }
      t.mouse('mouseReleased', bar, 170, { ...button, buttons: 0 });
      await pause(300);
      const moved = (await scroller()).top - s.top;
      assert.ok(moved > 300, `the chat scrolled ${moved} px`);
    } finally {
      for (const f of own.reverse()) await f();
    }
  },
);

test(
  'a card’s rows under the pointer: hover, cursor, wheel, and none of it left once the card went',
  { skip },
  async () => {
    const t = await rail.open({ store: [0, 2, 3, 4, 5, 6, 7].map((k) => mark(6, k)), dots: 1 });
    const { page } = t;
    const sheet = page.frames().find((f) => f.url().includes('/rail/sheet.html#card'));
    // (On main the card has the pointer itself, and there is no sheet to ask.)
    const cursor = (is) =>
      sheet ? sheet.evaluate(() => getComputedStyle(document.documentElement).cursor) : is;
    const shown = async () => (await t.tickCard()).rows.map((r) => r.xShown);
    await t.hoverTick(6);
    const c = await t.ontoRow(1);
    assert.deepEqual([(await shown()).indexOf(true), await cursor('pointer')], [1, 'pointer']);
    // The wheel moves the rows under a resting pointer: the row under it now has the hover.
    await page.mouse.wheel(0, c.rows[0].h * 1.02);
    await pause(400);
    assert.equal((await shown()).indexOf(true), 2);
    // Turn after turn the rows end where the browser scrolls a list to, not halfway.
    const list = () =>
      t.view.evaluate(() => {
        const l = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.rows');
        return [Math.round(l.scrollTop), l.scrollHeight - l.clientHeight];
      });
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(0, i % 2 ? 400 : -400);
      await pause(350);
      const [top, end] = await list();
      assert.equal(top, i % 2 ? end : 0, `turn ${i}`);
    }
    await page.mouse.wheel(0, -400);
    await pause(350);
    await page.mouse.move(c.rect.x + 60, c.rect.y + 12);
    await pause(100);
    assert.deepEqual([(await shown()).includes(true), await cursor('default')], [false, 'default']);
    // A row's click closes the card; opened again from the tick, no row is hovered.
    await t.ontoRow(1);
    const { rows } = await t.tickCard();
    await page.mouse.click(rows[2].x - 40, rows[2].y);
    await pause(2500);
    await t.hoverTick(6);
    const again = await t.tickCard();
    assert.deepEqual([again.shown, again.rows.some((r) => r.xShown)], [true, false]);
  },
);

test(
  'the rail switched off and on under a resting pointer: its background comes back',
  { skip },
  async () => {
    const t = await rail.open();
    const { x, y } = (await t.rail()).ticks[5];
    await t.page.mouse.move(x, y);
    await pause(400);
    const pill = () =>
      t.view.evaluate(
        () =>
          +getComputedStyle(
            document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.pill'),
          ).opacity,
      );
    assert.ok((await pill()) > 0.9);
    await t.settings({ opts: { rail: false } });
    await pause(400);
    await t.settings({});
    await pause(600);
    await t.page.mouse.move(x, y + 1);
    await pause(400);
    assert.ok((await pill()) > 0.9, 'at the pointer’s next move on the rail');
  },
);

test(
  'the page blocked: a bookmark card the pointer goes onto stays until the page can give it the pointer',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    const { x, y } = (await t.rail()).ticks[6];
    await t.page.mouse.move(x, y - 14);
    await pause(300);
    const blocked = t.freeze(900);
    await pause(100);
    t.mouse('mouseMoved', x, y);
    await pause(250);
    const { rect } = await t.tickCard();
    for (let k = 1; k <= 6; k++) {
      t.mouse('mouseMoved', x + (rect.x + 100 - x) * (k / 6), y);
      await pause(16);
    }
    const [a, z] = await blocked;
    const frames = await t.between(a + 400, z);
    assert.ok(frames.length > 10 && frames.every((f) => f.card), 'shown to the end of the block');
    await pause(500);
    assert.equal((await t.tickCard()).shown, true, 'and after it, under the pointer');
    await t.page.mouse.click(rect.x + 100, (await t.tickCard()).rows[0].y);
    await pause(2500);
    assert.ok(Math.abs((await t.block(6, 0)).fromTop - 64) <= 3, 'its row jumps');
  },
);

test(
  'after a click, and after a press dragged off the rail, the rail eases back; the drag jumps nowhere',
  { skip },
  async () => {
    const t = await rail.open();
    const ticks = (await t.rail()).ticks;
    const pill = () =>
      t.view.evaluate(
        () =>
          +getComputedStyle(
            document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.pill'),
          ).opacity,
      );
    await t.page.mouse.move(ticks[5].x, ticks[5].y);
    await pause(400);
    assert.ok((await pill()) > 0.9);
    await t.page.mouse.down();
    await t.page.mouse.move(700, 400, { steps: 6 });
    await pause(400);
    assert.equal(await pill(), 0, 'dragged off, the button still down');
    await t.page.mouse.up();
    await pause(1500);
    assert.equal(
      await t.page.evaluate(() => document.querySelector('.thread-scroll-container').scrollTop),
      0,
    );
    await t.page.mouse.move(ticks[5].x, ticks[5].y);
    await pause(300);
    await t.page.mouse.down();
    await t.page.mouse.up();
    await t.page.mouse.move(600, 300); // one move, straight away
    await pause(500);
    assert.equal(await pill(), 0, 'after the click');
    assert.equal((await t.tickCard()).shown, false);
  },
);

test(
  'the pointer leaves the rail for the page: the ticks ease back and the card goes',
  { skip },
  async () => {
    const t = await rail.open();
    const { x, y } = (await t.rail()).ticks[5];
    await t.page.mouse.move(x, y);
    await pause(400);
    assert.equal((await t.tickCard()).shown, true);
    await t.page.mouse.move(600, 400);
    await pause(900);
    assert.equal((await t.tickCard()).shown, false);
    assert.ok((await t.rail()).ticks[5].w < 22, 'at rest or lit');
  },
);

test(
  'the pointer straight from the page onto a tick, again and again: the card shows each time',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    const { x, y } = (await t.rail()).ticks[6];
    // (That a move the page hears of late changes nothing: test/rail-pointer.test.mjs.)
    for (let k = 0; k < 12; k++) {
      t.mouse('mouseMoved', 700, 300 + k);
      t.mouse('mouseMoved', x, y);
      await pause(330);
      assert.equal((await t.tickCard()).shown, true, `on the rail, try ${k}`);
      await t.page.mouse.move(600, 400);
      await pause(260 + 3 * k);
    }
  },
);
