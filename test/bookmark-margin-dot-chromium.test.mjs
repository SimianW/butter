// The margin dot (extension/bookmarks/marker.js, marker.css), in real Chromium: a bookmark whose
// selection ran over several paragraphs gets no fill but a dot in the margin beside the first one.
// Each test runs over the chat of test/helpers/marker-page.mjs and reads the pixels drawn there.
import assert from 'node:assert/strict';
import { TEXT, bookmark, readDots, spanning } from './helpers/marker-page.mjs';
import { BOTH, LIGHT, PHRASE, marker, phrase, save, shows } from './helpers/marker-tests.mjs';

/* global document, window, getSelection -- run in the page */

const DOT = '211 158 16', // #d39e10
  DARK_DOT = '227 199 102'; // #e3c766

// Waits until the margin dots drawn are those on `paras` (`{ para }`, with its `turn` when it is not
// the first), then checks each: 6 px, its colour, 8 px from its paragraph's text or, on a list item,
// left of the bullet, where the other paragraphs' dots are, and at the middle of the first line. A
// table's first line is 3 px lower than its paragraph's: its cells' spacing and padding.
async function dotted(page, paras, { colour = DOT, message } = {}) {
  let dots;
  const at = () => dots.map(({ turn, para }) => (turn ? { turn, para } : { para }));
  for (let i = 0; i < 30; i++) {
    dots = await readDots(page);
    if (JSON.stringify(at()) === JSON.stringify(paras) && dots.every((d) => d.colour === colour))
      break;
    await page.waitForTimeout(50);
  }
  assert.deepEqual(at(), paras, message);
  for (const d of dots) {
    const about = (value, expected) =>
      assert.ok(Math.abs(value - expected) <= 1, `${message ?? ''} ${JSON.stringify(d)}`);
    assert.equal(d.colour, colour, message);
    about(d.width, 6);
    about(d.height, 6);
    about(d.gap, LIST.includes(d.para) ? 26 + 6 + 8 : 8);
    about(d.off, d.para === TABLE ? -3 : 0);
    if (d.para !== QUOTE) about(d.out, 14);
  }
  return dots;
}
const TABLE = 3,
  QUOTE = 7,
  LIST = [8, 9];

marker(
  'a selection that ends in a later paragraph is saved as one that spans, others are not',
  [],
  async (page) => {
    const stored = async (n) => {
      await page.waitForFunction((n) => window.fxStore.size === n, n);
      return page.evaluate(() => [...window.fxStore.values()].map((b) => [b.excerpt, b.spans]));
    };
    await save(page, 'ANALYZE', 1, 'Here the');
    assert.deepEqual(await stored(1), [['ANALYZE first. Here the', true]]);
    await save(page, 'gathered', 0, 'ANALYZE');
    assert.deepEqual((await stored(2))[1], ['gathered by ANALYZE', undefined]);
  },
);

marker(
  'a bookmark over several paragraphs shows a dot beside its first one and no fill',
  [
    ...[0, 2, TABLE, 5, 6, QUOTE, ...LIST].map((para) => spanning(para)),
    spanning(4, 'mislead', { turn: 1 }),
  ],
  async (page) => {
    await page.setViewportSize({ width: 1200, height: 1800 });
    await dotted(page, [
      ...[0, 2, TABLE, 5, 6, QUOTE, ...LIST].map((para) => ({ para })),
      { turn: 1, para: 4 },
    ]);
    await shows(page, []);
  },
  BOTH,
);

marker(
  'an older bookmark shows the dot when its excerpt goes on past its paragraph, else its fill',
  [
    spanning(0, 'ANALYZE', { older: true }),
    spanning(2, 'LIMIT', { older: true }),
    bookmark(4),
    // Its own paragraph fills the excerpt, so nothing tells that the selection went on.
    { ...spanning(6, undefined, { older: true }), excerpt: TEXT[6] },
  ],
  async (page) => {
    await dotted(page, [{ para: 0 }, { para: 2 }]);
    await shows(page, [
      { para: 4, text: TEXT[4], colour: LIGHT },
      { para: 6, text: TEXT[6], colour: LIGHT },
    ]);
  },
);

marker(
  'a paragraph has one dot however many such bookmarks start in it, beside the fill of another',
  [spanning(0), spanning(0, 'gathered'), bookmark(0, PHRASE)],
  async (page) => {
    await dotted(page, [{ para: 0 }]);
    await shows(page, phrase());
  },
);

