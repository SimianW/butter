// What a reader sees because a finished streamed answer has the wrong height (#131), for
// stream-replay-live.mjs: never-rendered blocks keep a 120 px placeholder, render and shrink as the
// reader comes near them, and ChatGPT's scrollTo corrections follow. Measurement only: REPORT lines,
// never a verdict; structure only (px, counts, tag names), no chat text, ids or URLs leave the page.
// "Held" below means an answer block with data-butter-unrendered (a never-rendered block).
//
// READER=<list> (empty = off; any value turns on the heights; `wheel`, `drag`, `down` and
// `dragfirst` add the rest, each usable alone or with the others):
// - heights: at four moments (before the wheel phase's jump to the end, after it, after the
//   wheel-up, after the wheel-down; with `down` and `dragfirst` also after each) one `reader
//   heights <moment>` line: scrollTop, scrollHeight,
//   clientHeight, the scrollbar thumb's share of the track (clientHeight / scrollHeight), the last
//   turn's height, its answer blocks, how many are held, how many compute content-visibility auto
//   with their content skipped. Before the jump, the last turn's blocks go into OUT
//   (summary.reader.blocks: border-box height, margin-top, margin-bottom, tag, held, contains).
//   The skipped test needs the contentvisibilityautostatechange listener installed at document
//   start (installReader as an init script), for blocks whose only children are text.
// - wheel: every animation frame of the wheel phase is sampled twice, at the frame's start (rAF)
//   and after it is drawn (a task posted from the rAF, as stream-ux-probe.mjs does): scrollTop,
//   scrollHeight, and at 7 points down the text column (x = the last answer column's left third)
//   the answer block or user bubble under the point (window.__rp.pick's ancestor rule, never the
//   turn). Each sample also re-reads the rect tops of the previous sample's elements; a frame's
//   content motion is the median change of rect top over those still connected (n tracked), and
//   their spread (largest minus smallest change) is the in-view reflow. Steps are marked by
//   wrapping window.__rp.pick, which the harness calls just before each wheel step (a wheel
//   listener if there is no __rp.pick). Per direction: backward frames (content moved against the
//   wheel by more than 4 px), overshoot frames (more than one step + 4 px in a frame: a whole
//   700 px step drawn in one frame reads 700.5 and is not one), reflow frames
//   (spread over 4 px), and per step the net content motion against the step (sum of the step's
//   frame motions minus the step, clamped at the chat's ends; steps with an untracked frame are
//   left out) and how far scrollTop moved beyond the step (from the step's scrollTop at its mark
//   to the next step's). The same frame counts from the frame-start samples are labelled
//   frame-start: a frame-start sample can show a state that is never drawn.
// - drag: after the wheel phase (and VEILPROBE's finish), find a press point on the thumb at the
//   chat's end (pressPoint: clientHeight − 18 from the scroller's top, as seek-pin-live.mjs, then
//   other offsets; x from thumbAt; each try presses, moves 20 px up and lets go, which also
//   measures the usable track), then jump to the end, wait 1.5 s, press there, move up 5 px 40
//   times, one every 100 ms, hold 1 s, release; frames sampled as above (content should move down
//   or stay). Per move, the scrollTop reached (read just before the next move) against the
//   scrollTop the thumb's position implies: (1 − travel / usable) × (scrollHeight − clientHeight)
//   with that moment's scrollHeight; usable = track − thumb, both measured and from ARROW (default
//   15, as seek-pin-live.mjs: track = clientHeight − 2 × ARROW, thumb = max(20, track ×
//   clientHeight / scrollHeight)). No scrollbar width (overlay scrollbars), or no press point that
//   drags: `reader drag: no thumb (…)`.
// - down (`reader read-down`): the case #131 is about, a reader reading on from the question.
//   Before the harness's jump to the end (right after completion and the stream window: ChatGPT
//   does not follow the stream, so the view is still at the question with the held blocks below
//   it), after the heights and block list: DOWN_STEPS (default 30) real wheel steps of the
//   harness's step (700 px) down, the harness's wait (140 ms) apart, at the wheel phase's x and y
//   (150 px left of the scroller's centre), stopping early at the chat's end; each step marked by
//   the probe itself (no __rp.pick: the harness's view-shift measure is not armed). Frames sampled
//   and counted as `wheel-down` (same wording; per step the same two measures), plus scrollTop,
//   scrollHeight and held blocks before and after, and the frames with a tested point on a block
//   whose content was skipped (blank under the reader's eye; the heights' skipped test, per
//   point) or on a held block, each with its longest run of frames in a row. `… frame-start`
//   line as the others; then `reader heights after the read-down`.
// - dragfirst (`reader drag-first`): the drag above while the blocks are still held, right after
//   the `after the jump to the end` heights, before the wheel phase's sampler and wheel-up. Same
//   line as `reader drag`, plus held blocks at the drag's start and end, and how far the press-point
//   search scrolled up from the end: its test drags move 4 to 20 px, the travel that scrolls about
//   one viewport with the track from ARROW (searchMove), so the search renders no more than the
//   jump to the end already did. Then `reader heights after the drag-first`, and the probe jumps
//   back to the end as the harness does (3 × toEnd 600 ms apart, 1.5 s), so the wheel-up starts
//   there. A `drag` listed too still runs after the wheel phase.
// With `down` or `dragfirst` and no `wheel`, the harness's wheel-up and wheel-down still run,
// unsampled. With VEILPROBE=1 the veil probe's wheel-phase window also covers both new phases.
// A native run (no extension) has no held blocks: held counts read 0.
// The samplers call elementsFromPoint 14 times a frame and so force style and layout every frame.
import { thumbAt } from './seek-live-page.mjs';

