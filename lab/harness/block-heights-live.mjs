// Read-only survey of real answer-block heights in the lab's fixture chats, without Butter (issue
// #131), on a lock you hold. Its JSON feeds placeholder-sim.mjs. No clicks on ChatGPT's controls,
// no sends (send guard on), no writes: wheel scrolling only.
//
// LAB_ID=2 LAB_OWNER=<held lock owner> EXT= FIXTURES=ats12,math9,math12,demo-en12 LABEL=<name>
//   [OUT=<json>] [WIDTH=<px>] [STEP=<px>] [STEP_MS=<ms>] node lab/harness/block-heights-live.mjs
//
// It never takes or releases a lock (heldLab: exit 2 unless LAB_OWNER holds LAB_ID's), restarts
// the lab browser with no extension (EXT= must be empty: Butter's skipped blocks would report
// placeholders), loads each fixture with all its earlier history (seek-live-page.mjs's openFixture)
// and wheels from the top to the end, STEP px (default 0.8 of the view) every STEP_MS (450). ChatGPT
// keeps only some turns mounted: each turn is collected once, the first time it is mounted with a
// height and its answer roots measure the same in two samples in a row (three more for a turn with
// no answer root). If a turn the page lists is still missing at the end, it wheels back up once.
// WIDTH=<px> narrows the page's viewport first (CDP Emulation.setDeviceMetricsOverride; cleared
// at the end) so the text column reflows; check the `root width` REPORT line that it did.
//
// Per turn: its ordinal in the chat (index in ChatGPT's turn list), its height, and per answer root
// (an element whose children are answer blocks: the blocks Butter's rule targets, copied from
// extension/stream/offscreen.js) its width, height and blocks in order: border-box height (not
// rounded), margin-top, margin-bottom, `pv` (vertical padding plus border, not rounded: a held
// block's border box is its placeholder plus pv), tag name, and whether it holds .katex-display,
// pre or table.
// Wide blocks ([data-wide-block], TableFrame-) are kept in place with `wide: true`, since they take
// room, and counted apart; Butter never skips them. Numbers, tag names and fixture names only: no
// chat text, ids, keys or URLs leave the page.
//
// Output: `REPORT <fixture> ...` lines (turns listed and collected, blocks, block height mean /
// median / p10 / p90, the five most common heights with their share, root widths), one
// `PASS`/`FAIL collected <fixture>` verdict per fixture (FAIL: a turn the page lists was never
// collected), and the JSON at OUT (default
// ~/.local/share/chatgpt-lab/captures/block-heights/<LABEL>.json). Exit 1 on FAIL, 2 on a setup
// error.
import fs from 'node:fs';
import path from 'node:path';
import * as L from '/home/simon/.local/share/chatgpt-lab/lib/lab.mjs';
import { heldLab, startLab, openFixture } from './seek-live-page.mjs';
import { quantile, commonHeights } from './placeholder-sim.mjs';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const report = (s) => console.log(`REPORT ${s}`);
let fails = 0;
const verdict = (ok, check, why) => { if (!ok) fails++; console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`); };

// Runs in the page (page.evaluate(blockProbe)): window.__bh.step() measures the mounted turns and
// returns the ones collected this time, by ordinal. Turn keys stay in the page.
export function blockProbe() {
  // Butter's answer blocks (extension/stream/offscreen.js BLOCKS) and the wide blocks it leaves.
  const COLUMN = '[data-markdown-text-style="assistant-message"]';
  const KEEP = ':not([data-wide-block]):not([class*="TableFrame-"])';
  const BLOCKS = `${COLUMN} > :not([data-dil-source-message-id])${KEEP}, ${COLUMN} [class*="DilResponseRoot"] > ${KEEP}`;
  const WIDE = '[data-wide-block], [class*="TableFrame-"]';
  const sc = () => [...document.querySelectorAll('.thread-scroll-container')].find((s) => s.clientHeight > 0);
  // ChatGPT's turn list, as seek-live-page.mjs reads it: the turn keys in chat order.
  const order = () => {
    const t = sc()?.querySelector('[data-turn-key]');
    let f = t?.[Object.keys(t).find((k) => k.startsWith('__reactFiber$'))];
    for (let d = 0; f && d < 80; d++, f = f.return) {
      const e = f.memoizedProps?.entries;
      if (Array.isArray(e) && e.length && e.every((x) => typeof x?.turnKey === 'string')) return e.map((x) => x.turnKey);
    }
    return [];
  };
  const has = (c, sel) => c.matches(sel) || !!c.querySelector(sel);
  const measure = (t) => {
    const roots = [...new Set([...t.querySelectorAll(BLOCKS)].map((b) => b.parentElement))];
    const out = [];
    let hidden = 0;
    for (const r of roots) {
      const rb = r.getBoundingClientRect();
      if (!rb.height) { hidden++; continue; } // a collapsed or hidden root (display: none)
      const blocks = [];
      for (const c of r.children) {
        const block = c.matches(BLOCKS), wide = !block && c.matches(WIDE);
        if (!block && !wide) continue; // the Dil source wrapper
        const cs = getComputedStyle(c), px = (k) => parseFloat(cs[k]) || 0;
        const pv = px('paddingTop') + px('paddingBottom') + px('borderTopWidth') + px('borderBottomWidth');
        blocks.push({ h: c.getBoundingClientRect().height, mt: parseFloat(cs.marginTop) || 0, mb: parseFloat(cs.marginBottom) || 0, pv,
          tag: c.tagName.toLowerCase(), katex: has(c, '.katex-display'), pre: has(c, 'pre'), table: has(c, 'table'), ...(wide ? { wide: true } : {}) });
      }
      out.push({ width: rb.width, height: rb.height, wide: blocks.filter((b) => b.wide).length, blocks });
    }
    return { height: t.getBoundingClientRect().height, roots: out, hidden };
  };
  const done = new Set(), last = new Map();
  window.__bh = {
    step() {
      const ids = order(), s = sc(), records = [];
      const mounted = s ? [...s.querySelectorAll('[data-turn-key]')] : [];
      for (const t of mounted) {
        const key = t.getAttribute('data-turn-key'), ordinal = ids.indexOf(key);
        if (ordinal < 0 || done.has(key)) continue;
        const m = measure(t);
        if (!m.height) { last.delete(key); continue; }
        const sig = JSON.stringify([m.height, m.hidden, m.roots.map((r) => [r.height, r.blocks.length])]);
        const prev = last.get(key);
        const stable = prev && prev.sig === sig ? prev.stable + 1 : 0;
        last.set(key, { sig, stable });
        if (stable >= (m.roots.length ? 1 : 4)) { done.add(key); last.delete(key); records.push({ ordinal, ...m }); }
      }
      return { listed: ids.length, mounted: mounted.length, pending: last.size, records };
    },
    geo() { const v = sc(), r = v.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, y: v.scrollTop, h: v.scrollHeight, vh: v.clientHeight }; },
  };
}

// Wheels through the chat in `dir` (1 down, -1 up) until its end, collecting turns into `fx`.
async function sweep(page, fx, dir, { step, stepMs }) {
  const g = await page.evaluate(() => window.__bh.geo());
  await page.mouse.move(Math.round((g.left + g.right) / 2), Math.round(g.top + g.vh / 2));
  const dy = dir * (step || Math.round(g.vh * 0.8));
  for (let n = 0, atEnd = 0; n < 4000 && atEnd < 4; n++) {
    const r = await page.evaluate(() => window.__bh.step());
    fx.listed = Math.max(fx.listed, r.listed);
    for (const t of r.records) fx.turns.set(t.ordinal, t);
    const p = await page.evaluate(() => window.__bh.geo());
    const end = dir > 0 ? p.y + p.vh >= p.h - 2 : p.y <= 0;
    atEnd = end && !r.pending ? atEnd + 1 : 0;
    if (!end) await page.mouse.wheel(0, dy);
    await pause(stepMs);
  }
}

const stats = (hs) => (hs.length
  ? `mean ${(hs.reduce((s, h) => s + h, 0) / hs.length).toFixed(1)} median ${quantile(hs, 0.5).toFixed(1)} p10 ${quantile(hs, 0.1).toFixed(1)} p90 ${quantile(hs, 0.9).toFixed(1)}`
  : 'none');

async function main(env) {
  const fixtures = (env.FIXTURES || 'ats12').split(',').filter(Boolean);
  const label = env.LABEL || 'block-heights';
  const out = env.OUT || path.join(L.root(), 'captures/block-heights', `${label}.json`);
  const WIDTH = env.WIDTH ? Number(env.WIDTH) : null;
  const opts = { step: env.STEP ? Number(env.STEP) : null, stepMs: Number(env.STEP_MS ?? 450) };
  if (!env.LAB_OWNER) { console.error('LAB_OWNER= is required: take the lab lock first (lab/README.md, "One lock per sequence")'); process.exit(2); }
  if (env.EXT !== '') { console.error('EXT= (empty) is required: the survey runs without Butter, whose skipped blocks report placeholders'); process.exit(2); }
  if (WIDTH != null && !(WIDTH >= 320)) { console.error(`WIDTH=${env.WIDTH}: give a viewport width of at least 320 px`); process.exit(2); }
  const lab = heldLab(L, env);
  const result = { kind: 'block-heights', label, at: new Date().toISOString(), lab: lab.id, width: WIDTH, fixtures: {} };
  let browser, cdp, page, setup = true;
  try {
    ({ browser, page } = await startLab(L, lab, env, ''));
    for (const name of fixtures) L.fixture(lab, name); // throws on an unknown fixture
    if (WIDTH) {
      cdp = await page.context().newCDPSession(page);
      const vh = await page.evaluate(() => window.innerHeight);
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: vh, deviceScaleFactor: 0, mobile: false });
      report(`viewport narrowed to ${WIDTH}x${vh}`);
    }
    for (const name of fixtures) {
      setup = true;
      const entries = await openFixture(L, lab, page, name, false);
      await page.evaluate(() => document.fonts?.ready);
      await page.evaluate(blockProbe);
      if (!(entries > 0)) throw Error(`${name}: ChatGPT's turn list could not be read (0 entries)`);
      setup = false;
      const fx = { listed: entries, turns: new Map() };
      await sweep(page, fx, 1, opts);
      const missingNow = () => [...Array(fx.listed).keys()].filter((i) => !fx.turns.has(i));
      if (missingNow().length) { report(`${name}: ${missingNow().length} turns missing after the sweep down, wheeling back up`); await sweep(page, fx, -1, opts); }
      const turns = [...fx.turns.values()].sort((a, b) => a.ordinal - b.ordinal), missing = missingNow();
      result.fixtures[name] = { listed: fx.listed, collected: turns.length, missing, turns };
      const roots = turns.flatMap((t) => t.roots), blocks = roots.flatMap((r) => r.blocks);
      const hs = blocks.filter((b) => !b.wide).map((b) => b.h), widths = roots.map((r) => r.width);
      report(`${name}: turns listed ${fx.listed} collected ${turns.length}; answer roots ${roots.length} (hidden ${turns.reduce((s, t) => s + t.hidden, 0)}, turns with none ${turns.filter((t) => !t.roots.length).length})`);
      report(`${name}: blocks ${hs.length}, wide blocks ${blocks.length - hs.length}; katex ${blocks.filter((b) => b.katex).length} pre ${blocks.filter((b) => b.pre).length} table ${blocks.filter((b) => b.table).length}`);
      report(`${name}: block height ${stats(hs)}`);
      report(`${name}: most common heights ${commonHeights(hs, 5).map((c) => `${c.h}px ${(c.share * 100).toFixed(1)}%`).join(', ') || 'none'}`);
      if (widths.length) report(`${name}: root width min ${Math.min(...widths).toFixed(1)} median ${quantile(widths, 0.5).toFixed(1)} max ${Math.max(...widths).toFixed(1)}`);
      verdict(!missing.length, `collected ${name}`, `${missing.length} of ${fx.listed} turns never collected (ordinals ${missing.join(', ')})`);
    }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(result, null, 1));
    report(`wrote ${out.replace(env.HOME, '~')}`);
  } catch (e) {
    console.error(`${setup ? 'SETUP-ERROR' : 'HARNESS ERROR'} ${e.message}`);
    process.exitCode = 2;
  } finally {
    if (cdp) await cdp.send('Emulation.clearDeviceMetricsOverride').catch(() => {});
    await browser?.close().catch(() => {});
  }
  if (!process.exitCode) process.exitCode = fails ? 1 : 0;
}

if (process.argv[1]?.endsWith('block-heights-live.mjs')) await main(process.env);
