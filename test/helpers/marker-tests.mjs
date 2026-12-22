// What the marker's Chromium tests share (test/bookmark-marker-chromium.test.mjs and
// test/bookmark-margin-dot-chromium.test.mjs): `marker` runs a test over the chat of
// marker-page.mjs, `shows` waits for the marks, and `save` bookmarks a selection as the reader does.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { openChat, readMarks } from './marker-page.mjs';

export const LIGHT = 'rgba(251, 224, 122, 0.5)',
  DARK = 'rgba(227, 199, 102, 0.24)';

/* global document, window, getSelection -- run in the page */

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

// Runs `body(page)` over the chat with `rows` stored, in each markup given.
export function marker(name, rows, body, { markups = ['live'] } = {}) {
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
export const BOTH = { markups: ['old', 'live'] };

// Waits until what is marked equals `expected`, or fails with the difference.
export async function shows(page, expected, message) {
  let marks;
  for (let i = 0; i < 40; i++) {
    marks = await readMarks(page);
    if (JSON.stringify(marks) === JSON.stringify(expected)) return;
    await page.waitForTimeout(50);
  }
  assert.deepEqual(marks, expected, message);
}
export const PHRASE = 'reads table statistics gathered';
export const phrase = (colour = LIGHT) => [{ para: 0, text: PHRASE, colour }];

// Selects from `from` in the first answer's first paragraph to the end of `to` in its paragraph `k`,
// and presses the bookmark shortcut.
export const save = (page, from, k, to) =>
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