const r1 = v => (v == null ? null : Math.round(v * 10) / 10);
const pause = ms => new Promise(r => setTimeout(r, ms));
const med = a => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

// In the page, from document start. Self-contained. Exported for stream-reader-dry.mjs.
export function installReader() {
  if (window.__reader) return;
  const COLUMN = '[data-markdown-text-style="assistant-message"]';
  const KEEP = ':not([data-wide-block]):not([class*="TableFrame-"])';
  const BLOCKS = `${COLUMN} > :not([data-dil-source-message-id])${KEEP}, ${COLUMN} [class*="DilResponseRoot"] > ${KEEP}`;
  const PARENT = '[data-markdown-text-style], [class*="DilResponseRoot"]';
  const q1 = v => Math.round(v * 10) / 10, now = () => performance.now();
  const sc = () => [...document.querySelectorAll('.thread-scroll-container')].find(s => s.clientHeight > 0);
  const lastTurn = s => { const t = s?.querySelectorAll('[data-turn-key]'); return t?.length ? t[t.length - 1] : null; };
  const blocksOf = t => (t ? [...t.querySelectorAll(BLOCKS)] : []);
  const evSkip = new WeakSet();
  document.addEventListener('contentvisibilityautostatechange', e => (e.skipped ? evSkip.add(e.target) : evSkip.delete(e.target)), true);
  const skipped = b => {
    if (getComputedStyle(b).contentVisibility !== 'auto') return false;
    const c = b.firstElementChild;
    return c ? c.checkVisibility() && !c.checkVisibility({ contentVisibilityAuto: true }) : evSkip.has(b);
  };
  const held = b => b.hasAttribute('data-butter-unrendered');
  // window.__rp.pick's rule: the innermost answer block (child of a markdown root or a Dil response
  // root, not the Dil source wrapper) or user bubble; null instead of falling back to the turn.
  const elOf = (s, hit) => {
    for (let e = hit; e && e !== s; e = e.parentElement) {
      if (e.parentElement?.matches(PARENT) && !e.matches('[data-dil-source-message-id]')) return e;
      if (e.matches('[data-user-message-bubble]')) return e;
    }
    return null;
  };
  const R = (window.__reader = { on: false, kind: null, step: 0, dir: 0, start: [], drawn: [], steps: [], err: [] });
  const sample = prev => {
    const s = sc(); if (!s) return null;
    const r = s.getBoundingClientRect(), col = lastTurn(s)?.querySelector(COLUMN)?.getBoundingClientRect();
    const x = col && col.width > 0 ? col.left + col.width / 3 : r.left + r.width / 2 - 150;
    const els = new Map(), down = R.kind === 'down';
    let sk = 0, hd = 0;
    for (let k = 0; k < 7; k++) {
      const hit = document.elementsFromPoint(x, r.top + (s.clientHeight * (k + 0.5)) / 7).find(e => e !== s && s.contains(e));
      const el = elOf(s, hit);
      if (el && down) { if (skipped(el)) sk++; if (held(el)) hd++; }
      if (el && !els.has(el)) els.set(el, el.getBoundingClientRect().top);
    }
    const d = [];
    if (prev) for (const [el, top] of prev.els) {
      if (!el.isConnected) continue;
      const b = els.has(el) ? null : el.getBoundingClientRect();
      if (b && !b.width && !b.height) continue; // display: none now
      d.push((b ? b.top : els.get(el)) - top);
    }
    return { els, y: s.scrollTop, h: s.scrollHeight, d, pts: down ? [sk, hd] : [] };
  };
  // Row: [t, scrollTop, scrollHeight, step, dir, n tracked, median motion, smallest, largest]; while
  // reading down also [points on a block whose content is skipped, points on a held block].
  const row = (t, a, step, dir) => { const m = a.d.length ? [...a.d].sort((x, y) => x - y) : null; return [q1(t), q1(a.y), a.h, step, dir, a.d.length, m ? q1(m.length % 2 ? m[m.length >> 1] : (m[(m.length >> 1) - 1] + m[m.length >> 1]) / 2) : null, m ? q1(m[0]) : null, m ? q1(m.at(-1)) : null, ...a.pts]; };
  let prevS = null, prevD = null;
  const tick = () => {
    if (!R.on) return;
    try {
      const t = now(), step = R.step, dir = R.dir;
      const a = sample(prevS);
      if (a) { R.start.push(row(t, a, step, dir)); prevS = a; }
      const mc = new MessageChannel();
      mc.port1.onmessage = () => { if (!R.on) return; const b = sample(prevD); if (b) { R.drawn.push(row(t, b, step, dir)); prevD = b; } };
      mc.port2.postMessage(0);
    } catch (e) { if (R.err.length < 5) R.err.push(String(e.message).slice(0, 120)); }
    R.raf = requestAnimationFrame(tick);
  };
  const state = () => { const s = sc(); return s ? { y: q1(s.scrollTop), h: s.scrollHeight, vh: s.clientHeight } : null; };
  // A step: k (null = the next), dir -1 up / +1 down; [k, dir, t, scrollTop, scrollTop's max].
  R.mark = (k, dir) => {
    const s = sc();
    R.step = k ?? R.step + 1; R.dir = dir;
    R.steps.push([R.step, dir, q1(now()), q1(s.scrollTop), s.scrollHeight - s.clientHeight]);
    return state();
  };
  addEventListener('wheel', e => { if (R.on && R.kind === 'wheel' && !R.picked && e.deltaY) R.mark(null, Math.sign(e.deltaY)); }, { capture: true, passive: true });
  R.begin = kind => {
    Object.assign(R, { on: true, kind, step: 0, dir: 0, start: [], drawn: [], steps: [], err: [], picked: false });
    prevS = prevD = null;
    const rp = window.__rp;
    if (kind === 'wheel' && rp?.pick && !R.pick) {
      const pick = (R.pick = rp.pick);
      rp.pick = function (a) { R.mark(null, a.dir); return pick.apply(this, arguments); };
      R.picked = true;
    }
    R.raf = requestAnimationFrame(tick);
    return R.picked;
  };
  // Resolves after the last posted after-drawing sample has run.
  R.stop = () => new Promise(res => {
    cancelAnimationFrame(R.raf);
    if (R.pick) { window.__rp.pick = R.pick; R.pick = null; }
    setTimeout(() => { R.on = false; res({ start: R.start, drawn: R.drawn, steps: R.steps, err: R.err, end: state() }); }, 50);
  });
  R.heights = () => {
    const s = sc(); if (!s) return null;
    const t = lastTurn(s), bs = blocksOf(t);
    return { y: q1(s.scrollTop), h: s.scrollHeight, vh: s.clientHeight, thumbPct: q1((100 * s.clientHeight) / s.scrollHeight), turnH: t ? q1(t.getBoundingClientRect().height) : null, blocks: bs.length, held: bs.filter(held).length, skipped: bs.filter(skipped).length };
  };
  // Per block: [border-box height, margin-top, margin-bottom, tag, held 0/1, contains bits].
  R.blockList = () => blocksOf(lastTurn(sc())).map(b => {
    const cs = getComputedStyle(b), has = q => (b.matches(q) || b.querySelector(q) ? 1 : 0);
    return [q1(b.getBoundingClientRect().height), q1(parseFloat(cs.marginTop) || 0), q1(parseFloat(cs.marginBottom) || 0), b.tagName.toLowerCase(), held(b) ? 1 : 0, has('.katex-display') | (has('pre') << 1) | (has('table') << 2)];
  });
  R.toEnd = () => { const s = sc(); s.scrollTop = s.scrollHeight; return state(); };
  // The harness's wheel position: 150 px left of the scroller's centre, at its middle height.
  R.point = () => { const s = sc(); if (!s) return null; const r = s.getBoundingClientRect(); return { x: Math.round((r.left + r.right) / 2 - 150), y: Math.round((r.top + r.bottom) / 2) }; };
  // The scroller's box and its scrollbar's width (0: overlay or hidden scrollbars).
  R.geo = () => {
    const s = sc(), r = s.getBoundingClientRect(), cs = getComputedStyle(s);
    return { top: r.top, right: r.right, y: q1(s.scrollTop), h: s.scrollHeight, vh: s.clientHeight, bar: s.offsetWidth - s.clientWidth - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0) };
  };
}

