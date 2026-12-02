// Bug and perf hunt with real sends on the live lab: sends prompts from hunt-prompts.mjs one by one
// in one chat and, while each real answer streams, measures the page (pinned to the end, typing in
// the composer, scrolled up), then checks the finished answer, and every few turns wheels the whole
// chat and reloads it. The audit of each turn reads the server's copy of the conversation outside
// the page (serverAnswer), so Butter's fetch hook never sees it. Run once with Butter (EXT=<snap-readable extension dir>) and once without
// (EXT=) on the two labs at the same time with SYNC, then swap, so every prompt has a paired control.
//
// Sends are real: needs ALLOW_SENDS=1 and a lab whose labs.json "sends" is "opt-in", and a lab lock
// you hold (LAB_OWNER). Never restores or releases the lab; the caller does.
//   ALLOW_SENDS=1 LAB_ID=1 LAB_OWNER=<owner> EXT=<dir|''> FROM=0 TO=9 [CHAT=<url>] [SYNC=<dir>]
//   [BRANCH=1] OUT=<dir> node lab/harness/hunt-live.mjs
// Prints REPORT lines per turn, FAIL/PASS verdict lines, and UNMEASURED lines for a check with
// nothing to measure, which neither passes nor fails; per-turn JSON goes to OUT/lab<N>.jsonl.
// Exit 1 on any FAIL, 2 on a setup error.
import * as L from '/home/simon/.local/share/chatgpt-lab/lib/lab.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { installHunt, coverage } from './hunt-page.mjs';
import { readLockOwner, isNewAnswer, readConversation, markerSaved, opensAtEnd, barrier as syncBarrier, staleBarrierFiles } from './hunt-checks.mjs';
import { extensionId } from './runner/options.mjs';
import { butterDriver } from './driver/butter.mjs';
import prompts from './hunt-prompts.mjs';

const env = process.env;
const lab = L.getLab(+env.LAB_ID);
const OUT = path.resolve(env.OUT || `/tmp/hunt-${Date.now()}`);
fs.mkdirSync(OUT, { recursive: true });
const FROM = +(env.FROM ?? 0), TO = Math.min(prompts.length - 1, +(env.TO ?? prompts.length - 1));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const t = () => new Date().toISOString().slice(11, 19);
const log = (...a) => console.log(t(), `lab${lab.id}`, ...a);
let fails = 0;
const verdict = (ok, name, why = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} lab${lab.id} ${name}${ok ? '' : `: ${why}`}`); };
const report = (s) => console.log(`REPORT lab${lab.id} ${s}`);
let unmeasuredN = 0;
const unmeasured = (name, why) => { unmeasuredN++; console.log(`UNMEASURED lab${lab.id} ${name}: ${why}`); };
const jsonl = (o) => fs.appendFileSync(path.join(OUT, `lab${lab.id}.jsonl`), JSON.stringify(o) + '\n');

if (env.ALLOW_SENDS !== '1') { console.error('SETUP-ERROR: real sends need ALLOW_SENDS=1'); process.exit(2); }
const owner = readLockOwner(lab.lockPath);
if (!owner) { console.error(`SETUP-ERROR: lab${lab.id} has no readable lock owner file; take its lock first`); process.exit(2); }
if (!env.LAB_OWNER || owner !== env.LAB_OWNER) { console.error(`SETUP-ERROR: take lab${lab.id}'s lock first (owner ${owner})`); process.exit(2); }
L.sendsAllowed(lab, true); // throws on a "never" lab
const stale = env.SYNC ? staleBarrierFiles(env.SYNC, FROM, TO) : [];
if (stale.length) { console.error(`SETUP-ERROR: SYNC ${env.SYNC} already holds ${stale.join(', ')} for turns ${FROM}..${TO}; use a fresh SYNC dir and start the labs together (a peer already waiting at turn ${FROM} counts too)`); process.exit(2); }

