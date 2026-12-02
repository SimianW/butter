// The phases of a long-frame run (#195, long-frame-live.mjs): preparing the saved fixture, the
// saved-conversation audit from outside the page, and the three measured phases (completion on a
// replayed stream, a fixed wheel sweep, a reload and the seconds after it). Each phase
// takes the run context `x` = { page, cdp, context, cfg, out, manifest, verdict, report, fixtureUrl,
// rail, replay } and records its marks, sampler windows, endpoint reads and trace segments in
// x.manifest. Geometry is read only outside a scored window; inside one, the page keeps counters.
import { createHash } from 'node:crypto';
import { lfPage } from './long-frame-page.mjs';
import { replaySelfTest, replayState } from './long-frame-replay.mjs';
import { startTrace, saveSegment } from './long-frame-trace.mjs';
import { THRESHOLDS } from './long-frame-trace-model.mjs';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const LF = (page, expr, arg) => page.evaluate(expr, arg);
const COMPOSER = 'form:has(#prompt-textarea) [contenteditable="true"], form:has([data-composer-markdown]) [contenteditable="true"]';
export const composer = (page) => page.locator(COMPOSER).first();
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(p * s.length))]) : null; };

// ---- the fixture, prepared as a reader would leave it ----
export async function prepareFixture(x) {
  const { page } = x;
  await page.goto('about:blank');
  await page.goto(x.fixtureUrl, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.locator('.thread-scroll-container:visible [data-turn-key]').first().waitFor({ state: 'attached', timeout: 60000 });
  await composer(page).waitFor({ state: 'attached', timeout: 60000 });
  if (x.rail) await page.locator('chatgpt-butter-nav[data-on]').waitFor({ state: 'attached', timeout: 30000 });
  x.report('fixture mounted with composer');
  await page.evaluate(lfPage);
  await pause(9000);
  // Clear the end pin with a wheel notch. Use the rail harness's near-top then top writes for
  // unscored history preparation, avoiding a second full wheel sweep before the measured one.
  const box = await LF(page, () => window.__lf.box());
  await page.mouse.move(box.x, box.y);
  await page.mouse.wheel(0, -100);
  await pause(200);
  let turns = -1, stable = 0, rounds = 0;
  for (; rounds < 40 && stable < 4; rounds++) {
    await LF(page, () => window.__lf.toTop(280));
    await pause(60);
    await LF(page, () => window.__lf.toTop());
    await pause(1200);
    const s = await LF(page, () => window.__lf.snapshot());
    stable = s.turns != null && s.turns === turns && s.scrollTop <= 4 ? stable + 1 : 0;
    turns = s.turns;
  }
  x.report(`fixture history: ${turns} turns, ${rounds} rounds, stable ${stable >= 4}`);
  // Back to the end, then re-pin there with wheel notches (seek-pin-live.mjs's re-pin).
  for (let i = 0; i < 6; i++) { await LF(page, () => window.__lf.toEnd()); await pause(700); }
  await LF(page, () => { const s = window.__lf.sc; s.scrollTop = s.scrollHeight - s.clientHeight - 300; });
  for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 400); await pause(150); }
  await pause(3000);
  const snap = await LF(page, () => window.__lf.snapshot());
  x.manifest.fixtureState = [...(x.manifest.fixtureState || []), snap];
  x.report(`fixture prepared: ${snap.turns} turns, history rounds ${rounds} (stable ${stable >= 4}), mounted [${snap.mounted}], scrollTop ${snap.scrollTop} of ${snap.scrollHeight} (fromEnd ${snap.scrollHeight - snap.clientHeight - snap.scrollTop}), ${snap.nodes} nodes, data-butter-off ${JSON.stringify(snap.butterOff)}, rail ${snap.hasRail}`);
  return snap;
}