// Frame counts for rows of one direction (dir -1: content should move down the screen or stay).
export function frameStats(rows, dir, stepPx = Infinity) {
  const rs = rows.filter(r => r[4] === dir), tr = rs.filter(r => r[5] > 0);
  const back = tr.filter(r => (dir < 0 ? r[6] < -4 : r[6] > 4)), over = tr.filter(r => Math.abs(r[6]) > stepPx + 4), flow = tr.filter(r => r[8] - r[7] > 4);
  const big = (list, f) => (list.length ? r1(Math.max(...list.map(f))) : 0);
  return {
    frames: rs.length, tracked: tr.length,
    backward: { count: back.length, sum: r1(back.reduce((a, r) => a + Math.abs(r[6]), 0)), largest: big(back, r => Math.abs(r[6])), first: back.slice(0, 6).map(r => `${r[6]}@${r[3]}`) },
    overshoot: { count: over.length, largest: big(over, r => Math.abs(r[6])) },
    reflow: { count: flow.length, largest: big(flow, r => r[8] - r[7]) },
  };
}

// Per step of one direction: visual (net content motion minus the step) and scrollTop beyond the step.
export function stepStats(rows, steps, dir, stepPx, endY) {
  const list = steps.filter(s => s[1] === dir).map(s => {
    const [k, , , y0, max] = s, rs = rows.filter(r => r[3] === k);
    const next = steps.find(x => x[0] === k + 1), y1 = next ? next[3] : endY;
    const avail = dir < 0 ? Math.min(stepPx, y0) : Math.min(stepPx, Math.max(0, max - y0));
    const tracked = rs.length > 0 && rs.every(r => r[5] > 0);
    const net = rs.reduce((a, r) => a + (r[6] ?? 0), 0);
    return { k, visual: tracked ? r1(net - (dir < 0 ? avail : -avail)) : null, beyond: r1((dir < 0 ? y0 - y1 : y1 - y0) - avail) };
  });
  const vis = list.filter(s => s.visual != null), signedMax = a => a.reduce((b, v) => (Math.abs(v) > Math.abs(b) ? v : b), 0);
  return {
    steps: list.length, tracked: vis.length,
    visual: { over4: vis.filter(s => Math.abs(s.visual) > 4).length, median: r1(med(vis.map(s => Math.abs(s.visual)))), largest: signedMax(vis.map(s => s.visual)) },
    beyond: { over4: list.filter(s => s.beyond > 4).length, median: r1(med(list.map(s => s.beyond))), largest: list.length ? Math.max(...list.map(s => s.beyond)) : null },
    list,
  };
}

