// The marker (extension/bookmarks/marker.js, marker.css), in real Chromium: a bookmark's text keeps
// a butter fill while the bookmark exists. The page (test/helpers/marker-page.mjs) runs every
// isolated-world content script over a small chat, and each test acts as the reader or ChatGPT
// would, then reads what is painted.
import assert from 'node:assert/strict';
import { TEXT, bookmark, pixel, question, turnHtml } from './helpers/marker-page.mjs';
import { BOTH, DARK, LIGHT, PHRASE, marker, phrase, shows } from './helpers/marker-tests.mjs';

/* global document, window, CSS, getSelection, requestAnimationFrame, MessageChannel, PointerEvent -- run in the page */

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

marker(
  'a staleness check reads each bookmarked paragraph once and no other',
  [0, 4, 4, 9].map((para, i) => ({ ...bookmark(para), start: i })),
  async (page) => {
    await page.waitForFunction(() => CSS.highlights.size);
    await page.waitForTimeout(400);
    // The paragraphs whose text is read when the pointer reaches the rail.
    const read = await page.evaluate(async () => {
      const own = document.createTreeWalker,
        read = [];
      document.createTreeWalker = function (root, ...rest) {
        read.push(root.textContent);
        return own.call(this, root, ...rest);
      };
      document
        .querySelector('chatgpt-butter-nav')
        .dispatchEvent(new PointerEvent('pointerover', { bubbles: true, composed: true }));
      await new Promise((r) => setTimeout(r, 300));
      delete document.createTreeWalker;
      return read;
    });
    assert.deepEqual(read, [TEXT[0], TEXT[4], TEXT[9]]);
  },
);

// Has the staleness checked again, as when the pointer reaches the rail, and gives how often the
// check looked through the document for turns and through a turn for its answers.
const recheck = (page) =>
  page.evaluate(async () => {
    const looks = { turns: 0, answers: 0 },
      own = window.Element.prototype.querySelectorAll;
    document.querySelectorAll = function (selector) {
      if (selector === '[data-turn-key]') looks.turns++;
      return window.Document.prototype.querySelectorAll.call(this, selector);
    };
    window.Element.prototype.querySelectorAll = function (selector) {
      if (this.localName === 'article') looks.answers++;
      return own.call(this, selector);
    };
    document
      .querySelector('chatgpt-butter-nav')
      .dispatchEvent(new PointerEvent('pointerover', { bubbles: true, composed: true }));
    await new Promise((r) => setTimeout(r, 300));
    delete document.querySelectorAll;
    window.Element.prototype.querySelectorAll = own;
    return looks;
  });
const staleDots = (page) =>
  page.evaluate(
    () =>
      document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.bdot.stale')
        .length,
  );

marker(
  "a staleness check looks for the turns once, and for a turn's answers once, for all bookmarks",
  [0, 1, 2].flatMap((turn) => [0, 4, 6, 9].map((para) => bookmark(para, TEXT[para], turn))),
  async (page) => {
    await page.waitForFunction(() => CSS.highlights.size);
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const [, second, third] = document.querySelectorAll('article');
      second.remove();
      third.querySelector('[data-chatgpt-selection-message-id]').dataset.chatgptSelectionMessageId =
        'regenerated';
    });
    // The first turn's bookmarks are read from its answer; the other eight ask for their turn.
    await recheck(page);
    assert.equal(await staleDots(page), 1, "the regenerated answer's bookmarks went stale");
    // That check changed a dot, so the marker drew again and looked too; the next one is only a check.
    assert.deepEqual(await recheck(page), { turns: 1, answers: 1 });
  },
);

marker(
  'a bookmark goes stale only when the first turn of its question holds another answer',
  [bookmark(0, TEXT[0], 1)],
  async (page) => {
    await page.waitForFunction(() => CSS.highlights.size);
    await page.waitForTimeout(400);
    // Puts these turns in place of the question's own, in this order; true holds another answer.
    const turns = async (...held) => {
      await page.evaluate(
        ([key, held]) => {
          document.querySelectorAll(`[data-turn-key="${key}"]`).forEach((turn) => turn.remove());
          document
            .querySelector('article')
            .insertAdjacentHTML(
              'afterend',
              held
                .map(
                  (answer) =>
                    `<article data-turn-key="${key}">${answer ? '<div data-chatgpt-selection-message-id="other"><div data-markdown-text-style="assistant-message"><p>Other.</p></div></div>' : ''}</article>`,
                )
                .join(''),
            );
        },
        [question(1), held],
      );
      await recheck(page);
      return staleDots(page);
    };
    assert.equal(await turns(), 0, 'not mounted');
    assert.equal(await turns(false), 0, 'mounted without an answer');
    assert.equal(await turns(false, true), 0, 'mounted twice, the first without an answer');
    assert.equal(await turns(true, false), 1, 'mounted twice, the first with another answer');
  },
);