// ---- the saved conversation, read from outside the page ----
// The context's cookies give the session's bearer token and the conversation; an in-page fetch of
// that route would pass through Butter's MAIN-world fetch hook. Only counts and a SHA-256 are kept,
// plus the last saved answer and its user turn key, which stay in memory for the reload.
export async function serverAudit(x) {
  const conv = /\/c\/([0-9a-f-]{36})/.exec(new URL(x.fixtureUrl).pathname)?.[1];
  if (!conv) return { error: 'no conversation id in the fixture' };
  // A failed request's error lists its headers (the cookie, the bearer token): only its step is kept.
  let step = 'session', c;
  try {
    const ses = await x.context.request.get('https://chatgpt.com/api/auth/session', { headers: { 'Cache-Control': 'no-store' } });
    const token = ses.ok() ? (await ses.json()).accessToken : null;
    if (!token) return { error: `session ${ses.status()}` };
    step = 'conversation';
    const r = await x.context.request.get(`https://chatgpt.com/backend-api/conversation/${conv}`, { headers: { Authorization: `Bearer ${token}`, 'Cache-Control': 'no-store' } });
    if (!r.ok()) return { error: `conversation ${r.status()}` };
    c = await r.json();
  } catch {
    return { error: `${step} request failed` };
  }
  const ids = Object.keys(c.mapping || {}).sort();
  const canon = ids.map((id) => { const n = c.mapping[id], m = n.message; return [id, n.parent ?? null, [...(n.children || [])].sort(), m?.author?.role ?? null, m?.create_time ?? null, m?.content ?? null]; });
  const sha = createHash('sha256').update(JSON.stringify([c.current_node ?? null, canon])).digest('hex');
  const msgs = ids.map((id) => c.mapping[id].message).filter(Boolean);
  let lastId = null, lastTurnKey = null;
  for (let id = c.current_node; id; id = c.mapping[id]?.parent) {
    const m = c.mapping[id]?.message;
    if (!lastId && m?.author?.role === 'assistant' && m.content?.content_type === 'text' && !m.metadata?.is_visually_hidden_from_conversation) lastId = m.id;
    if (lastId && m?.author?.role === 'user') { lastTurnKey = m.id; break; }
  }
  return { nodes: ids.length, messages: msgs.length, users: msgs.filter((m) => m.author?.role === 'user').length, assistants: msgs.filter((m) => m.author?.role === 'assistant').length, sha, lastId, lastTurnKey };
}

// REPORT lines for a sampler window.
export function samplerLines(name, s) {
  if (!s) return [`sampler ${name}: none`];
  const loaf = [...s.loaf].sort((a, b) => b.d - a.d);
  const c = THRESHOLDS.map((t) => s.loaf.filter((r) => r.d >= t).length).join('/');
  const top = loaf[0];
  return [`sampler ${name} (${s.layout ? 'layout' : 'clock'}): ${s.frames.length} frames${s.capped ? ' (capped)' : ''}, longest rAF gap ${s.longestGapMs} ms, LoAF ${s.loaf.length} blocking ${Math.round(s.loaf.reduce((a, r) => a + r.b, 0))} ms, >=200/500/1000/2000 ms ${c}`,
    ...(top ? [`sampler ${name} longest LoAF: ${top.d} ms (blocking ${top.b}, script ${top.script}, frame callbacks ${top.frameCb}, render ${top.render}) scripts ${JSON.stringify(top.scripts.slice(0, 5).map((r) => ({ inv: r.invoker, fn: r.fn, src: r.src, d: r.d, forced: r.forced })))}`] : [])];
}