marker(
  'saving across paragraphs shows the dot; × clears it and Undo brings it back',
  [bookmark(0, PHRASE)],
  async (page) => {
    const rail = page.locator('chatgpt-butter-nav');
    await dotted(page, []);
    await save(page, 'ANALYZE', 1, 'Here the');
    await dotted(page, [{ para: 0 }], { message: 'on save' });
    await rail.locator('.tick').first().hover();
    await rail.locator('.bmc .it').nth(1).hover();
    await rail.locator('.bmc .x').nth(1).click();
    await dotted(page, [], { message: 'on remove' });
    await page.locator('chatgpt-butter-bookmark-notice [data-notice="undo"]').click();
    await dotted(page, [{ para: 0 }], { message: 'on Undo' });
    await shows(page, phrase());
  },
);

marker(
  'the dot goes while Bookmarks is off, when its text is gone and after Clear',
  [spanning(4)],
  async (page) => {
    const set = (butter) => page.evaluate((s) => window.fxSettings(s), butter),
      say = (text) =>
        page.evaluate((text) => {
          document.querySelectorAll('[data-markdown-text-style] > p')[2].textContent = text;
        }, text);
    const here = [{ para: 4 }];
    await dotted(page, here);
    await set({ opts: { bookmark: false } });
    await dotted(page, [], { message: 'off' });
    await set({});
    await dotted(page, here, { message: 'on again' });
    await say('This paragraph says something else.');
    await dotted(page, [], { message: 'stale' });
    await say(TEXT[4]);
    await dotted(page, here, { message: 'its text is back' });
    await page.evaluate(() => window.fxClear());
    await dotted(page, [], { message: 'after Clear' });
  },
);

marker(
  'the dot follows a theme switch without a reload',
  [spanning(0), spanning(8)],
  async (page) => {
    const here = [{ para: 0 }, { para: 8 }];
    await dotted(page, here);
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await dotted(page, here, { colour: DARK_DOT });
  },
);

marker(
  'the dot is whole in a narrow window and right of right-to-left text',
  [spanning(0), spanning(8)],
  async (page) => {
    await page.setViewportSize({ width: 420, height: 900 });
    await page.addStyleTag({
      content: `article { width: auto; margin: 60px 16px }
        .thread-scroll-container { overflow-x: hidden }`,
    });
    const here = [{ para: 0 }, { para: 8 }];
    await dotted(page, here);
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.evaluate(() =>
      document
        .querySelectorAll('[data-markdown-text-style]')
        .forEach((answer) => answer.setAttribute('dir', 'rtl')),
    );
    await page.addStyleTag({ content: 'article { margin: 60px 120px }' }); // clear of the rail's dots
    await dotted(page, here, { message: 'right to left' });
  },
);

// Clicks row `k` of question 2's card, and waits until the chat has moved and come to rest.
async function jump(page, k) {
  const rail = page.locator('chatgpt-butter-nav'),
    at = () => page.evaluate(() => document.querySelector('.thread-scroll-container').scrollTop);
  const from = await at();
  await page.mouse.move(400, 300);
  await rail.locator('.tick').nth(1).hover();
  await rail.locator('.bmc .it').nth(k).hover();
  await rail
    .locator('.bmc .it')
    .nth(k)
    .click({ position: { x: 20, y: 8 } });
  for (let last = from, still = 0, i = 0; still < 6 && i < 80; i++) {
    await page.waitForTimeout(50);
    const now = await at();
    still = now === last && now !== from ? still + 1 : 0;
    last = now;
  }
}
// Holds every flash (an animation of a `::before`) at its start, in `fxFlashes`; returns how many
// there were, and with `swap` lets the first run for that many ms, then mounts question 2's turn again
// as ChatGPT would.
async function holdFlashes(page, { swap = 0 } = {}) {
  await page.evaluate((swap) => {
    window.fxFlashes = [];
    const look = () => {
      for (const a of document.getAnimations())
        if (a.effect.pseudoElement === '::before' && !window.fxFlashes.includes(a)) {
          window.fxFlashes.push(a);
          if (swap && window.fxFlashes.length === 1)
            setTimeout(() => {
              const turn = document.querySelectorAll('article')[1];
              turn.outerHTML = turn.outerHTML.replace(/ data-butter-[a-z-]+="[^"]*"/g, '');
            }, swap);
          else a.pause();
        }
      window.requestAnimationFrame(look);
    };
    look();
  }, swap);
  return () => page.evaluate(() => window.fxFlashes.length);
}
const RING = [0, 14, 14, DOT];
const inTurn2 = async (page) => {
  const d = (await readDots(page)).find((d) => d.turn === 1);
  return [d?.para, d?.width, d?.height, d?.colour];
};

