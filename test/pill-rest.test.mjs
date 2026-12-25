// The selection pill (extension/selection/pill.js) at rest, in real Chromium: while text stays selected
// and nothing changes it asks for no animation frame, and once ChatGPT's toolbar shows, moves, changes
// its look or goes, the pill is drawn with it in every frame Chrome paints.
// test/native-toolbar-watch.test.mjs checks what one look reads.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ext = (file) => fileURLToPath(new URL(`../extension/${file}`, import.meta.url));
const ORIGIN = 'https://pill.test';
const BAR = '<div id="bar"><button>Ask ChatGPT</button></div>';
const html = (bar) => `<!doctype html><html class="light"><style>
  body { margin: 0; }
  #scroller { height: 300px; overflow-y: scroll; }
  #place { position: absolute; left: 100px; top: 200px; }
  #scroller #place { position: relative; }
  #bar { width: 120px; height: 30px; background: rgb(48, 48, 48); }
  .dark #bar { background: rgb(90, 90, 90); }
  @media (prefers-color-scheme: dark) { #bar { border-radius: 9px; } }
  #bar button { all: unset; height: 30px; }
  .gone { display: none; }
  .unseen { visibility: hidden; }
  .slow { transition: margin-left 0.2s linear; }
  .far { margin-left: 80px; }
  @keyframes slide { from { margin-left: 0; } to { margin-left: 90px; } }
  .slide { animation: slide 0.2s linear forwards; }
  #hover { position: absolute; left: 0; top: 400px; width: 50px; height: 50px; }
  #hover:hover ~ #place, #hover:focus ~ #place { left: 160px; }
</style>
<div id="hover" tabindex="0"></div>
<div id="place">${bar}</div>
<div id="scroller"><p id="answer">Answer text to select.</p><div style="height: 2000px"></div></div>
</html>`;

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, window, history, getSelection, setTimeout, ResizeObserver, performance, getComputedStyle -- run in the page */
// A page with `bar` in it, its answer selected, and the pill at rest.
async function atRest(bar, run) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  try {
    await page.route('**/*', (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === '/late.css')
        return route.fulfill({ contentType: 'text/css', body: '#place { left: 170px; }' });
      if (pathname === '/late.svg')
        return route.fulfill({
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"/>',
        });
      return route.fulfill({ contentType: 'text/html', body: html(bar) });
    });
    await page.goto(`${ORIGIN}/c/1`);
    await page.evaluate(() => {
      const raf = window.requestAnimationFrame;
      window.asked = 0; // frames Butter asks for
      window.requestAnimationFrame = (fn) => (window.asked++, raf.call(window, fn));
      window.raf = (fn) => raf.call(window, fn);
    });
    for (const file of ['shared/theme.js', 'page/reader.js', 'selection/pill.js'])
      await page.addScriptTag({ path: ext(file) });
    await page.evaluate(async () => {
      globalThis.ButterPill.register({
        id: 'bookmark',
        feature: ['rail', 'bookmark'],
        icon: '<svg></svg>',
        label: () => 'Bookmark selection',
        wants: () => true,
        activate() {},
      });
      // Reads `read()` at the end of the next frame: after its callbacks and layout and the pill's
      // own ResizeObserver, which is older, and before its paint.
      const sentinel = document.body.appendChild(document.createElement('i'));
      window.atPaint = (read) =>
        new Promise((ok) =>
          window.raf(() => {
            const end = new ResizeObserver(() => (end.disconnect(), ok(read())));
            end.observe(sentinel);
          }),
        );
      const style = (el) => {
        const { backgroundColor, borderRadius, color } = getComputedStyle(el);
        return `${backgroundColor} ${borderRadius} ${color}`;
      };
      // Where and how the toolbar, or the pill as if it were the toolbar, is drawn; '' when it is not.
      window.toolbar = () => {
        const bar = document.getElementById('bar'),
          ask = bar?.querySelector('button, [role="button"]');
        if (!/^(❝ )?(Ask|询问) ChatGPT$/.test(ask?.getAttribute('aria-label') || ask?.textContent))
          return '';
        if (!ask.getClientRects().length || getComputedStyle(ask).visibility === 'hidden')
          return '';
        const r = bar.getBoundingClientRect();
        return `${r.right.toFixed(2)} ${r.top.toFixed(2)} ${style(bar)}`;
      };
      window.pill = () => {
        const p = document
          .querySelector('chatgpt-butter-pill')
          ?.shadowRoot.querySelector('.pill[data-on]');
        if (!p) return '';
        const r = p.getBoundingClientRect();
        return `${(r.left - 4).toFixed(2)} ${r.top.toFixed(2)} ${style(p)}`;
      };
      // Records every painted frame for `ms`, its first before this resolves; `frames` is what it saw.
      window.record = async (ms) => {
        const read = () => [window.toolbar(), window.pill()],
          seen = [await window.atPaint(read)],
          until = performance.now() + ms;
        window.frames = (async () => {
          while (performance.now() < until) seen.push(await window.atPaint(read));
          return seen;
        })();
      };
      getSelection().selectAllChildren(document.getElementById('answer'));
      await new Promise((ok) => setTimeout(ok, 450));
    });
    return await run(page);
  } finally {
    await page.close();
  }
}

