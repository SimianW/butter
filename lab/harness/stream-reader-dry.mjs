// Dry check of stream-reader-probe.mjs (#131): its page code and arithmetic on a synthetic
// ChatGPT-shaped scroller in headless Chromium, no ChatGPT and no lab lock. It drives the probe
// through the same hook object (readerProbe) that stream-replay-live.mjs uses, in the same order,
// with a stub window.__rp.pick called before each wheel step as the harness does.
//
// node lab/harness/stream-reader-dry.mjs
//
// The page: one user turn and one answer turn of 300 blocks (paragraphs, code, tables, display
// math) in a 700 px scroller with overflow-anchor: none. Held blocks are 120 px placeholders
// (data-butter-unrendered, content-visibility: auto); one frame after a held block comes within
// one viewport above the view, it is released to its own height (about 48 px). Modes:
// `stable` (nothing held, no block ever changes height), `none` (released with no scrollTop
// correction), `same` (scrollTop corrected in the same rAF callback, before paint), `late`
// (corrected in the next frame's rAF callback).
// Verdict lines: backward frames counted while wheeling up in `none` and `late`, none counted
// after drawing in `same` and `stable` (both directions), no in-view reflow or overshoot in
// `stable`, the heights' held and skipped counts and the per-block list. REPORT lines: the probe's
// own lines, prefixed with the mode. Exit 1 on any FAIL.
import { chromium } from 'playwright';
import { readerProbe } from './stream-reader-probe.mjs';

