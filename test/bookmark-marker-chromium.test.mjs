// The marker (extension/bookmarks/marker.js, marker.css), in real Chromium: a bookmark's text keeps
// a butter fill while the bookmark exists. The page (test/helpers/marker-page.mjs) runs every
// isolated-world content script over a small chat, and each test acts as the reader or ChatGPT
// would, then reads what is painted.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {
  TEXT,
  bookmark,
  openChat,
  pixel,
  question,
  readMarks,
  turnHtml,
} from './helpers/marker-page.mjs';

const LIGHT = 'rgba(251, 224, 122, 0.5)',
  DARK = 'rgba(227, 199, 102, 0.24)';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, window, CSS, getSelection, requestAnimationFrame, MessageChannel -- run in the page */

// Runs `body(page)` over the chat with `rows` stored, in each markup given.
function marker(name, rows, body, { markups = ['live'] } = {}) {
  for (const markup of markups)
    test(`${name} (${markup} markup)`, async () => {
      const { page, errors } = await openChat(browser, { live: markup === 'live', rows });
      try {
        await body(page, markup === 'live');
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    });
}
const BOTH = { markups: ['old', 'live'] };

// Waits until what is marked equals `expected`, or fails with the difference.
async function shows(page, expected, message) {
  let marks;
  for (let i = 0; i < 40; i++) {
    marks = await readMarks(page);
    if (JSON.stringify(marks) === JSON.stringify(expected)) return;
    await page.waitForTimeout(50);
  }
  assert.deepEqual(marks, expected, message);
}
const PHRASE = 'reads table statistics gathered';
const phrase = (colour = LIGHT) => [{ para: 0, text: PHRASE, colour }];

marker(
  'exactly the bookmarked text is marked, across elements',
  [bookmark(0, PHRASE), bookmark(4, undefined, 1)],
  (page) => shows(page, [...phrase(), { turn: 1, para: 4, text: TEXT[4], colour: LIGHT }]),
  BOTH,
);

// A `::highlight()` rule on every element made styling a whole page about 50 % slower (2026-12-21).
marker(
  'only a paragraph with a marker has a style for it, so the rest of the page costs nothing',
  [bookmark(0, PHRASE)],
  async (page) => {
    await shows(page, phrase());
    const styled = await page.evaluate(
      () =>
        [...document.querySelectorAll('html, body, [data-markdown-text-style] > *')].filter((el) =>
          [...CSS.highlights.keys()].some(
            (name) =>
              window.getComputedStyle(el, `::highlight(${name})`).backgroundColor !==
              'rgba(0, 0, 0, 0)',
          ),
        ).length,
    );
    assert.equal(styled, 1);
  },
);

marker(
  'a formula partly in the range is filled whole, its glyphs not marked one by one',
  [bookmark(1, 'cost is c=a')],
  (page) =>
    shows(page, [
      { para: 1, text: 'cost is ', colour: LIGHT },
      { para: 1, formula: 'c=a+b', colour: LIGHT },
    ]),
);

marker(
  'of a code block only the code is marked, not its label, button, box or indentation',
  [bookmark(2), bookmark(5)],
  (page) =>
    shows(page, [
      { para: 2, text: 'SELECT *FROM ordersLIMIT 1;', colour: LIGHT },
      { para: 5, text: 'VACUUMorders;ANALYZE;', colour: LIGHT },
    ]),
  BOTH,
);

marker(
  'a bookmark on part of the code marks that part',
  [bookmark(2, 'orders  \n\n  LIMIT')],
  (page) => shows(page, [{ para: 2, text: 'ordersLIMIT', colour: LIGHT }]),
);

// ChatGPT's widget for long code keeps only the lines near the view in the page: scrolling in it
// takes lines out at one end and adds them at the other, so a place in its text is another line's.
const scrollCode = (page, { drop = 0, add = [] }) =>
  page.evaluate(
    ([drop, add]) => {
      const code = document.querySelector('.cm-content');
      for (let i = 0; i < drop; i++) code.firstChild.remove();
      for (const text of add) {
        const line = document.createElement('div');
        line.className = 'cm-line';
        line.textContent = text;
        code.append(line);
      }
    },
    [drop, add],
  );

marker(
  'in long code the saved lines stay marked as it scrolls, never the lines that take their place',
  [bookmark(5, 'orders;')],
  async (page) => {
    const saved = [{ para: 5, text: 'orders;', colour: LIGHT }];
    await shows(page, saved);
    await scrollCode(page, { drop: 1, add: ['COMMIT;', 'REINDEX TABLE orders_archive;'] });
    await page.waitForTimeout(400);
    await shows(page, saved, 'one line up');
    await scrollCode(page, { drop: 1 });
    await page.waitForTimeout(400);
    await shows(page, [], 'scrolled out of the page');
  },
);

marker(
  'a bookmark on a whole long code block marks every line it shows as it scrolls',
  [{ ...bookmark(5), line: 'sql'.length }], // its first rendered line, as a save stores it
  async (page) => {
    await scrollCode(page, { drop: 2, add: ['  COMMIT;', 'REINDEX TABLE orders_archive;'] });
    await shows(page, [
      { para: 5, text: 'ANALYZE;COMMIT;REINDEX TABLE orders_archive;', colour: LIGHT },
    ]);
  },
);

marker(
  "of a table only its cells' text and formulas are marked",
  [bookmark(3)],
  (page) =>
    shows(page, [
      { para: 3, text: 'pending1204', colour: LIGHT },
      { para: 3, formula: 'O(n)', colour: LIGHT },
    ]),
  BOTH,
);

marker('saving marks the text; × clears it and Undo brings it back', [], async (page) => {
  const rail = page.locator('chatgpt-butter-nav');
  await shows(page, []);
  await page.evaluate(() => {
    const node = document.querySelector('[data-markdown-text-style] b').firstChild;
    getSelection().setBaseAndExtent(node, 0, node, node.data.length);
    window.fxCommand('bookmark');
  });
  const saved = [{ para: 0, text: 'table statistics', colour: LIGHT }];
  await shows(page, saved, 'on save');
  await page.evaluate(() => getSelection().removeAllRanges());
  await rail.locator('.tick').first().hover();
  await rail.locator('.bmc .it').first().hover();
  await rail.locator('.bmc .x').first().click();
  await shows(page, [], 'on remove');
  await page.locator('chatgpt-butter-bookmark-notice [data-notice="undo"]').click();
  await shows(page, saved, 'on Undo');
});

// Selects from `from` in the first answer's first paragraph to the end of `to` in its paragraph `k`,
// and presses the bookmark shortcut.
const save = (page, from, k, to) =>
  page.evaluate(
    ([from, k, to]) => {
      const paras = document.querySelectorAll('[data-markdown-text-style] > *'),
        find = (p, text) => {
          const walk = document.createTreeWalker(p, window.NodeFilter.SHOW_TEXT);
          while (walk.nextNode())
            if (walk.currentNode.data.includes(text))
              return [walk.currentNode, walk.currentNode.data.indexOf(text)];
        };
      const [start, at] = find(paras[0], from),
        [end, last] = find(paras[k], to);
      getSelection().setBaseAndExtent(start, at, end, last + to.length);
      window.fxCommand('bookmark');
      getSelection().removeAllRanges();
    },
    [from, k, to],
  );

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
  'nothing is marked while Butter, the rail or Bookmarks is off, nor after Clear',
  [bookmark(0, PHRASE), bookmark(1), bookmark(3, '1204')],
  async (page) => {
    const settings = (butter) => page.evaluate((s) => window.fxSettings(s), butter);
    const marked = [
      ...phrase(),
      { para: 1, text: 'Here the cost is  per page.', colour: LIGHT },
      { para: 1, formula: 'c=a+b', colour: LIGHT },
      { para: 3, text: '1204', colour: LIGHT },
    ];
    await shows(page, marked);
    for (const off of [
      { enabled: false },
      { opts: { rail: false } },
      { opts: { bookmark: false } },
    ]) {
      await settings(off);
      await shows(page, [], `off: ${JSON.stringify(off)}`);
      await settings({});
      await shows(page, marked, `on again after ${JSON.stringify(off)}`);
    }
    await page.evaluate(() => window.fxClear());
    await shows(page, [], 'after Clear');
  },
);