const fmtFrames = (f, over = true) => `${f.frames} frames sampled, ${f.tracked} with an element tracked in both samples; backward frames (> 4 px against the motion) ${f.backward.count} (sum ${f.backward.sum} px, largest ${f.backward.largest} px; first ${f.backward.first.join(' ') || '-'})${over ? `; overshoot frames (more than one step + 4 px) ${f.overshoot.count} (largest ${f.overshoot.largest} px)` : ''}; in-view reflow frames (tracked elements moved > 4 px apart) ${f.reflow.count} (largest ${f.reflow.largest} px)`;
const fmtHeights = (m, h) => (h ? `reader heights ${m}: scrollTop ${h.y}, scrollHeight ${h.h}, clientHeight ${h.vh}, thumb ${h.thumbPct}% of the track; last turn ${h.turnH} px, ${h.blocks} answer blocks, held ${h.held}, content-visibility auto and skipped ${h.skipped}` : `reader heights ${m}: no scroller`);
const fmtSteps = st => `per step (${st.steps} steps, ${st.tracked} block-tracked): net content motion against the step > 4 px in ${st.visual.over4} (median ${st.visual.median ?? '-'}, largest ${st.visual.largest} px), scrollTop beyond the step > 4 px in ${st.beyond.over4} (median ${st.beyond.median ?? '-'}, largest ${st.beyond.largest ?? '-'} px)`;
const fmtErr = err => (err.length ? `; errors ${JSON.stringify(err)}` : '');
const heldNow = page => page.evaluate(() => window.__reader?.heights()?.held ?? null);