const STEP_PX = 700, STEP_WAIT = 140, UP = 10;
const pause = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const verdict = (ok, check, why) => { if (!ok) fails++; console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`); };

/* global document, requestAnimationFrame -- runs in the page */
function build({ mode, n }) {
  document.body.innerHTML = `<style>
      body { margin: 0; font: 16px/24px sans-serif }
      .thread-scroll-container { height: 700px; width: 800px; overflow: auto; overflow-anchor: none }
      [data-markdown-text-style] > * { margin: 0 0 16px; height: 32px; overflow: hidden }
      [data-markdown-text-style] > .held { height: 120px; content-visibility: auto }
      [data-user-message-bubble] { margin: 16px 0 16px 10%; height: 80px; background: #eee }
      pre, table { margin: 0 }
    </style>
    <div class="thread-scroll-container"><div>
      <article data-turn-key="q0"><div data-user-message-bubble><span>Question.</span></div></article>
      <article data-turn-key="a0"><div data-markdown-text-style="assistant-message"></div></article>
    </div></div>`;
  const md = document.querySelector('[data-markdown-text-style]');
  const kinds = ['<p><span>Paragraph.</span></p>', '<div><pre>code</pre></div>', '<div><table><tr><td>cell</td></tr></table></div>', '<div><span class="katex-display">x</span></div>'];
  for (let i = 0; i < n; i++) {
    md.insertAdjacentHTML('beforeend', kinds[i % 7 === 3 ? 1 : i % 11 === 5 ? 2 : i % 13 === 7 ? 3 : 0]);
    if (mode !== 'stable' && i < n - 12) { md.lastElementChild.classList.add('held'); md.lastElementChild.setAttribute('data-butter-unrendered', ''); }
  }
  window.__rp = { pick() {} };
  const s = document.querySelector('.thread-scroll-container');
  s.scrollTop = s.scrollHeight;
  if (mode === 'stable') return;
  let pending = [], debt = 0;
  const loop = () => {
    if (mode === 'late') { s.scrollTop -= debt; debt = 0; }
    let shrunk = 0;
    for (const b of pending) { const h0 = b.offsetHeight; b.classList.remove('held'); b.removeAttribute('data-butter-unrendered'); shrunk += h0 - b.offsetHeight; }
    pending = [];
    if (mode === 'same') s.scrollTop -= shrunk;
    if (mode === 'late') debt = shrunk;
    const top = s.getBoundingClientRect().top;
    for (const b of md.querySelectorAll('.held')) { const r = b.getBoundingClientRect(); if (r.bottom <= top + 0.5 && r.bottom > top - s.clientHeight) pending.push(b); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

async function run(browser, mode) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  await page.route('**/*', r => (r.request().isNavigationRequest() ? r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>reader</title>' }) : r.abort()));
  const summary = {}, report = s => console.log(`REPORT [${mode}] ${s}`);
  const rd = await readerProbe(page, { READER: 'wheel,drag' }, summary, report, { stepPx: STEP_PX });
  await page.goto('https://butter.invalid/c/00000000-0000-0000-0000-000000000000');
  await page.evaluate(build, { mode, n: 300 });
  await pause(1000);
  // The wheel phase of stream-replay-live.mjs, in the same order.
  await rd.beforeEnd();
  for (let i = 0; i < 3; i++) { await page.evaluate(() => window.__reader.toEnd()); await pause(600); }
  await pause(1500);
  await rd.atEnd();
  const x = 300, y = 400;
  await page.mouse.move(x, y);
  for (let i = 0; i < UP; i++) {
    await page.evaluate(a => window.__rp.pick(a), { dir: -1, step: STEP_PX, x });
    await page.mouse.wheel(0, -STEP_PX); await pause(STEP_WAIT);
    if ((await page.evaluate(() => window.__reader.geo())).y <= 0) break;
  }
  await rd.afterUp();
  for (let i = 0; i < UP + 15; i++) {
    await page.evaluate(a => window.__rp.pick(a), { dir: 1, step: STEP_PX, x });
    await page.mouse.wheel(0, STEP_PX); await pause(STEP_WAIT);
    const g = await page.evaluate(() => window.__reader.geo());
    if (g.y + g.vh >= g.h - 2) break;
  }
  await pause(1500);
  await rd.afterDown();
  await rd.drag();
  await page.close();
  return summary.reader;
}

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
try {
  const R = {};
  for (const mode of ['stable', 'none', 'same', 'late']) R[mode] = await run(browser, mode);
  const up = m => R[m].wheel['wheel-up'].drawn, down = m => R[m].wheel['wheel-down'].drawn;
  for (const m of ['stable', 'none', 'same', 'late']) verdict(R[m].wheel.marks === '__rp.pick' && up(m).tracked > 0 && down(m).tracked > 0 && R[m].wheel['wheel-up'].steps.steps > 0, `tracked-${m}`, `marks by ${R[m].wheel.marks}, tracked frames up ${up(m).tracked}, down ${down(m).tracked}, up steps ${R[m].wheel['wheel-up'].steps.steps}`);
  for (const m of ['none', 'late']) verdict(up(m).backward.count > 0, `backward-${m}`, `no backward frame counted while wheeling up: ${JSON.stringify(up(m))}`);
  for (const m of ['same', 'stable']) verdict(up(m).backward.count === 0 && down(m).backward.count === 0, `no-backward-${m}`, `backward frames up ${up(m).backward.count} (${up(m).backward.first.join(' ')}), down ${down(m).backward.count} (${down(m).backward.first.join(' ')})`);
  const st = R.stable.wheel;
  verdict(up('stable').reflow.count === 0 && down('stable').reflow.count === 0 && up('stable').overshoot.count === 0 && st['wheel-up'].steps.visual.over4 === 0 && st['wheel-up'].steps.beyond.over4 === 0,
    'stable-quiet', `reflow ${up('stable').reflow.count}/${down('stable').reflow.count}, overshoot ${up('stable').overshoot.count}, steps off ${st['wheel-up'].steps.visual.over4}, beyond ${st['wheel-up'].steps.beyond.over4}`);
  verdict(R.same.wheel['wheel-up'].steps.beyond.over4 > 0, 'same-beyond', `scrollTop never moved beyond a step though every release was corrected: ${JSON.stringify(R.same.wheel['wheel-up'].steps.beyond)}`);
  const hb = R.none.heights.beforeEnd, hs = R.stable.heights.beforeEnd;
  verdict(hb.held > 200 && hb.skipped > 100 && hs.held === 0 && hs.skipped === 0, 'heights-counts', `none: held ${hb.held}, skipped ${hb.skipped}; stable: held ${hs.held}, skipped ${hs.skipped}`);
  const rows = R.none.blocks.rows, bits = b => rows.filter(r => r[5] & b).length;
  verdict(rows.length === 300 && rows.filter(r => r[4]).length === hb.held && rows.filter(r => r[4]).every(r => r[0] === 120) && bits(1) > 0 && bits(2) > 0 && bits(4) > 0,
    'block-list', `${rows.length} rows, held ${rows.filter(r => r[4]).length}, held heights ${[...new Set(rows.filter(r => r[4]).map(r => r[0]))]}, katex/pre/table ${bits(1)}/${bits(2)}/${bits(4)}`);
  if (R.stable.drag?.thumb) {
    const d = R.stable.drag;
    verdict(d.frames.backward.count === 0 && d.frames.tracked > 0 && d.moves.every(r => Math.abs(r[7]) <= 25) && d.startY - d.moves.at(-1)[2] > 1000, 'drag-stable', `backward ${d.frames.backward.count}, tracked ${d.frames.tracked}, gaps with the measured track ${d.moves.map(r => r[7]).join(' ')}, scrollTop ${d.startY} → ${d.moves.at(-1)[2]}`);
  } else verdict(false, 'drag-stable', `no thumb found: ${JSON.stringify(R.stable.drag)}`);
} finally {
  await browser.close();
}
process.exit(fails ? 1 : 0);
