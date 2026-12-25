// How the pill waits for ChatGPT's selection toolbar while text is selected, in real Chromium: the
// page reader (extension/page/reader.js) reads a button's label once, and again only when the page
// changed it, yet the pill (extension/selection/pill.js) shows in the first frame after the toolbar
// does, whichever way ChatGPT reveals it. test/native-toolbar.test.mjs checks the toolbar's box.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ext = (file) => fileURLToPath(new URL(`../extension/${file}`, import.meta.url));
const BUTTONS = 300;

const toolbar = (button = '<button>Ask ChatGPT</button>', attrs = '') =>
  `<div id="bar" ${attrs}>${button}</div>`;
const html = (bar = '') => `<style>
  #bar { position: fixed; left: 100px; top: 200px; background: rgb(48, 48, 48); }
  .gone { display: none; }
  .unseen { visibility: hidden; }
</style>
<p id="answer">Answer text to select.</p>
<div>${'<button>Copy</button><div role="button" aria-label="Open"></div>'.repeat(BUTTONS / 2)}</div>
<div id="slot">${bar}</div>`;

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, window, Event, Element, Document, ResizeObserver, getSelection, requestAnimationFrame, setTimeout -- run in the page */
// A page with `bar` in it, text selected and the pill following ChatGPT's toolbar.
async function selected(bar, run) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  try {
    await page.setContent(html(bar));
    for (const file of ['shared/theme.js', 'page/reader.js', 'selection/pill.js'])
      await page.addScriptTag({ path: ext(file) });
    await page.evaluate(async () => {
      const R = globalThis.ButterPageReader,
        nativeAsk = R.nativeAsk;
      window.looks = 0;
      R.nativeAsk = () => (window.looks++, nativeAsk());
      globalThis.ButterPill.register({
        id: 'bookmark',
        feature: ['rail', 'bookmark'],
        icon: '<svg></svg>',
        label: () => 'Bookmark selection',
        wants: () => true,
        activate() {},
      });
      window.frame = () => new Promise((ok) => requestAnimationFrame(ok));
      window.shown = () =>
        !!document
          .querySelector('chatgpt-butter-pill')
          ?.shadowRoot.querySelector('.pill')
          .hasAttribute('data-on');
      // Read after the frame's callbacks and layout, before its paint.
      const sentinel = document.body.appendChild(document.createElement('i'));
      const shownAtPaint = async () => {
        await window.frame();
        return new Promise((ok) => {
          const end = new ResizeObserver(() => (end.disconnect(), ok(window.shown())));
          end.observe(sentinel);
        });
      };
      // Whether the pill shows at the end of each of the next frames, after `act`, which runs
      // between two frames.
      window.framesAfter = async (act, frames) => {
        await window.frame();
        await new Promise((ok) => setTimeout(ok));
        act();
        const seen = [];
        for (let i = 0; i < frames; i++) seen.push(await shownAtPaint());
        return seen;
      };
      getSelection().selectAllChildren(document.getElementById('answer'));
      while (!window.looks) await window.frame();
      await window.frame();
    });
    return await run(page);
  } finally {
    await page.close();
  }
}

test('a look reads no label and does not walk the page while its buttons stay the same', async () => {
  const r = await selected('', (page) =>
    page.evaluate(async () => {
      const count = { labels: 0, walks: 0 };
      const { getAttribute } = Element.prototype,
        { querySelectorAll } = Document.prototype;
      Element.prototype.getAttribute = function (name) {
        if (name === 'aria-label') count.labels++;
        return getAttribute.call(this, name);
      };
      Document.prototype.querySelectorAll = function (selector) {
        count.walks++;
        return querySelectorAll.call(this, selector);
      };
      const during = async (each) => {
        Object.assign(count, { labels: 0, walks: 0 });
        window.looks = 0;
        for (let i = 0; i < 10; i++) {
          // The pill rests while nothing changes (test/pill-rest.test.mjs); this makes it look.
          window.dispatchEvent(new Event('resize'));
          each?.(i);
          await window.frame();
        }
        return { ...count, looked: window.looks >= 9 };
      };
      const answer = document.getElementById('answer'),
        slot = document.getElementById('slot');
      return {
        still: await during(),
        streaming: await during(() => {
          answer.append(document.createElement('span'));
          answer.lastChild.textContent = ' more';
          answer.lastChild.firstChild.data += ' words';
        }),
        // One new button a frame: one label a frame, not all of them.
        buttons: await during(() => slot.append(document.createElement('button'))),
      };
    }),
  );
  assert.deepEqual(r.still, { labels: 0, walks: 0, looked: true });
  assert.deepEqual(r.streaming, { labels: 0, walks: 0, looked: true });
  assert.deepEqual(r.buttons, { labels: 10, walks: 0, looked: true });
});