// Frames (rows in order) whose column col is above 0, and the longest run of them in a row.
export function runStats(rows, col) {
  let count = 0, run = 0, longest = 0;
  for (const r of rows) if (r[col] > 0) { count++; longest = Math.max(longest, ++run); } else run = 0;
  return { count, longest };
}

// The hook for stream-replay-live.mjs; null when READER is unset. Call before the first goto.
export async function readerProbe(page, env, summary, report, { stepPx = 700, stepWait = 140 } = {}) {
  const want = (env.READER || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!want.length) return null;
  const arrow = Number(env.ARROW ?? 15);
  await page.addInitScript(installReader);
  const S = (summary.reader = { want, stepPx, arrow, heights: {} });
  const heights = async (key, moment) => { const h = await page.evaluate(() => window.__reader?.heights() ?? null); S.heights[key] = h; report(fmtHeights(moment, h)); };
  return {
    async beforeEnd() {
      await heights('beforeEnd', 'before the jump to the end');
      S.blocks = { legend: ['border-box px', 'margin-top px', 'margin-bottom px', 'tag', 'held', 'contains: 1 .katex-display, 2 pre, 4 table'], rows: await page.evaluate(() => window.__reader?.blockList() ?? []) };
      if (!want.includes('down')) return;
      await readDown(page, S, report, { stepPx, stepWait, steps: Number(env.DOWN_STEPS || 30) });
      await heights('afterReadDown', 'after the read-down');
    },
    async atEnd() {
      await heights('atEnd', 'after the jump to the end');
      if (want.includes('dragfirst')) {
        await thumbDrag(page, S, report, { key: 'dragFirst', name: 'drag-first', arrow });
        await heights('afterDragFirst', 'after the drag-first');
        // Back to the end as the harness's jump does, so its wheel-up starts there.
        for (let i = 0; i < 3; i++) { await page.evaluate(() => window.__reader.toEnd()); await pause(600); }
        await pause(1500);
      }
      if (want.includes('wheel')) S.wheelPicked = await page.evaluate(() => window.__reader.begin('wheel'));
    },
    afterUp: () => heights('afterUp', 'after the wheel-up'),
    async afterDown() {
      await heights('afterDown', 'after the wheel-down');
      if (!want.includes('wheel')) return;
      const raw = await page.evaluate(() => window.__reader.stop());
      const W = (S.wheel = { marks: S.wheelPicked ? '__rp.pick' : 'wheel events', steps: raw.steps, err: raw.err, rowsLegend: 't, scrollTop, scrollHeight, step, dir, n tracked, median, smallest, largest motion', drawn: raw.drawn, start: raw.start });
      for (const [dir, name] of [[-1, 'wheel-up'], [1, 'wheel-down']]) {
        const d = frameStats(raw.drawn, dir, stepPx), s = frameStats(raw.start, dir, stepPx), st = stepStats(raw.drawn, raw.steps, dir, stepPx, raw.end?.y);
        W[name] = { drawn: d, start: s, steps: st };
        report(`reader ${name}: after drawing, ${fmtFrames(d)}; ${fmtSteps(st)}${fmtErr(raw.err)}`);
        report(`reader ${name} frame-start (can show a state never drawn): ${fmtFrames(s)}`);
      }
    },
    drag: () => (want.includes('drag') ? thumbDrag(page, S, report, { key: 'drag', name: 'drag', arrow }) : undefined),
  };
}

