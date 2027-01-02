// The bookmark staleness check (`page.answered` in extension/bookmarks/content.js) in real Chromium over
// the chat of test/helpers/marker-page.mjs: how often it looks through the page, however many bookmarks
// there are, and which of two turns with one key counts.
import assert from 'node:assert/strict';
import { TEXT, bookmark, question } from './helpers/marker-page.mjs';
import { marker } from './helpers/marker-tests.mjs';

/* global document, CSS, PointerEvent, ButterPageReader -- run in the page */

// Has the staleness checked again, as when the pointer reaches the rail, and gives how often the
// check looked through the document for turns and through a turn for its answers.
const recheck = (page) =>
  page.evaluate(async () => {
    const R = ButterPageReader,
      own = { ...R },
      looks = { turns: 0, answers: 0 };
    for (const name of ['turns', 'turnByKey'])
      if (own[name])
        R[name] = (...args) => {
          looks.turns++;
          return own[name](...args);
        };
    R.answersIn = (root) => {
      if (root !== document) looks.answers++;
      return own.answersIn(root);
    };
    const rail = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.rail');
    rail.dispatchEvent(new PointerEvent('pointerenter'));
    await new Promise((r) => setTimeout(r, 300));
    rail.dispatchEvent(new PointerEvent('pointerleave'));
    Object.assign(R, own);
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
