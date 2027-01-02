// The popup in headless Chromium with the real extension loaded: what a fake DOM cannot show. One
// click anywhere on the master card toggles once, the fault's link does not toggle its row, Clear's
// question starts on Cancel, no state leaves free space or cuts anything off, and the page's language
// agrees with the popup's. The active tab's answer and the usage are faked.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { skip } from './helpers/rail-frame-page.mjs';

/* global chrome, document, localStorage -- run in the page */

const extension = fileURLToPath(new URL('../extension', import.meta.url));
const COMMANDS = [
  { name: 'bookmark', shortcut: 'Alt+Shift+M' },
  { name: 'new-chat', shortcut: 'Alt+Shift+O' },
];

let browser, page, url;
const profiles = [];
// A Chromium with Butter loaded; `env` can put it in another language (LANGUAGE, on Linux).
async function launch(env = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'butter-popup-test-'));
  profiles.push(profile);
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    viewport: { width: 360, height: 400 },
    env: { ...process.env, ...env },
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
  return { context, popup: new URL('/popup/popup.html', worker.url()).href };
}
before(async () => {
  if (skip) return;
  ({ context: browser, popup: url } = await launch());
  page = await browser.newPage();
  await page.addInitScript(() => {
    const fake = JSON.parse(localStorage.getItem('fake') || '{}');
    const send = chrome.runtime.sendMessage.bind(chrome.runtime);
    chrome.commands.getAll = async () => fake.commands;
    chrome.tabs.query = async () => [{ id: 1 }];
    chrome.tabs.sendMessage = async () => ({ states: {}, failures: fake.failures });
    chrome.runtime.sendMessage = async (m) =>
      m.type === 'butter-bookmark-usage' ? { count: fake.count, bytes: fake.count * 330 } : send(m);
  });
  await page.goto(url);
});
after(async () => {
  await browser?.close();
  for (const profile of profiles) rmSync(profile, { recursive: true, force: true });
});

// The popup opened over these stored settings, connected to a chat, once its first poll is in.
async function open({ butter = {}, failures = {}, count = 0, commands = COMMANDS } = {}) {
  await page.evaluate(
    async ({ butter, fake }) => {
      localStorage.setItem('fake', JSON.stringify(fake));
      await chrome.storage.session.set({ butterFailures: fake.failures });
      await chrome.storage.local.set({ butter: { lang: 'en', ...butter } });
    },
    { butter, fake: { failures, count, commands } },
  );
  await page.reload();
  await page.waitForSelector('.master:not(.away)');
  if (count)
    await page.waitForSelector('#d-bookmarks:text-matches("\\\\d|Waiting|Not working|等待|暂时")');
  await page.evaluate(() => document.fonts.ready);
}
const stored = () => page.evaluate(async () => (await chrome.storage.local.get('butter')).butter);
const checked = (key) => page.locator(`#sw-${key}`).getAttribute('aria-checked');

test('one click on the master card or its switch toggles Butter once', { skip }, async () => {
  await open();
  const clicks = [
    ['.master .k', 'false'],
    ['#sw-master', 'true'],
    ['.master .s', 'false'],
  ];
  for (const [target, now] of clicks) {
    await page.click(target);
    assert.equal(await checked('master'), now, `after a click on ${target}`);
    await page.waitForFunction(
      async (on) => ((await chrome.storage.local.get('butter')).butter.enabled !== false) === on,
      now === 'true',
    );
  }
});

test(
  "the fault's link opens GitHub issues and leaves its row's switch alone",
  { skip },
  async () => {
    await open({ failures: { rail: { rail: true } } });
    assert.match(await page.locator('.master').getAttribute('class'), /\bpartial\b/);
    // Count the link's own click without leaving for GitHub.
    await page.evaluate(() =>
      document.addEventListener('click', (e) => {
        if (!e.target.closest('a')) return;
        e.preventDefault();
        document.body.dataset.link = e.target.closest('a').href;
      }),
    );
    await page.click('.row.bad .d a');
    assert.equal(
      await page.evaluate(() => document.body.dataset.link),
      'https://github.com/SimianW/butter/issues',
    );
    assert.equal(await checked('rail'), 'true');
    assert.equal((await stored()).opts, undefined, 'nothing was saved');
    await page.click('.row.bad .n');
    assert.equal(await checked('rail'), 'false', 'the rest of the row still toggles');
  },
);

