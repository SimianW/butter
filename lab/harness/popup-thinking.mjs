// Fixture only, headless, no lab lock, no ChatGPT requests: what the real popup says about Smoother
// streaming while an answer thinks before it writes (notes/runs/2026-11-28-stream-unavailable).
//
//   [EXT_DIR=<unpacked build>] [OUT=<file.gif>] node lab/harness/popup-thinking.mjs
//
// Its own Chromium with the extension (EXT_DIR, default this checkout's extension/), a synthetic
// chat served at a chatgpt.com address, and the real popup page in a second tab, asking that chat
// for its status as the popup does once a second. The chat's answer goes in progress and stays
// without text for THINK_MS (a model that thinks first), then its text comes through a callback
// with the source of ChatGPT's smoother, which stream/throttle-main.js matches. A second chat
// writes its text through another callback: the real fault, a page Butter no longer matches.
//
// Verdict lines, exit 1 on any FAIL, 2 on a setup error:
//   thinking-not-a-fault   the row never shows the fault while the answer has no text, and no
//                          failure is stored
//   writing-not-a-fault    nor while the text comes through the smoother's callback, or after
//   mismatch-is-a-fault    the row shows the fault once text has come another way for a few seconds
// OUT also writes a GIF of the first chat and the popup side by side (800 px wide), from frames
// taken every FRAME_MS; the same steps on another build give a PR's before and after.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { repo } from './runner/chromium.mjs';

const env = process.env;
const ext = path.resolve(env.EXT_DIR || path.join(repo, 'extension'));
const out = env.OUT ? path.resolve(env.OUT) : null;
const THINK_MS = Number(env.THINK_MS || 4500),
  FRAME_MS = 125,
  W = 400,
  H = 540;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'popup-thinking-'));

const TEXT =
  'Sunlight is a mix of every colour. On its way down it meets the molecules of the air, which ' +
  'scatter short waves far more than long ones. Blue light is short, so it is sent across the ' +
  'whole sky and reaches your eye from every direction, while red and yellow mostly pass straight ' +
  'through. At sunset the light crosses much more air, most of the blue is scattered away from ' +
  'your line of sight, and what is left looks orange and red.';

// The synthetic chat: ChatGPT's scroller, inline-size wrapper, turns and markdown root, by the
// selectors Butter reads. `fx.think()` puts the answer in progress with no text;
// `fx.write(how, msPerChar)` reveals TEXT by elapsed time, as ChatGPT's smoother does, through its
// callback ('smoother': the arrow function below has that callback's exact source) or through
// another one ('other'). Its address is not a conversation's (/c/<id>), so the question rail,
// which has no conversation to read here, is not expected and reports nothing.
const chatPage = (title) => `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
  body { margin: 0; font: 15px/1.55 system-ui, sans-serif; color: #1f1f1f; background: #fff; }
  .thread-scroll-container { height: 100vh; overflow: auto; }
  .col { max-width: 330px; margin: 0 auto; padding: 18px 16px 60px; }
  [data-turn-key] { margin: 0 0 18px; }
  [data-user-message-bubble] { background: #f1f1f1; border-radius: 18px; padding: 8px 14px; margin-left: 90px; }
  .thinking { color: #8a8a8a; animation: pulse 1.2s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: 0.45; } }
  #cap { position: fixed; left: 12px; bottom: 12px; padding: 5px 11px; border-radius: 8px; background: #111; color: #fff; font: 600 13px system-ui, sans-serif; }
</style></head><body>
<div class="thread-scroll-container"><div class="[container-type:inline-size] min-h-full" style="container-type:inline-size"><div class="col">
  <article data-turn-key="question"><div data-user-message-bubble>Why is the sky blue?</div></article>
  <article data-turn-key="answer" id="answer"><div class="thinking" hidden>Thinking…</div>
    <div data-markdown-text-style="assistant-message"><p id="text"></p></div></article>
</div></div></div>
<div id="cap">Question sent</div>
<script>
  const answer = document.getElementById('answer'), text = document.getElementById('text');
  const thinking = document.querySelector('.thinking'), cap = document.getElementById('cap');
  const TEXT = ${JSON.stringify(TEXT)};
  const smoother = {
    frame: void 0, start: 0, done: null, other: false, rate: 8,
    publish() {
      const n = Math.min(TEXT.length, Math.floor((performance.now() - this.start) / this.rate));
      text.textContent = TEXT.slice(0, n);
      if (n < TEXT.length) return this.arm();
      answer.setAttribute('data-talvt-turn-state', 'complete');
      cap.textContent = 'Answer complete';
      this.done();
    },
    arm() {
      if (this.frame !== void 0) return;
      if (this.other) this.frame = requestAnimationFrame(() => { this.frame = void 0; this.publish(); });
      else this.frame = requestAnimationFrame(() => { this.frame = void 0, this.publish() });
    },
  };
  window.fx = {
    think() {
      answer.setAttribute('data-talvt-turn-state', 'in_progress');
      thinking.hidden = false;
      cap.textContent = 'Answer started: thinking, no text yet';
    },
    write(how, msPerChar) {
      thinking.hidden = true;
      cap.textContent = 'Answer text arriving';
      smoother.other = how === 'other';
      smoother.rate = msPerChar;
      smoother.start = performance.now();
      return new Promise((done) => { smoother.done = done; smoother.arm(); });
    },
  };
</script></body></html>`;

