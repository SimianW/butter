// A chat with more questions than the rail has room for, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): the window of ticks goes after the reading, by the wheel and by the keys; the
// page's view and the frame's show the same ticks, during a jump too; and what is hidden fades, is counted and
// takes no pointer. The window's own rules: test/rail-window.test.mjs, test/rail-long.test.mjs.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { railEval, railFocus } from '../lab/harness/driver/rail.mjs';
import {
  launchRail,
  longChat,
  mark,
  pause,
  skip,
  withoutFrames,
} from './helpers/rail-frame-page.mjs';

/* global addEventListener, document, getComputedStyle, requestAnimationFrame -- run in the page or the frame */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

// A view's window: the tops of three ticks, its box, its ends, the counts, and the card's text.
const view = () => {
  const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
    el = root.querySelector('.window'),
    box = (x) => {
      const { top, bottom } = x.getBoundingClientRect();
      return { top, bottom };
    },
    ticks = [...root.querySelectorAll('.tick')],
    own = box(el),
    shown = { top: own.top + 4, bottom: own.bottom - 4 };
  const seen = ticks.flatMap((b, i) => {
    const { top, bottom } = box(b);
    return (top + bottom) / 2 >= shown.top && (top + bottom) / 2 <= shown.bottom ? [i] : [];
  });
  return {
    tops: [0, ticks.length >> 1, ticks.length - 1].map(
      (i) => Math.round(box(ticks[i]).top * 8) / 8,
    ),
    shown,
    first: seen[0],
    last: seen.at(-1),
    lit: ticks.flatMap((b, i) => (/^scale\(1\.75/.test(b.firstChild.style.transform) ? [i] : [])),
    ends: ['above', 'below'].filter((x) => el.classList.contains(x)),
    mask: getComputedStyle(el).maskImage,
    counts: [...root.querySelectorAll('.count')].map((x) => ({
      text: x.textContent,
      hidden: x.getAttribute('aria-hidden'),
      opacity: getComputedStyle(x).opacity,
      ...box(x),
    })),
    card: root.querySelector('.card.show > .text')?.textContent ?? null,
  };
};
async function open({ count = 300, before = 144, framed = true, ...options } = {}) {
  const t = await rail.open(options);
  if (!framed) await withoutFrames(t);
  await t.page.mouse.move(700, 300);
  await longChat(t, count, before);
  const seen = () => railEval(t.page, view),
    own = () => t.page.evaluate(view),
    { x, y, w, h } = await t.railBox();
  const at = (share = 0.5) => [x + w / 2, y + h * share];
  const over = async (share) => {
    await t.page.mouse.move(...at(share));
    await pause(300);
  };
  const off = async () => {
    await t.page.mouse.move(700, 300);
    await pause(700);
  };
  const wheel = async (dy, ms = 350) => {
    await t.page.mouse.wheel(0, dy);
    await pause(ms);
  };
  const scrolled = () =>
    t.page.evaluate(() => document.querySelector('.thread-scroll-container').scrollTop);
  return { ...t, seen, own, at, over, off, wheel, scrolled };
}
const same = async (t, what) => {
  const [seen, own] = [await t.seen(), await t.own()];
  assert.deepEqual(own.tops, seen.tops, `${what}: the page’s ticks are where the frame’s are`);
  return seen;
};

for (const framed of [true, false]) {
  const where = framed ? 'in the frame' : 'in the page';
  test(
    `the question being read is in the middle half of the window; what is hidden fades and is counted; ${where}`,
    { skip },
    async () => {
      const t = await open({ framed });
      const s = await same(t, 'at rest');
      assert.deepEqual(s.lit, [144]);
      const share = (144 - s.first) / (s.last - s.first);
      assert.ok(share > 0.2 && share < 0.8, `in its middle half: ${share}`);
      assert.deepEqual(s.ends, ['above', 'below']);
      assert.match(s.mask, /gradient/);
      assert.deepEqual(
        s.counts.map((c) => [c.text, c.opacity, c.hidden]),
        [
          [`+${s.first}`, '0', 'true'],
          [`+${299 - s.last}`, '0', 'true'],
        ],
      );
      await t.over(0.3);
      const hot = await t.seen();
      assert.deepEqual(
        hot.counts.map((c) => c.opacity),
        ['1', '1'],
      );
      assert.ok(hot.counts[0].bottom <= hot.shown.top && hot.counts[1].top >= hot.shown.bottom);
    },
  );

  test(
    `the wheel moves the window, and a click goes to the tick under the pointer; ${where}`,
    { skip },
    async () => {
      const t = await open({ framed });
      await t.over();
      const from = await t.seen(),
        top = await t.scrolled();
      await t.wheel(120);
      const to = await same(t, 'after the wheel');
      assert.equal(to.first, from.first + 20);
      const n = (s) => Number(/\d+/.exec(s.card)[0]);
      assert.match(to.card, /^Newer/);
      await t.wheel(60);
      assert.equal(n(await t.seen()), n(to) + 10, 'the card is of the tick there now');
      // It does not go after the reading while the pointer is there.
      await pause(600);
      assert.equal((await t.seen()).first, to.first + 10);
      for (const [dy, ends] of [
        [-9000, ['below']],
        [9000, ['above']],
      ]) {
        await t.wheel(dy);
        await t.wheel(dy);
        const s = await same(t, 'at an end');
        assert.deepEqual(s.ends, ends);
        assert.equal(s.counts.filter((c) => c.text).length, 1);
        assert.equal(await t.scrolled(), top, 'the chat stays');
      }
      await t.off();
      const back = await same(t, 'the pointer gone');
      const [a, b] = [(back.lit[0] - back.first) / 97, (back.last - back.lit[0]) / 97];
      assert.ok(a > 0.2 && b > 0.2, `the reading is back in the middle half: ${a}, ${b}`);
      // The questions on the page are 144 to 155: to one of them by the wheel and a click.
      await t.over(0.9);
      const s = await t.seen();
      const [, y] = t.at(0.9),
        under = s.first + Math.floor((y - s.shown.top) / 6);
      await t.wheel((150 - under) * 6);
      assert.equal((await t.seen()).card, t.QUESTION(6));
      await t.page.mouse.click(...t.at(0.9));
      await pause(2500);
      assert.ok(Math.abs((await t.questionTop(6)) - 64) <= 3);
    },
  );
}

test(
  'during a jump the wheel over the sheets moves both views alike, and the jump goes on',
  { skip },
  async () => {
    const t = await open();
    const s = await t.seen();
    const y = s.shown.top + (155 - s.first + 0.5) * 6;
    await t.page.mouse.move(t.at()[0], y);
    await pause(100);
    await t.page.mouse.click(t.at()[0], y);
    for (let k = 0; k < 40 && (await t.owner()) === 'page'; k++) await pause(10);
    assert.equal(await t.owner(), 'sheets');
    for (let k = 0; k < 4; k++) await t.wheel(30, 20);
    assert.equal(await t.owner(), 'sheets');
    await pause(120);
    const moved = await same(t, 'in the jump');
    assert.equal(moved.first, s.first + 20);
    assert.equal(await t.handedBack(), 'page');
    const after = await same(t, 'the jump over');
    assert.deepEqual([after.first, after.card], [moved.first, moved.card]);
    assert.ok(
      Math.abs((await t.questionTop(11)) - 64) <= 3 || (await t.scrolled()) > 0,
      'it landed',
    );
    await t.wheel(-60);
    assert.equal((await same(t, 'by the page again')).first, moved.first - 10);
  },
);

test(
  'the page blocked in a jump just as the wheel turned: a click goes to the tick the reader sees',
  { skip },
  async () => {
    const t = await open();
    const s = await t.seen(),
      x = t.at()[0],
      y = s.shown.top + (150 - s.first + 0.5) * 6;
    await t.page.mouse.move(x, y);
    await pause(100);
    await t.page.mouse.click(x, y);
    for (let k = 0; k < 40 && (await t.owner()) === 'page'; k++) await pause(10);
    await pause(100); // drawn, so that Chrome sends the sheets what lands on them
    await t.wheel(-24, 60);
    const blocked = t.freeze(900);
    await pause(150);
    const during = await t.view.evaluate(view);
    assert.equal(during.first, s.first - 4);
    t.mouse('mouseMoved', x, y + 6);
    t.mouse('mousePressed', x, y + 6, { button: 'left', clickCount: 1 });
    t.mouse('mouseReleased', x, y + 6, { button: 'left', clickCount: 1 });
    await blocked;
    await pause(2500);
    await same(t, 'the page free again');
    assert.ok(Math.abs((await t.questionTop(3)) - 64) <= 3);
  },
);

test(
  'the keyboard scrolls its stop into view, and the window stays with it',
  { skip },
  async () => {
    const t = await open();
    await t.page.evaluate(() => {
      document.querySelector('#composer').remove();
      const b = Object.assign(document.createElement('button'), { id: 'before' });
      document.querySelector('chatgpt-butter-nav').before(b);
      b.focus();
    });
    const press = async (key) => {
      await t.page.keyboard.press(key);
      await pause(700);
      return same(t, key);
    };
    await press('Tab');
    const end = await press('End');
    assert.deepEqual([end.last, end.ends, end.card], [299, ['above'], 'Newer question 143']);
    assert.equal(
      end.counts[0].opacity,
      '1',
      'it looks as under the pointer, with the count of what is above',
    );
    const home = await press('Home');
    assert.deepEqual([home.first, home.ends, home.card], [0, ['below'], 'Older question 0']);
    for (let k = 0; k < 11; k++) await t.page.keyboard.press('PageDown');
    await pause(700);
    const s = await same(t, 'PageDown');
    assert.equal(s.card, 'Older question 110');
    assert.ok(s.last > 110 && s.last < 118, `clear of the fade: ${s.last}`);
    await t.page.evaluate(() => document.activeElement.blur());
    await pause(700);
    const back = await t.seen();
    assert.ok(back.first < 140 && back.last > 150, 'the focus gone, it goes after the reading');
  },
);

test(
  'older questions come in above while the pointer rests: the same ticks, in both views',
  { skip },
  async () => {
    const t = await open({ before: 200 });
    await t.over(0.4);
    const from = await t.seen();
    await longChat(t, 330, 230);
    // The fixture's older questions have other ids now: those that stay are the page's own.
    const to = await same(t, 'afterwards');
    assert.equal(to.last - to.first, from.last - from.first);
    assert.ok(to.first < 230 && to.last > 241);
  },
);

test('a rail that fits leaves the wheel to the browser', { skip }, async () => {
  const t = await open({ count: 60, before: 24 });
  await t.page.evaluate(() => {
    globalThis.wheels = [];
    addEventListener('wheel', (e) => globalThis.wheels.push(e.defaultPrevented));
  });
  await t.over();
  const s = await t.seen();
  assert.deepEqual([s.ends, s.mask, s.counts.map((c) => c.text)], [[], 'none', ['', '']]);
  await t.wheel(120);
  assert.deepEqual((await t.seen()).tops, s.tops);
  assert.deepEqual(await t.page.evaluate(() => globalThis.wheels), [false]);
});

test(
  'a bookmark out of the window has its dot hidden with its tick, and is named for screen readers',
  { skip },
  async () => {
    const t = await open({ count: 300, before: 0, store: [mark(2, 1)] });
    const dot = () =>
      railEval(t.page, () => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
          r = root.querySelector('.bdot').getBoundingClientRect();
        return (r.top + r.bottom) / 2;
      });
    const s = await t.seen();
    assert.ok(Math.abs((await dot()) - (s.shown.top + 2.5 * 6)) < 0.6);
    await t.over();
    await t.wheel(600);
    assert.ok((await dot()) < (await t.seen()).shown.top);
    const names = await t.page.evaluate(() =>
      [...document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.tick')].map(
        (b) => b.getAttribute('aria-label'),
      ),
    );
    assert.equal(names.length, 300);
    assert.match(names[2], /Bookmark:/);
    assert.equal(await railFocus(t.page, (a) => a.className), null);
  },
);

test('reduced motion: the window is there at once', { skip }, async () => {
  const t = await open();
  await t.page.emulateMedia({ reducedMotion: 'reduce' });
  await t.over();
  await t.wheel(-900);
  const places = t.view.evaluate(async () => {
    const ticks = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.ticks'),
      seen = new Set();
    for (const from = performance.now(); performance.now() - from < 800; ) {
      seen.add(ticks.style.top);
      await new Promise((r) => requestAnimationFrame(r));
    }
    return seen.size;
  });
  await pause(100);
  await t.page.mouse.move(700, 300);
  assert.equal(await places, 2);
});