const EXT = env.EXT ?? '';
const arm = EXT ? 'butter' : 'none';
execFileSync(path.join(L.root(), 'bin/lab'), ['restart-browser'], { env: { ...env, LAB_ID: String(lab.id), LAB_EXTENSIONS: EXT, LAB_FLAGS: '' }, stdio: 'pipe' });
for (let n = 0; n < 60 && !(await L.cdpVersion(lab)); n++) await pause(500);
await pause(2500);
const { browser, context } = await L.connect(lab);
if ((await L.sendGuard(context, lab, { allowSends: true })) !== null) throw Error('send guard still on');

// Errors: Butter's (an extension URL in the stack or location) are judged; ChatGPT's are counted.
const errors = { butter: [], chatgpt: 0 };
const isButter = (s = '') => /chrome-extension:\/\/|chatgpt-butter/.test(s);
const onErr = (where, text, loc = '') => { if (isButter(text + loc)) errors.butter.push(`${where}: ${text.slice(0, 200)} @ ${loc.split('/').slice(-2).join('/')}`); else errors.chatgpt++; };
context.on('weberror', (e) => onErr('pageerror', `${e.error().message}\n${e.error().stack || ''}`));
context.on('console', (m) => { if (m.type() === 'error') onErr('console', m.text(), m.location()?.url || ''); });
const httpErr = [];
context.on('response', (r) => { const u = new URL(r.url()); if (u.hostname === 'chatgpt.com' && r.status() >= 400 && u.pathname.startsWith('/backend-api')) httpErr.push(`${r.status()} ${r.request().method()} ${u.pathname.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>')}`); });

let build = 'none';
if (EXT) {
  const id = extensionId(EXT);
  const w = await context.newPage();
  await w.goto(`chrome-extension://${id}/popup/popup.html`);
  build = await w.evaluate(async () => {
    for (let i = 0; i < 100 && !((await chrome.storage.local.get('butter')).butter?.defaultsVersion >= 2); i++) await new Promise((r) => setTimeout(r, 50));
    const { butter } = await chrome.storage.local.get('butter');
    const opts = Object.fromEntries(['container', 'cv', 'throttle', 'older', 'rail', 'seek', 'layout', 'branch', 'bookmark'].map((k) => [k, true]));
    await chrome.storage.local.set({ butter: { ...butter, enabled: true, layoutConsent: 'granted', opts: { ...butter?.opts, ...opts } } });
    return chrome.runtime.getManifest().version_name;
  });
  await w.close();
}
const page = context.pages().find((p) => p.url().startsWith('http')) || context.pages()[0] || (await context.newPage());
for (const p of context.pages()) if (p !== page) await p.close();
await page.bringToFront();
const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
const heapMB = async () => { await cdp.send('HeapProfiler.collectGarbage').catch(() => {}); const { metrics } = await cdp.send('Performance.getMetrics'); return +(metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1e6).toFixed(1); };
const ev = (fn, arg) => page.evaluate(fn, arg);
const H = (expr) => page.evaluate(`window.__hunt.${expr}`);
const install = () => page.evaluate(installHunt);
const composer = () => page.locator(
  '.ProseMirror[data-composer-markdown][contenteditable="true"]:visible, #prompt-textarea[contenteditable="true"]:visible',
);
report(`arm ${arm}, build ${build}, prompts ${FROM}..${TO}, chat ${env.CHAT ? 'resume' : 'new'}`);

