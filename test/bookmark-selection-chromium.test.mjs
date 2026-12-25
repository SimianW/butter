// The selection a bookmark is made from (`selection` in extension/bookmarks/content.js), in real
// Chromium over the chat of test/helpers/marker-page.mjs: which paragraphs count, and that a check of
// it asks for the answer a fixed number of times, however many paragraphs are selected.
import assert from 'node:assert/strict';
import { TEXT, answer } from './helpers/marker-page.mjs';
import { BOTH, marker } from './helpers/marker-tests.mjs';

/* global document, window, Element, ButterPageReader, ButterPill, getSelection -- run in the page */

// Selects from the start of paragraph `from` to the end of paragraph `to`, each `[turn, para]`.
const select = (page, from, to) =>
  page.evaluate(
    ([from, to]) => {
      const at = ([turn, para]) =>
        ButterPageReader.paragraphsIn(document.querySelectorAll('article')[turn])[para];
      const r = document.createRange();
      r.setStart(at(from), 0);
      r.setEnd(at(to), at(to).childNodes.length);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
    },
    [from, to],
  );

// Puts every answer in ChatGPT's Dil markup: the answer root nested in the markdown root.
const nest = (page) =>
  page.evaluate(() => {
    for (const root of document.querySelectorAll('[data-markdown-text-style]'))
      root.innerHTML = `<div><div></div><div><div class="DilResponseRoot-x">${root.innerHTML}</div></div></div>`;
  });

// Presses the bookmark shortcut; the bookmarks stored a moment later.
const saved = async (page) => {
  await page.evaluate(() => window.fxCommand('bookmark'));
  await page.waitForTimeout(200);
  return page.evaluate(() =>
    [...window.fxStore.values()].map(({ para, excerpt, spans }) => ({ para, excerpt, spans })),
  );
};

// `:has()` in the answer selector can walk the whole answer each time it is matched.
marker(
  'a check of the selection matches the answer selector as often for 11 paragraphs as for 2',
  [],
  async (page) => {
    const matched = async (to) => {
      await select(page, [0, 0], [0, to]);
      return page.evaluate(() => {
        const own = Element.prototype.closest;
        let n = 0;
        Element.prototype.closest = function (selector) {
          if (selector.includes(':has(')) n++;
          return own.call(this, selector);
        };
        ButterPill.update();
        Element.prototype.closest = own;
        return n;
      });
    };
    const two = await matched(1);
    assert.ok(two > 0, 'the check looks for the answer');
    assert.equal(await matched(TEXT.length - 1), two);
  },
  BOTH,
);

for (const dil of [false, true]) {
  const kind = dil ? 'nested Dil root' : 'direct markdown';
  marker(
    `of a selection across answers only the first one's paragraphs count, ${kind}`,
    [],
    async (page) => {
      if (dil) await nest(page);
      await select(page, [0, 9], [1, 3]); // from the list's second item into the next answer
      assert.deepEqual(await saved(page), [
        { para: 9, excerpt: `${TEXT[9]} ${TEXT[10]}`, spans: true },
      ]);
    },
  );
  marker(
    `a selection in an answer without a message id saves nothing, ${kind}`,
    [],
    async (page) => {
      if (dil) await nest(page);
      await page.evaluate(
        (id) =>
          document
            .querySelector(`[data-chatgpt-selection-message-id="${id}"]`)
            .removeAttribute('data-chatgpt-selection-message-id'),
        answer(0),
      );
      await select(page, [0, 0], [1, 3]);
      assert.deepEqual(await saved(page), []);
    },
  );
}
