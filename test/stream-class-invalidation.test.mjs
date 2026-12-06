// What a class change costs in style work with Butter's real stream/containment.css and
// stream/offscreen.js, in headless Chromium (Playwright), with Butter switched off by its master
// switch and with every option on. The page is synthetic: completed history turns that alternate
// classic and Dil answers and one Dil answer still streaming, inside an inline-size container as
// on chatgpt.com. The test toggles a class on an element with a large subtree (the streaming
// answer's markdown root, a history turn, the container) and counts the elements Chromium restyles
// (the elementCount of every UpdateLayoutTree trace event): a count, not a time. The toggled class
// matches no rule, and nothing else changes, so no layout is dirty and the restyle shows in the
// count instead of hiding inside Layout.
// A class change on one element should restyle a handful of elements. A stylesheet that named the
// Dil response root by its class ([class*='DilResponseRoot']) in front of a compound Chromium cannot
// narrow (`> :not(...)`) made every class change anywhere restyle the changed element's whole
// subtree, whether or not the rule could match: on a live completion that cost about 1 s with
// Butter off (#202).
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
// `BUTTER_EXTENSION=<dir>/` runs it on another build's extension directory.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const extension =
  process.env.BUTTER_EXTENSION ?? fileURLToPath(new URL('../extension/', import.meta.url));
const read = (file) => readFileSync(`${extension}${file}`, 'utf8');
// The master switch off turns every option off (shared/settings.js).
const MASTER_OFF = createRequire(import.meta.url)('../extension/shared/status.js').keys.join(' ');
const SHAPE = { turns: 8, blocks: 40, streamed: 120 };
const TOGGLES = 4; // each toggle is one class change and one forced style pass
const LIMIT = 10; // elements restyled per class change

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, getComputedStyle -- runs in the page */
function build({ turns, blocks, streamed }) {
  const math = (i) =>
    `<span class="katex"><span class="katex-html"><span class="base"><span class="mord">x</span><span class="msupsub"><span class="vlist"><span class="mord">${i}</span></span></span><span class="mbin">+</span><span class="mord">y</span></span></span></span>`;
  const block = (i) => `<p>Block ${i}: ${math(i)} and ${math(i + 1)} some prose.</p>`;
  const answer = (t, n, dil) => {
    const html = Array.from({ length: n }, (_, i) => block(i)).join('');
    return dil
      ? `<div class="my-4" data-dil-source-message-id="a${t}"><div><div class="Renderer-x"><div class="DilRenderer-x DilResponseRoot-x Reveal-x">${html}</div></div></div></div>`
      : html;
  };
  const turn = (t, state, n, dil) => `<article data-turn-key="q${t}">
      <div data-talvt-turn-state="${state}">
        <div data-message-author-role="user"><div class="bubble">Question ${t}</div></div>
        <div data-message-author-role="assistant">
          <div class="markdown prose" data-markdown-text-style="assistant-message">${answer(t, n, dil)}</div>
        </div>
      </div>
    </article>`;
  document.body.innerHTML = `<style>
      body { margin: 0 } p { margin: 0 0 16px; line-height: 24px }
      .thread-scroll-container { height: 700px; overflow: auto; width: 768px }
      .\\[container-type\\:inline-size\\] { container-type: inline-size }
    </style>
    <main><div class="thread-scroll-container"><div class="[container-type:inline-size] min-h-full"><div>${Array.from(
      { length: turns },
      (_, t) => turn(t, 'complete', blocks, t % 2 === 1),
    ).join('')}${turn(turns, 'in_progress', streamed, true)}</div></div></div></main>`;
  const sc = document.querySelector('.thread-scroll-container');
  sc.scrollTop = sc.scrollHeight;
}

// In the page: the element `target` names, its class toggled `n` times, each change followed by a
// forced style pass. Returns the size of its subtree.
function toggle({ target, n }) {
  const el = {
    markdown: () =>
      document.querySelector('[data-talvt-turn-state="in_progress"] [data-markdown-text-style]'),
    turn: () => document.querySelector('[data-turn-key="q1"]'),
    container: () => document.querySelector('.min-h-full'),
  }[target]();
  for (let i = 0; i < n; i++) {
    el.classList.toggle('butter-test-toggle');
    getComputedStyle(el).color;
    void document.documentElement.scrollHeight;
  }
  return el.getElementsByTagName('*').length;
}

// Elements restyled per class change on `target`, in a fresh page with Butter's stylesheet and
// marker and `off` as <html>'s data-butter-off (none: every option on).
async function restyledPerChange({ off, target }) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  try {
    await page.route('**/*', (route) =>
      route.request().isNavigationRequest()
        ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>class</title>' })
        : route.abort(),
    );
    await page.goto('https://butter.invalid/c/00000000-0000-0000-0000-000000000000');
    if (off) {
      await page.evaluate((v) => {
        document.documentElement.setAttribute('data-butter-off', v);
        document.documentElement.setAttribute('data-butter-disabled', '');
      }, off);
    }
    await page.addStyleTag({ content: read('stream/containment.css') });
    await page.addScriptTag({ content: read('stream/offscreen.js') });
    await page.evaluate(build, SHAPE);
    // With cv on, the marker marks the history blocks seen at its flush; let it pass, and the
    // streaming answer's, so none lands inside the measured window.
    await page.waitForTimeout(off ? 300 : 2500);
    await browser.startTracing(page, { categories: ['devtools.timeline'] });
    const subtree = await page.evaluate(toggle, { target, n: TOGGLES });
    const trace = JSON.parse(await browser.stopTracing());
    const elements = trace.traceEvents
      .filter((e) => e.name === 'UpdateLayoutTree')
      .reduce((sum, e) => sum + (e.args?.elementCount ?? e.args?.data?.elementCount ?? 0), 0);
    return { perChange: elements / TOGGLES, subtree };
  } finally {
    await page.close();
  }
}

for (const [mode, off] of [
  ['Butter off by its master switch', MASTER_OFF],
  ['every option on', null],
])
  for (const target of ['markdown', 'turn', 'container'])
    test(`${mode}: a class change on the ${target} restyles a handful of elements, not its subtree`, async () => {
      const { perChange, subtree } = await restyledPerChange({ off, target });
      console.log(
        `${mode}, ${target} (${subtree} elements below): ${perChange} restyled per change`,
      );
      assert.ok(perChange >= 1, 'no UpdateLayoutTree element counts in the trace');
      assert.ok(perChange <= LIMIT, `${perChange} elements restyled per change (limit ${LIMIT})`);
    });