async function open(url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await composer().waitFor({ timeout: 60000 });
  await install();
}
async function toEnd() {
  for (let i = 0; i < 8; i++) { const g = await H('geo()'); if (!g || g.fromEnd < 4) return; await page.evaluate(() => { const s = [...document.querySelectorAll('.thread-scroll-container')].find((e) => e.getClientRects().length); s.scrollTop = s.scrollHeight; }); await pause(400); }
}
// Butter's MAIN-world fetch hook does read the session route (extension/history/conversation-main.js
// hashes its account id and dispatches `butter-account`), but the same account leaves its listeners
// unchanged, so the token can come from the page.
async function token() { return page.evaluate(async () => (await (await fetch('/api/auth/session')).json()).accessToken); }
// The server's copy of the conversation, read outside the page with the context's cookies: an
// in-page fetch of this route passes through Butter's fetch hook, which feeds the response to the
// rail and so changes what the audit measures.
async function serverConversation(convId) {
  const tok = await token();
  const r = await context.request.get(`https://chatgpt.com/backend-api/conversation/${convId}`, {
    headers: { Authorization: `Bearer ${tok}`, 'Cache-Control': 'no-store' },
  });
  return r.ok() ? { status: 200, c: await r.json() } : { status: r.status() };
}
async function serverAnswer(convId, msgId, marker) {
  const { status, c } = await serverConversation(convId);
  return c ? { status, ...readConversation(c, msgId, marker) } : { status };
}
// A resumed run (or a crash after a send) must not send a turn whose marker is already saved.
async function assertUnsent(i, marker) {
  const convId = (/\/c\/([0-9a-f-]{36})/.exec(new URL(page.url()).pathname) || [])[1];
  if (!convId) return;
  const { status, c } = await serverConversation(convId);
  if (!c) throw Error(`turn ${i}: cannot check whether ${marker.trim()} is already saved (conversation status ${status}); not sending`);
  if (markerSaved(c, marker)) throw Error(`turn ${i}: ${marker.trim()} is already saved in this chat; not sending it again (resume with FROM=${i + 1})`);
}
async function wheelTo(dir, maxSteps) {
  const b = await H('box()');
  await page.mouse.move(b.x, b.y);
  const jumps = [];
  let veiled = 0, tested = 0, prev = await H('geo()');
  for (let i = 0; i < maxSteps; i++) {
    await page.mouse.wheel(0, dir * 700);
    await pause(140);
    const g = await H('geo()'), v = await H('veilProbe()');
    if (v) { veiled += v.veiled; tested += v.tested; }
    if (dir > 0 && g.y < prev.y - g.ch * 0.8) jumps.push({ step: i, from: prev.y, to: g.y, h: g.h });
    prev = g;
    if ((dir < 0 && g.y <= 0) || (dir > 0 && g.fromEnd < 4)) break;
  }
  return { jumps, veiled, tested, end: prev };
}
async function waitDone(maxMs = 6 * 60000) {
  const t0 = Date.now();
  let seen = false, idle = 0;
  while (Date.now() - t0 < maxMs) {
    const s = await H('streaming()');
    if (s) { seen = true; idle = 0; } else if (seen || Date.now() - t0 > 20000) idle++;
    if (idle >= 4) return { ms: Date.now() - t0, seen };
    await pause(500);
  }
  return { ms: Date.now() - t0, seen, timeout: true };
}
// Throws on its 15-min timeout, so a turn is never sent unpaired.
async function barrier(i) {
  if (env.SYNC) await syncBarrier({ dir: env.SYNC, lab: lab.id, turn: i, peers: +(env.PEERS || 2), stamp: t() });
}