test("Clear's question starts on Cancel, so Enter twice clears nothing", { skip }, async () => {
  await open({ count: 23 });
  await page.focus('[data-clear="ask"]');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.clear), 'cancel');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#d-bookmarks').textContent(), '23 saved, about 8 KB');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.clear), 'ask');
});

test(
  'the popup ends right under what it shows, with no free space and nothing cut off',
  { skip },
  async () => {
    const fault = (...groups) => Object.fromEntries(groups.map((g) => [g, { [g]: true }]));
    const states = {
      working: {},
      'no shortcuts set': { commands: [] },
      'long shortcuts': {
        commands: COMMANDS.map((c) => ({ ...c, shortcut: 'Strg+Umschalttaste+Bild auf' })),
      },
      saved: { count: 23 },
      paused: { butter: { enabled: false }, count: 23 },
      'one fault': { failures: fault('rail'), count: 23 },
      'two faults': { failures: fault('rail', 'bookmarks'), count: 23 },
      'needs the rail': { butter: { opts: { rail: false } } },
      'hidden by the rail': { butter: { opts: { rail: false } }, count: 23 },
    };
    for (const lang of ['en', 'zh'])
      for (const [name, state] of Object.entries(states)) {
        await open({ ...state, butter: { ...state.butter, lang } });
        const { above, below, cut } = await page.evaluate(() => {
          const box = (e) => e.getBoundingClientRect();
          const footer = document.querySelector('.ft');
          return {
            above: box(footer).top - box(footer.previousElementSibling).bottom,
            below: document.querySelector('#popup').scrollHeight - box(footer).bottom,
            cut: [...document.querySelectorAll('.card, .row, .t, .keys, .ft')]
              .filter((e) => e.scrollWidth > e.clientWidth + 1)
              .map((e) => e.className),
          };
        });
        assert.ok(above >= 0 && above <= 12, `${name}, ${lang}: ${above} px above the footer`);
        assert.ok(Math.abs(below) < 1, `${name}, ${lang}: ${below} px below the footer`);
        assert.deepEqual(cut, [], `${name}, ${lang}`);
      }
  },
);

test(
  'with no language stored, the popup and the ChatGPT page both follow a Chinese Chrome',
  {
    skip: skip || (process.platform !== 'linux' && "LANGUAGE sets Chrome's language on Linux only"),
  },
  async () => {
    const { context, popup } = await launch({ LANGUAGE: 'zh_CN' });
    try {
      const opened = await context.newPage();
      await opened.goto(popup);
      await opened.waitForSelector('.master');
      assert.equal(await opened.evaluate(() => chrome.i18n.getUILanguage()), 'zh-CN');
      assert.equal(await opened.locator('.master .k').textContent(), '启用 Butter');
      const butter = () =>
        opened.evaluate(async () => (await chrome.storage.local.get('butter')).butter);
      assert.equal((await butter())?.lang, undefined, 'opening the popup stores no language');
      const chat = await context.newPage();
      await chat.route('**/*', (route) =>
        route.fulfill({ contentType: 'text/html', body: '<!doctype html><main></main>' }),
      );
      await chat.goto('https://chatgpt.com/');
      await chat.waitForSelector('html[data-butter-lang="zh"]', { state: 'attached' });
      await opened.bringToFront();
      await opened.click('[data-lang="en"]');
      await chat.waitForSelector('html[data-butter-lang="en"]', { state: 'attached' });
      assert.equal((await butter()).lang, 'en');
    } finally {
      await context.close();
    }
  },
);
