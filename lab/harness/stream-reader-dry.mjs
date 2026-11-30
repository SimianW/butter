// Dry check of stream-reader-probe.mjs (#131): its page code and arithmetic on a synthetic
// ChatGPT-shaped scroller in headless Chromium, no ChatGPT and no lab lock. It drives the probe
// through the same hook object (readerProbe) that stream-replay-live.mjs uses, in the same order,
// with a stub window.__rp.pick called before each wheel step as the harness does.
//
// [READER=<list>] node lab/harness/stream-reader-dry.mjs
//
// Unset READER runs the probe twice on fresh pages: READER=wheel,drag on all four modes (the old
// phases, on the page as it always was), then READER=down,dragfirst on `stable` and `none` (the
// phases for blocks still held, in the live order: read-down before the jump to the end,
// drag-first after it, then the unsampled wheel-up and wheel-down). A READER given runs only that
// list: without `down` or `dragfirst` on all four modes, the first run's page and verdicts; with
// either on `stable` and `none`, the second's.
//
// The page: one user turn and one answer turn of 300 blocks (paragraphs, code, tables, display
// math) in a 700 px scroller with overflow-anchor: none. Held blocks are 120 px placeholders
// (data-butter-unrendered, content-visibility: auto); one frame after a held block comes within
// one viewport above the view, it is released to its own height (about 48 px). Modes:
// `stable` (nothing held, no block ever changes height), `none` (released with no scrollTop
// correction), `same` (scrollTop corrected in the same rAF callback, before paint), `late`
// (corrected in the next frame's rAF callback). For `down` and `dragfirst` the page opens at the
// question (scrollTop 0, as live after completion) instead of at the end, read-down takes
// DOWN_STEPS=10 (7000 px, so blocks near the end are still held for drag-first), and a held block is
// also released when its top comes within one viewport below the view (no correction needed).
// Verdict lines: backward frames counted while wheeling up in `none` and `late`, none counted
// after drawing in `same` and `stable` (both directions), no in-view reflow or overshoot in
// `stable`, the heights' held and skipped counts and the per-block list; a frame of exactly one
// step (and one of 700.5 px) is not an overshoot; for the new phases: the heights' moments in the
// live order and no wheel sampler without `wheel`; read-down on `none` counts no backward and no
// reflow frames while the scrollHeight and held count fall, and on `stable` is quiet; drag-first
// on `none` counts backward frames or scrollTop gaps, none on `stable`, and its press-point search
// scrolls at most about a viewport. REPORT lines: the probe's own lines, prefixed with the mode
// (and `held phases` for the second run). Exit 1 on any FAIL.
import { chromium } from 'playwright';
import { readerProbe, frameStats } from './stream-reader-probe.mjs';

