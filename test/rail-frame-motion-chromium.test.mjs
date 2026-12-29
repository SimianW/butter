// The rail while ChatGPT blocks the page, and the pointer on its frames, with the real extension in
// Chromium (test/helpers/rail-frame-page.mjs): what the reader sees and touches of the rail runs in a
// frame of the extension, so the hover wave, the card and a click's look don't wait for the page. The
// first test is what the frames are for: it fails with the rail drawn in the page.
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

/* global document, addEventListener -- run in the page */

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
  'a press beside the card before the page has let the pointer through is not lost',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    const { page } = t;
    await t.hoverTick(6);
    const { rect } = await t.ontoRow(0);
    await page.evaluate(
      ([x, y]) => {
        const b = Object.assign(document.createElement('button'), {
          id: 'under',
          textContent: 'under',
        });
        b.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:80px;height:30px;z-index:3`;
        b.onclick = () => (globalThis.pressed = (globalThis.pressed ?? 0) + 1);
        document.body.append(b);
      },
      [rect.x + 20, rect.y + rect.h + 20],
    );
    const blocked = t.freeze(600);
    await pause(150);
    const [x, y] = [rect.x + 50, rect.y + rect.h + 30];
    t.mouse('mouseMoved', x, y);
    t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
    t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
    await blocked;
    await pause(200);
    assert.equal(await page.evaluate(() => globalThis.pressed), 1);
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
  'a pointer move the page hears of late does not take the card from under the pointer',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
    const { x, y } = (await t.rail()).ticks[6];
    // Chrome gives a page its pointer moves at its next frame: by then the pointer can be on the rail,
    // and the rail's frame has said so. Several tries, as it takes the right moment in a frame.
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