// read-down: from the view after completion (at the question, held blocks below), `steps` real
// wheel steps of stepPx down at the harness's wheel position, stepWait apart, sampled per frame;
// stops early at the chat's end. Marks each step itself (no __rp.pick: the harness's shift
// measure is not armed).
async function readDown(page, S, report, { stepPx, stepWait, steps }) {
  const h0 = await page.evaluate(() => window.__reader?.heights() ?? null), at = await page.evaluate(() => window.__reader?.point() ?? null);
  if (!h0 || !at) { S.readDown = null; report('reader read-down: no scroller'); return; }
  await page.mouse.move(at.x, at.y);
  await page.evaluate(() => window.__reader.begin('down'));
  let done = 0;
  for (let k = 1; k <= steps; k++) {
    await page.evaluate(n => window.__reader.mark(n, 1), k);
    await page.mouse.wheel(0, stepPx); await pause(stepWait); done = k;
    const g = await page.evaluate(() => window.__reader.geo());
    if (g.y + g.vh >= g.h - 2) break;
  }
  await pause(1500);
  const raw = await page.evaluate(() => window.__reader.stop());
  const held1 = await heldNow(page), e = raw.end ?? {};
  const d = frameStats(raw.drawn, 1, stepPx), s = frameStats(raw.start, 1, stepPx), st = stepStats(raw.drawn, raw.steps, 1, stepPx, e.y);
  const blank = { drawn: runStats(raw.drawn, 9), start: runStats(raw.start, 9) }, onHeld = { drawn: runStats(raw.drawn, 10), start: runStats(raw.start, 10) };
  S.readDown = { at, asked: steps, done, before: { y: h0.y, h: h0.h, held: h0.held }, after: { y: e.y, h: e.h, held: held1 }, drawnStats: d, startStats: s, steps: st, blank, onHeld, marks: raw.steps, err: raw.err,
    rowsLegend: 't, scrollTop, scrollHeight, step, dir, n tracked, median, smallest, largest motion, points on a block whose content is skipped, points on a held block', drawn: raw.drawn, start: raw.start };
  const fmtBlank = (b, h) => `frames with a tested point on a block whose content was skipped (blank under the reader's eye) ${b.count} (longest run ${b.longest} frames), on a held block ${h.count} (longest run ${h.longest} frames)`;
  report(`reader read-down: ${done} wheel steps of ${stepPx} px down from the view after completion (DOWN_STEPS ${steps}); scrollTop ${h0.y} → ${e.y ?? '-'}, scrollHeight ${h0.h} → ${e.h ?? '-'}, held ${h0.held} → ${held1 ?? '-'}; after drawing, ${fmtFrames(d)}; ${fmtBlank(blank.drawn, onHeld.drawn)}; ${fmtSteps(st)}${fmtErr(raw.err)}`);
  report(`reader read-down frame-start (can show a state never drawn): ${fmtFrames(s)}; ${fmtBlank(blank.start, onHeld.start)}`);
}