marker(
  'a stale bookmark is not marked, and is marked again when its text comes back',
  [bookmark(4)],
  async (page) => {
    const say = (text) =>
      page.evaluate((text) => {
        document.querySelectorAll('[data-markdown-text-style] > p')[2].textContent = text;
      }, text);
    const marked = [{ para: 4, text: TEXT[4], colour: LIGHT }];
    await shows(page, marked);
    await say('This paragraph says something else.');
    await page.waitForTimeout(400); // replacing the text empties the fill at once, before any draw
    await shows(page, []);
    await say(TEXT[4]);
    await shows(page, marked);
  },
);

marker(
  'an answer mounted again is marked in the frame it is first painted',
  [bookmark(0, PHRASE)],
  async (page, live) => {
    await shows(page, phrase());
    const back = await page.evaluate(
      async ([key, html]) => {
        const old = document.querySelector(`[data-turn-key="${key}"]`),
          hole = document.createElement('div');
        old.replaceWith(hole);
        await new Promise((r) => setTimeout(r, 300));
        const painted = new Promise((r) =>
          requestAnimationFrame(() => {
            // Runs after this frame's callbacks, once it has been drawn.
            const { port1, port2 } = new MessageChannel();
            port1.onmessage = () =>
              r([...CSS.highlights.values()].flatMap((h) => [...h].map(String)).join(''));
            port2.postMessage(null);
          }),
        );
        hole.outerHTML = html;
        return painted;
      },
      [question(0), turnHtml(0, live)],
    );
    assert.equal(back, PHRASE);
    await shows(page, phrase());
  },
  BOTH,
);