// Each way: the toolbar at first, and what ChatGPT then does to show it, as code for the page, where
// `slot` and `bar` are the elements with those ids.
const WAYS = {
  'mounted whole': [
    '',
    `slot.innerHTML = ${JSON.stringify(toolbar('<button>❝ Ask ChatGPT</button>'))}`,
  ],
  'mounted, then its button filled in': [
    toolbar('<button></button>'),
    `bar.firstChild.append('Ask ChatGPT')`,
  ],
  'by its style': [toolbar(undefined, 'style="display: none"'), `bar.removeAttribute('style')`],
  'by its class': [toolbar(undefined, 'class="unseen"'), `bar.className = ''`],
  'by its hidden attribute': [toolbar(undefined, 'hidden'), `bar.hidden = false`],
  'by a stylesheet rule alone': [
    toolbar(undefined, 'class="gone"'),
    `document.styleSheets[0].deleteRule(1)`,
  ],
  'by a new label text': [
    toolbar('<button><span>Ask</span></button>'),
    `bar.querySelector('span').firstChild.data = 'Ask ChatGPT'`,
  ],
  'by a new aria-label': [
    toolbar('<button aria-label="Ask">x</button>'),
    `bar.firstChild.setAttribute('aria-label', '询问 ChatGPT')`,
  ],
  'by its aria-label going': [
    toolbar('<button aria-label="Ask">问问 ChatGPT</button>'),
    `bar.firstChild.removeAttribute('aria-label')`,
  ],
  'by a button role': [
    toolbar('<div>Ask ChatGPT</div>'),
    `bar.firstChild.setAttribute('role', 'button')`,
  ],
};
for (const [name, [start, act]] of Object.entries(WAYS))
  test(`the pill shows in the first frame after the toolbar does: ${name}`, async () => {
    const r = await selected(start, (page) =>
      page.evaluate(
        async (act) => ({
          before: window.shown(),
          after: await window.framesAfter(() => window.eval(act), 2),
        }),
        act,
      ),
    );
    assert.deepEqual(r, { before: false, after: [true, true] });
  });

test('the pill goes in the first frame after the toolbar does, and comes back with a new one', async () => {
  const r = await selected(toolbar(), (page) =>
    page.evaluate(async (html) => {
      const bar = () => document.getElementById('bar'),
        mount = () => (document.getElementById('slot').innerHTML = html),
        out = { start: window.shown() };
      out.removed = await window.framesAfter(() => bar().remove(), 1);
      out.mounted = await window.framesAfter(mount, 1);
      out.hidden = await window.framesAfter(() => (bar().className = 'gone'), 1);
      out.anew = await window.framesAfter(mount, 1);
      return out;
    }, toolbar()),
  );
  assert.deepEqual(r, {
    start: true,
    removed: [false],
    mounted: [true],
    hidden: [false],
    anew: [true],
  });
});

// Each step changes the page and looks at once, before a MutationObserver could have called back.
test('a look right after a change sees it: relabelled, moved, hidden, nested, no longer a button', async () => {
  const r = await selected(toolbar('<button id="a">Ask ChatGPT</button>'), (page) =>
    page.evaluate(() => {
      const R = globalThis.ButterPageReader,
        $ = (id) => document.getElementById(id),
        look = () => R.nativeAsk()?.button.id ?? null,
        out = [];
      const step = (act) => (act(), out.push(look()));
      step(() => {});
      step(() => ($('a').textContent = 'Comment'));
      step(() => ($('a').innerHTML = '<span><b>Ask</b> ChatGPT</span>'));
      const a = $('a');
      step(() => a.remove());
      step(() => $('slot').append(a));
      // Two of them: the first visible one in the page's order.
      step(() => a.insertAdjacentHTML('beforebegin', '<button id="b">Ask ChatGPT</button>'));
      step(() => ($('b').className = 'gone'));
      step(() => a.remove());
      step(() => ($('b').outerHTML = '<p id="c" role="button">Ask ChatGPT</p>'));
      step(() => $('c').removeAttribute('role'));
      step(() => {
        $('c').setAttribute('role', 'button');
        $('c').removeAttribute('role');
      });
      step(() => document.body.replaceChildren(a));
      R.nativeDone();
      a.textContent = 'Comment';
      step(() => {});
      return out;
    }),
  );
  assert.deepEqual(r, ['a', null, 'a', null, 'a', 'b', 'a', null, 'c', null, null, 'a', null]);
});