// A drag of the thumb from the chat's end: find a press point (pressPoint), jump to the end, wait
// 1.5 s, press, 40 moves of 5 px up 100 ms apart, hold 1 s, release. `drag` (key 'drag') is the
// line it always was; `drag-first` (key 'dragFirst') tests press points with a move that scrolls
// at most about a viewport (searchMove) and adds held counts and how far the search scrolled.
async function thumbDrag(page, S, report, { key, name, arrow }) {
  const first = key === 'dragFirst';
  const g1 = await page.evaluate(() => window.__reader.geo());
  if (!(g1.bar > 0)) { S[key] = { thumb: false, bar: g1.bar }; report(`reader ${name}: no thumb (scrollbar width ${g1.bar} px)`); return; }
  const move = first ? searchMove(g1, arrow) : 20;
  const x = thumbAt(g1, 1, arrow).x, found = await pressPoint(page, x, move);
  if (found.off == null) { S[key] = { thumb: false, bar: g1.bar, tried: found.tried }; report(`reader ${name}: no thumb (no press point near the track's end dragged; [px above the end, scrollTop change on press, after a ${move} px move]: ${JSON.stringify(found.tried)})`); return; }
  await page.evaluate(() => window.__reader.toEnd());
  await pause(1500);
  const g = await page.evaluate(() => window.__reader.geo());
  const held0 = first ? await heldNow(page) : null;
  const y0 = Math.round(g.top + g.vh - found.off);
  await page.evaluate(() => window.__reader.begin('drag'));
  await page.mouse.move(x, y0); await page.mouse.down();
  const moves = [];
  for (let k = 1; k <= 40; k++) {
    const st = await page.evaluate(n => window.__reader.mark(n, -1), k);
    if (k > 1) moves[k - 2].at = st;
    await page.mouse.move(x, y0 - 5 * k);
    moves.push({ k, travel: 5 * k });
    await pause(100);
  }
  moves[39].at = await page.evaluate(() => { const s = window.__reader.geo(); return { y: s.y, h: s.h, vh: s.vh }; });
  await pause(1000); await page.mouse.up(); await pause(500);
  const raw = await page.evaluate(() => window.__reader.stop());
  const held1 = first ? await heldNow(page) : null;
  // The thumb's position implies scrollTop = (1 − travel / usable) × (scrollHeight − clientHeight),
  // usable = track − thumb: from ARROW (track = clientHeight − 2 × ARROW, thumb = max(20,
  // track × clientHeight / scrollHeight)), and as measured by pressPoint's test move.
  const track = g.vh - 2 * arrow, assumed = m => track - Math.max(20, (track * m.at.vh) / m.at.h);
  const rows = moves.map(m => {
    const imp = u => r1((1 - m.travel / u) * (m.at.h - m.at.vh)), a = imp(assumed(m)), c = imp(found.usable);
    return [m.k, m.travel, m.at.y, m.at.h, a, r1(m.at.y - a), c, r1(m.at.y - c)];
  });
  const gapStats = i => { const w = rows.reduce((b, r) => (Math.abs(r[i]) > Math.abs(b[i]) ? r : b), rows[0]); return { over4: rows.filter(r => Math.abs(r[i]) > 4).length, largest: w[i], at: w[0], reached: w[2], implied: w[i - 1] }; };
  const ga = gapStats(5), gc = gapStats(7);
  const f = frameStats(raw.drawn, -1), fs = frameStats(raw.start, -1);
  // How far the press-point search scrolled up from the end (largest change of any try).
  const searched = r1(Math.max(0, ...found.tried.map(t => Math.max(Math.abs(t[1]), Math.abs(t[2] ?? 0)))));
  const D = (S[key] = { thumb: true, press: { x, above: found.off }, tried: found.tried, startY: g.y, startH: g.h, end: raw.end, track, usableAssumed: r1(assumed({ at: g })), usableMeasured: found.usable, gapAssumed: ga, gapMeasured: gc,
    movesLegend: 'move, travel px, scrollTop reached, scrollHeight, implied (ARROW), gap (ARROW), implied (measured track), gap (measured track)', moves: rows, frames: f, frameStart: fs, drawn: raw.drawn, start: raw.start, err: raw.err });
  if (first) Object.assign(D, { searchMove: move, searched, held: [held0, held1] });
  const fmtGap = (x, what) => `gap > 4 px in ${x.over4}/40 moves, largest ${x.largest} px at move ${x.at} (reached ${x.reached}, implied ${x.implied}) ${what}`;
  const more = first ? `; held ${held0 ?? '-'} at the drag's start, ${held1 ?? '-'} at its end; the press-point search made ${found.tried.length} test drag${found.tried.length === 1 ? '' : 's'} of ${move} px and scrolled at most ${searched} px up from the end` : '';
  report(`reader ${name}: thumb pressed ${found.off} px above the track's end, 40 moves of 5 px; scrollHeight ${g.h} at the start, ${raw.end?.h ?? '-'} at the end; scrollTop ${g.y} → ${raw.end?.y ?? '-'}; after drawing, ${fmtFrames(f, false)}; frame-start backward ${fs.backward.count}, reflow ${fs.reflow.count}; scrollTop against the thumb's position: ${fmtGap(gc, `with the usable track measured before the drag (${found.usable} px)`)}; ${fmtGap(ga, `with the track from ARROW=${arrow} (${D.usableAssumed} px)`)}${more}${fmtErr(raw.err)}`);
}

