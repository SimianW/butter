// Records the slide-in of the wash scenario's first rail jump (#160) on the synthetic bookmarks
// fixture, at normal speed during capture and three times slower in the GIF. A frame log beside the
// GIF measures the jump independently of Playwright video's sampling. The fixture serves every
// request locally. Use the same script for before and after, with EXT_DIR picking the unpacked build:
//   EXT_DIR=extension OUT=/tmp/after.gif xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/rail-slide-gif.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { launchBookmarks } from './bookmarks/harness.mjs';
import washScenario from './bookmarks/scenarios/wash.mjs';
import { PARA, T, WASH, washDriver } from './bookmarks/wash.mjs';
import { installScrollProbe } from './rail-jump-scroll-probe.mjs';
import { installed, repo } from './runner/chromium.mjs';

if (!process.env.DISPLAY) throw new Error('run under xvfb-run or another X display');
const ext = path.resolve(process.env.EXT_DIR || path.join(repo, 'extension'));
const out = path.resolve(process.env.OUT || '/tmp/rail-slide.gif');
if (path.extname(out) !== '.gif') throw new Error('OUT must end in .gif');
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'rail-slide-gif-'));
const cleanups = [];
const defer = (fn) => cleanups.push(fn);

async function launch({ viewport = { width: 1400, height: 900 }, args, options }) {
  const context = await chromium.launchPersistentContext(path.join(tmp, 'profile'), {
    channel: 'chromium',
    viewport,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, ...args],
    ...options,
    headless: false,
    recordVideo: { dir: path.join(tmp, 'video'), size: viewport },
  });
  defer(() => context.close());
  const errors = [];
  context.on('page', (page) => page.on('pageerror', (error) => errors.push(error.message)));
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  await installed(worker);
  return { context, worker, errors };
}

async function startProbe(page, session, contexts, scroller) {
  const world = [...contexts.values()].find((c) => c.auxData?.type === 'isolated' && c.origin.startsWith('chrome-extension://'));
  if (!world) throw new Error('Butter isolated world unavailable');
  const result = await session.send('Runtime.evaluate', {
    contextId: world.id,
    expression: `(${installScrollProbe.toString()})('ISOLATED')`,
  });
  if (result.exceptionDetails) throw new Error('could not install isolated scroll probe');

  await page.evaluate(({ scroller, wash }) => {
    const sc = document.querySelector(scroller);
    if (sc.scrollTop !== 0) throw new Error('the chat did not stay at the top');
    const caption = document.body.appendChild(document.createElement('div'));
    caption.textContent = 'Bookmark jump · Playback 3× slower';
    caption.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647;' +
      'padding:6px 12px;border-radius:8px;background:#111;color:#fff;font:600 22px system-ui,sans-serif;pointer-events:none';
    const frames = [], writes = [];
    let slide, washAt, next;
    const onProbe = (event) => {
      if (event.target !== sc) return;
      const { at, kind, args, stack, value, y } = JSON.parse(event.detail);
      if (kind === 'scrollTo:before' && args[0]?.behavior === 'smooth' && stack.includes('Object.arrive'))
        slide = { at, from: y, target: args[0].top };
      if (slide && kind === 'scrollTop:before' && stack.includes('/rail/jump.js:'))
        writes.push({ at, from: y, target: value, caller: stack.split('\n').at(3)?.trim() });
    };
    const sample = () => {
      const t = performance.now();
      frames.push({ t, top: sc.scrollTop });
      if (washAt === undefined && document.querySelector(wash)?.shadowRoot?.querySelector('i')) washAt = t;
      next = requestAnimationFrame(sample);
    };
    document.addEventListener('rail-scroll-probe', onProbe);
    document.dispatchEvent(new Event('rail-probe-start'));
    next = requestAnimationFrame(sample);
    window.finishRailSlide = () => {
      cancelAnimationFrame(next);
      document.removeEventListener('rail-scroll-probe', onProbe);
      document.dispatchEvent(new Event('rail-probe-stop'));
      return { slide, frames, washAt, writes };
    };
  }, { scroller, wash: WASH });
}

function measure({ slide, frames, washAt, writes }) {
  if (!slide || washAt === undefined) throw new Error('the trip did not slide in and wash its bookmark');
  const start = Math.max(0, frames.findIndex((frame) => frame.t >= slide.at) - 1);
  const end = frames.findLastIndex((frame, i) => i > start && frame.t <= washAt && frame.top !== frames[i - 1].top);
  if (end <= start) throw new Error('the slide did not move the scroller');
  const elapsed = (t) => Number((t - slide.at).toFixed(2));
  const samples = frames.slice(start, end + 1).map(({ t, top }) => ({ ms: elapsed(t), scrollTop: top }));
  const steps = samples.slice(1).map((frame, i) => ({ ...frame, step: Math.abs(frame.scrollTop - samples[i].scrollTop) }));
  const largest = steps.reduce((max, step) => step.step > max.step ? step : max);
  const washFrames = frames.filter((frame) => frame.t >= washAt).map((frame) => frame.top);
  return {
    slide: { from: slide.from, target: slide.target },
    largest,
    washAtMs: elapsed(washAt),
    movementAfterWash: Math.max(...washFrames) - Math.min(...washFrames),
    writes: writes.map(({ at, ...write }) => ({ ms: elapsed(at), ...write })),
    frames: samples,
  };
}

function toGif(video) {
  const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=nw=1:nk=1', video], { encoding: 'utf8' }));
  // Keep the hover, click, travel and wash, cutting the fixture's setup at the start of the video.
  const start = Math.max(0, duration - 3.15);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(start), '-i', video, '-filter_complex_threads', '1',
    '-vf', 'setpts=3*(PTS-STARTPTS),fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff:max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=5',
    out]);
}

try {
  const { start, report } = await launchBookmarks({ markup: 'live', shots: path.join(tmp, 'shots'), defer, launch });
  const qa = await start(washScenario, () => {});
  const { page, context } = qa;
  const { openChat, sc, rowJump, waitWash } = washDriver(qa);
  const session = await context.newCDPSession(page);
  const contexts = new Map();
  session.on('Runtime.executionContextCreated', ({ context }) => contexts.set(context.id, context));
  session.on('Runtime.executionContextsCleared', () => contexts.clear());
  await session.send('Runtime.enable');
  await openChat('light');
  await page.evaluate((sc) => { document.querySelector(sc).scrollTop = 0; }, sc);
  await page.waitForTimeout(300);
  await startProbe(page, session, contexts, sc);
  await rowJump(T, PARA);
  await waitWash();
  await page.waitForTimeout(650);
  const data = measure(await page.evaluate(() => window.finishRailSlide()));
  const { errors, foreign } = report();
  if (errors.length || foreign.length) throw new Error(`fixture errors=${errors.length}, foreign requests=${foreign.length}`);
  const video = page.video();
  await page.close();
  await fs.mkdir(path.dirname(out), { recursive: true });
  toGif(await video.path());
  if ((await fs.stat(out)).size > 3_000_000) throw new Error('the GIF exceeds 3 MB');
  await fs.writeFile(out.replace(/\.gif$/, '.json'), JSON.stringify(data, null, 2) + '\n');
  console.log(`REPORT slide frames=${data.frames.length} largest_step=${data.largest.step} at=${Math.round(data.largest.ms)}ms`);
} finally {
  for (const cleanup of cleanups.reverse()) await cleanup();
  await fs.rm(tmp, { recursive: true, force: true });
}
