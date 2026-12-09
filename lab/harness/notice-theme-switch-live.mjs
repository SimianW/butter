// The bookmark notice on live ChatGPT (#221). Save one bookmark with Butter's selection pill
// in a fixture chat. With the same notice host mounted, pick Dark and then Light in ChatGPT's
// Settings → Appearance. Read the host after each pick and record the <html> attributes that
// changed. Undo the save and restore and reload the original theme. Send guard on.
// LAB_ID=<id> LAB_OWNER=<owner> EXT=<unpacked Butter dir> [FIXTURE=math12] [VIDEO=<file.mp4>] \
//   node lab/harness/notice-theme-switch-live.mjs
// Checks: notice-dark, notice-light, bookmark-removed, theme-restored. Exit 0 all pass,
// 1 on a failed check, 2 on setup or harness error. Use an outer lock and lab-restore.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ANSWER } from './bookmarks-live/page.mjs';
import { storeOps } from './bookmarks-live/store.mjs';
import { butterDriver } from './driver/butter.mjs';

const env = process.env;
const HOST = 'chatgpt-butter-bookmark-notice[data-top]';
const COOKIE = 'codex_appearance_theme';
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = (message) => console.log(`REPORT ${message}`);
let fails = 0;
function verdict(ok, check, why) {
  if (!ok) fails++;
  console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`);
}

let lab, browser, context, page, scratch, video, store, original, notice, bookmark, target;
let saveAttempted = false;
let stage = 'lab setup';
let exit = 0;

function requireThat(ok, reason) {
  if (!ok) throw new Error(reason);
}
const safeError = (error) => String(error.message).split('\n')[0].replace(/https?:\/\/\S+/g, '<url>');
const readCookie = async () => (await context.cookies('https://chatgpt.com')).find((c) => c.name === COOKIE);
const theme = () =>
  page.evaluate(() => ({
    dataTheme: document.documentElement.getAttribute('data-theme'),
    appearanceMode: document.documentElement.getAttribute('data-appearance-mode'),
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
    localTheme: localStorage.getItem('theme'),
  }));
const visibleHost = () => page.locator(`${HOST}[data-visible]`);
const radio = (label) => page.locator(`input[aria-label="${label}"]`).first().locator('xpath=..');

// The same ChatGPT settings route as rail-theme-switch-live.mjs. Close the modal after each
// measurement so the recording can show the whole notice against the chat.
async function openAppearance() {
  stage = 'ChatGPT profile menu';
  await page.getByRole('button', { name: 'Open profile menu' }).click({ timeout: 10000 });
  stage = 'ChatGPT Settings';
  await page.getByRole('menuitem', { name: /^Settings$/ }).first().click({ timeout: 10000 });
  stage = 'ChatGPT Appearance';
  await page.getByRole('button', { name: 'Appearance', exact: true }).click({ timeout: 10000 });
  await radio('Dark').waitFor({ state: 'visible', timeout: 10000 });
  await radio('Light').waitFor({ state: 'visible', timeout: 10000 });
}
async function closeSettings() {
  const modal = page.locator('[role="dialog"][aria-modal="true"]:visible').first();
  if (await modal.count()) {
    await page.keyboard.press('Escape');
    await modal.waitFor({ state: 'hidden', timeout: 1500 }).catch(() => {});
    if (await modal.count()) {
      await modal.getByRole('button', { name: /^close$/i }).first().click({ timeout: 5000 });
      await modal.waitFor({ state: 'hidden', timeout: 5000 });
    }
  } else if (new URL(page.url()).pathname.startsWith('/settings/appearance')) {
    await page.goBack({ waitUntil: 'commit', timeout: 10000 });
  }
}

async function selectBookmark() {
  await page.locator(target.css).nth(target.index).scrollIntoViewIfNeeded({ timeout: 5000 });
  await bookmark.selectContents(target);
  await bookmark.cell('bookmark').click({ timeout: 5000 });
}
async function mountNotice() {
  stage = 'save bookmark';
  bookmark = butterDriver({ page });
  const css = `${ANSWER} p`;
  const index = await page.locator(css).evaluateAll((paragraphs) =>
    paragraphs.findLastIndex((p) => {
      const r = p.getBoundingClientRect();
      return r.top > 90 && r.bottom < innerHeight - 140 && r.width > 0 && p.textContent.trim().length > 40;
    }),
  );
  requireThat(index >= 0, 'no visible fixture paragraph to bookmark');
  target = { css, index };
  saveAttempted = true;
  await selectBookmark();
  await visibleHost().locator('.note.saved').waitFor({ state: 'visible', timeout: 5000 });
  requireThat((await store.count()) === 1, 'expected one stored bookmark');
  report(`bookmark saved; notice expanded: ${await notice.locator('.note.first').count() === 1}`);
  await notice.evaluate((host, recording) => {
    const html = document.documentElement;
    const watch = (window.__noticeThemeWatch = { host, attributes: [], flips: [] });
    new MutationObserver((records) => {
      watch.attributes.push(...records.map((m) => m.attributeName));
    }).observe(html, { attributes: true });
    new MutationObserver(() => {
      watch.flips.push([performance.now(), host.hasAttribute('data-dark')]);
    }).observe(host, { attributes: true, attributeFilter: ['data-dark'] });
    if (recording) {
      const privacy = document.createElement('style');
      privacy.textContent = '.ex { visibility: hidden !important; }';
      host.shadowRoot.append(privacy);
    }
  }, !!env.VIDEO);
}

async function measure(label) {
  stage = `pick ${label} in ChatGPT Appearance`;
  const wanted = label.toLowerCase();
  const option = radio(label);
  await option.evaluate((el) => {
    const watch = window.__noticeThemeWatch;
    watch.attributes.length = 0;
    watch.flips.length = 0;
    watch.pickedAt = undefined;
    el.addEventListener('keydown', () => { watch.pickedAt = performance.now(); }, { capture: true, once: true });
  });
  // The open notice can cover part of the Appearance preview cards. Use the native radio's
  // keyboard activation, which takes the same settings path without needing an exposed hit point.
  await option.locator('input').press('Space', { timeout: 10000 });
  await pause(1000);
  const after = await page.evaluate((selector) => {
    const watch = window.__noticeThemeWatch;
    const host = document.querySelector(selector);
    const html = document.documentElement;
    return {
      sameHost: !!host && watch?.host === host,
      shown: host?.hasAttribute('data-visible') ?? false,
      hostDark: host?.hasAttribute('data-dark') ?? null,
      dataTheme: html.getAttribute('data-theme'),
      appearanceMode: html.getAttribute('data-appearance-mode'),
      colorScheme: getComputedStyle(html).colorScheme,
      attributes: [...new Set(watch?.attributes)],
      flipsMs: watch?.flips.map(([at, dark]) => [Math.round(at - watch.pickedAt), dark]) ?? [],
      sampledMs: Math.round(performance.now() - watch?.pickedAt),
    };
  }, HOST);
  report(`${label}: ${JSON.stringify(after)}`);
  requireThat(Number.isFinite(after.sampledMs) || !after.sameHost, 'the theme radio did not receive the key');
  const dark = wanted === 'dark';
  const slow = after.flipsMs.some(([ms, value]) => value === dark && ms > 1000);
  verdict(
    after.sameHost && after.dataTheme === wanted && after.hostDark === dark && !slow,
    `notice-${wanted}`,
    `the same host: ${after.sameHost}; ChatGPT data-theme: ${after.dataTheme}; notice data-dark: ${after.hostDark}${slow ? ' (changed after 1 s)' : ''}`,
  );
  stage = 'close ChatGPT Settings';
  await closeSettings();
  if (after.sameHost && !after.shown) {
    // Measure before re-showing: a new render cannot stand in for the host responding in place.
    stage = `re-show notice after ${label}`;
    await selectBookmark();
    await visibleHost().locator('.note.already').waitFor({ state: 'visible', timeout: 5000 });
    requireThat(await notice.evaluate((host) => window.__noticeThemeWatch.host === host), 'notice host replaced');
    report(`${label}: the notice auto-hid and the existing host re-showed without a reload`);
  }
}

async function startVideo() {
  // Like rail-demo.mjs, capture just one X11 region. Anchor the crop to the card and leave a
  // margin of ChatGPT's page around it. The crop starts below the browser chrome and page title.
  const crop = await notice.evaluate((host) => {
    const r = host.getBoundingClientRect();
    const x = Math.ceil(screenX + r.left);
    const y = Math.round(screenY + outerHeight - innerHeight + r.top - 12);
    return { x, y, width: Math.floor((screenX + innerWidth - x) / 2) * 2, height: Math.ceil((r.height + 36) / 2) * 2 };
  });
  const ff = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '12',
    '-video_size', `${crop.width}x${crop.height}`, '-i', `${lab.display}+${crop.x},${crop.y}`,
    '-t', '20', '-c:v', 'libx264', '-threads', '2', '-preset', 'ultrafast', '-crf', '16',
    '-pix_fmt', 'yuv420p', env.VIDEO,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = new Promise((resolve) => {
    ff.on('error', () => resolve(false));
    ff.on('close', (code) => resolve(code === 0));
  });
  video = async () => {
    if (ff.exitCode === null) ff.stdin.end('q');
    requireThat(await done, 'FFmpeg could not save the capture');
  };
  ff.stdin.on('error', () => {});
  report(`capture crop: ${JSON.stringify(crop)}`);
  await pause(650);
}

async function removeBookmark() {
  const undo = visibleHost().locator('.note.saved button[data-notice="undo"]');
  if (await undo.count()) {
    await undo.click({ timeout: 5000 });
    report('bookmark cleanup used notice Undo');
  } else {
    const dot = page.locator('chatgpt-butter-nav .bdot:not(.gone)').first();
    await dot.waitFor({ state: 'attached', timeout: 5000 });
    const index = Number(await dot.getAttribute('data-q'));
    const rail = page.locator('chatgpt-butter-nav');
    const mark = index < 0 ? rail.locator('.more') : rail.locator('.tick').nth(index);
    await mark.focus();
    await page.keyboard.press('ArrowLeft');
    await rail.locator('.x').first().click({ timeout: 5000 });
    report('bookmark cleanup used the rail ×');
  }
  for (let remaining = 20; remaining && (await store.count()); remaining--) await pause(100);
}

async function restoreTheme() {
  if (original.cookie) await context.addCookies([original.cookie]);
  else await context.clearCookies({ name: COOKIE });
  await page.evaluate(
    (value) => value === null ? localStorage.removeItem('theme') : localStorage.setItem('theme', value),
    original.theme.localTheme,
  );
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('chatgpt-butter-nav[data-on]').waitFor({ state: 'attached', timeout: 20000 });
  const restored = await theme();
  const cookieMatches = (await readCookie())?.value === original.cookie?.value;
  const matches = JSON.stringify(restored) === JSON.stringify(original.theme);
  report(`theme after reload: ${restored.dataTheme}; cookie restored: ${cookieMatches}; localStorage.theme restored: ${restored.localTheme === original.theme.localTheme}`);
  verdict(matches && cookieMatches, 'theme-restored', 'the cookie or theme differs after reload');
}

async function cleanup(label, action) {
  try {
    await action();
  } catch (error) {
    console.log(`HARNESS ERROR (${label}): ${safeError(error)}`);
    exit = 2;
  }
}

try {
  requireThat(env.LAB_ID && env.LAB_OWNER && env.EXT, 'LAB_ID=, LAB_OWNER= and EXT= are required');
  const L = await import(pathToFileURL(path.join(os.homedir(), '.local/share/chatgpt-lab/lib/lab.mjs')).href);
  lab = L.getLab(env.LAB_ID);
  const held = (await fs.readFile(path.join(lab.lockPath, 'owner'), 'utf8')).split('\n')[0].trim();
  requireThat(held === env.LAB_OWNER, 'the caller must hold this lab lock');
  const fixture = L.fixture(lab, env.FIXTURE || 'math12');

  // Snap Chromium cannot read hidden worktrees or the host's /tmp.
  scratch = await fs.mkdtemp(path.join(os.homedir(), 'snap/chromium/common/butter-notice-theme-'));
  const extension = path.join(scratch, 'extension');
  await fs.cp(path.resolve(env.EXT), extension, { recursive: true });
  execFileSync(path.join(L.root(), 'bin/lab'), ['restart-browser'], {
    env: {
      ...env,
      LAB_EXTENSIONS: extension,
      LAB_FLAGS: `--disable-extensions-except=${extension} --hide-crash-restore-bubble`,
    },
    stdio: 'pipe',
    timeout: 15000,
  });
  for (let n = 0; n < 40 && !(await L.cdpVersion(lab)); n++) await pause(500);
  requireThat(await L.cdpVersion(lab), 'lab browser did not start');
  ({ browser, context } = await L.connect(lab));
  requireThat(typeof (await L.sendGuard(context, lab)) === 'function', 'send guard was not installed');
  report(`lab ${lab.id}; Chromium ${browser.version()}; send guard on`);
  const worker = context.serviceWorkers().find((w) => w.url().startsWith('chrome-extension:')) ??
    await context.waitForEvent('serviceworker', { predicate: (w) => w.url().startsWith('chrome-extension:'), timeout: 15000 });
  store = storeOps(worker);
  page = context.pages().find((p) => p.url().startsWith('https://chatgpt.com')) ?? (await context.newPage());
  for (const other of context.pages()) if (other !== page) await other.close();

  stage = 'open fixture';
  await page.bringToFront();
  await page.goto(fixture, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('.thread-scroll-container:visible [data-turn-key]').first().waitFor({ state: 'attached', timeout: 30000 });
  await page.locator('chatgpt-butter-nav[data-on]').waitFor({ state: 'attached', timeout: 20000 });
  notice = page.locator(HOST);
  original = { cookie: await readCookie(), theme: await theme() };
  report(`original theme: ${original.theme.dataTheme}; appearance mode: ${original.theme.appearanceMode}`);
  if (original.theme.dataTheme !== 'light') {
    await openAppearance();
    await radio('Light').locator('input').press('Space', { timeout: 10000 });
    await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light', null, { timeout: 3000 });
    await closeSettings();
    report('set Light in ChatGPT before mounting the notice');
  }
  await mountNotice();
  requireThat((await notice.getAttribute('data-dark')) === null, 'expected a light notice before the first switch');
  if (env.VIDEO) {
    stage = 'start notice capture';
    await startVideo();
  }
  await openAppearance();
  await measure('Dark');
  await pause(850);
  await openAppearance();
  await measure('Light');
  await pause(850);
} catch (error) {
  console.log(`HARNESS ERROR (${stage}): ${safeError(error)}`);
  exit = 2;
} finally {
  if (video) await cleanup('capture', video);
  if (saveAttempted) {
    await cleanup('close ChatGPT Settings', closeSettings);
    await cleanup('bookmark removal', async () => {
      try {
        if (await store.count()) await removeBookmark();
      } finally {
        const remaining = await store.count();
        verdict(remaining === 0, 'bookmark-removed', `${remaining} test bookmarks remain in the temporary install`);
        if (remaining) {
          await store.clear();
          report('cleared the temporary install’s remaining test bookmarks after UI cleanup failed');
        }
      }
    });
  }
  if (original) await cleanup('theme restore', restoreTheme);
  if (browser) await cleanup('browser disconnect', () => browser.close());
  if (scratch) await cleanup('temporary extension copy', () => fs.rm(scratch, { recursive: true, force: true }));
}
console.log(`SUMMARY notice-theme-switch: ${fails} FAIL${fails === 1 ? '' : 's'}`);
process.exitCode = exit || (fails ? 1 : 0);