// ChatGPT can put an answer in new elements just as a jump stops on it, once its code is coloured
// (2026-12-21).
marker(
  'the flash goes on in the answer that shows, when ChatGPT mounts it again as the jump stops',
  [spanning(0, 'first.', { turn: 1 })],
  async (page) => {
    const flashes = await holdFlashes(page, { swap: 300 });
    await jump(page, 0);
    await page.waitForFunction(() => window.fxFlashes.length > 1);
    const at = await page.evaluate(() => window.fxFlashes[1].currentTime);
    assert.ok(at >= 300, `one flash, not a second one: ${at} ms in`);
    assert.deepEqual(await inTurn2(page), RING);
    // Mounted once more, long after the jump: the dot alone.
    await page.waitForTimeout(1700);
    await page.evaluate(() => {
      const turn = document.querySelectorAll('article')[1];
      turn.outerHTML = turn.outerHTML.replace(/ data-butter-[a-z-]+="[^"]*"/g, '');
    });
    await dotted(page, [{ turn: 1, para: 0 }]);
    assert.equal(await flashes(), 2);
  },
);

// A jump from a card row lands 64 px down the scroller, 12 px below ChatGPT's 52 px header.
marker(
  'a jump to a bookmark over several paragraphs flashes its dot below the header; others land on their line',
  [spanning(0, 'first.', { turn: 1 }), bookmark(4, 'mislead it', 1)],
  async (page) => {
    const flashes = await holdFlashes(page);
    // Narrow answers: both bookmarks start some lines down their paragraph.
    await page.addStyleTag({ content: 'article { width: 90px }' });
    const top = (para, text) =>
      page.evaluate(
        ([para, text]) => {
          const p = document
              .querySelectorAll('article')[1]
              .querySelectorAll('[data-markdown-text-style] > *')[para],
            node = p.lastChild,
            r = document.createRange();
          r.setStart(node, node.data.indexOf(text));
          r.setEnd(node, node.data.indexOf(text) + 1);
          return { paragraph: p.getBoundingClientRect().top, line: r.getBoundingClientRect().top };
        },
        [para, text],
      );
    await jump(page, 1);
    const inside = await top(4, 'mislead');
    assert.ok(inside.line - inside.paragraph > 20, `starts lines down: ${JSON.stringify(inside)}`);
    assert.ok(Math.abs(inside.line - 64) <= 5, `lands on its line: ${JSON.stringify(inside)}`);
    assert.equal(await flashes(), 0, 'filled text does not flash');
    await jump(page, 0);
    const across = await top(0, 'first.');
    assert.ok(across.line - across.paragraph > 52, `starts lines down: ${JSON.stringify(across)}`);
    assert.equal(await flashes(), 1, 'the dot flashes once');
    assert.deepEqual(await inTurn2(page), RING, 'a ring round it, in the view');
    await page.evaluate(async () => {
      window.fxFlashes[0].play();
      await window.fxFlashes[0].finished;
    });
    assert.deepEqual(await inTurn2(page), [0, 6, 6, DOT], 'then the dot alone');
    assert.equal(await flashes(), 1);
    assert.ok(across.paragraph > 52, `the dot is below the header: ${JSON.stringify(across)}`);
    assert.ok(Math.abs(across.paragraph - 64) <= 3, `on the paragraph: ${JSON.stringify(across)}`);
  },
);

marker('the dot is only a sign: not clickable, not in a copy, not read out', [], async (page) => {
  const read = () =>
    page.evaluate(() => {
      getSelection().selectAllChildren(document.querySelector('[data-markdown-text-style]'));
      const text = getSelection().toString();
      getSelection().removeAllRanges();
      return text;
    });
  const spoken = () => page.locator('article').first().ariaSnapshot();
  const before = [await read(), await spoken()];
  await save(page, 'The planner', 1, 'Here the');
  const [dot] = await dotted(page, [{ para: 0 }]);
  assert.deepEqual([await read(), await spoken()], before);
  const hit = await page.evaluate((gap) => {
    const p = document.querySelector('[data-markdown-text-style] > p'),
      r = p.getBoundingClientRect();
    return document.elementFromPoint(r.left - gap - 3, r.top + 13) === p;
  }, dot.gap);
  assert.equal(hit, false);
});
