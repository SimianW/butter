// Which elements Butter's real stream/containment.css treats as answer blocks, with
// stream/offscreen.js naming each Dil response root (data-butter-dil-root), in headless Chromium
// (Playwright), over the hand-written pages in test/fixtures/page/. The stylesheet names a Dil
// response root by that attribute, not by its class, so that a class change does not restyle a
// whole subtree (#202, test/stream-class-invalidation.test.mjs); the blocks it selects must still
// be exactly an answer root's children (GLOSSARY.md), whether the page is there when the marker
// starts or comes in after it, and a streamed Dil answer's blocks must be skipped from the first
// frame. An element is selected when it computes the block rule's `contain-intrinsic-size: auto
// 120px`; the expected blocks are the pages' data-expect-block marks (test/fixtures/page/README.md)
// in an assistant markdown root, and an answer root's <hr> children, which the page reader leaves
// out but the stylesheet skips.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (file) => readFileSync(`${root}extension/${file}`, 'utf8');
const FIXTURES = `${root}test/fixtures/page/`;
const fixtures = readdirSync(FIXTURES)
  .filter((f) => f.endsWith('.html'))
  .sort();

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

// A page with Butter's stylesheet and marker; the marker starts before `html` is in the page when
// `late`, after it otherwise. With `cvOff`, `html` comes in while Smoother streaming's skipping
// (`cv`) is off, which is then switched back on.
async function open(html, { late, cvOff = false }) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  await page.route('**/*', (route) =>
    route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: late ? '<!doctype html><body>' : html })
      : route.abort(),
  );
  await page.goto('https://butter.invalid/c/00000000-0000-0000-0000-000000000000');
  await page.addStyleTag({ content: read('stream/containment.css') });
  await page.addScriptTag({ content: read('stream/offscreen.js') });
  if (cvOff)
    await page.evaluate(() => document.documentElement.setAttribute('data-butter-off', 'cv'));
  if (late)
    await page.evaluate(
      (body) => {
        document.body.innerHTML = body;
      },
      /<body>([\s\S]*)<\/body>/.exec(html)[1],
    );
  if (cvOff)
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-butter-off');
      document.dispatchEvent(new CustomEvent('butter-settings'));
    });
  return page;
}

/* global document, getComputedStyle, requestAnimationFrame, CustomEvent -- runs in the page */
// In the page: the selected blocks and the expected ones, as labels that name each element.
function blocks() {
  const all = [...document.querySelectorAll('*')];
  const tag = (el) =>
    `<${el.localName} #${all.indexOf(el)} "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)}">`;
  const column = '[data-markdown-text-style="assistant-message"]';
  const selected = all.filter((el) => getComputedStyle(el).containIntrinsicHeight === 'auto 120px');
  const expected = all.filter(
    (el) =>
      el.closest(column) &&
      (el.matches('[data-expect-block]') ||
        el.matches('[data-expect-answer] > hr:not([data-wide-block])')),
  );
  return { selected: selected.map(tag), expected: expected.map(tag) };
}

const ARRIVALS = {
  'there when the marker starts': { late: false },
  'inserted after the marker starts': { late: true },
  'inserted while cv is off, then cv back on': { late: true, cvOff: true },
};
for (const file of fixtures)
  for (const [arrival, how] of Object.entries(ARRIVALS))
    test(`${file}, ${arrival}: the stylesheet's blocks are the answer roots' children`, async () => {
      const page = await open(readFileSync(`${FIXTURES}${file}`, 'utf8'), how);
      try {
        const { selected, expected } = await page.evaluate(blocks);
        assert.ok(expected.length > 0, 'the page has no blocks to check');
        assert.deepEqual(selected, expected);
      } finally {
        await page.close();
      }
    });

// In the page: a Dil answer streamed into an in_progress turn below the view, as ChatGPT inserts
// it: the wrappers with an empty Dil response root, then one block per frame. Returns, per block,
// whether it computed `content-visibility: auto` at the first frame after its insertion.
async function streamDil({ n }) {
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  document.body.innerHTML = `<div style="height: 2000px"></div>
    <article data-turn-key="q1"><div data-talvt-turn-state="in_progress">
      <div data-message-author-role="assistant">
        <div class="MarkdownRoot-x" data-markdown-text-style="assistant-message"></div>
      </div>
    </div></article>`;
  await frame();
  document.querySelector('[data-markdown-text-style]').innerHTML =
    `<div class="my-4" data-dil-source-message-id="a1"><div><div class="Renderer-x"><div class="DilRenderer-x DilResponseRoot-x"></div></div></div></div>`;
  const dil = document.querySelector('[class*="DilResponseRoot"]');
  const skipped = [];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('p');
    p.textContent = `Block ${i}`;
    dil.append(p);
    await frame();
    skipped.push(getComputedStyle(p).contentVisibility === 'auto');
  }
  const wrapper = document.querySelector('[data-dil-source-message-id]');
  return { skipped, wrapper: getComputedStyle(wrapper).contentVisibility };
}

test("a streamed Dil answer's blocks are skipped from the frame they arrive in, not its wrapper", async () => {
  const page = await open('<!doctype html><body></body>', { late: true });
  try {
    const { skipped, wrapper } = await page.evaluate(streamDil, { n: 5 });
    assert.deepEqual(skipped, [true, true, true, true, true]);
    assert.equal(wrapper, 'visible');
  } finally {
    await page.close();
  }
});