describe('the pill at rest', { concurrency: 4 }, () => {
  for (const [name, bar] of [
    ['without a toolbar', ''],
    ['with a hidden toolbar', BAR.replace('id="bar"', 'id="bar" class="gone"')],
    ['with the toolbar shown', BAR],
  ])
    test(`a selection that stays asks for no animation frame: ${name}`, async () => {
      const r = await atRest(bar, (page) =>
        page.evaluate(async () => {
          window.asked = 0;
          await new Promise((ok) => setTimeout(ok, 1000));
          return { asked: window.asked, same: window.toolbar() === window.pill() };
        }),
      );
      assert.deepEqual(r, { asked: 0, same: true });
    });

  // Each way: the toolbar at first, and what then happens, as code for the page (`place` and `bar` are
  // the elements with those ids) or as a function of Playwright's page.
  const hidden = (attrs) => BAR.replace('id="bar"', `id="bar" ${attrs}`);
  const holding = (button) => BAR.replace('<button>Ask ChatGPT</button>', button);
  const rule = (find) =>
    `const s = document.styleSheets[0]; s.deleteRule([...s.cssRules].findIndex((r) => r.selectorText === '${find}'))`;
  const WAYS = {
    'shown: mounted whole': ['', `place.innerHTML = ${JSON.stringify(BAR)}`],
    'shown: mounted, then its button filled in': [
      holding('<button></button>'),
      `bar.firstChild.append('Ask ChatGPT')`,
    ],
    'shown: by its style': [hidden('style="display: none"'), `bar.removeAttribute('style')`],
    'shown: by its class': [hidden('class="unseen"'), `bar.className = ''`],
    'shown: by its hidden attribute': [hidden('hidden'), `bar.hidden = false`],
    'shown: by a stylesheet rule alone': [hidden('class="gone"'), rule('.gone')],
    'shown: by a new label text': [
      holding('<button><span>Ask</span></button>'),
      `bar.querySelector('span').firstChild.data = 'Ask ChatGPT'`,
    ],
    'shown: by a new aria-label': [
      holding('<button aria-label="Ask">x</button>'),
      `bar.firstChild.setAttribute('aria-label', '询问 ChatGPT')`,
    ],
    'shown: by its aria-label going': [
      holding('<button aria-label="Ask">Ask ChatGPT</button>'),
      `bar.firstChild.removeAttribute('aria-label')`,
    ],
    'shown: by a button role': [
      holding('<div>Ask ChatGPT</div>'),
      `bar.firstChild.setAttribute('role', 'button')`,
    ],
    'hidden: by its class': [BAR, `bar.className = 'gone'`],
    'hidden: by a new label': [BAR, `bar.firstChild.textContent = 'Comment'`],
    'hidden: by a stylesheet rule alone': [
      BAR,
      `document.styleSheets[0].insertRule('#bar { display: none; }')`,
    ],
    'hidden: removed': [BAR, `bar.remove()`],
    'moved: by its style': [BAR, `place.style.top = '260px'`],
    'moved: by a scroller': [
      BAR,
      `scroller.append(place); setTimeout(() => (scroller.scrollTop = 40), 100)`,
    ],
    'moved: by a transition': [hidden('class="slow"'), `bar.classList.add('far')`],
    'moved: by an animation around it': [BAR, `place.className = 'slide'`],
    'moved: by the window’s size': [
      BAR,
      async (page) => {
        await page.evaluate(() => (window.place.style.left = '50%'));
        await page.setViewportSize({ width: 800, height: 600 });
      },
    ],
    'recoloured: by the page’s theme': [BAR, `document.documentElement.className = 'dark'`],
  };
  // What no event of the pill's tells: its timer sees it, most often a frame late. Timer and frames can
  // race, so a few are allowed here, far fewer than the 15 its full look every 250 ms would take.
  const insert = (css) => `document.styleSheets[0].insertRule(${JSON.stringify(css)}, 0)`;
  const FEW = 4;
  const QUIET = {
    'moved: by a hover elsewhere': [BAR, (page) => page.mouse.move(20, 420)],
    'moved: by a focus elsewhere': [BAR, (page) => page.keyboard.press('Tab')],
    'moved: by a stylesheet that loads': [
      BAR,
      `document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/late.css' }))`,
    ],
    'moved: by an image that loads': [
      BAR,
      `place.prepend(Object.assign(new Image(), { src: '/late.svg' }))`,
    ],
    'recoloured: by the system’s theme': [
      BAR,
      (page) => page.emulateMedia({ colorScheme: 'dark' }),
    ],
    'moved: by a stylesheet rule alone': [BAR, insert('#place { top: 240px !important; }')],
    'moved: by a script’s animation': [
      BAR,
      `place.animate({ marginLeft: ['0px', '90px'] }, { duration: 200, fill: 'forwards' })`,
    ],
    'shown: by a stylesheet’s visibility alone': [hidden('class="unseen"'), rule('.unseen')],
    'hidden: by a stylesheet’s visibility alone': [
      BAR,
      insert('#bar { visibility: hidden !important; }'),
    ],
    'recoloured: its label alone, by a stylesheet rule alone': [
      BAR,
      insert('#bar { color: rgb(9, 9, 200) !important; }'),
    ],
    'recoloured: by a stylesheet rule alone': [
      BAR,
      insert('#bar { background: rgb(9, 9, 9) !important; }'),
    ],
  };
  for (const [ways, late, title] of [
    [WAYS, 0, 'the pill is drawn with the toolbar in every painted frame'],
    [QUIET, FEW, 'the pill joins the toolbar within a few frames'],
  ])
    for (const [name, [bar, act]] of Object.entries(ways))
      test(`${title}: ${name}`, async () => {
        const seen = await atRest(bar, async (page) => {
          await page.evaluate(() => window.record(450));
          if (typeof act === 'string') await page.evaluate(`{ ${act} }`);
          else await act(page);
          return page.evaluate(() => window.frames);
        });
        const changed = seen.findIndex(([toolbar]) => toolbar !== seen[0][0]);
        assert.ok(changed > 0, 'the toolbar changed');
        const off = seen.flatMap(([toolbar, pill], i) => (toolbar === pill ? [] : [i - changed]));
        assert.deepEqual(
          off.filter((i) => i < 0 || i >= late),
          [],
          'frames after the change with the pill off the toolbar',
        );
      });

  test('a spinner elsewhere on the page keeps no frames running', async () => {
    const asked = await atRest(BAR, (page) =>
      page.evaluate(async () => {
        document
          .getElementById('hover')
          .animate({ rotate: ['0deg', '360deg'] }, { duration: 500, iterations: Infinity });
        await new Promise((ok) => setTimeout(ok, 100));
        window.asked = 0;
        await new Promise((ok) => setTimeout(ok, 500));
        return window.asked;
      }),
    );
    assert.equal(asked, 0);
  });

  test('once the selection goes, the pill goes and a change of the page wakes nothing', async () => {
    const r = await atRest(BAR, (page) =>
      page.evaluate(async () => {
        getSelection().removeAllRanges();
        await new Promise((ok) => setTimeout(ok, 100));
        window.asked = 0;
        const { nativeAsk } = globalThis.ButterPageReader;
        let looks = 0;
        globalThis.ButterPageReader.nativeAsk = () => (looks++, nativeAsk());
        document.getElementById('bar').className = 'gone';
        document.getElementById('scroller').scrollTop = 40;
        await new Promise((ok) => setTimeout(ok, 400));
        return { pill: window.pill(), asked: window.asked, looks };
      }),
    );
    assert.deepEqual(r, { pill: '', asked: 0, looks: 0 });
  });

  test('the pill goes in the next frame when its switch goes off', async () => {
    const r = await atRest(BAR, (page) =>
      page.evaluate(async () => {
        const before = window.pill() !== '';
        document.documentElement.setAttribute('data-butter-off', 'rail');
        return { before, after: await window.atPaint(() => window.pill() !== '') };
      }),
    );
    assert.deepEqual(r, { before: true, after: false });
  });

  test('the pill goes within a few frames when only the address changes', async () => {
    const r = await atRest(BAR, (page) =>
      page.evaluate(async (few) => {
        const before = window.pill() !== '';
        history.pushState(null, '', '/c/2');
        for (let i = 0; i < few; i++) await window.atPaint(() => {});
        return { before, after: await window.atPaint(() => window.pill() !== '') };
      }, FEW),
    );
    assert.deepEqual(r, { before: true, after: false });
  });
});
