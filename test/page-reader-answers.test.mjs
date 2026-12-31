// The page reader's `answersIn` (extension/page/reader.js) against ANSWER, the one selector that
// defines an answer root, in real Chromium: the same elements in the same order whatever the page
// holds (nested and mixed answers, any root, random pages), and never by matching a `:has()`
// against the whole page, which is slow in a long chat.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

/* global document, Document, Element */
const root = fileURLToPath(new URL('..', import.meta.url));
const fixture = (name) => readFileSync(`${root}test/fixtures/page/${name}.html`, 'utf8');
const STYLE = 'data-markdown-text-style="assistant-message"';

let browser, page;
before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage();
});
after(() => browser?.close());

// Loads `html` and the reader, and puts `check(root)` in the page: what is wrong with `answersIn`
// there, or null.
async function load(html) {
  await page.setContent(html);
  await page.addScriptTag({ path: `${root}extension/page/reader.js` });
  await page.evaluate(() => {
    const style = '[data-markdown-text-style="assistant-message"]',
      dil = '[class*="DilResponseRoot"]',
      answer = `:is(${style}:not(:has(${dil})), ${style} ${dil})`,
      message =
        '[data-message-author-role="assistant"][data-message-id], [data-chatgpt-selection-message-id]';
    globalThis.expected = (at) =>
      [...at.querySelectorAll(answer)].filter((el) => {
        const m = el.closest(message);
        return (
          m?.getAttribute('data-message-id') || m?.getAttribute('data-chatgpt-selection-message-id')
        );
      });
    globalThis.check = (at) => {
      const want = globalThis.expected(at),
        got = globalThis.ButterPageReader.answersIn(at).map((a) => a.root);
      return want.length === got.length && want.every((el, i) => el === got[i])
        ? null
        : `want ${want.map((el) => el.id)}, got ${got.map((el) => el.id)}`;
    };
  });
}

// Each page's answer roots by id, as the selector's rule gives them, worked out by hand.
const PAGES = {
  'a markdown root inside a direct one': [
    `<div id="a" ${STYLE}><p>x</p><div id="b" ${STYLE}><p>y</p></div></div>`,
    'a b',
  ],
  'a Dil root inside a Dil root': [
    `<div id="a" ${STYLE}><div id="b" class="DilResponseRoot-1"><p><i id="c" class="x DilResponseRoot-2"></i></p></div></div>`,
    'b c',
  ],
  'a direct markdown root before and after a Dil root in the same markdown root': [
    `<div id="a" ${STYLE}><div id="b" ${STYLE}></div><div id="c" class="DilResponseRoot-1"></div><div id="d" ${STYLE}></div></div>`,
    'b c d',
  ],
  'a direct markdown root inside a Dil root': [
    `<div id="a" ${STYLE}><div id="b" class="DilResponseRoot-1"><div id="c" ${STYLE}></div></div></div>`,
    'b c',
  ],
  'one element that is both': [
    `<div id="a" ${STYLE} class="DilResponseRoot-1"><div id="b" ${STYLE} class="DilResponseRoot-1"></div></div>`,
    'b',
  ],
  'Dil roots behind layers that are not divs, and one outside any answer': [
    `<div id="a" class="DilResponseRoot-1"></div><div id="b" ${STYLE}><section><span id="c" class="DilResponseRoot-1"></span></section></div>`,
    'c',
  ],
};
for (const [name, [html, ids]] of Object.entries(PAGES))
  test(`answersIn: ${name}`, async () => {
    await load(`<main data-chatgpt-selection-message-id="m">${html}</main>`);
    const r = await page.evaluate(() => ({
      got: globalThis.ButterPageReader.answersIn(document).map((a) => a.root.id),
      // Every element as the root: one is never part of its own result, and an answer above it counts.
      wrong: [document, ...document.querySelectorAll('*')].map(globalThis.check).filter(Boolean),
    }));
    assert.equal(r.got.join(' '), ids);
    assert.deepEqual(r.wrong, []);
  });

test('answersIn: the same elements in the same order as the selector on 3,000 random pages', async () => {
  await load('');
  const r = await page.evaluate(() => {
    let seed = 20261225;
    const next = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
    const wrong = [],
      kinds = { direct: 0, dil: 0, mixed: 0 };
    for (let n = 0; n < 3000; n++) {
      // A page leans to direct answers, to Dil ones, or holds both.
      const styled = next() * 0.4,
        dil = next() < 0.3 ? 0 : next() * 0.4,
        body = document.createElement('body'),
        all = [body];
      if (next() < 0.7) body.setAttribute('data-chatgpt-selection-message-id', 'm');
      for (let i = 0, size = 2 + next() * 30; i < size; i++) {
        const el = document.createElement(['div', 'span', 'p', 'section'][(next() * 4) | 0]);
        el.id = `e${i}`;
        if (next() < styled) el.setAttribute('data-markdown-text-style', 'assistant-message');
        if (next() < dil) el.className = 'Renderer-1 DilResponseRoot-2';
        if (next() < 0.1)
          el.setAttribute('data-chatgpt-selection-message-id', next() < 0.3 ? '' : 'n');
        // Under a recent element half the time, so that deep nesting is common.
        const from = next() < 0.5 ? all.slice(-3) : all;
        from[(next() * from.length) | 0].append(el);
        all.push(el);
      }
      document.body.replaceWith(body);
      const roots = globalThis.expected(document),
        isDil = roots.filter((el) => el.className).length;
      if (roots.length) kinds[!isDil ? 'direct' : isDil === roots.length ? 'dil' : 'mixed']++;
      for (const at of [document, all[(next() * all.length) | 0], all[(next() * all.length) | 0]]) {
        const bad = globalThis.check(at);
        if (bad) wrong.push(`page ${n}, ${at.id || at.nodeName}: ${bad}\n${body.outerHTML}`);
      }
    }
    return { wrong: wrong.slice(0, 2), kinds };
  });
  assert.deepEqual(r.wrong, []);
  for (const [kind, count] of Object.entries(r.kinds)) assert.ok(count > 100, `${count} ${kind}`);
});

for (const name of ['live-markup', 'dil', 'mixed'])
  test(`answersIn matches no :has() against the page, and scans it at most twice: ${name}`, async () => {
    await load(fixture(name));
    const asked = await page.evaluate(() => {
      const asked = [];
      for (const [proto, method] of [
        [Document, 'querySelectorAll'],
        [Document, 'querySelector'],
        [Element, 'querySelectorAll'],
        [Element, 'querySelector'],
        [Element, 'matches'],
      ]) {
        const real = proto.prototype[method];
        proto.prototype[method] = function (selector) {
          asked.push({ method, selector });
          return real.call(this, selector);
        };
      }
      globalThis.ButterPageReader.answersIn(document);
      return asked;
    });
    assert.deepEqual(
      asked.filter((a) => a.selector.includes(':has(')),
      [],
    );
    assert.ok(asked.length > 0 && asked.length <= 2, `${asked.length} scans`);
  });
