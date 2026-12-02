// Long main-thread frames on a saved long ChatGPT chat, nothing sent (#195). On a lab lock and the
// perf lock you hold (this script never takes, restores or releases a lock), per Butter option arm:
// answer completion on a replayed stream, a fixed wheel sweep (the whole chat with SWEEP_FULL=1), and a reload, each with a
// page frame sampler and a CDP trace (renderer timeline and V8 CPU profile, both worlds).
//
//   LAB_ID=2 LAB_OWNER=<owner> EXT=<unpacked dir, or empty for none> LABEL=<name> [OPTS=<butter json>]
//   [FIXTURE=hunt18] [PHASES=completion,sweep,reload] [TRACE=1|0|roots] [SAMPLER=clock|layout]
//   [REOPEN_BEFORE_SWEEP=1] [REC=...] [OUT=<dir>] node lab/harness/long-frame-live.mjs
// Timings: TRACE_LEAD_MS (30000) TAIL_MS (5000) RELOAD_TAIL_MS (12000). The sweep is the real-send
// run's size: WHEEL_UP_STEPS (120) notches of WHEEL_PX (700) up, WHEEL_DOWN_STEPS (160) down, one per
// WHEEL_GAP_MS (140); SWEEP_FULL=1 wheels to the chat's top and back (at most WHEEL_STEPS, 1400, a
// leg; minutes per leg). EXT restarts the lab browser with exactly that extension, every run.
// OPTS is the complete value stored as `butter` for the run (unset: storage as found); the storage
// (chrome.storage local and sync) is put back as found at the end and its fingerprint checked
// (options-put-back). Butter's layout store (its IndexedDB) is cleared and NOT put back: run on an
// extension directory made for the measurement.
//
// Safety: the lab's send guard, every WebSocket closed, the service worker bypassed, the HTTP cache
// off; the replay answers the send in the page (long-frame-replay.mjs); the saved conversation is
// read from outside the page before and after (server-unchanged).
// Verdicts: lock-and-browser, extension-build, effective-options, foreground-viewport, send-guard,
// replay-hook, one-local-submit, replay-complete, no-escape, server-unchanged, completion-marks,
// sweep-marks, sweep-endpoints, reload-marks, trace-captured-<segment>, profile-coverage,
// options-put-back, then the analyzer's own (long-frame-analyze.mjs; `analysis` when it throws): a
// run whose analysis fails exits 1. REPORT lines carry the measurements. Output in OUT (default
// ~/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/<LABEL>/): manifest.json (private),
// <segment>.trace.json.gz, <segment>.nodes.json and summary.json (long-frame-analyze.mjs, sanitized).
// Exit 1 on any FAIL, 2 on a setup error.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as L from '/home/simon/.local/share/chatgpt-lab/lib/lab.mjs';
import { extensionId } from './runner/options.mjs';
import { storageFingerprint } from './stream-run-opts.mjs';
import { loadReplay, replayHook } from './long-frame-replay.mjs';
import { prepareFixture, serverAudit, runCompletion, runSweep, runReload } from './long-frame-phases.mjs';
import { analyzeRun, scoreAnalysis } from './long-frame-analyze.mjs';
import { errorLine } from './long-frame-trace-model.mjs';