const results = [];
try {
  const startUrl = env.CHAT || `${lab.id === 2 ? lab.homeUrl : 'https://chatgpt.com/'}?model=${env.MODEL || 'gpt-6-2'}`;
  await open(startUrl);
  await pause(4000);
  if (EXT) verdict(await page.locator('chatgpt-butter-nav').count() > 0 || !env.CHAT, 'rail-host', 'no chatgpt-butter-nav after opening the chat');
  for (let i = FROM; i <= TO; i++) {
    const p = prompts[i], r = { i, kind: p.kind, arm, lab: lab.id, at: new Date().toISOString() };
    const marker = `[h${i}] `;
    await assertUnsent(i, marker);
    await barrier(i);
    await toEnd();
    const beforeId = (await H('lastAnswer()')).id;
    await H("start('stream')");
    await composer().fill(marker + p.text);
    await pause(300);
    const tSend = Date.now();
    await composer().press('Enter');
    // Pinned phase: the chat should follow the stream.
    let first = null;
    for (let k = 0; k < 240 && first == null; k++) { const a = await H('lastAnswer()'); if (a.id && a.id !== beforeId && a.len > 20) first = Date.now() - tSend; else await pause(250); }
    r.ttftMs = first;
    if (first != null) await H('pin(true)'); // pinned samples only once the answer is growing
    await pause(6000);
    await H('pin(false)');
    // Typing phase: type into the composer while it streams, then clear it. Enter is never pressed.
    if (await H('streaming()')) {
      await composer().click();
      await page.keyboard.type('the quick brown fox jumps over the lazy dog ', { delay: 45 });
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
    }
    // Scrolled-up phase: three notches up, then the anchor must stay put while it streams.
    if (await H('streaming()')) {
      const b = await H('box()');
      await page.mouse.move(b.x, b.y);
      for (let k = 0; k < 3; k++) { await page.mouse.wheel(0, -350); await pause(120); }
      await pause(400);
      await H('anchorAt()');
      await pause(6000);
      await H('anchorOff()');
    }
    const done = await waitDone();
    r.doneMs = Date.now() - tSend; r.timeout = !!done.timeout;
    await pause(5000); // the completion frame and the settle after it
    r.stream = await H('stop()');
    await toEnd();
    await pause(1500);
    const c = await H('counts()');
    const ck = await H('check()');
    r.counts = c; r.check = { ...ck };
    // Only a new answer belongs to this turn; else every check below would score the previous one.
    r.fresh = isNewAnswer(beforeId, ck.msgId);
    const tag = arm === 'butter' ? '' : 'control ';
    verdict(!r.timeout && r.fresh, `${tag}turn ${i} completes`, r.timeout ? 'still streaming after 6 min' : `no new answer (last answer id ${ck.msgId ? 'unchanged' : 'missing'})`);
    const sv = c.convId ? await serverAnswer(c.convId, r.fresh ? ck.msgId : null, marker) : { status: 'no-id' };
    if (sv.promptCopies !== 1) {
      throw Error(`turn ${i}: expected one saved prompt marker, got ${sv.promptCopies ?? 'unknown'} (conversation status ${sv.status})`);
    }
    r.server = { status: sv.status, users: sv.users, answerFound: sv.answerFound, model: sv.model, len: sv.len };
    r.coverage = r.fresh && sv.answerFound && sv.text ? await ev(coverage, [sv.text, ck.msgId]) : null;
    r.heapMB = await heapMB();
    if (i === FROM && !env.CHAT && c.convId) fs.writeFileSync(path.join(OUT, `chat-lab${lab.id}.txt`), page.url());
    const s = r.stream;
    report(`turn ${i} ${p.kind}: done ${(r.doneMs / 1000).toFixed(1)}s ttft ${r.ttftMs}ms model ${sv.model} | frames p95 ${s.p95} max ${s.max} >50ms ${s.over50} | LoAF n ${s.loafN} block ${s.loafBlock}ms max ${s.loafMax}ms script ${JSON.stringify(s.scriptBySrc)} | keys p50 ${s.keyP50} p95 ${s.keyP95} max ${s.keyMax} | pin max ${s.pinMax} over ${s.pinOver}/${s.pinN} | drift max ${s.driftMax} over ${s.driftOver}/${s.driftN} | blocks ${ck.blocks} invisible ${ck.invisible} inView ${ck.invisibleInView} cvAuto ${ck.cvAuto} | coverage dom ${r.coverage?.ratio} inner ${r.coverage?.innerRatio} sel ${r.coverage?.selRatio} | ticks ${ck.ticks} questions ${sv.users} earlier ${ck.earlier} | heap ${r.heapMB}MB nodes ${c.nodes}`);
    if (!r.fresh) report(`turn ${i} ${tag}coverage skipped: no new answer for this turn, so the page's last answer is the previous turn's`);
    else if (!sv.answerFound) unmeasured(`${tag}turn ${i} text-in-dom, select-all-text`, `the server's copy (status ${sv.status}) does not hold the page's new answer yet, and its newest saved answer may be another turn's`);
    verdict(ck.invisibleInView === 0, `${tag}turn ${i} no-invisible-blocks-in-view`, `${ck.invisibleInView} answer blocks in view compute opacity 0 / hidden (${ck.invisible} of ${ck.blocks} in all)`);
    if (r.coverage) {
      const cv = r.coverage;
      verdict(cv.ratio >= 0.9, `${tag}turn ${i} text-in-dom`, `textContent covers ${cv.ratio} of ${cv.want} server words`);
      verdict(cv.selRatio >= 0.9, `${tag}turn ${i} select-all-text`, `a selection of the whole answer covers ${cv.selRatio} (${cv.selLen} of ${cv.domLen} chars)`);
      if (cv.innerRatio < 0.9) report(`turn ${i} ${tag}innerText covers ${cv.innerRatio} (${cv.innerLen} of ${cv.domLen} chars)`);
    }
    if (arm === 'butter') {
      // Not a verdict: after a reload the rail shows the newest page plus the earlier stop by design
      // (docs/history-rail.md), and the server counts questions on every branch.
      report(`turn ${i} rail: ticks ${ck.ticks}, questions ${sv.users}, earlier stop ${ck.earlier == null ? 'no rail' : ck.earlier ? 'shown' : 'hidden'}`);
      report(`turn ${i} butter marks in page: ${JSON.stringify(ck.pageMarks)}`);
    }
    if (s.driftOver > 3) report(`turn ${i} ${tag}view drift while scrolled up: ${s.driftOver} frames over 40px, max ${s.driftMax}px`);
    // Every third turn: wheel the whole chat up and back down.
    if (i % 3 === 2) {
      await H("start('sweep')");
      const up = await wheelTo(-1, 80), down = await wheelTo(1, 120);
      r.sweep = { stats: await H('stop()'), up: { veiled: up.veiled, tested: up.tested }, down: { jumps: down.jumps, veiled: down.veiled, tested: down.tested } };
      const ss = r.sweep.stats;
      report(`turn ${i} sweep: frames p95 ${ss.p95} max ${ss.max} >50ms ${ss.over50} LoAF block ${ss.loafBlock}ms script ${JSON.stringify(ss.scriptBySrc)} veiled ${up.veiled + down.veiled}/${up.tested + down.tested} jumps ${down.jumps.length}`);
      verdict(!down.jumps.length, `${tag}turn ${i} sweep-no-jump-back`, JSON.stringify(down.jumps));
      verdict(up.veiled + down.veiled === 0, `${tag}turn ${i} sweep-no-veiled-text`, `${up.veiled + down.veiled} of ${up.tested + down.tested} probed points on opacity-0 blocks`);
    }
    // Every fifth turn and the last: reload and check how the chat opens.
    if (i % 5 === 4 || i === TO) {
      const t0 = Date.now();
      await page.reload({ waitUntil: 'domcontentloaded' });
      await composer().waitFor({ timeout: 60000 });
      await page.locator('[data-markdown-text-style="assistant-message"]').last().waitFor({ state: 'attached', timeout: 60000 });
      const loadMs = Date.now() - t0;
      await install();
      await H("start('reload')");
      await pause(7000);
      const st = await H('stop()'), g = await H('geo()'), ck2 = await H('check()');
      r.reload = { loadMs, stats: st, geo: g, ticks: ck2.ticks, earlier: ck2.earlier };
      report(`turn ${i} reload: ${loadMs}ms to last answer, fromEnd ${g?.fromEnd}, post-load LoAF block ${st.loafBlock}ms max ${st.loafMax}ms script ${JSON.stringify(st.scriptBySrc)}, ticks ${ck2.ticks}`);
      const atEnd = opensAtEnd(g);
      if (atEnd == null) unmeasured(`${tag}turn ${i} reload-opens-at-end`, `no scroll container or distance to measure (geo ${JSON.stringify(g)})`);
      else verdict(atEnd, `${tag}turn ${i} reload-opens-at-end`, `fromEnd ${g.fromEnd}`);
      if (arm === 'butter') report(`turn ${i} reload rail: ticks ${ck2.ticks}, questions ${sv.users}, earlier stop ${ck2.earlier == null ? 'no rail' : ck2.earlier ? 'shown' : 'hidden'}`);
    }
    r.errors = { butter: errors.butter.length, chatgpt: errors.chatgpt, http: [...httpErr] };
    httpErr.length = 0;
    results.push(r); jsonl(r);
  }
  if (env.BRANCH === '1' && EXT) await branchCheck();
  verdict(!errors.butter.length, `${arm === 'butter' ? '' : 'control '}no-butter-errors`, errors.butter.slice(0, 5).join(' | '));
  report(`chatgpt console/page errors: ${errors.chatgpt}`);
  report(`unmeasured checks: ${unmeasuredN}`);
  fs.writeFileSync(path.join(OUT, `errors-lab${lab.id}-${arm}.json`), JSON.stringify(errors, null, 1));
} catch (e) {
  console.error(`SETUP-ERROR lab${lab.id}: ${e.stack}`);
  await page.screenshot({ path: path.join(OUT, `error-lab${lab.id}.png`) }).catch(() => {});
  fs.writeFileSync(path.join(OUT, `errors-lab${lab.id}-${arm}.json`), JSON.stringify(errors, null, 1));
  await browser.close().catch(() => {});
  process.exit(2);
}
await browser.close().catch(() => {});
process.exit(fails ? 1 : 0);