// drag-first's test move: the px of thumb travel that scroll about one viewport with the track
// from ARROW, between 4 and 20 (the blocks within a viewport of the end are rendered by the jump
// to the end anyway; a longer test would render blocks the real drag is about to cross).
function searchMove(g, arrow) {
  const track = g.vh - 2 * arrow, usable = track - Math.max(20, (track * g.vh) / g.h);
  return Math.max(4, Math.min(20, Math.floor((g.vh * usable) / Math.max(1, g.h - g.vh))));
}

// A press point on the thumb at the chat's end, from clientHeight − 18 (seek-pin-live.mjs: on a
// 20 px thumb with or without 15 px arrow buttons) outwards. Each try jumps to the end, presses
// (a press on the track or an arrow scrolls by itself: rejected), moves up `move` px (20 for
// `drag`) and lets go; the first that scrolls up gives the usable track (track − thumb) = move ×
// (scrollHeight − clientHeight) / scrollTop moved. tried: [px above the end, change on press,
// change after the move].
async function pressPoint(page, x, move) {
  const geo = async () => page.evaluate(() => window.__reader.geo()), tried = [];
  for (const off of [18, 24, 30, 36, 12, 42]) {
    await page.evaluate(() => window.__reader.toEnd()); await pause(400);
    const g = await geo(), y = Math.round(g.top + g.vh - off);
    await page.mouse.move(x, y); await page.mouse.down(); await pause(100);
    const y1 = (await geo()).y;
    let g2 = null;
    if (Math.abs(y1 - g.y) < 1) { await page.mouse.move(x, y - move); await pause(200); g2 = await geo(); }
    await page.mouse.up(); await pause(100);
    tried.push([off, r1(y1 - g.y), g2 ? r1(g2.y - g.y) : null]);
    if (g2 && g2.y < g.y - 1) return { off, usable: r1((move * (g2.h - g2.vh)) / (g.y - g2.y)), tried };
  }
  return { off: null, tried };
}
