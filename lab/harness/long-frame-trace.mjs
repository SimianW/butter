// Trace capture for the long-frame harness (#195): a CDP trace (renderer timeline, JS stacks,
// frames, user timing and the V8 CPU profile) streamed as gzip into `<out>/<segment>.trace.json.gz`,
// and, right after a segment is saved and before the page changes, the trace node ids of its layout
// roots and invalidated nodes resolved to structural descriptions (`<segment>.nodes.json`).
//
//   await startTrace(cdp, { roots })                       // TRACE=roots adds invalidation tracking
//   const seg = await saveSegment(cdp, out, 'completion')  // { file, bytes, events, analysis, nodes }
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { analyzeSegment, nodeTargets } from './long-frame-trace-model.mjs';
import { describeNode } from './long-frame-page.mjs';

export const CATEGORIES = [
  'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack',
  'disabled-by-default-devtools.timeline.frame', 'toplevel', 'v8.execute', 'blink.user_timing', 'disabled-by-default-v8.cpu_profiler',
];
export const ROOTS_CATEGORY = 'disabled-by-default-devtools.timeline.invalidationTracking';

export async function startTrace(cdp, { roots = false } = {}) {
  await cdp.send('Tracing.start', {
    transferMode: 'ReturnAsStream', streamFormat: 'json', streamCompression: 'gzip',
    traceConfig: { recordMode: 'recordUntilFull', traceBufferSizeInKb: 512 * 1024, excludedCategories: ['*'], includedCategories: [...CATEGORIES, ...(roots ? [ROOTS_CATEGORY] : [])] },
  });
}

// Ends the trace, writes the gzip stream to `file` as it arrives, returns its size and events.
export async function stopTrace(cdp, file) {
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.end');
  const { stream, dataLossOccurred } = await done;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const fd = fs.openSync(file, 'w');
  let bytes = 0;
  try {
    for (;;) {
      const { data, eof, base64Encoded } = await cdp.send('IO.read', { handle: stream, size: 4 << 20 });
      const buf = Buffer.from(data, base64Encoded ? 'base64' : 'utf8');
      fs.writeSync(fd, buf);
      bytes += buf.length;
      if (eof) break;
    }
  } finally {
    fs.closeSync(fd);
    await cdp.send('IO.close', { handle: stream }).catch(() => {});
  }
  return { bytes, events: readTrace(file), dataLoss: !!dataLossOccurred };
}

export function readTrace(file) {
  const j = JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString('utf8'));
  return Array.isArray(j) ? j : j.traceEvents || [];
}

// Resolves each target's backend node id and describes it in the page (within `budgetMs` in all).
export async function describeTargets(cdp, targets, budgetMs = 20000) {
  const until = Date.now() + budgetMs, out = [];
  for (const t of targets) {
    if (Date.now() > until) { out.push({ ...t, unresolved: 'time budget' }); continue; }
    try {
      const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: t.nodeId });
      const r = await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: describeNode.toString(), returnByValue: true });
      await cdp.send('Runtime.releaseObject', { objectId: object.objectId }).catch(() => {});
      out.push(r.exceptionDetails ? { ...t, unresolved: 'describe threw' } : { ...t, desc: r.result.value });
    } catch (e) {
      out.push({ ...t, unresolved: /No node|not found|Could not find/i.test(e.message) ? 'node gone' : 'resolve failed' });
    }
  }
  return out;
}

// Stops the running trace as `<segment>`, analyzes it with the model and describes its nodes.
export async function saveSegment(cdp, out, segment, { budgetMs = 20000, tails } = {}) {
  const file = path.join(out, `${segment}.trace.json.gz`);
  const { bytes, events, dataLoss } = await stopTrace(cdp, file);
  const analysis = analyzeSegment(events, segment, { tails });
  const t0 = Date.now();
  const nodes = await describeTargets(cdp, nodeTargets(analysis, 20), budgetMs);
  fs.writeFileSync(path.join(out, `${segment}.nodes.json`), JSON.stringify({ segment, observedAfterWindow: true, describeMs: Date.now() - t0, nodes }, null, 1));
  const runTasks = events.reduce((n, e) => n + (e.name === 'RunTask' ? 1 : 0), 0);
  return { file, bytes, events: events.length, runTasks, dataLoss, analysis, nodes };
}
