// The long-frame analyzer (#195): reads a run directory of long-frame-live.mjs (manifest.json, the
// `<segment>.trace.json.gz` traces and `<segment>.nodes.json` descriptions), joins the trace model's
// windows with the node descriptions and the page sampler's frames, and writes `<run>/summary.json`:
// sanitized (no URL, extension origin, UUID or id-like token) and small enough to commit.
//
//   node lab/harness/long-frame-analyze.mjs <run dir> [...]      summary.json + REPORT and verdict lines
//   node lab/harness/long-frame-analyze.mjs --table <run dir>...  a Markdown table per phase window and arm
// Verdicts: trace-schema, phase-clock, renderer-thread, profile-sample-alignment, summary-sanitized.
// A TRACE=0 run gives its sampler windows only. Exit 1 on any FAIL, 2 when a directory has neither.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeSegment, errorLine, sanitizedProblems, scrub, TAILS, THRESHOLDS } from './long-frame-trace-model.mjs';
import { readTrace } from './long-frame-trace.mjs';

export const SEGMENTS = ['completion', 'sweep-up', 'sweep-down', 'reload'];
const readJson = (f, dflt = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return dflt; } };
const r1 = (v) => Math.round(v * 10) / 10;
// A sampler row of an older run may name an inline script by the page's path: never kept.
const srcSafe = (s) => (/^chatgpt:/.test(s) && !/\.[a-z0-9]{1,5}$/i.test(s) ? 'chatgpt:(document)' : s);

// The page sampler's window: longest rAF gap, longest LoAF with its script rows, LoAF blocking.
// `keyMs` is the window's key mark on the page clock: each of the 5 longest frames says when it began.
const KEY = { completion: 'in-progress-gone', 'sweep-up': 'sweep-up-start', 'sweep-down': 'sweep-down-start', reload: 'fixture-ready' };
const loafBrief = (x, keyMs, tr) => ({ atMs: keyMs == null ? null : r1(x.s - keyMs), d: x.d, b: x.b, render: x.render, tracerStart: tr(x) || undefined,
  scripts: x.scripts.slice(0, 3).map((y) => ({ invoker: scrub(y.invoker), fn: scrub(y.fn), src: srcSafe(y.src), d: y.d, forced: y.forced })) });
// `traceOnMs`: when the window's trace began (page clock). A frame that begins within 4 s before to
// 2 s after it holds the V8 profiler's start stall: flagged `tracerStart`, left out of `longestScoredMs`
// and of the blocking total (`loafBlockingMs`; its own blocking is `tracerStartBlockingMs`).
export function samplerSummary(s, keyMs = null, traceOnMs = null) {
  if (!s) return null;
  const tr = (x) => traceOnMs != null && x.s >= traceOnMs - 4000 && x.s <= traceOnMs + 2000 && x.d >= 1000;
  const sorted = [...(s.loaf || [])].sort((a, b) => b.d - a.d), longest = sorted[0] || null;
  return {
    key: keyMs == null ? null : 'ms after the key mark', top: sorted.slice(0, 5).map((x) => loafBrief(x, keyMs, tr)),
    longestScoredMs: sorted.find((x) => !tr(x))?.d ?? null,
    mode: s.layout ? 'layout' : 'clock', frames: s.frames?.length ?? 0, longestRafGapMs: s.longestGapMs,
    loafCount: s.loaf?.length ?? 0, loafBlockingMs: r1((s.loaf || []).reduce((a, x) => a + (tr(x) ? 0 : x.b), 0)), tracerStartBlockingMs: r1((s.loaf || []).reduce((a, x) => a + (tr(x) ? x.b : 0), 0)),
    loafCounts: Object.fromEntries(THRESHOLDS.map((t) => [t, (s.loaf || []).filter((x) => x.d >= t).length])),
    longestLoaf: longest && { d: longest.d, b: longest.b, script: longest.script, frameCb: longest.frameCb, render: longest.render,
      scripts: longest.scripts.slice(0, 6).map((x) => ({ invokerType: x.invokerType, invoker: scrub(x.invoker), fn: scrub(x.fn), src: srcSafe(x.src), d: x.d, forced: x.forced })) },
  };
}

const describe = (d) => d && { tag: d.tag, kind: d.kind, data: d.data, butter: d.butter, cv: d.cv, contain: d.contain, cis: d.cis, containerType: d.containerType, opacity: d.opacity, display: d.display,
  turn: d.turn, block: d.block, subtreeElements: d.subtreeElements, ancestors: (d.ancestors || []).map((a) => `${a.tag}:${a.kind}${a.butter?.length ? ' ' + a.butter.join(',') : ''} cv=${a.cv} contain=${a.contain} display=${a.display}`) };