let context,
  exit = 0;
const verdict = (ok, name, why) => {
  console.log(ok ? `PASS ${name}` : `FAIL ${name}: ${why}`);
  if (!ok) exit = 1;
};
try {
  context = await chromium.launchPersistentContext(path.join(tmp, 'profile'), {
    headless: true,
    channel: 'chromium',
    viewport: { width: W, height: H },
    colorScheme: 'light',
    locale: 'en-US',
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
  });
  const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
  // The install event's own settings write (builds with the marker); others just wait 2 s.
  for (let i = 0; i < 40; i++) {
    if (await worker.evaluate(async () => (await chrome.storage.local.get('butter')).butter?.defaultsVersion)) break;
    await pause(50);
  }
  console.log(`REPORT build ${await worker.evaluate(() => chrome.runtime.getManifest().version_name)} at ${ext}`);
  const popupUrl = worker.url().replace(/\/[^/]+\/[^/]+$/, '/popup/popup.html');
  const urls = [1, 2].map((n) => `https://chatgpt.com/butter-fixture/thinking-${n}`);
  await context.route('https://chatgpt.com/**', (route) =>
    urls.includes(route.request().url())
      ? route.fulfill({ status: 200, contentType: 'text/html', body: chatPage('Fixture chat') })
      : route.abort(),
  );
  const chat = context.pages()[0] || (await context.newPage());
  const popup = await context.newPage();

  // Opens `url` in the chat tab and the popup on it. The popup asks "the active tab of this
  // window"; as a tab it would be that tab itself, so the question is answered with the chat's tab.
  const open = async (url) => {
    await chat.goto(url);
    await chat.bringToFront();
    await popup.goto(popupUrl);
    await popup.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.query = async () => [tab];
    });
    await popup.waitForSelector('#sw-streaming');
    await popup.waitForFunction(() => document.querySelector('.master .s')?.textContent === 'Working in this chat');
  };
  // The popup's Smoother streaming row: whether it shows the fault, and its second line.
  const row = () =>
    popup.evaluate(() => {
      const r = document.getElementById('sw-streaming').closest('.row');
      return { bad: r.classList.contains('bad'), line: r.querySelector('.d').textContent };
    });
  const stored = () => worker.evaluate(async () => (await chrome.storage.session.get('butterFailures')).butterFailures || {});
  // Samples the row every FRAME_MS until `until` settles, with a frame of both tabs when recording.
  // An `until` that rejects (the chat page closed, its script threw) ends the sampling and is
  // thrown from here, to the setup error below.
  const frames = [];
  let recording = false;
  const watch = async (until) => {
    let over = false,
      bad = 0,
      n = 0;
    const finished = Promise.resolve(until).finally(() => (over = true));
    finished.catch(() => {}); // awaited after the loop; not an unhandled rejection until then
    while (!over) {
      const at = Date.now();
      if (recording) {
        const i = String(frames.length).padStart(4, '0');
        const pair = [path.join(tmp, `chat-${i}.png`), path.join(tmp, `popup-${i}.png`)];
        await Promise.all([chat.screenshot({ path: pair[0] }), popup.screenshot({ path: pair[1] })]);
        frames.push(at);
      }
      n++;
      if ((await row()).bad) bad++;
      await pause(Math.max(0, FRAME_MS - (Date.now() - at)));
    }
    await finished;
    return { bad, n };
  };

  // 1. An answer that thinks, then writes through the smoother's callback.
  await open(urls[0]);
  recording = !!out;
  await watch(pause(600));
  await chat.evaluate(() => window.fx.think());
  const thinkingRow = await watch(pause(THINK_MS));
  const afterThinking = await stored();
  verdict(
    !thinkingRow.bad && !afterThinking.streaming,
    'thinking-not-a-fault',
    `the row showed the fault in ${thinkingRow.bad} of ${thinkingRow.n} samples over ${THINK_MS} ms with no answer text; stored failures ${JSON.stringify(afterThinking)}`,
  );
  const writingRow = await watch(chat.evaluate(() => window.fx.write('smoother', 8)));
  const tail = await watch(pause(1000));
  recording = false;
  const stats = await chat.evaluate(() => window.__butterStats);
  const afterWriting = await stored();
  console.log(`REPORT smoother callbacks matched while writing: ${JSON.stringify(stats)}; row "${(await row()).line}"`);
  verdict(
    stats?.smootherFrames > 0 && !writingRow.bad && !tail.bad && !afterWriting.streaming,
    'writing-not-a-fault',
    `__butterStats ${JSON.stringify(stats)}; the row showed the fault in ${writingRow.bad} of ${writingRow.n} samples while writing and ${tail.bad} of ${tail.n} after; stored failures ${JSON.stringify(afterWriting)}`,
  );

  // 2. Text that comes another way: the fault the row is for.
  await worker.evaluate(() => chrome.storage.session.remove('butterFailures'));
  await open(urls[1]);
  await chat.evaluate(() => window.fx.think());
  const mismatch = await watch(chat.evaluate(() => window.fx.write('other', 16)));
  const afterMismatch = await stored();
  verdict(
    mismatch.bad > 0 && !!afterMismatch.streaming?.throttle,
    'mismatch-is-a-fault',
    `the row showed the fault in ${mismatch.bad} of ${mismatch.n} samples while text came through another callback; stored failures ${JSON.stringify(afterMismatch)}`,
  );

  if (out) {
    // The frames' real rate, so the GIF plays at the speed it happened.
    const fps = ((frames.length - 1) * 1000) / (frames.at(-1) - frames[0]);
    const input = (name) => ['-framerate', fps.toFixed(3), '-i', path.join(tmp, `${name}-%04d.png`)];
    const filter = '[0:v][1:v]hstack=inputs=2,fps=8,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...input('chat'), ...input('popup'), '-filter_complex', filter, out]);
    const { size } = await fs.stat(out);
    console.log(`REPORT gif ${path.basename(out)}: ${frames.length} frames over ${((frames.at(-1) - frames[0]) / 1000).toFixed(1)} s, ${2 * W}x${H}, ${(size / 1e6).toFixed(2)} MB`);
  }
} catch (e) {
  console.error(`SETUP-ERROR ${e.stack || e.message}`);
  exit = 2;
} finally {
  await context?.close().catch(() => {});
  await fs.rm(tmp, { recursive: true, force: true });
}
process.exit(exit);