// Ask in branch with a real send: select a passage in an earlier answer, ask, and check the branch
// tab gets a real streamed answer while the original tab stays put.
async function branchCheck() {
  await toEnd();
  const drv = butterDriver({ page });
  const box = await page.evaluate(() => {
    const vis = (el) => el.getClientRects().length && el.getBoundingClientRect().width > 0;
    const replies = [...document.querySelectorAll('[data-markdown-text-style="assistant-message"]')].filter(vis).slice(0, -1).reverse();
    for (const reply of replies) {
      const walk = document.createTreeWalker(reply, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode()); ) {
        if (n.textContent.trim().length < 40 || n.parentElement.closest('.katex, math, code, pre, button, svg, a, table')) continue;
        n.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
        const s = n.textContent.search(/\S/), rg = document.createRange();
        rg.setStart(n, s); rg.setEnd(n, s + 30);
        const rect = rg.getClientRects()[0];
        if (rect) return { x1: rect.left + 1, x2: rect.right - 1, y: rect.top + rect.height / 2 };
      }
    }
    return null;
  });
  if (!box) return verdict(false, 'branch passage', 'no plain-text passage found');
  await pause(800);
  const before = await H('geo()'), url0 = page.url();
  await drv.dragAcross(box);
  await drv.cell('branch').waitFor({ timeout: 5000 });
  await drv.cell('branch').click();
  await page.locator('chatgpt-butter-branch textarea').fill('Explain this passage in two sentences.');
  const opened = context.waitForEvent('page', { timeout: 30000 });
  const t0 = Date.now();
  await page.locator('chatgpt-butter-branch textarea').press('Enter');
  const dest = await opened;
  let state = null;
  let answered = false;
  while (Date.now() - t0 < 5 * 60000 && !dest.isClosed()) {
    const sample = await dest.evaluate(() => {
      const path = location.pathname;
      const saved = /\/c\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/?$/i.test(path);
      const users = document.querySelectorAll('[data-user-message-bubble]');
      const lastUser = users[users.length - 1];
      const prompt = lastUser?.textContent.includes('Explain this passage') ?? false;
      const answers = [...document.querySelectorAll('[data-markdown-text-style="assistant-message"]')];
      const answerLength = answers.reduce((max, answer) =>
        lastUser && (lastUser.compareDocumentPosition(answer) & Node.DOCUMENT_POSITION_FOLLOWING)
          ? Math.max(max, answer.textContent.length) : max, 0);
      return {
        path: path.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '<id>'),
        saved, prompt, answerLength, users: users.length,
        busy: !!document.querySelector('[data-talvt-turn-state="in_progress"]'),
      };
    }).catch(() => null);
    if (sample) {
      state = sample;
      answered = state.saved && state.prompt && state.answerLength > 20 && !state.busy;
      if (answered) break;
    }
    await pause(500);
  }
  const after = await H('geo()');
  report(`branch: ${Date.now() - t0}ms, tab ${JSON.stringify(state)}, original scroll ${before.y}->${after.y}, original url same ${page.url() === url0}`);
  verdict(answered, 'branch-answers', JSON.stringify(state));
  verdict(page.url() === url0, 'branch-original-url', 'the original tab navigated');
  await dest.close().catch(() => {});
}
