// The rail by keyboard as by pointer, with the real extension in Chromium (test/helpers/rail-frame-page.mjs),
// drawn in its frame and in the page: one Tab stop, the keys that walk it, what the reader sees at the stop
// that has the focus, and Escape (extension/rail/keys.js). Keys on a blocked page and beside the composer:
// test/rail-frame-keys-chromium.test.mjs.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { railEval, railFocus } from '../lab/harness/driver/rail.mjs';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global document, getComputedStyle, MutationObserver -- run in the page or the frame */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

// What the reader sees: each tick's width, opacity and centre, the pill, the ring's box, the card's text.
const look = (page) =>
  railEval(page, () => {
    const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
      ringed = [...root.querySelectorAll('button')].find(
        (b) => getComputedStyle(b).outlineStyle === 'solid',
      ),
      box = ringed?.getBoundingClientRect(),
      offset = ringed && parseFloat(getComputedStyle(ringed).outlineOffset);
    return {
      ticks: [...root.querySelectorAll('.bar')].map((b) => {
        const r = b.getBoundingClientRect();
        return { w: Math.round(r.width), o: +b.style.opacity, right: r.right };
      }),
      pill: +getComputedStyle(root.querySelector('.pill')).opacity > 0.9,
      ring: box && {
        stop: [...root.querySelectorAll('.tick')].indexOf(ringed),
        right: box.right + offset,
      },
      card: root.querySelector('.card.show > .text')?.textContent ?? null,
    };
  });
const atRest = { w: 12, o: 0.4 };
const swelled = (s) => s.ticks.findIndex((x) => x.w === 31);

// The chat of `options`, the keyboard in its composer. `framed` false: the frames' address is taken away as
// they come, so that the page draws the rail.
async function open({ framed = true, ...options } = {}) {
  const t = await rail.open(options),
    { page } = t;
  if (!framed) {
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const root = document.querySelector('chatgpt-butter-nav')?.shadowRoot;
        for (const f of root?.querySelectorAll('iframe') ?? [])
          if (f.src !== 'about:blank') f.src = 'about:blank';
      }).observe(document, { childList: true, subtree: true });
    });
    await page.reload();
    await t.wait(() =>
      document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelector('.tick .bar'),
    );
    await page.waitForFunction(
      () => !document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('iframe'),
    );
  }
  await page.evaluate(() => {
    for (const id of ['before', 'next']) {
      const b = Object.assign(document.createElement('button'), { id });
      if (id === 'next') document.body.append(b);
      else document.querySelector('chatgpt-butter-nav').before(b);
    }
  });
  await page.mouse.move(700, 300);
  await page.focus('#before');
  const press = async (...keys) => {
    for (const key of keys) {
      await page.keyboard.press(key);
      await pause(40);
    }
    await pause(400);
    return look(page);
  };
  const at = () =>
    railFocus(page, (a) =>
      a.className === 'more'
        ? 'dots'
        : a.className.startsWith('tick')
          ? [...a.parentElement.children].indexOf(a)
          : a.className,
    );
  const active = () => page.evaluate(() => document.activeElement.id);
  return { ...t, press, at, active };
}

