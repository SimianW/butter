// What the popup's status poll says on live ChatGPT, once a second, with the page facts behind the
// three Smoother streaming probes (container, cv, throttle; shared/settings.js). Read-only: the
// send guard is on, nothing is typed or clicked on ChatGPT's page. On a lock you hold.
//
// LAB_ID=2 LAB_OWNER=<owner> [EXT=<unpacked build>] [FIXTURE=ats12] [SECONDS=15] [ATTACH=1]
//   [SHOT=<png>] node lab/harness/popup-status-live.mjs
//
// Without ATTACH it loads FIXTURE fresh and polls from the first turn. ATTACH=1 leaves the open
// ChatGPT tab as it is (another script is driving it, such as stream-replay-live.mjs) and only
// polls. Each second prints one `REPORT t=<s>` line: the three states, the recorded failures of
// the streaming group, and the facts. `PASS`/`FAIL streaming-never-failed` closes the run. Exit 1
// on a FAIL, 2 on a setup error: a run with no poll answered by a page that shows a chat judges
// nothing (the tab has no content script, or the chat did not load).
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as L from '/home/simon/.local/share/chatgpt-lab/lib/lab.mjs';
import { extensionId } from './runner/options.mjs';

const env = process.env;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
if (!env.LAB_OWNER) {
  console.error('LAB_OWNER required (take the lock first)');
  process.exit(2);
}
const lab = { ...L.getLab(env.LAB_ID || 2), owner: env.LAB_OWNER };
const SECONDS = Number(env.SECONDS || 15);
const attach = env.ATTACH === '1';

// In ChatGPT's page: the facts the probes read, by the selectors of shared/settings.js.
function facts() {
  const visible = (el) => {
    if (!el.getClientRects().length) return false;
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  const scroller = [...document.querySelectorAll('.thread-scroll-container')].find(visible);
  const scope = scroller || document;
  const turns = [
    ...scope.querySelectorAll('[data-turn-key], [data-testid^="conversation-turn-"]'),
  ].filter(visible);
  const wrappers = [...scope.querySelectorAll('div.\\[container-type\\:inline-size\\].min-h-full')];
  const wrapper = wrappers.find(visible);
  const busy = scope.querySelector('[data-talvt-turn-state="in_progress"]');
  const column = '[data-markdown-text-style="assistant-message"]';
  return {
    scroller: !!scroller,
    turns: turns.length,
    wrappers: wrappers.length,
    containerType: wrapper ? getComputedStyle(wrapper).containerType : null,
    seenTurns: scope.querySelectorAll('[data-turn-key][data-butter-seen]').length,
    busy: !!busy,
    // Text in the streaming answer: none while the model is still thinking.
    busyBlocks: busy ? busy.querySelectorAll(`${column} > *`).length : 0,
    stats: window.__butterStats ? { ...window.__butterStats } : null,
    hidden: document.visibilityState,
  };
}

let browser,
  popup,
  exit = 0;
try {
  if (env.EXT !== undefined && !attach) {
    execFileSync(path.join(L.root(), 'bin/lab'), ['restart-browser'], {
      env: { ...env, LAB_ID: String(lab.id), LAB_EXTENSIONS: env.EXT, LAB_FLAGS: '' },
      stdio: 'pipe',
    });
    for (let n = 0; n < 60 && !(await L.cdpVersion(lab)); n++) await pause(500);
    await pause(2500);
  }
  let context;
  ({ browser, context } = await L.connect(lab));
  if (typeof (await L.sendGuard(context, lab)) !== 'function') throw Error('send guard not installed');
  const dir = L.browserArgs(lab)?.extensions?.[0];
  if (!dir) throw Error('the lab browser has no extension');
  const page =
    context.pages().find((p) => p.url().startsWith('https://chatgpt.com')) ||
    (attach ? null : await context.newPage());
  if (!page) throw Error('no ChatGPT tab to attach to');
  popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId(dir)}/popup/popup.html`);
  console.log(`REPORT build ${await popup.evaluate(() => chrome.runtime.getManifest().version_name)}`);
  await page.bringToFront();
  if (!attach) {
    await popup.evaluate(() => chrome.storage.session.remove('butterFailures'));
    await page.goto('about:blank');
    await page.goto(L.fixture(lab, env.FIXTURE || 'ats12'), {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });
    await page
      .locator('.thread-scroll-container:visible [data-turn-key]')
      .first()
      .waitFor({ state: 'attached', timeout: 60000 });
  }
  await page.bringToFront();
  const tabId = await popup.evaluate(
    async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0].id,
  );
  const status = () =>
    popup.evaluate(
      (id) => chrome.tabs.sendMessage(id, { type: 'butter-status' }).catch((e) => ({ error: String(e) })),
      tabId,
    );
  const start = Date.now();
  let failed = 0,
    answered = 0,
    last = '';
  for (let i = 0; i <= SECONDS; i++) {
    const [s, f] = await Promise.all([status(), page.evaluate(facts).catch(() => null)]);
    const st = s?.states || {};
    const line = `states container=${st.container} cv=${st.cv} throttle=${st.throttle} failures=${JSON.stringify(s?.failures?.streaming || {})} facts=${JSON.stringify(f)}${s?.error ? ' error=' + s.error : ''}`;
    if (s?.failures?.streaming) failed++;
    if (s?.states && f?.turns > 0) answered++;
    // A line per change, and one every tenth second, keeps a long stream readable.
    const key = line.replace(/"stats":\{[^}]*\}/, '').replace(/"busyBlocks":\d+/, '');
    if (key !== last || i % 10 === 0) console.log(`REPORT t=${((Date.now() - start) / 1000).toFixed(1)} ${line}`);
    last = key;
    await pause(1000);
  }
  // The row the real popup page draws for the streaming group, from the same storage.
  const row = await popup.evaluate(async () => {
    const { butterFailures } = await chrome.storage.session.get('butterFailures');
    return JSON.stringify(butterFailures || {});
  });
  console.log(`REPORT stored failures at the end ${row}`);
  console.log(`REPORT polls answered by a page that shows a chat: ${answered} of ${SECONDS + 1}`);
  if (!answered) throw Error('no poll was answered by a page that shows a chat: nothing to judge');
  console.log(
    failed
      ? `FAIL streaming-never-failed: the streaming group was recorded failed in ${failed} of ${SECONDS + 1} polls`
      : 'PASS streaming-never-failed',
  );
  if (failed) exit = 1;
  // SHOT=<png>: the real popup page with those stored failures. As a tab it is itself the active
  // tab, so its first line reads "Open a ChatGPT chat to start"; the rows are the popup's.
  if (env.SHOT) {
    await popup.setViewportSize({ width: 420, height: 640 }).catch(() => {});
    await popup.bringToFront();
    await popup.reload();
    await pause(2500);
    await popup.locator('#popup').screenshot({ path: env.SHOT });
    console.log(`REPORT popup rows: ${JSON.stringify(await popup.locator('.row').evaluateAll((rows) => rows.map((r) => [r.querySelector('.n')?.textContent, r.classList.contains('bad'), r.querySelector('.d')?.textContent])))}`);
    await page.bringToFront();
  }
} catch (e) {
  console.error(`SETUP-ERROR ${e.message}`);
  exit = 2;
} finally {
  // The popup tab polls the active tab once a second: never leave it in the shared lab browser.
  await popup?.close().catch(() => {});
  await browser?.close().catch(() => {});
}
process.exit(exit);