function taskSummary(t, nodes) {
  return {
    startMs: t.startMs, durMs: t.durMs, clipped: t.clipped,
    styleLayoutMs: t.styleLayoutMs, forcedMs: t.forcedMs, lifecycleMs: t.lifecycleMs,
    layout: t.layout, style: t.style, forcedStacks: t.forcedStacks.slice(0, 3), callback: t.callback,
    roots: t.roots.slice(0, 5).map((r) => ({ ...r, desc: describe(nodes.get(r.nodeId)?.desc) ?? null, unresolved: nodes.get(r.nodeId)?.unresolved ?? null })),
    invalidated: t.invalidated.slice(0, 5).map((r) => ({ ...r, desc: describe(nodes.get(r.nodeId)?.desc) ?? null })),
    butterSelfMs: t.profile.selfMs.butter ?? 0, butterInclusiveMs: t.profile.butterInclusiveMs, butterFns: t.profile.butterFns, cpuSelfMs: t.profile.selfMs, samples: t.profile.samples,
  };
}

// The arm a run belongs to: no extension, or Butter's build with the switches it had off.
export function armOf(m) {
  if (!m?.build || m.build === 'none') return 'none';
  const e = m.options?.effective;
  if (!e) return `butter ${m.build} storage-as-found`;
  const off = Object.entries(e.opts || {}).filter(([, v]) => v === false).map(([k]) => k);
  return `butter ${m.build}${e.enabled === false ? ' disabled' : off.length ? ' off:' + off.sort().join(',') : ' all-on'}`;
}