marker(
  'the whole chat mounted again in a new scroller is marked again',
  [bookmark(0, PHRASE), bookmark(1, 'c=a+b')],
  async (page) => {
    const marked = [...phrase(), { para: 1, formula: 'c=a+b', colour: LIGHT }];
    await shows(page, marked);
    await page.evaluate(() => {
      const old = document.querySelector('.thread-scroll-container'),
        html = old.innerHTML.replace(/ data-butter-[a-z]+="[^"]*"/g, '');
      const next = old.cloneNode(false);
      old.remove();
      next.innerHTML = html;
      document.body.append(next);
    });
    await shows(page, marked);
  },
);

marker(
  'the fill follows a theme switch without a reload',
  [bookmark(0, PHRASE), bookmark(1, 'c=a+b')],
  async (page) => {
    const all = (colour) => [...phrase(colour), { para: 1, formula: 'c=a+b', colour }];
    const theme = (name) =>
      page.evaluate((name) => document.documentElement.setAttribute('data-theme', name), name);
    await shows(page, all(LIGHT));
    await theme('dark');
    await shows(page, all(DARK));
    await theme('light');
    await shows(page, all(LIGHT));
    // ChatGPT's theme "System": nothing on <html> says which, the OS does.
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
    await page.waitForTimeout(100); // drawn for that change before the OS's own
    await page.emulateMedia({ colorScheme: 'dark' });
    await shows(page, all(DARK), 'the OS turned dark');
  },
);

marker(
  'text under two bookmarks is no darker than text under one',
  [bookmark(0, 'planner reads table'), bookmark(0, 'reads table statistics')],
  async (page) => {
    await shows(page, [{ para: 0, text: 'planner reads table statistics', colour: LIGHT }]);
    // The middle of the space after `word`, where only the fill is drawn.
    const after = (word) =>
      page.evaluate((word) => {
        const p = document.querySelector('[data-markdown-text-style] > p'),
          r = document.createRange();
        const node = [...p.childNodes]
          .map((n) => (n.nodeType === 3 ? n : n.firstChild))
          .find((n) => n.data.includes(`${word} `));
        const at = node.data.indexOf(`${word} `) + word.length;
        r.setStart(node, at);
        r.setEnd(node, at + 1);
        const q = r.getBoundingClientRect();
        return { x: q.left + q.width / 2 - 0.5, y: q.top + q.height / 2 };
      }, word);
    const one = await pixel(page, await after('planner')),
      two = await pixel(page, await after('reads')),
      none = await pixel(page, await after('The'));
    assert.deepEqual(none, [255, 255, 255]);
    // rgb(251 224 122 / .5) over white, within a rounding step.
    [253, 240, 189].forEach((v, i) => assert.ok(Math.abs(one[i] - v) <= 1, `${one}`));
    assert.deepEqual(two, one);
  },
);

marker(
  'only a change in a bookmarked answer draws the marker again, at most every 250 ms',
  [bookmark(0, PHRASE)],
  async (page) => {
    await shows(page, phrase());
    await page.waitForTimeout(400);
    // Changes the page on every frame for a second; how many times the painted highlight changed.
    const draws = (selector) =>
      page.evaluate(async (selector) => {
        const now = () => [...CSS.highlights.values()][0],
          box = document.querySelectorAll(selector)[0];
        let last = now(),
          count = 0;
        const note = () => {
          if (now() !== last) count++;
          last = now();
        };
        for (const start = performance.now(); performance.now() - start < 1000; ) {
          box.append(document.createElement('i'), 'more ');
          await new Promise(requestAnimationFrame);
          note();
        }
        await new Promise((r) => setTimeout(r, 400));
        note();
        return count;
      }, selector);
    assert.equal(await draws('article:last-child [data-markdown-text-style] > p'), 0);
    assert.equal(await draws('body'), 0);
    const own = await draws('article [data-markdown-text-style] > p:last-of-type');
    assert.ok(own >= 2 && own <= 5, `${own} draws in a second of streaming`);
    await shows(page, phrase());
  },
);
