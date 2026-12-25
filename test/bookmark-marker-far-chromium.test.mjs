// Which bookmarked text the marker (extension/bookmarks/marker.js) keeps in its CSS custom highlight,
// in real Chromium over the page of test/helpers/marker-page.mjs. Chrome goes through all the text a
// highlight holds in every frame that changes the page, so what is far from the view (4,000 px, what
// Chrome paints ahead of a scroll) is left out, and must be back before the reader sees it.
import assert from 'node:assert/strict';
import { bookmark, question, turnHtml } from './helpers/marker-page.mjs';
import { LIGHT, PHRASE, marker, phrase, shows } from './helpers/marker-tests.mjs';

/* global document, window, CSS, StaticRange, WeakRef, ResizeObserver, requestAnimationFrame -- run in the page */

// Puts the second answer 9,000 px below the first and the view at the end. Returns once what the
// highlight holds has settled.
const apart = async (page) => {
  await page.evaluate(() => {
    const gap = document.createElement('div');
    gap.style.height = '9000px';
    document.querySelector('article').after(gap);
    document.querySelector('.thread-scroll-container').scrollTop = 1e6;
  });
  await page.waitForTimeout(400);
};
// The text the highlight holds, in the page or not.
const held = (page) =>
  page.evaluate(() =>
    [...CSS.highlights.values()].flatMap(window.fxRanges).map(String).sort().join(' | '),
  );

marker(
  'no text of an answer far out of view is held, and it is back before the answer comes into view',
  [bookmark(0, PHRASE), bookmark(2), bookmark(5, 'orders;')],
  async (page) => {
    await shows(page, [
      ...phrase(),
      { para: 2, text: 'SELECT *FROM ordersLIMIT 1;', colour: LIGHT },
      { para: 5, text: 'orders;', colour: LIGHT },
    ]);
    const all = await held(page);
    await apart(page);
    assert.equal(await held(page), '');
    // Up again, 300 px a frame: how far above the view the answer is when its text is first held.
    const at = await page.evaluate(async () => {
      const sc = document.querySelector('.thread-scroll-container'),
        turn = document.querySelector('article');
      while (![...CSS.highlights.values()].some((h) => h.size) && sc.scrollTop) {
        sc.scrollTop -= 300;
        await new Promise(requestAnimationFrame);
      }
      return -turn.getBoundingClientRect().bottom;
    });
    assert.ok(at > 2500 && at < 4500, `held from ${at} px above the view`);
    // All of it once its first paragraph is that near, still well out of view.
    const out = await page.evaluate(() => {
      document.querySelector('.thread-scroll-container').scrollTop -= 1200;
      return -document.querySelector('article').getBoundingClientRect().bottom;
    });
    await page.waitForTimeout(100);
    assert.ok(out > 1000, `${out} px above the view`);
    assert.equal(await held(page), all);
  },
);

marker(
  'a leap to a far answer in one frame is painted with its fill, and so is paper',
  [bookmark(0, PHRASE)],
  async (page) => {
    await shows(page, phrase());
    await apart(page);
    assert.equal(await held(page), '');
    await page.evaluate(() => {
      window.addEventListener('beforeprint', () => {
        window.fxPrinted = [...CSS.highlights.values()].flatMap(window.fxRanges).join('');
      });
    });
    await page.pdf();
    assert.equal(await page.evaluate(() => window.fxPrinted), PHRASE);
    await page.waitForTimeout(400);
    assert.equal(await held(page), '', 'after printing');
    const painted = await page.evaluate(async () => {
      const sc = document.querySelector('.thread-scroll-container'),
        box = document.body.appendChild(document.createElement('div')),
        text = [];
      // Called after a frame's layout, just before it is painted.
      const seen = new Promise((r) => {
        new ResizeObserver(() => {
          if (sc.scrollTop) return;
          text.push([...CSS.highlights.values()].flatMap(window.fxRanges).join(''));
          r();
        }).observe(box);
      });
      await new Promise((r) => setTimeout(r, 100));
      sc.scrollTop = 0; // in a task, as the reader's own scroll reaches the page before a frame
      requestAnimationFrame(() => (box.style.height = '9px'));
      await seen;
      return text;
    });
    assert.deepEqual(painted, [PHRASE]);
  },
);

marker(
  'far text rewritten in place is not filled with other words when it comes back',
  [bookmark(4, 'Stale statistics')],
  async (page) => {
    await shows(page, [{ para: 4, text: 'Stale statistics', colour: LIGHT }]);
    await apart(page);
    const frames = await page.evaluate(async () => {
      const said = new Set();
      document.querySelectorAll('[data-markdown-text-style] > p')[2].firstChild.data =
        'This paragraph says something else.';
      document.querySelector('.thread-scroll-container').scrollTop = 0;
      for (let i = 0; i < 30; i++) {
        await new Promise(requestAnimationFrame);
        said.add([...CSS.highlights.values()].flatMap(window.fxRanges).join(''));
      }
      return [...said];
    });
    assert.deepEqual(frames, ['']);
  },
);

// The marker alone, with groups of this test's: the bookmark session holds the answers it last read.
marker(
  'the marker lets go of a paragraph ChatGPT unmounts, near the view or far from it',
  [],
  async (page) => {
    await page.evaluate(
      (keys) => {
        const marks = (turn) => {
          const p = turn.querySelector('[data-markdown-text-style] > p'),
            n = p.firstChild;
          return {
            ranges: [
              new StaticRange({ startContainer: n, startOffset: 0, endContainer: n, endOffset: 9 }),
            ],
            elements: new Set([p]),
          };
        };
        const group = { bookmarks: [{ key: 'b' }], marker: marks };
        window.ButterBookmarkMarker.show(new Map(keys.map((key) => [key, group])));
      },
      [question(0), question(1)],
    );
    await apart(page);
    assert.equal(await held(page), 'The plann');
    // The turn without bookmarks mounts again: the rail lets go of its own turns then, and the marker
    // has nothing to draw.
    await page.evaluate(
      (html) => {
        const turns = [...document.querySelectorAll('article')];
        window.fxGone = turns
          .slice(0, 2)
          .map((t) => new WeakRef(t.querySelector('[data-butter-marker]')));
        turns[0].remove();
        turns[1].remove();
        turns[2].outerHTML = html;
      },
      turnHtml(2, true),
    );
    const cdp = await page.context().newCDPSession(page);
    let left;
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(100);
      await cdp.send('HeapProfiler.collectGarbage');
      left = await page.evaluate(() => window.fxGone.filter((r) => r.deref()).length);
      if (!left) break;
    }
    assert.equal(left, 0);
  },
);
