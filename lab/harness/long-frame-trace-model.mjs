// The long-frame trace model (#195): pure functions over Chrome trace events (no fs, no browser),
// used by long-frame-trace.mjs right after a segment is saved and by long-frame-analyze.mjs.
// Times are trace microseconds unless a name ends in Ms. Every string taken from the trace goes
// through scrub(): URLs reduce to `butter:<path>`, `chatgpt:<file>`, `harness` or `other`, and
// UUID-like strings become `<id>`. Unit tests: test/long-frame-trace-model.test.mjs.

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const UUID_ONE = new RegExp(UUID.source, 'i');
const EXT_ORIGIN = /^chrome-extension:\/\/[a-p]{32}\//;
const CHATGPT_HOST = /(^|\.)(chatgpt\.com|oaistatic\.com|oaiusercontent\.com)$/;

export function reduceUrl(url) {
  if (!url) return '';
  if (/__playwright_evaluation_script__|__puppeteer_evaluation_script__|^pptr:/.test(url)) return 'harness';
  if (EXT_ORIGIN.test(url)) return 'butter:' + url.replace(EXT_ORIGIN, '').replace(/[?#].*$/, '').replace(UUID, '<id>');
  try {
    const u = new URL(url);
    // A path that is not a file (the page's own address: inline scripts) says nothing but its id.
    if (CHATGPT_HOST.test(u.hostname)) { const f = u.pathname.split('/').pop(); return 'chatgpt:' + (/\.[a-z0-9]{1,5}$/i.test(f) ? f.replace(UUID, '<id>') : '(document)'); }
  } catch { /* not a URL */ }
  return 'other';
}

// A string from the trace (function name, event type), safe to keep.
export const scrub = (s) =>
  String(s ?? '')
    .replace(/(?:https?|chrome-extension):\/\/[^\s)'"]+/g, (u) => reduceUrl(u))
    .replace(UUID, '<id>')
    .slice(0, 120);

// An error for the harness's log: its first line only (Playwright's call log, which follows, lists
// request headers such as Authorization and cookie), scrubbed, with any bearer token redacted.
export const errorLine = (e) => scrub(String(e?.message ?? e).split('\n')[0].replace(/\b(Bearer|Basic)\s+\S+/gi, '$1 <redacted>')).slice(0, 200);

// What makes a summary unsafe to commit: a URL, an extension origin or id, a UUID, or a token of 20+
// letters and digits that mixes both (an id); plain long names such as ReadableStreamDefaultReader pass.
export function sanitizedProblems(text) {
  const found = [];
  for (const m of text.matchAll(/https?:|chrome-extension:|\b[a-p]{32}\b/gi)) found.push(m[0]);
  for (const m of text.matchAll(UUID)) found.push(m[0]);
  for (const m of text.matchAll(/[A-Za-z0-9_-]{20,}/g)) if (/\d/.test(m[0]) && /[A-Za-z]/.test(m[0]) && !UUID_ONE.test(m[0])) found.push(m[0]);
  return found;
}

const r1 = (us) => Math.round(us / 100) / 10; // trace microseconds -> ms, one decimal
const SL = new Set(['UpdateLayoutTree', 'Layout']);
// Events that run script: style or layout inside one of these is forced by that script.
const JS_CALLBACKS = new Set(['FunctionCall', 'EvaluateScript', 'TimerFire', 'RunMicrotasks', 'EventDispatch', 'FireAnimationFrame', 'FireIdleCallback', 'v8.callFunction']);
const INVALIDATIONS = new Set(['LayoutInvalidationTracking', 'StyleRecalcInvalidationTracking', 'StyleInvalidatorInvalidationTracking']);
export const THRESHOLDS = [200, 500, 1000, 2000];

// ---- marks and the page clock ----
// Every `lf:<name>` user-timing mark: its trace time, page-clock time and document. A re-emitted
// `lf:ref:<name>` (detail {t}) stands for a mark made before the trace started; a real mark wins.
export function readMarks(events) {
  const marks = new Map(), refs = new Map();
  for (const e of events) {
    if (!e.name?.startsWith('lf:') || e.ph === 'M') continue;
    const d = e.args?.data || {};
    const at = { ts: e.ts, pageMs: d.startTime, nav: d.navigationId ?? null, thread: `${e.pid}:${e.tid}` };
    if (e.name.startsWith('lf:ref:')) {
      let t = null;
      try { t = JSON.parse(d.detail ?? 'null')?.t; } catch { /* no detail */ }
      if (typeof t === 'number' && typeof d.startTime === 'number') refs.set(e.name.slice(7), { ...at, ts: e.ts + (t - d.startTime) * 1000, pageMs: t, ref: true });
    } else if (!marks.has(e.name.slice(3))) marks.set(e.name.slice(3), at);
  }
  for (const [k, v] of refs) if (!marks.has(k)) marks.set(k, v);
  return marks;
}

// The scored windows of a segment, from its marks: [name, from mark, from offset ms, to mark, key mark,
// to offset ms, tail]. No from mark = the trace's start. `stream-late` is the traced lead before
// `completion`. A `tail` names the window's length after its key mark (TAILS): its end mark is made
// by a page timer, which runs late on a busy page, so the window ends at the tail, never past the mark.
export const TAILS = { completion: 5000, reload: 12000 }; // TAIL_MS, RELOAD_TAIL_MS
const WINDOWS = {
  completion: [['completion', 'in-progress-gone', -8000, 'completion-end', 'in-progress-gone', 0, 'completion'], ['stream-late', null, 0, 'in-progress-gone', 'in-progress-gone', -8000]],
  'sweep-up': [['sweep-up', 'sweep-up-start', 0, 'sweep-up-end', 'sweep-up-start']],
  'sweep-down': [['sweep-down', 'sweep-down-start', 0, 'sweep-down-end', 'sweep-down-start']],
  reload: [['reload-nav', 'reload-start', 0, 'fixture-ready', 'reload-start'], ['reload-ready', 'fixture-ready', 0, 'reload-settle', 'fixture-ready', 0, 'reload']],
};
export const windowNames = (segment) => (WINDOWS[segment] || []).map((w) => w[0]);

// ---- threads and tasks ----
function threadEvents(events, threads) {
  const out = events.filter((e) => threads.has(`${e.pid}:${e.tid}`) && e.ph !== 'M');
  return out.sort((a, b) => a.ts - b.ts || (b.dur ?? 0) - (a.dur ?? 0));
}
function traceEdge(events) {
  let lo = Infinity, hi = -Infinity;
  for (const e of events) if (e.ph !== 'M' && e.ts > 0) { lo = Math.min(lo, e.ts); hi = Math.max(hi, e.ts + (e.dur || 0)); }
  return { lo, hi };
}
// Outermost RunTask events (complete, or begin/end pairs); an unmatched end or begin is a task the
// trace's edge cut, kept with `clipped`.
function outerTasks(evs, edge) {
  const all = [], open = new Map();
  for (const e of evs) {
    if (e.name !== 'RunTask') continue;
    const th = `${e.pid}:${e.tid}`;
    if (e.ph === 'X') all.push({ ts: e.ts, end: e.ts + e.dur, thread: th, clipped: false });
    else if (e.ph === 'B') (open.get(th) || open.set(th, []).get(th)).push(e.ts);
    else if (e.ph === 'E') {
      const st = open.get(th);
      if (st?.length) all.push({ ts: st.pop(), end: e.ts, thread: th, clipped: false });
      else all.push({ ts: edge.lo, end: e.ts, thread: th, clipped: true });
    }
  }
  for (const [th, st] of open) for (const ts of st) all.push({ ts, end: edge.hi, thread: th, clipped: true });
  all.sort((a, b) => a.ts - b.ts || b.end - a.end);
  const outer = [];
  for (const t of all) {
    const last = outer.findLast((o) => o.thread === t.thread);
    if (!last || t.ts >= last.end) outer.push(t);
  }
  return outer;
}

// ---- inside one task ----
const frameKey = (f) => `${scrub(f.functionName) || '(anonymous)'}@${reduceUrl(f.url) || '?'}:${f.lineNumber}:${f.columnNumber}`;
const stackKey = (st) => st.slice(0, 4).map(frameKey).join(' < ');
const tagOf = (nodeName) => String(nodeName ?? '').match(/^#?[A-Za-z][A-Za-z0-9-]*/)?.[0].slice(0, 24) || '?';

function describeCallback(chain) {
  const c = chain[0];
  if (!c) return { event: null, fn: null, src: null, type: null };
  const call = chain.find((e) => e.args?.data?.functionName != null || e.args?.data?.url) || null;
  const d = call?.args?.data;
  return {
    event: c.name,
    fn: d ? scrub(d.functionName) || '(anonymous)' : null,
    src: d ? reduceUrl(d.url) || '?' : null,
    type: c.name === 'EventDispatch' ? scrub(c.args?.data?.type) || null : null,
  };
}

const bump = (map, key, ms, extra = {}) => {
  const v = map.get(key) || map.set(key, { ms: 0, count: 0, ...extra }).get(key);
  v.ms += ms; v.count++;
  return v;
};

// Style and layout inside the task: union, exclusive totals, forced vs lifecycle, stacks, the
// enclosing callback, layout roots and (with invalidation tracking) invalidated nodes.
function taskDetail(task, evs) {
  const open = [], excl = new Map();
  const d = { unionUs: 0, forcedUs: 0, lifeUs: 0, butterUs: 0, butter: null, layout: { count: 0, dirtyObjects: 0, totalObjects: 0, partial: 0 }, style: { count: 0, elementCount: 0 }, stacks: new Map(), callbacks: new Map(), roots: new Map(), inval: new Map() };
  for (const e of evs) {
    while (open.length && open.at(-1).ts + open.at(-1).dur <= e.ts) open.pop();
    if (INVALIDATIONS.has(e.name)) {
      const x = e.args?.data || {};
      if (x.nodeId != null) {
        const v = bump(d.inval, x.nodeId, 0, { node: tagOf(x.nodeName), reasons: new Map() });
        bump(v.reasons, scrub(x.reason) || '?', 0);
      }
      continue;
    }
    if (e.ph !== 'X') continue;
    if (SL.has(e.name)) {
      excl.set(e, e.dur);
      const parent = open.findLast((o) => SL.has(o.name));
      if (parent) excl.set(parent, excl.get(parent) - e.dur);
      if (e.name === 'Layout') {
        const b = e.args?.beginData || {};
        d.layout.count++; d.layout.dirtyObjects += b.dirtyObjects || 0; d.layout.totalObjects = Math.max(d.layout.totalObjects, b.totalObjects || 0); d.layout.partial += b.partialLayout ? 1 : 0;
        for (const r of e.args?.endData?.layoutRoots || []) if (r.nodeId != null) bump(d.roots, r.nodeId, e.dur, { node: tagOf(r.nodeName) });
      } else { d.style.count++; d.style.elementCount += e.args?.elementCount || 0; }
      if (!parent) {
        d.unionUs += e.dur;
        const st = e.args?.beginData?.stackTrace || [];
        const chain = open.filter((o) => JS_CALLBACKS.has(o.name));
        if (st.length || chain.length) {
          d.forcedUs += e.dur;
          const cb = describeCallback(chain);
          const stack = st.length ? stackKey(st) : `(no stack) in ${cb.event}${cb.type ? ' ' + cb.type : cb.fn ? ' ' + cb.fn : ''}`;
          bump(d.stacks, stack, e.dur);
          bump(d.callbacks, JSON.stringify(cb), e.dur, { cb });
          // Forced under Butter's code: one of the stack's top four frames (the ones kept), or the
          // callback, is a `butter:` source; a Butter frame deeper than that is not seen. `own` =
          // every kept frame is Butter's. Otherwise the page's read runs inside a Butter hook (a
          // MAIN-world getter wrapper): the stack says who read, not who dirtied the layout, and the
          // hook may have written styles just before the read, so whose cost it is stays open. A task
          // with both kinds is reported by its largest forced event.
          if (stack.includes('butter:') || /^butter:/.test(cb.src || '')) {
            d.butterUs += e.dur;
            const ev = chain[0] ? `${chain[0].name}${chain[0].args?.data?.type ? ' ' + scrub(chain[0].args.data.type) : ''}` : null;
            const own = st.length ? st.slice(0, 4).every((f) => reduceUrl(f.url).startsWith('butter:')) : true;
            if (!d.butter || e.dur > d.butter.dur) d.butter = { dur: e.dur, stack, event: ev, own };
          }
        } else d.lifeUs += e.dur;
      }
    }
    open.push(e);
  }
  let lExcl = 0, sExcl = 0;
  for (const [e, us] of excl) if (e.name === 'Layout') lExcl += us; else sExcl += us;
  const top = (map, n, f) => [...map.entries()].sort((a, b) => b[1].ms - a[1].ms || b[1].count - a[1].count).slice(0, n).map(f);
  const cb = top(d.callbacks, 1, ([, v]) => ({ ...v.cb, forcedMs: r1(v.ms) }))[0] || null;
  return {
    styleLayoutMs: r1(d.unionUs), forcedMs: r1(d.forcedUs), lifecycleMs: r1(d.lifeUs),
    butterForcedMs: r1(d.butterUs), butterForced: d.butter && { stack: d.butter.stack, event: d.butter.event, own: d.butter.own },
    layout: { count: d.layout.count, exclMs: r1(lExcl), dirtyObjects: d.layout.dirtyObjects, totalObjects: d.layout.totalObjects, partial: d.layout.partial },
    style: { count: d.style.count, exclMs: r1(sExcl), elementCount: d.style.elementCount },
    forcedStacks: top(d.stacks, 5, ([stack, v]) => ({ stack, ms: r1(v.ms), count: v.count })),
    callback: cb,
    roots: top(d.roots, 10, ([nodeId, v]) => ({ nodeId, node: v.node, ms: r1(v.ms), count: v.count })),
    invalidated: [...d.inval.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 10).map(([nodeId, v]) => ({ nodeId, node: v.node, count: v.count, reasons: Object.fromEntries(v.reasons && [...v.reasons].map(([k, x]) => [k, x.count])) })),
  };
}

// Events of `evs` (sorted by ts) inside [lo, hi], by binary search.
function slice(evs, lo, hi) {
  let a = 0, b = evs.length;
  while (a < b) { const m = (a + b) >> 1; if (evs[m].ts < lo) a = m + 1; else b = m; }
  const out = [];
  for (let i = a; i < evs.length && evs[i].ts <= hi; i++) out.push(evs[i]);
  return out;
}


// ---- the V8 CPU profile ----
// The source class of a profile node's own frame.
function frameClass(cf) {
  const fn = cf.functionName || '';
  if (fn === '(garbage collector)') return 'gc';
  if (fn === '(idle)') return 'idle';
  if (fn === '(program)' || fn === '(root)' || !cf.url) return cf.url || !cf.scriptId ? 'native' : 'other';
  const r = reduceUrl(cf.url);
  return r.startsWith('butter:') ? 'butter' : r.startsWith('chatgpt:') ? 'chatgpt' : r;
}
// Every sample of the profiles taken on `threads`, on the trace clock: one `Profile` event starts a
// series (its startTime), its `ProfileChunk`s (same pid and id, from the sampler thread) add nodes,
// samples and time deltas. Node ids belong to one profile. A sample weighs the gap to the next one.
export function readSamples(events, threads) {
  const series = new Map();
  const get = (e) => series.get(`${e.pid}:${e.id}`) || series.set(`${e.pid}:${e.id}`, { start: null, thread: null, nodes: new Map(), ids: [], deltas: [] }).get(`${e.pid}:${e.id}`);
  for (const e of events) {
    if (e.name === 'Profile') { const s = get(e); s.start = e.args?.data?.startTime ?? e.ts; s.thread = `${e.pid}:${e.tid}`; }
    else if (e.name === 'ProfileChunk') {
      const s = get(e), d = e.args?.data || {};
      for (const n of d.cpuProfile?.nodes || []) s.nodes.set(n.id, n);
      for (const id of d.cpuProfile?.samples || []) s.ids.push(id);
      for (const dt of d.timeDeltas || []) s.deltas.push(dt);
    }
  }
  const out = [];
  let profiles = 0;
  for (const s of series.values()) {
    if (s.start == null || !threads.has(s.thread)) continue;
    profiles++;
    const info = new Map();
    const describe = (id) => {
      if (info.has(id)) return info.get(id);
      const n = s.nodes.get(id), cf = n?.callFrame || {};
      const cls = n ? frameClass(cf) : 'other', src = reduceUrl(cf.url);
      const parent = n?.parent != null ? describe(n.parent) : null;
      const v = { cls, file: cls === 'butter' ? src : null, fn: cls === 'butter' ? `${scrub(cf.functionName) || '(anonymous)'}@${src}` : null, butterOnStack: cls === 'butter' || !!parent?.butterOnStack };
      info.set(id, v);
      return v;
    };
    const times = [];
    let t = s.start;
    for (let i = 0; i < s.ids.length; i++) times.push((t += s.deltas[i] || 0));
    for (let i = 0; i < s.ids.length; i++) {
      const w = Math.max(0, i + 1 < times.length ? times[i + 1] - times[i] : i > 0 ? times[i] - times[i - 1] : 0); // a profile may carry a negative delta
      out.push({ ts: times[i], w, thread: s.thread, ...describe(s.ids[i]) });
    }
  }
  out.sort((a, b) => a.ts - b.ts);
  return { samples: out, profiles };
}
function sampleStats(samples, lo, hi, thread = null) {
  let a = 0, b = samples.length;
  while (a < b) { const m = (a + b) >> 1; if (samples[m].ts < lo) a = m + 1; else b = m; }
  const self = {}, files = {}, fns = {};
  let n = 0, incl = 0;
  for (let i = a; i < samples.length && samples[i].ts < hi; i++) {
    const x = samples[i];
    if (thread && x.thread !== thread) continue;
    n++;
    self[x.cls] = (self[x.cls] || 0) + x.w;
    if (x.butterOnStack) incl += x.w;
    if (x.file) { files[x.file] = (files[x.file] || 0) + x.w; fns[x.fn] = (fns[x.fn] || 0) + x.w; }
  }
  const ms = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1]).map(([k, v]) => [k, r1(v)]));
  const topFns = (k) => Object.entries(fns).sort((p, q) => q[1] - p[1]).slice(0, k).map(([fn, v]) => ({ fn, ms: r1(v) }));
  return { samples: n, selfMs: ms(self), butterInclusiveMs: r1(incl), butterByFile: ms(files), topFns };
}

// ---- a segment ----
// `segment` is completion, sweep-up, sweep-down or reload. Returns the main threads, marks (page
// clock) and one entry per scored window with its longest `top` tasks in detail.
export function analyzeSegment(events, segment, { top = 5, tails = {} } = {}) {
  const marks = readMarks(events);
  const threads = new Set([...marks.values()].filter((m) => !m.ref).map((m) => m.thread));
  const edge = traceEdge(events);
  const evs = threadEvents(events, threads);
  const byThread = new Map();
  for (const e of evs) (byThread.get(`${e.pid}:${e.tid}`) || byThread.set(`${e.pid}:${e.tid}`, []).get(`${e.pid}:${e.tid}`)).push(e);
  const tasks = outerTasks(evs, edge);
  const stalls = evs.filter((e) => e.name === 'V8.InvokeApiInterruptCallbacks' && e.ph === 'X' && e.dur >= 100_000);
  const { samples, profiles } = readSamples(events, threads);
  const windows = (WINDOWS[segment] || []).map(([name, fromMark, fromOff, toMark, keyMark, toOff = 0, tail = null]) => {
    // A trace that filled up loses its end mark: the window then runs to the trace's edge, `truncated`.
    const truncated = !marks.has(toMark) && [fromMark, keyMark].every((m) => !m || marks.has(m)) && !!fromMark;
    const missing = [fromMark, truncated ? null : toMark, keyMark].filter((m) => m && !marks.has(m));
    if (missing.length) return { name, missing: [...new Set(missing)] };
    const key = marks.get(keyMark).ts, lo = fromMark ? marks.get(fromMark).ts + fromOff * 1000 : edge.lo;
    let hi = truncated ? edge.hi : marks.get(toMark).ts + toOff * 1000;
    if (tail) hi = Math.min(hi, key + (tails[tail] ?? TAILS[tail]) * 1000);
    // The V8 profiler's start stalls the main thread for seconds (an API interrupt callback, right
    // after Tracing.start): a task that is mostly that is the tracer's, listed apart, never scored.
    if (hi <= lo) return null; // a lead shorter than the completion window leaves no `stream-late`
    const stalled = (t) => stalls.reduce((s, e) => s + Math.max(0, Math.min(t.end, e.ts + e.dur) - Math.max(t.ts, e.ts)), 0) >= (t.end - t.ts) / 2;
    // A task belongs to the one window that holds its middle: a task across two adjacent windows
    // counts once, and one that only ends or only begins in a window is not that window's.
    const inWin = tasks.filter((t) => (t.ts + t.end) / 2 >= lo && (t.ts + t.end) / 2 < hi);
    const tracerStart = inWin.filter(stalled).map((t) => ({ startMs: r1(t.ts - key), durMs: r1(t.end - t.ts) }));
    const inside = inWin.filter((t) => !stalled(t)).map((t) => ({ ...t, detail: taskDetail(t, slice(byThread.get(t.thread), t.ts, t.end)) }));
    const counts = Object.fromEntries(THRESHOLDS.map((th) => [th, inside.filter((t) => (t.end - t.ts) / 1000 >= th).length]));
    const longest = [...inside].sort((a, b) => b.end - b.ts - (a.end - a.ts)).slice(0, top);
    const ps = sampleStats(samples, lo, hi);
    return {
      name, keyMark, fromMs: r1(lo - key), toMs: r1(hi - key), spanMs: r1(hi - lo),
      clippedByTrace: lo < edge.lo || hi > edge.hi, truncated, tracerStart,
      counts, taskCount: inside.length,
      totalTaskMs: r1(inside.reduce((s, t) => s + Math.min(t.end, hi) - Math.max(t.ts, lo), 0)),
      totalForcedMs: r1(inside.reduce((s, t) => s + t.detail.forcedMs * 1000, 0)),
      profile: { samples: ps.samples, selfMs: ps.selfMs, butterInclusiveMs: ps.butterInclusiveMs, butterByFile: ps.butterByFile, butterFns: ps.topFns(10) },
      // Every task of 200 ms or more (not only the longest `top`) with 10 ms or more of style or
      // layout forced under Butter's code, or 50 ms or more of Butter's own script time. `own` is
      // false when the largest such forced work is the page's read through a Butter wrapper.
      butterTasks: inside.filter((t) => t.end - t.ts >= 200_000).map((t) => {
        const self = sampleStats(samples, t.ts, t.end, t.thread).selfMs.butter ?? 0;
        const b = t.detail.butterForced;
        return { startMs: r1(t.ts - key), durMs: r1(t.end - t.ts), forcedMs: t.detail.forcedMs, butterForcedMs: t.detail.butterForcedMs, butterSelfMs: self, own: b ? b.own : true, stack: b?.stack ?? null, event: b?.event ?? null, styleElements: t.detail.style.elementCount };
      }).filter((t) => t.butterForcedMs >= 10 || t.butterSelfMs >= 50),
      tasks: longest.map((t) => {
        const tp = sampleStats(samples, t.ts, t.end, t.thread);
        return { startMs: r1(t.ts - key), durMs: r1(t.end - t.ts), clipped: t.clipped, thread: t.thread, ts: t.ts, end: t.end, ...t.detail, profile: { samples: tp.samples, selfMs: tp.selfMs, butterInclusiveMs: tp.butterInclusiveMs, butterFns: tp.topFns(3) } };
      }),
    };
  }).filter(Boolean);
  const inEdge = samples.filter((x) => x.ts >= edge.lo && x.ts <= edge.hi).length;
  // Trace clock minus page clock per document, from its real marks; `spreadMs` > 0 means they disagree.
  const docs = new Map();
  for (const m of marks.values()) if (!m.ref && typeof m.pageMs === 'number') (docs.get(m.nav) || docs.set(m.nav, []).get(m.nav)).push(m.ts / 1000 - m.pageMs);
  const clock = [...docs].map(([nav, offs]) => ({ nav, offsetMs: Math.round(offs[0] * 10) / 10, spreadMs: Math.round((Math.max(...offs) - Math.min(...offs)) * 10) / 10, marks: offs.length }));
  return { segment, threads: [...threads], edge, clock, profile: { profiles, samples: samples.length, inEdge }, marks: Object.fromEntries([...marks].map(([k, v]) => [k, { pageMs: v.pageMs, ts: v.ts, nav: v.nav, ref: !!v.ref }])), windows };
}

// The trace node ids worth describing after a segment: per task, among the three longest tasks of
// all its windows (longest first), its layout roots then its most invalidated nodes; each id once.
export function nodeTargets(result, limit = 20) {
  const tasks = result.windows.flatMap((w) => w.tasks || []).sort((a, b) => b.durMs - a.durMs);
  const seen = new Set(), out = [], longest = [];
  for (const t of tasks) if (!longest.some((x) => x.ts === t.ts && x.thread === t.thread)) longest.push(t);
  for (const t of longest.slice(0, 3)) {
    for (const [kind, list] of [['root', t.roots], ['invalidated', t.invalidated]])
      for (const x of list) if (!seen.has(x.nodeId) && out.length < limit) { seen.add(x.nodeId); out.push({ nodeId: x.nodeId, kind, node: x.node }); }
  }
  return out;
}