// A trace segment saved: its verdict line, REPORT lines and node descriptions.
async function finishSegment(x, segment) {
  if (!x.cfg.trace) { x.report(`trace-captured-${segment}: not judged (TRACE=0)`); return null; }
  const seg = await saveSegment(x.cdp, x.out, segment, { tails: { completion: x.cfg.tailMs, reload: x.cfg.reloadTailMs } });
  const missing = seg.analysis.windows.flatMap((w) => w.missing || []);
  const cut = seg.analysis.windows.filter((w) => w.truncated).map((w) => w.name);
  x.verdict(!missing.length && !cut.length && !seg.dataLoss && seg.runTasks > 0, `trace-captured-${segment}`, `missing marks [${missing}], truncated [${cut}], data loss ${seg.dataLoss}, RunTask ${seg.runTasks}`);
  x.report(`trace ${segment}: ${seg.bytes} gzip bytes, ${seg.events} events, data loss ${seg.dataLoss}, nodes described ${seg.nodes.filter((n) => n.desc).length}/${seg.nodes.length}${seg.nodes.some((n) => n.unresolved) ? `, unresolved ${JSON.stringify(seg.nodes.filter((n) => n.unresolved).map((n) => n.unresolved))}` : ''}`);
  x.manifest.traces[segment] = { bytes: seg.bytes, events: seg.events, windows: seg.analysis.windows.map((w) => ({ name: w.name, missing: w.missing, samples: w.profile?.samples ?? 0 })) };
  return seg;
}
// The trace, then the page sampler. `sampling` = the sampler already runs (completion: from Enter).
const startWindow = async (x, name, sampling = false) => {
  if (x.cfg.trace) await startTrace(x.cdp, { roots: x.cfg.roots });
  return LF(x.page, ([n, layout, on]) => { window.__lf.refMarks(); return on ? null : window.__lf.startSampler(n, { layout }); }, [name, x.cfg.layoutSampler, sampling]);
};
const stopWindow = async (x, name) => {
  const s = await LF(x.page, () => window.__lf.stopSampler());
  x.manifest.sampler[name] = s;
  for (const l of samplerLines(name, s)) x.report(l);
};

// ---- 1. completion on a replayed stream ----
export async function runCompletion(x) {
  const { page, cfg, replay } = x, t0 = Date.now();
  const self = await page.evaluate(replaySelfTest);
  x.verdict(self === 'local', 'replay-hook', `self-test POST answered ${JSON.stringify(self)}, not by the hook`);
  if (self !== 'local') throw Object.assign(Error('replay hook not in the fetch chain; nothing pressed'), { setup: true });
  const ed = composer(page);
  await ed.click();
  await page.keyboard.type('Long frame check', { delay: 40 });
  await pause(500);
  await LF(page, ([tail, layout]) => { window.__lf.armCompletion(tail); window.__lf.startSampler('completion', { layout }); }, [cfg.tailMs, cfg.layoutSampler]);
  await page.keyboard.press('Enter');
  let st = null;
  for (let i = 0; i < 100 && !st?.started; i++) { await pause(200); st = await LF(page, () => ({ ...window.__replay && { started: window.__replay.started }, now: performance.now() })); }
  if (!st?.started) {
    x.verdict(false, 'replay-complete', 'the replayed stream never started within 20 s');
    x.verdict(false, 'completion-marks', 'no stream');
    return;
  }
  const wait = replay.terminalAtMs - cfg.leadMs - (st.now - st.started);
  if (wait > 0) await pause(wait);
  await startWindow(x, 'completion', true);
  let eofAt = null, rs = null, marks = {};
  for (;;) {
    await pause(250);
    ({ rs, marks } = await LF(page, () => ({ rs: { done: window.__replay.done }, marks: window.__lf.marks })));
    if (marks['completion-end'] != null) break;
    if (rs.done) eofAt ??= Date.now();
    if (eofAt && marks['in-progress-gone'] == null && Date.now() - eofAt > 20000) break;
    if (Date.now() - t0 > replay.lastAtMs + 120000) break;
  }
  if (marks['completion-end'] == null) await LF(page, () => window.__lf.mark('completion-abort'));
  await stopWindow(x, 'completion');
  await finishSegment(x, 'completion');
  const state = await page.evaluate(replayState);
  const all = { ...state.marks, ...(await LF(page, () => window.__lf.marks)) };
  x.manifest.marks.completion = all;
  const need = ['enter', 'fetch-match', 'first-chunk', 'first-content', 'terminal-chunk', 'eof', 'in-progress-gone', 'completion-end'];
  const missing = need.filter((k) => all[k] == null);
  x.verdict(!missing.length, 'completion-marks', `missing [${missing}]${all['in-progress-gone'] == null ? ' (in_progress did not go within 20 s of EOF)' : ''}`);
  x.verdict(state.submits === 1, 'one-local-submit', `the hook matched ${state.submits} submits`);
  x.verdict(state.done && state.chunksSent === replay.chunks, 'replay-complete', `chunks ${state.chunksSent}/${replay.chunks}, done ${state.done}`);
  const rel = (k) => (all[k] != null && all.enter != null ? Math.round(all[k] - all.enter) : null);
  x.report(`completion marks, ms after enter: ${need.slice(1).map((k) => `${k} ${rel(k)}`).join(', ')}; replay: local answers ${state.local}, denied in page ${state.denied} ${JSON.stringify(state.deniedPaths)}, fetch hook outermost ${state.outer}`);
  x.report(`completion phase ${Math.round((Date.now() - t0) / 1000)} s`);
}