const STEP_PX = 700, STEP_WAIT = 140, UP = 10;
const pause = ms => new Promise(r => setTimeout(r, ms));
const NEW = ['down', 'dragfirst'], hasNew = list => list.split(',').some(w => NEW.includes(w.trim()));
const ASKED = process.env.READER;
const OLD_LIST = ASKED ? (hasNew(ASKED) ? null : ASKED) : 'wheel,drag';
const NEW_LIST = ASKED ? (hasNew(ASKED) ? ASKED : null) : 'down,dragfirst';
let fails = 0;
const verdict = (ok, check, why) => { if (!ok) fails++; console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`); };

/* global document, requestAnimationFrame -- runs in the page */
function build({ mode, n, held }) {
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
  s.scrollTop = held ? 0 : s.scrollHeight;
  if (mode === 'stable') return;
  let pending = [], debt = 0;
  const loop = () => {
    if (mode === 'late') { s.scrollTop -= debt; debt = 0; }
    let shrunk = 0;
    for (const b of pending) { const h0 = b.offsetHeight; b.classList.remove('held'); b.removeAttribute('data-butter-unrendered'); shrunk += h0 - b.offsetHeight; }
    pending = [];
    if (mode === 'same') s.scrollTop -= shrunk;
    if (mode === 'late') debt = shrunk;
    const top = s.getBoundingClientRect().top, bottom = top + s.clientHeight;
    for (const b of md.querySelectorAll('.held')) {
      const r = b.getBoundingClientRect();
      if ((r.bottom <= top + 0.5 && r.bottom > top - s.clientHeight) || (held && r.top >= bottom - 0.5 && r.top < bottom + s.clientHeight)) pending.push(b);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

async function run(browser, mode, reader) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  await page.route('**/*', r => (r.request().isNavigationRequest() ? r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>reader</title>' }) : r.abort()));
  const held = hasNew(reader), tag = held ? `${mode}, held phases` : mode;
  const summary = {}, report = s => console.log(`REPORT [${tag}] ${s}`);
  const rd = await readerProbe(page, { READER: reader, DOWN_STEPS: '10' }, summary, report, { stepPx: STEP_PX, stepWait: STEP_WAIT });
  await page.goto('https://butter.invalid/c/00000000-0000-0000-0000-000000000000');
  await page.evaluate(build, { mode, n: 300, held });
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

// The first run's verdicts: the old phases (READER with wheel and drag, no new item).
function oldVerdicts(R) {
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
}

// The second run's verdicts: the phases for blocks still held, on `stable` and `none`.
function newVerdicts(N, list) {
  const want = list.split(',').map(w => w.trim()), modes = ['stable', 'none'];
  const order = ['beforeEnd', ...(want.includes('down') ? ['afterReadDown'] : []), 'atEnd', ...(want.includes('dragfirst') ? ['afterDragFirst'] : []), 'afterUp', 'afterDown'];
  for (const m of modes) verdict(JSON.stringify(Object.keys(N[m].heights)) === JSON.stringify(order) && (want.includes('wheel') || !N[m].wheel), `held-phases-order-${m}`, `heights at ${Object.keys(N[m].heights).join(', ')} (expected ${order.join(', ')}); wheel sampler ${N[m].wheel ? 'ran' : 'off'}`);
  if (want.includes('down')) {
    const a = N.none.readDown, b = N.stable.readDown, fs = x => x.drawnStats;
    verdict(!!a && fs(a).tracked > 0 && fs(a).backward.count === 0 && fs(a).reflow.count === 0 && a.after.h < a.before.h && a.after.held < a.before.held, 'read-down-none',
      a ? `tracked ${fs(a).tracked}, backward ${fs(a).backward.count} (${fs(a).backward.first.join(' ')}), reflow ${fs(a).reflow.count}, scrollHeight ${a.before.h} → ${a.after.h}, held ${a.before.held} → ${a.after.held}` : 'no read-down');
    verdict(!!b && fs(b).tracked > 0 && fs(b).backward.count === 0 && fs(b).reflow.count === 0 && fs(b).overshoot.count === 0 && b.after.h === b.before.h && b.before.held === 0 && b.blank.drawn.count === 0 && b.onHeld.drawn.count === 0 && b.steps.visual.over4 === 0 && b.steps.beyond.over4 === 0 && b.after.y > b.before.y + 5000, 'read-down-stable',
      b ? `tracked ${fs(b).tracked}, backward ${fs(b).backward.count}, reflow ${fs(b).reflow.count}, overshoot ${fs(b).overshoot.count}, scrollHeight ${b.before.h} → ${b.after.h}, held ${b.before.held}, blank ${b.blank.drawn.count}, on held ${b.onHeld.drawn.count}, steps off ${b.steps.visual.over4}, beyond ${b.steps.beyond.over4}, scrollTop ${b.before.y} → ${b.after.y}` : 'no read-down');
  }
  if (want.includes('dragfirst')) {
    const a = N.none.dragFirst, b = N.stable.dragFirst;
    verdict(!!a?.thumb && (a.frames.backward.count > 0 || a.gapMeasured.over4 > 0), 'drag-first-none', a?.thumb ? `backward ${a.frames.backward.count}, gaps > 4 px ${a.gapMeasured.over4}` : `no thumb found: ${JSON.stringify(a)}`);
    verdict(!!b?.thumb && b.frames.tracked > 0 && b.frames.backward.count === 0 && b.gapMeasured.over4 === 0 && b.startY - b.moves.at(-1)[2] > 1000, 'drag-first-stable',
      b?.thumb ? `backward ${b.frames.backward.count}, tracked ${b.frames.tracked}, gaps with the measured track ${b.moves.map(r => r[7]).join(' ')}, scrollTop ${b.startY} → ${b.moves.at(-1)[2]}` : `no thumb found: ${JSON.stringify(b)}`);
    for (const m of modes) { const d = N[m].dragFirst, vh = N[m].heights.atEnd?.vh ?? 700; verdict(!!d?.thumb && d.searched <= 1.1 * vh, `drag-first-search-${m}`, `the press-point search scrolled ${d?.searched} px with ${d?.searchMove} px test drags (clientHeight ${vh})`); }
  }
}

// The overshoot rule on rows of one step each: 700, 700.5 and 704 px are not overshoots, 704.5 is.
const one = frameStats([700, 700.5, 704, 704.5].map(v => [0, 0, 0, 1, 1, 1, v, v, v]), 1, STEP_PX);
verdict(one.overshoot.count === 1 && one.overshoot.largest === 704.5, 'overshoot-one-step', `overshoot ${JSON.stringify(one.overshoot)} for frames of 700, 700.5, 704 and 704.5 px`);

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
try {
  if (OLD_LIST) {
    const R = {};
    for (const mode of ['stable', 'none', 'same', 'late']) R[mode] = await run(browser, mode, OLD_LIST);
    if (/(^|,)\s*wheel\s*(,|$)/.test(OLD_LIST) && /(^|,)\s*drag\s*(,|$)/.test(OLD_LIST)) oldVerdicts(R);
    else console.log(`REPORT old-phase verdicts not judged: READER=${OLD_LIST} lacks wheel or drag`);
  }
  if (NEW_LIST) {
    const N = {};
    for (const mode of ['stable', 'none']) N[mode] = await run(browser, mode, NEW_LIST);
    newVerdicts(N, NEW_LIST);
  }
} finally {
  await browser.close();
}
process.exit(fails ? 1 : 0);