export function analyzeRun(dir) {
  const m = readJson(path.join(dir, 'manifest.json'), {});
  const lines = [], verdicts = [];
  const verdict = (ok, check, why) => verdicts.push({ ok, check, why });
  const segments = {}, traceOn = {};
  const envMs = (k, d) => (m.env?.[k] ? Number(m.env[k]) : d); // the run's own tails
  const tails = { completion: envMs('TAIL_MS', TAILS.completion), reload: envMs('RELOAD_TAIL_MS', TAILS.reload) };
  for (const seg of SEGMENTS) {
    const file = path.join(dir, `${seg}.trace.json.gz`);
    if (!fs.existsSync(file)) continue;
    let events;
    try { events = readTrace(file); } catch (e) { verdict(false, `trace-schema ${seg}`, `unreadable: ${scrub(e.message)}`); continue; }
    const a = analyzeSegment(events, seg, { tails });
    if (a.clock[0]) traceOn[seg] = a.edge.lo / 1000 - a.clock[0].offsetMs; // the old document's clock for a reload: its sampler is the new one's
    const nodes = new Map((readJson(path.join(dir, `${seg}.nodes.json`), {}).nodes || []).map((n) => [n.nodeId, n]));
    const schemaOk = events.length > 0 && events.every((e) => typeof e.name === 'string' && typeof e.ph === 'string') && events.some((e) => e.name === 'RunTask');
    verdict(schemaOk, `trace-schema ${seg}`, `${events.length} events, RunTask ${events.some((e) => e.name === 'RunTask')}`);
    const missing = a.windows.flatMap((w) => w.missing || []);
    const spread = Math.max(0, ...a.clock.map((c) => c.spreadMs));
    const cut = a.windows.filter((w) => w.truncated).map((w) => w.name);
    verdict(!missing.length && !cut.length && spread <= 2 && a.windows.every((w) => w.missing || w.spanMs > 0), `phase-clock ${seg}`, `missing marks [${missing}], truncated by a full trace [${cut}], clock spread ${spread} ms`);
    verdict(a.threads.length >= 1 && a.threads.length <= (seg === 'reload' ? 2 : 1), `renderer-thread ${seg}`, `${a.threads.length} threads carry lf: marks`);
    const winSamples = a.windows.map((w) => w.profile?.samples ?? 0);
    verdict(a.profile.samples > 0 && a.profile.inEdge === a.profile.samples && winSamples.every((n) => n > 0), `profile-sample-alignment ${seg}`, `${a.profile.inEdge}/${a.profile.samples} samples inside the trace, per window [${winSamples}]`);
    const sampler = samplerSummary(m.sampler?.[seg], m.marks?.[seg]?.[KEY[seg]], seg === 'reload' ? null : traceOn[seg]);
    segments[seg] = {
      trace: { bytes: fs.statSync(file).size, events: events.length }, threads: a.threads.length, clock: a.clock.map(({ offsetMs: _o, ...c }) => ({ ...c, nav: c.nav ? 'doc' + a.clock.findIndex((x) => x.nav === c.nav) : null })),
      profiles: a.profile.profiles, sampler,
      windows: a.windows.map((w) => w.missing ? { name: w.name, missing: w.missing } : {
        name: w.name, keyMark: w.keyMark, fromMs: w.fromMs, toMs: w.toMs, clippedByTrace: w.clippedByTrace, truncated: w.truncated || undefined, tracerStart: w.tracerStart,
        counts: w.counts, taskCount: w.taskCount, totalTaskMs: w.totalTaskMs, totalForcedMs: w.totalForcedMs,
        cpu: { samples: w.profile.samples, selfMs: w.profile.selfMs, butterInclusiveMs: w.profile.butterInclusiveMs, butterByFile: w.profile.butterByFile, butterFns: w.profile.butterFns },
        butterTasks: w.butterTasks,
        tasks: w.tasks.map((t) => taskSummary(t, nodes)),
      }),
    };
    for (const w of segments[seg].windows) {
      if (w.missing) { lines.push(`window ${w.name}: marks missing [${w.missing}]`); continue; }
      const t = w.tasks[0];
      if (w.tracerStart.length) lines.push(`window ${w.name}: tracer start stall, not scored: ${w.tracerStart.map((t) => `${t.durMs} ms at ${t.startMs}`).join(', ')}`);
      lines.push(`window ${w.name}${w.truncated ? ' (TRUNCATED at ' + w.toMs + ' ms: the trace filled up)' : ''}: ${w.taskCount} tasks, >=200/500/1000/2000 ms ${THRESHOLDS.map((x) => w.counts[x]).join('/')}, task ${w.totalTaskMs} ms, forced ${w.totalForcedMs} ms, Butter CPU self ${w.cpu.selfMs.butter ?? 0} ms incl ${w.cpu.butterInclusiveMs} ms (${w.cpu.samples} samples)`);
      if (t) lines.push(`window ${w.name} longest task: ${t.durMs} ms at ${t.startMs} ms after ${w.keyMark}${t.clipped ? ' (clipped)' : ''}, style+layout ${t.styleLayoutMs} ms (forced ${t.forcedMs}, lifecycle ${t.lifecycleMs}), layouts ${t.layout.count} dirty ${t.layout.dirtyObjects}/${t.layout.totalObjects}, callback ${JSON.stringify(t.callback)}, top forced ${JSON.stringify(t.forcedStacks[0] ?? null)}, roots ${JSON.stringify(t.roots.slice(0, 2).map((r) => ({ node: r.node, ms: r.ms, kind: r.desc?.kind, turn: r.desc?.turn, cv: r.desc?.cv })))}, Butter self ${t.butterSelfMs} incl ${t.butterInclusiveMs} ms ${JSON.stringify(t.butterFns)}`);
    }
    if (sampler) lines.push(`sampler ${seg} (${sampler.mode}): ${sampler.frames} frames, longest rAF gap ${sampler.longestRafGapMs} ms, LoAF ${sampler.loafCount} blocking ${sampler.loafBlockingMs} ms, longest ${JSON.stringify(sampler.longestLoaf && { d: sampler.longestLoaf.d, scripts: sampler.longestLoaf.scripts.slice(0, 3) })}`);
  }
  // Every sampler window, traced or not (TRACE=0 runs have only these).
  const samplers = {};
  for (const seg of SEGMENTS) {
    const s = samplerSummary(m.sampler?.[seg], m.marks?.[seg]?.[KEY[seg]], seg === 'reload' ? null : traceOn[seg]);
    if (!s) continue;
    samplers[seg] = s;
    lines.push(`sampler ${seg} top frames (ms after ${KEY[seg]}; duration; first script): ${s.top.map((x) => `${x.atMs}: ${x.d}${x.tracerStart ? ' (TRACER START)' : ''}${x.scripts[0] ? ` ${x.scripts[0].invoker} ${x.scripts[0].src} forced ${x.scripts[0].forced}` : ' no script'}`).join(' | ')}`);
  }
  const summary = {
    label: m.label ?? path.basename(dir), arm: armOf(m), build: m.build ?? null, browser: m.browser ?? null, fixture: m.fixture ?? null,
    options: m.options ?? null, sampler: m.env?.SAMPLER ?? null, trace: m.env?.TRACE ?? null, verdicts: m.verdicts ?? null,
    fixtureState: (m.fixtureState || []).map(({ turns, mounted, scrollHeight, nodes }) => ({ turns, mounted, scrollHeight, nodes })),
    sweep: m.sweep ? Object.fromEntries(Object.entries(m.sweep).map(([k, v]) => [k, v.dispatched ? { dispatches: v.dispatched.length, ms: v.dispatched.at(-1) ?? 0, end: v.end && { scrollTop: v.end.scrollTop, scrollHeight: v.end.scrollHeight, mounted: v.end.mounted, nodes: v.end.nodes } } : { scrollTop: v.scrollTop, scrollHeight: v.scrollHeight, mounted: v.mounted, nodes: v.nodes }])) : null,
    reload: m.reload ?? null, runMs: m.runMs ?? null, samplers, segments,
  };
  let text = JSON.stringify(summary, null, 1);
  const bad = sanitizedProblems(text);
  verdict(!bad.length, 'summary-sanitized', `${bad.length} unsafe tokens (${bad.slice(0, 3).map((x) => x.slice(0, 6) + '…').join(', ')})`);
  if (bad.length) text = JSON.stringify({ label: 'unsanitized', withheld: bad.length });
  fs.writeFileSync(path.join(dir, 'summary.json'), text);
  return { summary, lines, verdicts, segments: [...new Set([...Object.keys(segments), ...Object.keys(samplers)])] };
}

