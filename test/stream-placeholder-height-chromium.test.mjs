// A finished answer's height with its never-rendered blocks held (issue #131), in headless
// Chromium (seam 1b), with Butter's real stream/containment.css and stream/offscreen.js over the
// synthetic chat of test/helpers/veil-page.mjs. A long answer streams below the fold, the flush
// holds its blocks (data-butter-unrendered), and the answer completes; the held blocks stay skipped
// at the answer-block rule's placeholder. The answer's height then must be within ±10% of its
// height with every block rendered (cv off). The blocks are shaped as the lab's survey found real
// ones (notes/runs/2026-11-30-placeholder-height/report.md): mostly one line, 26 px of content,
// some two lines, a heading, and display math (a block span with 32 px of padding, which the
// placeholder does not size).
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openChat, scrollTo, frames } from './helpers/veil-page.mjs';

const extension = fileURLToPath(new URL('../extension/', import.meta.url));

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, requestAnimationFrame -- runs in the page */

const STYLE = `
  #answer p, #answer h3 { height: auto; margin: 0 0 16px; line-height: 26px; white-space: nowrap }
  #answer h3 { margin-top: 24px; font-size: 20px; line-height: 28px }
  #answer .katex-display { display: block; padding: 16px 0; margin: 0 0 16px }
  #answer .katex-display > span { display: inline-block; height: 42px; vertical-align: top }`;

// In the page: appends `n` blocks to the in_progress answer, `perFrame` at a time, in a repeating
// pattern of ten: six one-line paragraphs, two of two lines, a heading and a display formula.
async function streamBlocks({ n, perFrame }) {
  const column = document.querySelector(
    '[data-talvt-turn-state="in_progress"] [data-markdown-text-style]',
  );
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const make = (i) => {
    const k = i % 10;
    if (k === 4) return `<h3>Step ${i}</h3>`;
    if (k === 7) return `<span class="katex-display"><span>x${i}</span></span>`;
    if (k === 2 || k === 8) return `<p>Block ${i}, a first line<br>and a second line.</p>`;
    return `<p>Block ${i}, one line of prose.</p>`;
  };
  for (let i = 0; i < n; i++) {
    column.insertAdjacentHTML('beforeend', make(i));
    if ((i + 1) % perFrame === 0) await frame();
  }
  await frame();
}

// In the page: the answer root's height and how many of its blocks are held.
function measure() {
  const root = document.querySelector('#answer [data-markdown-text-style]');
  return {
    height: root.getBoundingClientRect().height,
    held: root.querySelectorAll('[data-butter-unrendered]').length,
  };
}

test("a finished answer's never-rendered blocks hold it within 10% of its rendered height", async () => {
  const page = await openChat(browser, extension, {
    turns: 1,
    blocks: 10,
    renderer: 'classic',
    sampler: false,
  });
  try {
    await page.addStyleTag({ content: STYLE });
    await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
    await page.evaluate(streamBlocks, { n: 300, perFrame: 6 });
    await page.waitForTimeout(1300); // the flush holds the blocks below the fold
    await page.evaluate(() =>
      document
        .querySelector('#answer [data-talvt-turn-state]')
        .setAttribute('data-talvt-turn-state', 'complete'),
    );
    await page.evaluate(frames, 3);
    const held = await page.evaluate(measure);
    assert.ok(held.held > 200, `few held blocks (${held.held})`);
    await page.evaluate(() => document.documentElement.setAttribute('data-butter-off', 'cv'));
    await page.evaluate(frames, 3);
    const rendered = await page.evaluate(measure);
    const ratio = held.height / rendered.height;
    assert.ok(
      Math.abs(ratio - 1) <= 0.1,
      `held ${held.height} px against rendered ${rendered.height} px (${ratio.toFixed(2)}x)`,
    );
  } finally {
    await page.close();
  }
});