// ---- 2. a fixed wheel sweep, up then down (the whole chat with SWEEP_FULL=1) ----
async function sweepLeg(x, leg, dir, box, steps) {
  const { page, cfg } = x;
  await startWindow(x, `sweep-${leg}`);
  await pause(1000);
  await LF(page, (n) => { window.__lf.mark(n); window.__lf.lastScrollAt = performance.now(); window.__lf.scrollFrame = window.__lf.sampler?.n ?? 0; }, `sweep-${leg}-start`);
  await page.mouse.move(box.x, box.y);
  const sent = [], t0 = Date.now();
  for (let i = 0; i < steps; i++) {
    const at = Date.now();
    await page.mouse.wheel(0, dir * cfg.wheelPx);
    sent.push(at - t0);
    const s = await LF(page, () => window.__lf.scrollState());
    if (s.sinceMs >= 1500 && s.framesSince >= 20) break;
    const left = at + cfg.wheelGapMs - Date.now();
    if (left > 0) await pause(left);
  }
  await LF(page, (n) => window.__lf.mark(n), `sweep-${leg}-last`);
  await pause(2000);
  await LF(page, (n) => window.__lf.mark(n), `sweep-${leg}-end`);
  await stopWindow(x, `sweep-${leg}`);
  x.manifest.marks[`sweep-${leg}`] = await LF(page, () => window.__lf.marks);
  await finishSegment(x, `sweep-${leg}`);
  const end = await LF(page, () => window.__lf.snapshot()); // unscored endpoint read
  const iv = sent.slice(1).map((t, i) => t - sent[i]);
  x.manifest.sweep[leg] = { dispatched: sent, end };
  x.report(`sweep ${leg}: ${sent.length} wheel dispatches of ${dir * cfg.wheelPx} px${sent.length >= steps ? ' (all its steps)' : ' (stopped: no scroll for 1.5 s)'}, real interval median ${q(iv, 0.5)} p90 ${q(iv, 0.9)} max ${Math.max(0, ...iv)} ms; end: scrollTop ${end.scrollTop} of ${end.scrollHeight}, mounted [${end.mounted}], ${end.nodes} nodes`);
  await pause(2000);
  return end;
}
export async function runSweep(x) {
  const t0 = Date.now();
  if (x.cfg.reopenBeforeSweep) await prepareFixture(x);
  else { for (let i = 0; i < 3; i++) { await LF(x.page, () => window.__lf.toEnd()); await pause(600); } await pause(2000); }
  const box = await LF(x.page, () => window.__lf.box());
  const entry = await LF(x.page, () => window.__lf.snapshot()); // unscored
  x.manifest.sweep.entry = entry;
  x.report(`sweep entry: ${entry.turns} turns, mounted [${entry.mounted}], scrollTop ${entry.scrollTop} of ${entry.scrollHeight}, ${entry.nodes} nodes`);
  const full = x.cfg.sweepFull;
  const up = await sweepLeg(x, 'up', -1, box, full ? x.cfg.wheelSteps : x.cfg.wheelUp);
  const down = await sweepLeg(x, 'down', 1, box, full ? x.cfg.wheelSteps : x.cfg.wheelDown);
  const m = x.manifest.marks;
  const need = ['up', 'down'].flatMap((l) => ['start', 'last', 'end'].map((k) => `sweep-${l}-${k}`));
  const missing = need.filter((k) => m[k.startsWith('sweep-up') ? 'sweep-up' : 'sweep-down']?.[k] == null);
  x.verdict(!missing.length, 'sweep-marks', `missing [${missing}]`);
  const downGap = down.scrollHeight - down.clientHeight - down.scrollTop;
  // The fixed sweep (the default) goes up a set number of notches; only SWEEP_FULL=1 must reach the top.
  x.verdict((!full || up.scrollTop <= 4) && downGap <= 4, 'sweep-endpoints', `up leg ended ${up.scrollTop} px from the top${full ? '' : ' (not judged: fixed sweep)'}, down leg ${downGap} px from the end`);
  x.report(`sweep reach: up leg ${entry.scrollTop - up.scrollTop} px above its start, ${up.scrollTop} px from the top; down leg ended ${downGap} px from the end`);
  x.report(`sweep phase ${Math.round((Date.now() - t0) / 1000)} s`);
}

