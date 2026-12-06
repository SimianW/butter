// The placeholder variants of issue #131 on a synthetic page: each variant is built from this
// checkout (placeholder-variants.mjs) and its real stream/containment.css and stream/offscreen.js
// run in Playwright's headless Chromium. No ChatGPT, no lab lock.
//
// node lab/harness/placeholder-variants-dry.mjs [--px <N>]     (--px: the fixed variant's value)
//
// The recipe: a 900 px view; an `in_progress` answer whose markdown root receives, one per frame,
// 80 paragraphs of known heights (22..82 px, not all equal; their mean is well away from the
// checkout's own value and the fixed one); after the marker's flush the turn completes. Verdict lines per variant
// (`PASS`/`FAIL <variant> <check>: <why>`, exit 1 on any FAIL):
//   placeholder  every held block's height is the variant's placeholder within 0.6 px: the
//                checkout's answer-block rule's value, the fixed value, or the mean of the blocks that rendered before the first skip (as the
//                adaptive rule rounds it); for adaptive, --butter-ph was set exactly once, to that,
//                from at least 8 rendered blocks
//   veiled       the blocks veiled just before completion are as many as `leave`'s, and none lost
//                its veil before completion (the adaptive variant must not trip the height watch)
//   held-after   after completion the held blocks are still held, skipped and veiled
//   renders      one held block scrolled into view is unveiled and takes its real height
// and `REPORT <variant> height`: the answer's height after completion against its all-rendered
// height. `leave` runs first: the others' `veiled` compares with it.
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { buildVariant, patchPx } from './placeholder-variants.mjs';
import { adaptivePlaceholder } from './placeholder-sim.mjs';

