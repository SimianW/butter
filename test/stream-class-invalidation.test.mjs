// What a class change and an answer's completion cost in style work with Butter's real
// stream/containment.css and stream/offscreen.js, in headless Chromium (Playwright), with Butter
// switched off by its master switch and with every option on. The page is synthetic: completed
// history turns that alternate classic and Dil answers and one Dil answer still streaming, inside
// an inline-size container as on chatgpt.com. The test toggles a class on an element with a large
// subtree (the streaming answer's markdown root, a history turn, the container), or completes the
// streaming answer (its data-talvt-turn-state), and counts the elements Chromium restyles (the
// elementCount of every UpdateLayoutTree trace event): a count, not a time. Each change is followed
// by a forced style pass before any layout, so the restyle shows in the count instead of hiding
// inside Layout.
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

// In the page: the streaming turn's answer completes, as ChatGPT marks it: its
// data-talvt-turn-state goes from in_progress to complete, followed by a forced style pass, which
// shows the restyle before any layout can hide it. Returns the size of the state element's subtree
// and the number of the answer's blocks.
function complete() {
  const el = document.querySelector('[data-talvt-turn-state="in_progress"]');
  el.setAttribute('data-talvt-turn-state', 'complete');
  getComputedStyle(el).color;
  void document.documentElement.scrollHeight;
  return {
    subtree: el.getElementsByTagName('*').length,
    blocks: el.querySelector('[class*="DilResponseRoot"]').childElementCount,
  };
}

// Elements restyled by `measure` (a function run in the page, with `arg`), in a fresh page with
// Butter's stylesheet and marker and `off` as <html>'s data-butter-off (none: every option on).
// `switchOff` starts with every option on and then switches Butter off by its master switch, as
// shared/settings.js does (data-butter-off, then the butter-settings event), before measuring.
async function restyled({ off, measure, arg, switchOff }) {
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
    if (switchOff) {
      await page.evaluate((v) => {
        document.documentElement.setAttribute('data-butter-off', v);
        document.documentElement.setAttribute('data-butter-disabled', '');
        document.dispatchEvent(new CustomEvent('butter-settings'));
      }, MASTER_OFF);
      await page.waitForTimeout(300);
    }
    await browser.startTracing(page, { categories: ['devtools.timeline'] });
    const result = await page.evaluate(measure, arg);
    const trace = JSON.parse(await browser.stopTracing());
    const elements = trace.traceEvents
      .filter((e) => e.name === 'UpdateLayoutTree')
      .reduce((sum, e) => sum + (e.args?.elementCount ?? e.args?.data?.elementCount ?? 0), 0);
    return { elements, result };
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
      const { elements, result: subtree } = await restyled({
        off,
        measure: toggle,
        arg: { target, n: TOGGLES },
      });
      const perChange = elements / TOGGLES;
      console.log(
        `${mode}, ${target} (${subtree} elements below): ${perChange} restyled per change`,
      );
      assert.ok(perChange >= 1, 'no UpdateLayoutTree element counts in the trace');
      assert.ok(perChange <= LIMIT, `${perChange} elements restyled per change (limit ${LIMIT})`);
    });

// The answer completing restyles a handful of elements with Butter off, and with cv on at most one
// per block of the answer (they leave the streaming rule: each stays skipped under another), plus
// a handful. A stylesheet whose rule for a streaming answer's blocks had a compound Chromium
// cannot narrow (`> :not(...)`) under [data-talvt-turn-state="in_progress"] made the change restyle
// the turn's whole subtree, whether or not the rule could match: live, about 1 s of style work
// inside ChatGPT's completion layout with Butter off (#202).
for (const [mode, off, perBlock] of [
  ['Butter off by its master switch', MASTER_OFF, 0],
  ['every option on', null, 1],
])
  test(`${mode}: the answer completing restyles ${perBlock ? 'about one element per block' : 'a handful of elements'}, not the turn`, async () => {
    const {
      elements,
      result: { subtree, blocks },
    } = await restyled({ off, measure: complete });
    const limit = perBlock * blocks + LIMIT;
    console.log(
      `${mode}, completion (${subtree} elements, ${blocks} blocks): ${elements} restyled`,
    );
    // With Butter off nothing needs restyling, and 0 is the expected count; the class changes
    // above show that the trace's counts are read.
    if (perBlock) assert.ok(elements >= 1, 'no UpdateLayoutTree element counts in the trace');
    assert.ok(elements <= limit, `${elements} elements restyled (limit ${limit})`);
  });

// Switched off after the streaming answer's blocks were marked (mid-answer, or before a Regenerate
// or Continue streams into the same elements), Butter costs the completion no more than it does
// when it starts off: a block still marked data-butter-streamed would match the streaming rules'
// rightmost compound, so the completion would restyle each marked block (#202 review).
test('Butter switched off by its master switch mid-answer: the answer completing restyles a handful of elements', async () => {
  const {
    elements,
    result: { subtree, blocks },
  } = await restyled({ off: null, switchOff: true, measure: complete });
  console.log(
    `switched off mid-answer, completion (${subtree} elements, ${blocks} blocks): ${elements} restyled`,
  );
  assert.ok(elements <= LIMIT, `${elements} elements restyled (limit ${LIMIT})`);
});