// ---- 3. a reload and the seconds after it ----
export async function runReload(x) {
  const { page, cdp, cfg } = x, t0 = Date.now();
  await cdp.send('Page.enable');
  const cfgPage = { reload: { lastId: x.lastSavedId, lastTurnKey: x.lastSavedTurnKey, tailMs: cfg.reloadTailMs, sampler: { layout: cfg.layoutSampler } } };
  const { identifier } = await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${lfPage})(${JSON.stringify(cfgPage)})` });
  try {
    const entry = await LF(page, () => window.__lf.snapshot()); // unscored
    x.report(`reload entry: ${entry.turns} turns, mounted [${entry.mounted}], scrollTop ${entry.scrollTop} of ${entry.scrollHeight}, ${entry.nodes} nodes`);
    if (cfg.trace) await startTrace(cdp, { roots: cfg.roots });
    await pause(1000);
    const start = await LF(page, () => window.__lf.mark('reload-start'));
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(() => window.__lf?.marks['reload-settle'] != null, null, { timeout: 60000 + cfg.reloadTailMs, polling: 500 }).catch(() => {});
    await stopWindow(x, 'reload');
    const marks = await LF(page, () => window.__lf.marks);
    x.manifest.marks.reload = { ...marks, 'reload-start(old document)': start };
    await finishSegment(x, 'reload');
    const nav = await LF(page, () => { const n = performance.getEntriesByType('navigation')[0]; return n ? { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) } : null; });
    const by = await LF(page, () => performance.getEntriesByName('lf:fixture-ready')[0]?.detail?.by ?? null);
    const after = await LF(page, () => { window.__lf.attach(); return window.__lf.snapshot(); });
    x.manifest.reload = { entry, nav, by, after };
    x.verdict(start != null && marks['fixture-ready'] != null && marks['reload-settle'] != null, 'reload-marks', `reload-start ${start != null}, fixture-ready ${marks['fixture-ready'] != null}, reload-settle ${marks['reload-settle'] != null}`);
    x.report(`reload milestones (new document clock, ms): DOMContentLoaded ${nav?.dcl}, load ${nav?.load}, fixture-ready ${marks['fixture-ready']} (by ${by}), reload-settle ${marks['reload-settle']}; after: ${after.turns} turns, mounted [${after.mounted}], scrollTop ${after.scrollTop} of ${after.scrollHeight}, ${after.nodes} nodes`);
  } finally {
    await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier }).catch(() => {});
  }
  x.report(`reload phase ${Math.round((Date.now() - t0) / 1000)} s`);
}