const N = 80, TOL = 0.6;
const HEIGHTS = Array.from({ length: N }, (_, i) => 22 + ((i * 37) % 61));
const argPx = process.argv.indexOf('--px');
const FIXED = argPx > 0 ? Number(process.argv[argPx + 1]) : patchPx();
// The `leave` build's placeholder: the answer-block rule's value in this checkout (the turn rule's
// `auto 1500px` is not followed by it).
const LEAVE = Number(readFileSync(new URL('../../extension/stream/containment.css', import.meta.url), 'utf8')
  .match(/TableFrame-'\]\) \{\s*contain-intrinsic-size: auto (\d+(?:\.\d+)?)px;/)?.[1]);
if (!LEAVE) { console.error('setup: no answer-block `contain-intrinsic-size: auto <N>px;` in containment.css'); process.exit(2); }
let fails = 0;
const verdict = (ok, check, why) => { if (!ok) fails++; console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`); };
const report = (s) => console.log(`REPORT ${s}`);
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const off = Math.min(Math.abs(mean(HEIGHTS) - LEAVE), Math.abs(mean(HEIGHTS) - FIXED));
if (off < 5) { console.error(`setup: the paragraphs' mean ${mean(HEIGHTS)} is within 5 px of ${LEAVE} or ${FIXED}`); process.exit(2); }

/* global document, requestAnimationFrame, getComputedStyle, MutationObserver -- runs in the page */
function build() {
  document.body.innerHTML = `<style>
      body { margin: 0 } p { margin: 0 0 16px } p > span { display: block }
      .thread-scroll-container { height: 900px; overflow: auto; width: 768px }
    </style>
    <div class="thread-scroll-container"><div>
      <article data-turn-key="q0"><div data-talvt-turn-state="in_progress">
        <div data-message-author-role="assistant" data-message-id="a0">
          <div class="MarkdownRoot-x" data-markdown-text-style="assistant-message"></div>
        </div>
      </div></article>
    </div></div>`;
  const root = document.querySelector('[data-markdown-text-style]');
  const log = (window.__ph = { seq: 0, events: [], firstSkip: null, unveiledEarly: [], ph: [], completed: false });
  document.addEventListener('contentvisibilityautostatechange', (e) => {
    const i = e.target.dataset?.i;
    if (i == null) return;
    const seq = log.seq++;
    log.events.push([Number(i), e.skipped, seq]);
    if (e.skipped && log.firstSkip == null) log.firstSkip = seq;
  }, true);
  new MutationObserver((rs) => {
    for (const r of rs)
      if (r.attributeName === 'style' && r.target === root) {
        const v = root.style.getPropertyValue('--butter-ph');
        if (v && v !== log.ph.at(-1)) log.ph.push(v);
      } else if (r.attributeName === 'data-butter-veil' && r.oldValue != null && !r.target.hasAttribute('data-butter-veil') && !log.completed)
        log.unveiledEarly.push(Number(r.target.dataset.i));
  }).observe(root, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['style', 'data-butter-veil'] });
}

async function stream(heights) {
  const root = document.querySelector('[data-markdown-text-style]');
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  for (const [i, h] of heights.entries()) {
    const p = document.createElement('p');
    p.dataset.i = i;
    const s = document.createElement('span');
    s.style.height = `${h}px`;
    p.append(s);
    root.append(p);
    await frame();
  }
}

// Every block's marks, height, computed content-visibility and last state event, and the root.
function snap() {
  const root = document.querySelector('[data-markdown-text-style]'), log = window.__ph;
  const last = new Map(log.events.map(([i, skipped]) => [i, skipped]));
  return {
    rootH: root.getBoundingClientRect().height,
    ph: log.ph.slice(),
    unveiledEarly: log.unveiledEarly.slice(),
    sample: log.events.filter(([, skipped, seq]) => !skipped && seq < (log.firstSkip ?? Infinity)).map(([i]) => i),
    blocks: [...root.children].map((el) => ({
      i: Number(el.dataset.i),
      h: el.getBoundingClientRect().height,
      held: el.hasAttribute('data-butter-unrendered'),
      veil: el.hasAttribute('data-butter-veil'),
      cv: getComputedStyle(el).contentVisibility,
      skipped: last.get(Number(el.dataset.i)) ?? null,
    })),
  };
}

async function runVariant(browser, name, dir, leaveVeiled) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  try {
    await page.route('**/*', (r) => (r.request().isNavigationRequest() ? r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>ph</title>' }) : r.abort()));
    await page.goto('https://butter.invalid/c/00000000-0000-0000-0000-000000000000');
    await page.addStyleTag({ content: readFileSync(path.join(dir, 'stream/containment.css'), 'utf8') });
    await page.addScriptTag({ content: readFileSync(path.join(dir, 'stream/offscreen.js'), 'utf8') });
    await page.evaluate(build);
    await page.evaluate(stream, HEIGHTS);
    await page.waitForTimeout(2500); // past the marker's 1 s flush
    const before = await page.evaluate(snap);
    const held = before.blocks.filter((b) => b.held);
    const veiled = before.blocks.filter((b) => b.veil).length;
    const sampleH = before.sample.map((i) => HEIGHTS[i]);
    const want = name === 'leave' ? LEAVE : name === 'fixed' ? FIXED : adaptivePlaceholder(sampleH, { fallback: 120 });
    report(`${name}: ${N} blocks, ${before.sample.length} rendered before the first skip, ${held.length} held, ${veiled} veiled; placeholder expected ${want}px; --butter-ph set ${JSON.stringify(before.ph)}`);
    const wrong = held.filter((b) => Math.abs(b.h - want) > TOL);
    let phWhy = '';
    if (name === 'adaptive') {
      if (sampleH.length < 8) phWhy = `only ${sampleH.length} blocks rendered before the first skip: the rule fell back`;
      else if (before.ph.length !== 1) phWhy = `--butter-ph set ${before.ph.length} times (${before.ph.join(', ')})`;
      else if (Math.abs(parseFloat(before.ph[0]) - want) > 0.05) phWhy = `--butter-ph ${before.ph[0]}, expected ${want}px`;
    } else if (before.ph.length) phWhy = `--butter-ph set (${before.ph.join(', ')}) on a variant without it`;
    verdict(held.length > 0 && !wrong.length && !phWhy, `${name} placeholder`,
      !held.length ? 'no block was held' : phWhy || `${wrong.length} held blocks off ${want}px: ${wrong.slice(0, 5).map((b) => `#${b.i}=${b.h}`).join(' ')}`);
    verdict(veiled > 0 && (leaveVeiled == null || veiled === leaveVeiled) && !before.unveiledEarly.length, `${name} veiled`,
      before.unveiledEarly.length ? `${before.unveiledEarly.length} blocks lost their veil before completion (${before.unveiledEarly.slice(0, 8).join(', ')})` : `${veiled} veiled, leave ${leaveVeiled}`);

    await page.evaluate(() => { window.__ph.completed = true; document.querySelector('[data-talvt-turn-state]').setAttribute('data-talvt-turn-state', 'finished_successfully'); });
    await page.waitForTimeout(2500);
    const after = await page.evaluate(snap);
    const byI = new Map(after.blocks.map((b) => [b.i, b]));
    const lost = held.map((b) => byI.get(b.i)).filter((b) => !(b.held && b.veil && b.cv === 'auto' && b.skipped === true && Math.abs(b.h - want) <= TOL));
    verdict(!lost.length, `${name} held-after`, `${lost.length} of ${held.length} held blocks changed: ${lost.slice(0, 4).map((b) => JSON.stringify(b)).join(' ')}`);
    const allRendered = await page.evaluate(() => {
      const st = document.createElement('style');
      st.textContent = '[data-markdown-text-style] > * { content-visibility: visible !important }';
      document.head.append(st);
      const h = document.querySelector('[data-markdown-text-style]').getBoundingClientRect().height;
      st.remove();
      return h;
    });
    report(`${name} height: ${after.rootH.toFixed(1)}px after completion, ${allRendered.toFixed(1)}px all rendered, ratio ${(after.rootH / allRendered).toFixed(3)}`);

    const target = held[Math.floor(held.length / 2)];
    await page.evaluate((i) => {
      const el = document.querySelector(`[data-i="${i}"]`), s = document.querySelector('.thread-scroll-container');
      s.scrollTop += el.getBoundingClientRect().top - s.getBoundingClientRect().top - 100;
    }, target.i);
    await page.waitForTimeout(600);
    const shown = (await page.evaluate(snap)).blocks.find((b) => b.i === target.i);
    verdict(!shown.veil && shown.skipped === false && Math.abs(shown.h - HEIGHTS[target.i]) <= TOL, `${name} renders`,
      `block #${target.i}: veil ${shown.veil}, skipped ${shown.skipped}, height ${shown.h} (real ${HEIGHTS[target.i]})`);
    return veiled;
  } finally {
    await page.close();
  }
}

const tmp = mkdtempSync(path.join(os.tmpdir(), 'butter-ph-'));
const browser = await chromium.launch();
try {
  report(`paragraphs: ${N}, heights ${Math.min(...HEIGHTS)}..${Math.max(...HEIGHTS)} px, mean ${mean(HEIGHTS).toFixed(2)}; fixed ${FIXED}px`);
  let leaveVeiled = null;
  for (const name of ['leave', 'fixed', 'adaptive']) {
    const b = buildVariant(name, path.join(tmp, name), name === 'fixed' ? { px: FIXED } : {});
    report(`${name}: built ${b.versionName}`);
    const v = await runVariant(browser, name, b.dir, leaveVeiled);
    if (name === 'leave') leaveVeiled = v;
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
process.exit(fails ? 1 : 0);