for (const framed of [true, false]) {
  const where = framed ? 'in the frame' : 'in the page';

  test(
    `Tab comes to the question being read, which looks as under the pointer; ${where}`,
    { skip },
    async () => {
      const t = await open({ framed });
      const s = await t.press('Tab');
      assert.equal(await t.at(), 0);
      assert.deepEqual([s.ring.stop, swelled(s), s.pill, s.card], [0, 0, true, t.QUESTION(0)]);
      const on = await t.press('ArrowDown', 'ArrowDown', 'ArrowDown');
      assert.deepEqual([on.ring.stop, swelled(on), on.ticks[3].o], [3, 3, 1]);
      assert.equal(on.card, t.QUESTION(3));
      assert.ok(on.ticks[2].w > 12 && on.ticks[2].o < 0.75 && on.ticks[4].o < 0.75, 'the wave');
      assert.ok(on.ring.right - on.ticks[3].right >= 2, 'its ring is clear of the bar');
      assert.equal(on.ticks[3].right, on.ticks[9].right, 'which stays in line with the others');
      // The pointer's place wins; as it goes, the focus has the wave again.
      const { ticks } = await t.rail();
      await t.page.mouse.move(ticks[9].x, ticks[9].y, { steps: 3 });
      await pause(500);
      const both = await look(t.page);
      assert.deepEqual([swelled(both), both.ring.stop, both.card], [9, 3, t.QUESTION(9)]);
      await t.page.mouse.move(700, 300);
      await pause(600);
      const back = await look(t.page);
      assert.deepEqual([swelled(back), back.pill], [3, true]);
      const gone = await t.press('Tab');
      assert.equal(await t.active(), 'next', 'the rail is one stop');
      assert.deepEqual(
        [gone.ring, swelled(gone), gone.pill, gone.card],
        [undefined, -1, false, null],
      );
      await t.press('Shift+Tab');
      assert.equal(await t.at(), 0, 'again the question being read');
    },
  );

  test(`Escape puts the card away, and the page hears it; ${where}`, { skip }, async () => {
    const t = await open({ framed });
    await t.page.evaluate(() => {
      globalThis.heard = 0;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) globalThis.heard++;
      });
    });
    await t.press('Tab');
    const s = await t.press('Escape');
    assert.deepEqual([s.card, s.ring.stop, swelled(s)], [null, 0, 0], 'the focus stays');
    assert.equal((await t.press('ArrowDown')).card, t.QUESTION(1));
    await t.press('Escape', 'Tab');
    assert.equal((await t.press('Shift+Tab')).card, t.QUESTION(0), 'it shows for a new visit');
    await t.press('Tab');
    const { ticks } = await t.rail();
    await t.page.mouse.move(ticks[5].x, ticks[5].y);
    await pause(300);
    assert.equal((await look(t.page)).card, t.QUESTION(5));
    assert.equal((await t.press('Escape')).card, null, 'the pointer’s too');
    assert.equal(await t.page.evaluate(() => globalThis.heard), 3);
  });
}

test('PageUp, PageDown, Home and End; Home goes to the three dots', { skip }, async () => {
  const t = await open({ scene: { first: 1 } });
  await t.press('Tab', 'End');
  assert.equal(await t.at(), 10);
  await t.press('PageUp');
  assert.equal(await t.at(), 0);
  await t.press('Home');
  assert.equal(await t.at(), 'dots');
  await t.press('PageDown');
  assert.equal(await t.at(), 9);
  // With a modifier they are the browser's.
  await t.press('Control+Home');
  assert.equal(await t.at(), 9);
});

test('one tick is named current: the question at the top of the view', { skip }, async () => {
  const t = await open();
  const current = () =>
    t.page.evaluate(() =>
      [
        ...document
          .querySelector('chatgpt-butter-nav')
          .shadowRoot.querySelectorAll('[aria-current="true"]'),
      ].map((b) => [...b.parentElement.children].indexOf(b)),
    );
  assert.deepEqual(await current(), [0]);
  const { ticks } = await t.rail();
  await t.page.mouse.click(ticks[7].x, ticks[7].y);
  await pause(2500);
  await t.page.mouse.move(700, 300);
  assert.deepEqual(await current(), [7]);
  await t.press('Tab');
  await t.press('Shift+Tab');
  assert.equal(await t.at(), 7, 'and Tab comes to it');
});

test('a press of the mouse gives no ring and no wave of its own', { skip }, async () => {
  const t = await open();
  await t.press('Tab');
  const { ticks } = await t.rail();
  await t.page.mouse.click(ticks[4].x, ticks[4].y);
  await pause(2500);
  await t.page.mouse.move(700, 300);
  await pause(800);
  const s = await look(t.page);
  assert.equal(await t.at(), 4);
  assert.deepEqual([s.ring, swelled(s), s.pill, s.card], [undefined, -1, false, null]);
  assert.deepEqual({ w: s.ticks[5].w, o: s.ticks[5].o }, atRest);
});

test(
  'Tab leaves a stop with bookmarks; ArrowLeft enters its card, where Tab goes from button to button',
  { skip },
  async () => {
    const t = await open({ store: [mark(0, 1), mark(0, 2)], dots: 1 });
    await t.press('Tab');
    await t.press('Tab');
    assert.equal(await t.active(), 'next');
    await t.press('Shift+Tab');
    await t.press('ArrowLeft');
    assert.equal(await t.at(), 'go');
    await t.press('Tab');
    assert.equal(await t.at(), 'x');
    await t.press('Tab', 'Tab', 'Tab');
    assert.equal(await t.active(), 'next');
  },
);