const env = process.env;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, exit = 0;
const verdict = (ok, check, why) => { if (!ok) fails++; console.log(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`); };
const report = (s) => console.log(`REPORT ${s}`);
const setupError = (msg) => { console.error(`SETUP-ERROR ${msg}`); process.exit(2); };
const ownerOf = (dir) => { try { return fs.readFileSync(path.join(dir, 'owner'), 'utf8').split('\n')[0].trim(); } catch { return null; } };

if (!env.LAB_OWNER) setupError('LAB_OWNER= must name the lab lock and perf lock you hold (lab/README.md, "One lock per sequence")');
if (env.EXT === undefined) setupError('EXT= must be set: an unpacked extension dir, or empty for no extension');
const lab = { ...L.getLab(env.LAB_ID || 2), owner: env.LAB_OWNER };
if (ownerOf(lab.lockPath) !== env.LAB_OWNER) setupError(`lab ${lab.id} lock is held by ${ownerOf(lab.lockPath)}, not ${env.LAB_OWNER}`);
if (ownerOf(lab.perfLockPath) !== env.LAB_OWNER) setupError(`the perf lock is held by ${ownerOf(lab.perfLockPath)}, not ${env.LAB_OWNER}`);
const num = (k, d) => (env[k] === undefined || env[k] === '' ? d : Number(env[k]));
const LABEL = env.LABEL || `run-${Date.now()}`;
const FIXTURE = env.FIXTURE || 'hunt18';
const EXT = env.EXT ? path.resolve(env.EXT) : '';
const PHASES = (env.PHASES || 'completion,sweep,reload').split(',').filter(Boolean);
const cfg = {
  trace: env.TRACE !== '0', roots: env.TRACE === 'roots', layoutSampler: env.SAMPLER === 'layout',
  leadMs: num('TRACE_LEAD_MS', 30000), tailMs: num('TAIL_MS', 5000), reloadTailMs: num('RELOAD_TAIL_MS', 12000),
  wheelPx: num('WHEEL_PX', 700), wheelGapMs: num('WHEEL_GAP_MS', 140), sweepFull: env.SWEEP_FULL === '1', wheelSteps: num('WHEEL_STEPS', 1400),
  wheelUp: num('WHEEL_UP_STEPS', 120), wheelDown: num('WHEEL_DOWN_STEPS', 160), reopenBeforeSweep: env.REOPEN_BEFORE_SWEEP === '1',
};
const OUT = path.resolve(env.OUT || path.join(L.root(), 'captures/2026-11-29-long-frame-trace', LABEL));
const REC = env.REC || path.join(os.homedir(), 'Dev/butter/lab/harness/recordings/en-t09.json');
if (PHASES.some((p) => !['completion', 'sweep', 'reload'].includes(p))) setupError(`PHASES has an unknown phase: ${PHASES}`);
let OPTS = null;
try { OPTS = env.OPTS ? JSON.parse(env.OPTS) : null; } catch { setupError('OPTS is not JSON'); }
if (OPTS && !EXT) setupError('OPTS needs EXT');
const replay = PHASES.includes('completion') ? loadReplay(REC) : null;
fs.mkdirSync(OUT, { recursive: true });

const ENV_KEYS = ['LAB_ID', 'FIXTURE', 'PHASES', 'TRACE', 'SAMPLER', 'TRACE_LEAD_MS', 'TAIL_MS', 'RELOAD_TAIL_MS', 'WHEEL_PX', 'WHEEL_GAP_MS', 'WHEEL_STEPS', 'WHEEL_UP_STEPS', 'WHEEL_DOWN_STEPS', 'SWEEP_FULL', 'REOPEN_BEFORE_SWEEP', 'OPTS'];
const manifest = { label: LABEL, at: new Date().toISOString(), lab: lab.id, fixture: FIXTURE, env: Object.fromEntries(ENV_KEYS.filter((k) => env[k] !== undefined).map((k) => [k, env[k]])),
  build: 'none', browser: null, options: null, marks: {}, sampler: {}, sweep: {}, traces: {}, verdicts: [] };
const record = (ok, check, why) => { manifest.verdicts.push({ check, ok }); verdict(ok, check, why); };

// In an extension page: the whole storage, after the install marker's own write (runner/chromium.mjs).
async function readStorage() {
  for (let i = 0; i < 100 && !((await chrome.storage.local.get('butter')).butter?.defaultsVersion >= 2); i++) await new Promise((r) => setTimeout(r, 50));
  return { local: await chrome.storage.local.get(null), sync: await chrome.storage.sync.get(null) };
}
async function writeStorage({ local, sync }) {
  for (const [area, want] of [[chrome.storage.local, local], [chrome.storage.sync, sync]]) {
    const extra = Object.keys(await area.get(null)).filter((k) => !(k in want));
    if (extra.length) await area.remove(extra);
    await area.set(want);
  }
}
async function armSetup(opts) {
  if (opts) await chrome.storage.local.set({ butter: opts });
  const ask = (m) => chrome.runtime.sendMessage({ version: 1, ...m });
  const held = await ask({ type: 'butter-layout-usage' }).catch((e) => ({ error: String(e).slice(0, 80) }));
  const cleared = await ask({ type: 'butter-layout-clear', requestId: crypto.randomUUID() }).catch((e) => ({ error: String(e).slice(0, 80) }));
  const after = await ask({ type: 'butter-layout-usage' }).catch(() => null);
  const stored = (await chrome.storage.local.get('butter')).butter ?? null;
  const s = ButterStatus.normalize(stored); // popup.html loads shared/status.js (ButterStatus)
  return { held, cleared, after, stored, effective: { enabled: s.enabled, opts: s.opts, layoutConsent: s.layoutConsent }, off: ButterStatus.keys.filter((k) => !s.enabled || !s.opts[k]).join(' '), build: chrome.runtime.getManifest().version_name };
}

let browser, context, page, extUrl = null, found = null, fp0 = null;
const inExt = async (fn, arg) => { const w = await context.newPage(); try { await w.goto(extUrl); return await w.evaluate(fn, arg); } finally { await w.close().catch(() => {}); } };
const t0 = Date.now();
try {
  execFileSync(path.join(L.root(), 'bin/lab'), ['restart-browser'], { env: { ...env, LAB_ID: String(lab.id), LAB_EXTENSIONS: EXT, LAB_FLAGS: '' }, stdio: 'pipe' });
  for (let n = 0; n < 60 && !(await L.cdpVersion(lab)); n++) await pause(500);
  await pause(2500);
  const args = L.browserArgs(lab), ver = await L.cdpVersion(lab);
  manifest.browser = ver?.Browser ?? null;
  record(!!ver && JSON.stringify(args?.extensions ?? null) === JSON.stringify(EXT ? [EXT] : []), 'lock-and-browser', `CDP ${ver ? 'up' : 'down'}, extensions ${JSON.stringify(args?.extensions?.map((e) => path.basename(e)) ?? null)}`);
  ({ browser, context } = await L.connect(lab));
  const guard = await L.sendGuard(context, lab);
  if (typeof guard !== 'function') throw Object.assign(Error('send guard not installed'), { setup: true });
  record(true, 'send-guard', '');
  let escapes = 0, wsClosed = 0;
  await context.routeWebSocket(/.*/, (ws) => { wsClosed++; ws.close(); });
  context.on('request', (r) => { if (r.method() === 'POST' && /\/backend-api\/f\/conversation(?:\?|$)/.test(r.url())) escapes++; });
  page = context.pages().find((p) => p.url().startsWith('https://chatgpt.com')) || context.pages()[0] || (await context.newPage());
  for (const o of context.pages()) if (o !== page) await o.close();
  report(`browser ${manifest.browser}, fixture ${FIXTURE}, phases ${PHASES.join(',')}, trace ${env.TRACE || '1'}, sampler ${cfg.layoutSampler ? 'layout' : 'clock'}${replay ? `, replay ${replay.chunks} chunks, terminal at ${replay.terminalAtMs} ms` : ''}`);

  let arm = null;
  if (EXT) {
    const id = extensionId(EXT);
    extUrl = `chrome-extension://${id}/popup/popup.html`;
    found = await inExt(readStorage);
    fp0 = await storageFingerprint(context, id);
    arm = await inExt(armSetup, OPTS);
    manifest.build = arm.build;
    manifest.options = { stored: arm.stored, effective: arm.effective, optsGiven: !!OPTS };
    const disk = JSON.parse(fs.readFileSync(path.join(EXT, 'manifest.json'), 'utf8')).version_name;
    record(arm.build === disk, 'extension-build', `the browser runs ${arm.build}, ${EXT} holds ${disk}`);
    report(`storage before the run: sha256 ${fp0.sha256}, local keys [${fp0.localKeys}]; OPTS ${OPTS ? 'given' : 'none (as found)'}`);
    report(`layout store, cleared for the run and NOT put back: held ${JSON.stringify(arm.held)}, clear ${JSON.stringify(arm.cleared)}, after ${JSON.stringify(arm.after)}`);
    report(`options stored ${JSON.stringify(arm.stored)}; effective ${JSON.stringify(arm.effective)}; off "${arm.off}"`);
  } else report('extension-build: not judged (no extension)');

  const cdp = await context.newCDPSession(page);
  // Playwright already observes requests. Enabling the domain on this second session made the
  // live fixture issue far more reads and crash its renderer during preparation.
  await cdp.send('Network.setBypassServiceWorker', { bypass: true });
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (replay) await page.addInitScript(replayHook, replay.replay);
  await page.bringToFront();
  const x = { page, cdp, context, cfg, out: OUT, manifest, verdict: record, report, replay, fixtureUrl: L.fixture(lab, FIXTURE), rail: !!arm?.effective.enabled && !!arm?.effective.opts.rail };

  const snap = await prepareFixture(x);
  if (arm) record(snap.butterOff === (arm.off || null), 'effective-options', `the page's data-butter-off is ${JSON.stringify(snap.butterOff)}, the stored options make "${arm.off}"`);
  else report('effective-options: not judged (no extension)');
  const fg = await page.evaluate(() => window.__lf.env());
  manifest.viewport = fg;
  record(fg.visible === 'visible' && fg.focus && fg.w > 0, 'foreground-viewport', `visibility ${fg.visible}, focus ${fg.focus}`);
  report(`viewport ${fg.w}x${fg.h}, devicePixelRatio ${fg.dpr}, visibility ${fg.visible}, focus ${fg.focus}`);

  const a0 = await serverAudit(x);
  x.lastSavedId = a0.lastId;
  x.lastSavedTurnKey = a0.lastTurnKey;
  report(`saved conversation before: ${a0.error ?? `${a0.nodes} nodes, ${a0.users} user and ${a0.assistants} assistant messages`}`);
  if (a0.error) throw Object.assign(Error(`audit: ${a0.error}`), { setup: true });

  if (PHASES.includes('completion')) await runCompletion(x);
  else for (const c of ['replay-hook', 'one-local-submit', 'replay-complete', 'completion-marks']) report(`${c}: not judged (no completion phase)`);
  if (PHASES.includes('sweep')) await runSweep(x);
  else for (const c of ['sweep-marks', 'sweep-endpoints']) report(`${c}: not judged (no sweep phase)`);
  if (PHASES.includes('reload')) await runReload(x);
  else report('reload-marks: not judged (no reload phase)');

  record(escapes === 0, 'no-escape', `${escapes} POST /backend-api/f/conversation reached the network layer (the guard aborted them)`);
  report(`WebSockets closed ${wsClosed}`);
  const a1 = await serverAudit(x);
  manifest.audit = { before: { nodes: a0.nodes, messages: a0.messages, users: a0.users, assistants: a0.assistants }, after: a1.error ? { error: a1.error } : { nodes: a1.nodes, messages: a1.messages, users: a1.users, assistants: a1.assistants }, same: a1.sha === a0.sha };
  record(!a1.error && a1.sha === a0.sha, 'server-unchanged', a1.error ?? `the saved conversation changed: ${a0.nodes} → ${a1.nodes} nodes, ${a0.users} → ${a1.users} user messages`);
  if (cfg.trace) {
    const wins = Object.values(manifest.traces).flatMap((t) => t.windows.filter((w) => !w.missing));
    record(wins.length > 0 && wins.every((w) => w.samples > 0), 'profile-coverage', `CPU samples per window ${JSON.stringify(wins.map((w) => [w.name, w.samples]))}`);
  } else report('profile-coverage: not judged (TRACE=0)');
} catch (e) {
  console.log(`HARNESS ERROR: ${errorLine(e)}`);
  exit = 2;
} finally {
  if (page) await page.goto('about:blank').catch(() => {});
  if (found && context) {
    try {
      // Twice: putting `butter` back can make the layout worker write butterLayoutCleared again.
      await inExt(writeStorage, found);
      await pause(1500);
      await inExt(writeStorage, found);
      const fp1 = await storageFingerprint(context, extensionId(EXT));
      record(fp1.sha256 === fp0.sha256, 'options-put-back', `storage sha256 ${fp1.sha256} after, ${fp0.sha256} before; local keys [${fp1.localKeys}]`);
    } catch (e) {
      record(false, 'options-put-back', `could not put the storage back: ${String(e.message).slice(0, 120)}`);
    }
  } else report('options-put-back: not judged (no extension)');
  manifest.runMs = Date.now() - t0;
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
  // After the manifest is written (the analyzer reads it): its verdicts count as the run's own.
  if (Object.keys(manifest.sampler).length) scoreAnalysis(() => analyzeRun(OUT), verdict, report);
  await browser?.close().catch(() => {});
}
console.log(`SUMMARY ${LABEL}: ${fails} FAIL${fails === 1 ? '' : 's'}, run ${Math.round((Date.now() - t0) / 1000)} s, output in the run directory ${path.basename(OUT)}`);
process.exit(exit || (fails ? 1 : 0));