// One run's analysis for a caller that scores it (long-frame-live.mjs): every analyzer verdict goes
// to the caller's `verdict`, and an analysis that throws is the failing verdict `analysis`, so a run
// whose sampling passed and whose analysis failed is never counted as passed.
export function scoreAnalysis(analyze, verdict, report) {
  let r;
  try { r = analyze(); } catch (e) { verdict(false, 'analysis', errorLine(e)); return; }
  for (const l of r.lines) report(l);
  for (const v of r.verdicts) verdict(v.ok, v.check, v.why);
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[s.length >> 1] : r1((s[s.length / 2 - 1] + s[s.length / 2]) / 2)) : null; };

// One row per phase window and arm, over every run given.
export function table(dirs) {
  const rows = new Map();
  for (const dir of dirs) {
    const s = readJson(path.join(dir, 'summary.json')) || analyzeRun(dir).summary;
    for (const seg of Object.values(s.segments || {})) for (const w of seg.windows) {
      if (w.missing) continue;
      const k = `${w.name}\u0000${s.arm}`;
      const r = rows.get(k) || rows.set(k, { win: w.name, arm: s.arm, longest: [], forced: [], c: { 500: 0, 1000: 0, 2000: 0 } }).get(k);
      r.longest.push(w.tasks[0]?.durMs ?? 0);
      r.forced.push(w.tasks[0]?.forcedMs ?? 0);
      for (const t of [500, 1000, 2000]) r.c[t] += w.counts[t];
    }
  }
  const out = ['| Window | Arm | Repeats | Longest task per repeat (ms) | Median | Range | Tasks ≥500 / ≥1000 / ≥2000 ms | Forced style+layout in the longest (ms) |', '|---|---|---|---|---|---|---|---|'];
  const order = ['stream-late', 'completion', 'sweep-up', 'sweep-down', 'reload-nav', 'reload-ready'];
  for (const r of [...rows.values()].sort((a, b) => order.indexOf(a.win) - order.indexOf(b.win) || a.arm.localeCompare(b.arm)))
    out.push(`| ${r.win} | ${r.arm} | ${r.longest.length} | ${r.longest.join(', ')} | ${median(r.longest)} | ${Math.min(...r.longest)}–${Math.max(...r.longest)} | ${r.c[500]} / ${r.c[1000]} / ${r.c[2000]} | ${r.forced.join(', ')} |`);
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === '--table') { console.log(table(args.slice(1))); process.exit(0); }
  if (!args.length) { console.error('usage: node lab/harness/long-frame-analyze.mjs <run dir> [...] | --table <run dir>...'); process.exit(2); }
  let fails = 0, empty = false;
  for (const dir of args) {
    const { lines, verdicts, segments } = analyzeRun(dir);
    if (!segments.length) { console.error(`SETUP-ERROR ${path.basename(dir)}: no trace segment and no sampler window`); empty = true; }
    for (const l of lines) console.log(`REPORT ${l}`);
    for (const v of verdicts) { if (!v.ok) fails++; console.log(v.ok ? `PASS ${v.check}` : `FAIL ${v.check}: ${v.why}`); }
  }
  process.exit(empty ? 2 : fails ? 1 : 0);
}
