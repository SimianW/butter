// Records the final steps of six rail tick jumps on the live math12 fixture for #160.
// The caller restarts Chromium and holds the lab and perf locks. NATIVE=1 checks for the rail
// after an extension-free restart. Output contains only fixture labels, counts and geometry.
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { installProbe } from '../../../../lab/harness/rail-jump-live-page.mjs';
import { installScrollProbe } from '../../../../lab/harness/rail-jump-scroll-probe.mjs';
import { setStart } from '../../../../lab/harness/rail-jump-start.mjs';

const L = await import(path.join(os.homedir(), '.local/share/chatgpt-lab/lib/lab.mjs'));
const lab = L.getLab(process.env.LAB_ID);
let fixture;
const native = process.env.NATIVE === '1';
let browser, context, popup, previousSettings;

try {
  for (let i = 0; i < 30 && !(await L.cdpVersion(lab)); i++) await new Promise(r => setTimeout(r, 500));
  ({ browser, context } = await L.connect(lab));
  await L.sendGuard(context, lab);
  const extensions = L.browserArgs(lab)?.extensions ?? [];
  if (native ? extensions.length : extensions.length !== 1) throw new Error('unexpected extension count');
  const page = context.pages()[0] ?? await context.newPage();
  if (!native) {
    const id = [...createHash('sha256').update(extensions[0]).digest('hex').slice(0, 32)]
      .map(h => String.fromCharCode(97 + parseInt(h, 16))).join('');
    popup = await context.newPage();
    await popup.goto(`chrome-extension://${id}/popup/popup.html`);
    previousSettings = await popup.evaluate(async () => (await chrome.storage.local.get('butter')).butter ?? null);
    await popup.evaluate(async () => {
      const { butter = {} } = await chrome.storage.local.get('butter');
      await chrome.storage.local.set({ butter: { ...butter, enabled: true, opts: { ...butter.opts, rail: true, older: true, seek: true } } });
    });
  }

  const cdp = await context.newCDPSession(page);
  const worlds = new Map();
  cdp.on('Runtime.executionContextCreated', ({ context }) => worlds.set(context.id, context));
  cdp.on('Runtime.executionContextsCleared', () => worlds.clear());
  await cdp.send('Runtime.enable');
  for (const name of (process.env.FIXTURES || 'math12').split(',')) {
    const url = L.fixture(lab, name);
    await page.goto('about:blank');
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.bringToFront();
    await page.locator('.ProseMirror:visible').first().waitFor();
    const chat = () => new URL(page.url()).pathname === new URL(url).pathname;
    if (chat()) {
      const hasTurns = await page.locator('.thread-scroll-container:visible [data-turn-key]').first()
        .waitFor({ state: 'attached', timeout: 20000 }).then(() => true, () => false);
      if (hasTurns) { fixture = name; break; }
    }
    console.log(`REPORT fixture ${name} unavailable: ${chat() ? 'chat path, no visible turns' : 'redirected outside a chat'}`);
  }
  if (!fixture) throw new Error('no requested fixture opened with visible turns');
  const rail = page.locator('chatgpt-butter-nav[data-on]');
  if (native) {
    const railHosts = await page.locator('chatgpt-butter-nav').count();
    console.log(`REPORT native ${fixture} extensions=${extensions.length} rail_hosts=${railHosts}`);
    if (railHosts) throw new Error('unexpected rail in the native control');
  } else {
    await rail.waitFor({ state: 'attached' });
    const ticks = rail.locator('.tick');
    await ticks.first().waitFor();
    await page.evaluate(installProbe);
    const world = [...worlds.values()].find(c => c.auxData?.type === 'isolated' && c.origin.startsWith('chrome-extension://'));
    if (!world) throw new Error('Butter isolated world unavailable');
    const injected = await cdp.send('Runtime.evaluate', {
      contextId: world.id,
      expression: `(${installScrollProbe.toString()})('ISOLATED')`,
    });
    if (injected.exceptionDetails) throw new Error('could not install isolated scroll probe');

    let stable = 0, count = 0;
    for (let attempt = 0; attempt < 20 && stable < 3; attempt++) {
      await page.evaluate(() => {
        const s = [...document.querySelectorAll('.thread-scroll-container')].find(s => s.clientHeight);
        s.scrollTop = 280;
      });
      await page.waitForTimeout(30);
      await page.evaluate(() => window.__railJumpLive.edge('top'));
      await page.waitForTimeout(700);
      const now = await ticks.count();
      stable = now === count ? stable + 1 : 0;
      count = now;
    }
    if (count < 6 || stable < 3) throw new Error(`fixture did not settle with enough ticks (${count})`);
    console.log(`REPORT fixture ${fixture} ticks=${count}`);

    const unpin = async () => {
      await page.mouse.move(1000, 420);
      await page.mouse.wheel(0, 1);
      await page.waitForTimeout(100);
    };
    const jumps = [];
    for (let n = 0; n < 6; n++) {
      const from = n % 2 ? 'end-pinned' : 'top-unpinned';
      const to = from === 'end-pinned' ? 0 : count - 1;
      const start = await setStart(page, from, { unpin });
      if (!start.ok) throw new Error(`jump ${n + 1} start did not hold: ${start.why}`);
      const tick = await ticks.nth(to).boundingBox();
      if (!tick) throw new Error(`tick ${to + 1} unavailable`);
      await page.evaluate(() => {
        const s = [...document.querySelectorAll('.thread-scroll-container')].find(s => s.clientHeight);
        const at = performance.now();
        const samples = [], calls = [];
        let frame;
        const onCall = (event) => {
          const { kind, at: t, y, value, args, stack } = JSON.parse(event.detail);
          if (event.target !== s) return;
          if (kind === 'scrollTo:before' && args[0]?.behavior === 'smooth' && stack.includes('/rail/trip.js:'))
            calls.push({ t: t - at, type: stack.includes('arrive') ? 'arrive' : 'depart', y, target: args[0].top });
          if (kind === 'scrollTop:before' && stack.includes('/rail/jump.js:'))
            calls.push({ t: t - at, type: 'rail write', y, target: value, observer: /ResizeObserver|jump\.js:89:|jump\.js:90:/.test(stack) });
        };
        const sample = () => {
          samples.push({ t: performance.now() - at, y: s.scrollTop });
          frame = requestAnimationFrame(sample);
        };
        document.addEventListener('rail-scroll-probe', onCall);
        document.dispatchEvent(new Event('rail-probe-start'));
        frame = requestAnimationFrame(sample);
        window.finishRailSlide = () => {
          cancelAnimationFrame(frame);
          document.removeEventListener('rail-scroll-probe', onCall);
          document.dispatchEvent(new Event('rail-probe-stop'));
          return { samples, calls };
        };
      });
      await page.mouse.click(tick.x + tick.width / 2, tick.y + tick.height / 2);
      await page.mouse.move(1000, 420);
      // The build's normal trip deadline is 12 s. Give it time to settle after that too.
      await page.waitForTimeout(14000);
      const { samples, calls } = await page.evaluate(() => window.finishRailSlide());
      const arrive = calls.find(c => c.type === 'arrive');
      const final = samples.at(-1).y;
      const lastMove = samples.findLastIndex((s, i) => i > 0 && Math.abs(s.y - samples[i - 1].y) > 1);
      const begin = Math.max(arrive?.t ?? 0, (samples[lastMove]?.t ?? 0) - 400);
      const first = Math.max(0, samples.findIndex(s => s.t >= begin) - 1);
      const frames = samples.slice(first, Math.max(first, lastMove) + 1);
      const steps = frames.slice(1).map((s, i) => ({ ...s, step: Math.abs(s.y - frames[i].y), gap: s.t - frames[i].t }));
      const largest = steps.reduce((max, s) => s.step > max.step ? s : max, { step: 0 });
      const snap = steps.some(s => s.step > 100 && Math.abs(s.y - final) <= 1);
      jumps.push({ from, to: to + 1, start, arrive, final, largest, snap, frames, calls });
      console.log(`REPORT jump ${n + 1} ${from}→Q${to + 1} start=${start.y} final=${Math.round(final)} slide=${arrive ? 'yes' : 'unobserved'} largest_step=${Math.round(largest.step)} frame_gap=${Math.round(largest.gap ?? 0)}ms snap=${snap}`);
      await fs.writeFile(process.env.OUT, JSON.stringify({ fixture, jumps }, null, 2) + '\n');
    }
  }
} catch (error) {
  console.error(`HARNESS ERROR: ${error.message.split('\n')[0].replace(/https?:\/\/\S+/g, '<private-url>')}`);
  process.exitCode = 2;
} finally {
  if (previousSettings !== undefined && popup) {
    const restored = await popup.evaluate(async (value) => {
      await (value === null ? chrome.storage.local.remove('butter') : chrome.storage.local.set({ butter: value }));
      return (await chrome.storage.local.get('butter')).butter ?? null;
    }, previousSettings);
    console.log(`REPORT options put back: ${JSON.stringify(restored) === JSON.stringify(previousSettings)}`);
  }
  await browser?.close();
}
