// Remakes the Chrome Web Store popup screenshot, docs/media/store/screenshot-5-1280x800.png, from
// design/store/frame.html and the real popup (extension/popup/) with a stub chrome.* API: English,
// Butter on in a ChatGPT chat, every switch on, 12 bookmarks. Run it after `npm ci` and
// `npx playwright install --only-shell chromium` at the repository root, whenever the popup changes:
//   node design/store/shoot.mjs
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const origin = 'http://butter.test';
const out = path.join(root, 'docs/media/store/screenshot-5-1280x800.png');
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const manifest = JSON.parse(await readFile(path.join(root, 'extension/manifest.json'), 'utf8'));

// Runs in every frame; only the popup gets the stub.
function stubChrome({ manifest }) {
  if (!location.pathname.endsWith('/popup/popup.html')) return;
  const none = async () => ({});
  globalThis.chrome = {
    runtime: {
      getManifest: () => manifest,
      sendMessage: async (m) =>
        m.type === 'butter-bookmark-usage' ? { count: 12, bytes: 7000 } : { error: 'stub' },
    },
    storage: {
      local: { get: async () => ({ butter: { lang: 'en' } }), set: none },
      session: { get: none, set: none },
      onChanged: { addListener() {} },
    },
    commands: {
      getAll: async () => [
        { name: 'bookmark', shortcut: 'Alt+Shift+M' },
        { name: 'new-chat', shortcut: 'Alt+Shift+O' },
      ],
    },
    // A ChatGPT chat whose content script answers: "Working in this chat".
    tabs: { query: async () => [{ id: 1 }], sendMessage: async () => ({ states: {} }) },
  };
}

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
  });
  await context.addInitScript(stubChrome, { manifest });
  // Serves the repository from one origin, so the frame and the popup iframe share it.
  await context.route(`${origin}/**`, async (route) => {
    const file = path.join(root, decodeURIComponent(new URL(route.request().url()).pathname));
    if (!file.startsWith(root)) return route.abort();
    try {
      const body = await readFile(file);
      await route.fulfill({ body, contentType: types[path.extname(file)] });
    } catch {
      await route.fulfill({ status: 404 });
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${origin}/design/store/frame.html`);
  const popup = page.frameLocator('iframe');
  await popup.locator('.master .s', { hasText: 'Working in this chat' }).waitFor();
  await popup.locator('.row [role="status"]', { hasText: /^12 saved/ }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  const frame = page.frame({ url: /popup\.html$/ });
  await frame.evaluate(() => document.fonts.ready);
  const rows = await frame.$$eval('.row', (els) =>
    els.map((el) => `${el.querySelector('.n').textContent}: ${el.querySelector('.d').textContent}`),
  );
  if (errors.length) throw new Error(errors.join('\n'));
  await page.screenshot({ path: out });
  console.log(`${path.relative(root, out)} (1280×800)\n${rows.join('\n')}`);
} finally {
  await browser.close();
}
