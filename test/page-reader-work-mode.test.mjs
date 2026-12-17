// The page reader's Work mode read (extension/page/reader.js `workMode`), in real Chromium: the new
// chat command (new-chat/content.js) does nothing in Work mode. Each page below is a composer form
// with no chat text, its attributes as seen on the live page on 2026-12-17 (lab: Chat mode's form
// has data-composer-placement and data-chatgpt-composer, Work mode's only the first, and its
// editor is labelled "Work with ChatGPT").
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const reader = fileURLToPath(new URL('../extension/page/reader.js', import.meta.url));
const composer = (form, label = 'Chat with ChatGPT', style = '') =>
  `<form ${form} style="${style}"><div class="ProseMirror" contenteditable="true" role="textbox"
    aria-label="${label}" style="min-height: 20px">x</div></form>`;

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

async function workMode(html) {
  const page = await browser.newPage();
  try {
    await page.setContent(html);
    await page.addScriptTag({ path: reader });
    return await page.evaluate(() => globalThis.ButterPageReader.workMode());
  } finally {
    await page.close();
  }
}

test('Chat mode: the form has both attributes', async () => {
  assert.equal(await workMode(composer('data-composer-placement data-chatgpt-composer')), false);
});

test('Work mode: the form has data-composer-placement alone', async () => {
  assert.equal(await workMode(composer('data-composer-placement')), true);
});

test('Work mode: the composer is labelled as Work mode’s, in English or Chinese', async () => {
  assert.equal(await workMode(composer('', 'Work with ChatGPT')), true);
  assert.equal(await workMode(composer('', '使用 ChatGPT Work')), true);
});

test('only the visible composer counts; no composer is not Work mode', async () => {
  assert.equal(await workMode('<p>No composer</p>'), false);
  const hiddenWork = composer('data-composer-placement', 'Work with ChatGPT', 'display: none');
  const shownChat = composer('data-composer-placement data-chatgpt-composer');
  assert.equal(await workMode(hiddenWork + shownChat), false);
});
