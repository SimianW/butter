// Records one Ask in branch question on the branch fixture, for a PR's before/after GIFs: a reply's
// text selected, the question box opened from the pill and held a moment, a question typed and
// Enter pressed, then the new tab from the working card to the settled page with the composer and
// ChatGPT's disclaimer row in view. The original tab's recording up to just after the Enter and the
// new tab's are joined into one clip.
// EXT_DIR picks the unpacked build (default this checkout's extension/), so the same steps run on
// another build, such as an `extension/` exported from main with `git archive` into
// lab/harness/scratch/. Headless, no X display needed:
//   EXT_DIR=lab/harness/scratch/main/extension OUT=/tmp/before.gif node lab/harness/branch-ask-gif.mjs
// Writes the GIF (800 px wide, 12 fps) to OUT. No ChatGPT requests: the fixture serves every page.
// Output: `REPORT foot ...` (the question box's foot as typed, before Enter) and `REPORT line ...`
// (Butter's line in the settled new tab), which describe the build; and the GIF's verdict lines
// `PASS`/`FAIL gif-duration` (at most 10 s), `gif-width` (800 px) and `gif-size` (at most 3 MB).
// Exit 1 on a FAIL, 2 on a setup error.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { launchBranch } from './branch/harness.mjs';
import { chipOf, HOST, inShadow, select } from './branch/driver.mjs';
import { repo } from './runner/chromium.mjs';

const ext = path.resolve(process.env.EXT_DIR || path.join(repo, 'extension'));
const out = path.resolve(process.env.OUT || '/tmp/branch-ask.gif');
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'branch-ask-gif-'));
await fs.mkdir(path.dirname(out), { recursive: true });
const cleanups = [];
const defer = (fn) => cleanups.push(fn);

// launchButter, with the chosen build and a screen recording of every page.
const launch = async ({ viewport, options }) => {
  const context = await chromium.launchPersistentContext(path.join(tmp, 'profile'), {
    channel: 'chromium',
    viewport,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
    ...options,
    recordVideo: { dir: path.join(tmp, 'video'), size: viewport },
  });
  defer(() => context.close());
  const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
  return { context, worker, errors: [] };
};

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// The text of Butter's element `selector` in `page`, or null when there is none.
const shadowText = (page, selector) =>
  page.evaluate(
    ({ host, selector }) => document.querySelector(host)?.shadowRoot?.querySelector(selector)?.textContent ?? null,
    { host: HOST, selector },
  );

let failed = false;
const verdict = (ok, check, why) => {
  console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`);
  failed ||= !ok;
};

try {
  const { start } = await launchBranch({ shots: path.join(tmp, 'shots'), defer, launch });
  // Slow menus, so the working card stays up long enough to see.
  const qa = await start({ name: 'gif', scene: 'slow=500' }, () => {});
  const opened = Date.now(); // the original tab's recording starts with the page
  const page = await qa.open();
  await pause(700);
  await select(page);
  await chipOf(page).waitFor();
  await pause(600);
  await chipOf(page).click();
  await inShadow(page, 'textarea').waitFor();
  await pause(1300); // the box at rest
  await inShadow(page, 'textarea').pressSequentially('What does RAG mean here?', { delay: 35 });
  await pause(400);
  console.log(`REPORT foot ${JSON.stringify(await shadowText(page, '.qpop .foot'))}`);
  const next = qa.context.waitForEvent('page');
  const entered = Date.now();
  await inShadow(page, 'textarea').press('Enter');
  const dest = await next;
  await dest.waitForFunction(
    (host) => window.fixture?.sent.length > 0 && !document.querySelector(host)?.shadowRoot?.querySelector('.card'),
    HOST,
    { timeout: 30_000 },
  );
  await pause(1600); // the settled page
  console.log(`REPORT line ${JSON.stringify(await shadowText(dest, '.line .t'))}`);
  const videos = [page.video(), dest.video()];
  await dest.close();
  await page.close();
  const [first, second] = await Promise.all(videos.map((v) => v.path()));
  const mp4 = path.join(tmp, 'joined.mp4');
  // The original tab from its first paint to just after the Enter, then the whole new tab.
  const cut = ((entered - opened) / 1000 + 0.4).toFixed(2);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', first, '-i', second, '-filter_complex',
    `[0:v]trim=start=0.6:end=${cut},setpts=PTS-STARTPTS,scale=800:-2[a];[1:v]setpts=PTS-STARTPTS,scale=800:-2[b];[a][b]concat=n=2:v=1[v]`,
    '-map', '[v]', '-pix_fmt', 'yuv420p', mp4]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf',
    'fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
    out]);
  const probe = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width:format=duration', '-of', 'json', out], { encoding: 'utf8' }),
  );
  const seconds = Number(probe.format.duration),
    width = probe.streams[0].width,
    bytes = (await fs.stat(out)).size;
  console.log(`REPORT gif ${seconds.toFixed(1)} s, ${width} px, ${(bytes / 1e6).toFixed(2)} MB`);
  verdict(seconds <= 10, 'gif-duration', `${seconds.toFixed(1)} s > 10 s`);
  verdict(width === 800, 'gif-width', `${width} px`);
  verdict(bytes <= 3e6, 'gif-size', `${(bytes / 1e6).toFixed(2)} MB > 3 MB`);
  console.log(`wrote ${out}`);
} catch (e) {
  console.log(`SETUP-ERROR ${e.stack}`);
  process.exitCode = 2;
} finally {
  for (const fn of cleanups.reverse()) await Promise.resolve(fn()).catch(() => {});
  await fs.rm(tmp, { recursive: true, force: true });
}
if (failed && !process.exitCode) process.exitCode = 1;
