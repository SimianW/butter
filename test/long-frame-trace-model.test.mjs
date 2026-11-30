// The long-frame trace model (lab/harness/long-frame-trace-model.mjs, #195): pure functions over
// Chrome trace events that find the longest main-thread tasks, the forced and lifecycle style and
// layout inside them, the callback that forced it, the layout roots and the CPU profile's self time
// by source. Small synthetic event lists, times in microseconds as in a real trace.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  reduceUrl,
  sanitizedProblems,
  analyzeSegment,
  nodeTargets,
  errorLine,
} from '../lab/harness/long-frame-trace-model.mjs';
import { samplerSummary } from '../lab/harness/long-frame-analyze.mjs';

const EXT = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop';
const UUID = '12345678-90ab-4cde-8f01-23456789abcd'; // made up: no real id belongs in the repo
const ASSET = 'https://cdn.oaistatic.com/assets/617936-3f9a1b2c.js';
const S = 1_000_000; // one second in trace microseconds

// Events on the renderer main thread (pid 1, tid 1) unless `at` says otherwise.
const X = (name, ts, dur, args = {}, at = {}) => ({
  name,
  ph: 'X',
  ts,
  dur,
  pid: 1,
  tid: 1,
  cat: 'devtools.timeline',
  args,
  ...at,
});
// A user-timing mark: `offsetMs` is the trace clock minus the page clock for its document.
const mark = (name, ts, { offsetMs = 1000, nav = 'N1', detail } = {}) => ({
  name: `lf:${name}`,
  ph: 'I',
  ts,
  pid: 1,
  tid: 1,
  cat: 'blink.user_timing',
  args: {
    data: {
      startTime: ts / 1000 - offsetMs,
      navigationId: nav,
      ...(detail ? { detail: JSON.stringify(detail) } : {}),
    },
  },
});
const frame = (functionName, url, lineNumber = 1, columnNumber = 2) => ({
  functionName,
  url,
  lineNumber,
  columnNumber,
});
const completionMarks = [mark('in-progress-gone', 10 * S), mark('completion-end', 15 * S)];

test('a task with forced layout holding a nested style recalc, and lifecycle work after it', () => {
  const events = [
    ...completionMarks,
    X('RunTask', 11 * S, 600_000),
    X('FunctionCall', 11 * S + 100, 400_000, {
      data: { functionName: 'onRead', url: ASSET, lineNumber: 3, columnNumber: 4 },
    }),
    X('Layout', 11.1 * S, 200_000, {
      beginData: {
        stackTrace: [frame('readThen', ASSET)],
        dirtyObjects: 500,
        totalObjects: 9000,
        partialLayout: false,
      },
      endData: { layoutRoots: [{ nodeId: 42, nodeName: "DIV id='secret' class='x'" }] },
    }),
    X('UpdateLayoutTree', 11.15 * S, 50_000, { elementCount: 300 }),
    X('UpdateLayoutTree', 11.45 * S, 30_000, { elementCount: 20 }),
    X('Layout', 11.48 * S, 70_000, {
      beginData: { dirtyObjects: 10, totalObjects: 9000 },
      endData: { layoutRoots: [{ nodeId: 7, nodeName: 'ARTICLE' }] },
    }),
    X('RunTask', 12 * S, 100_000),
  ];
  const w = analyzeSegment(events, 'completion').windows[0];
  assert.equal(w.name, 'completion');
  assert.deepEqual(w.counts, { 200: 1, 500: 1, 1000: 0, 2000: 0 });
  const t = w.tasks[0];
  assert.equal(t.startMs, 1000); // after in-progress-gone, the window's key mark
  assert.equal(t.durMs, 600);
  assert.equal(t.styleLayoutMs, 300); // nesting counted once
  assert.equal(t.forcedMs, 200);
  assert.equal(t.lifecycleMs, 100);
  assert.deepEqual(t.layout, {
    count: 2,
    exclMs: 220,
    dirtyObjects: 510,
    totalObjects: 9000,
    partial: 0,
  });
  assert.deepEqual(t.style, { count: 2, exclMs: 80, elementCount: 320 });
  assert.deepEqual(t.forcedStacks, [
    { stack: 'readThen@chatgpt:617936-3f9a1b2c.js:1:2', ms: 200, count: 1 },
  ]);
  assert.deepEqual(t.callback, {
    event: 'FunctionCall',
    fn: 'onRead',
    src: 'chatgpt:617936-3f9a1b2c.js',
    type: null,
    forcedMs: 200,
  });
  assert.deepEqual(t.roots, [
    { nodeId: 42, node: 'DIV', ms: 200, count: 1 },
    { nodeId: 7, node: 'ARTICLE', ms: 70, count: 1 },
  ]);
  assert.equal(w.totalForcedMs, 200);
  assert.equal(w.totalTaskMs, 700);
});

test('a layout with no stack is forced inside a JS callback and lifecycle outside one', () => {
  const events = [
    ...completionMarks,
    X('RunTask', 11 * S, 300_000),
    X('EventDispatch', 11 * S + 10, 100_000, { data: { type: 'message' } }),
    X('Layout', 11 * S + 20, 80_000),
    X('Layout', 11.2 * S, 50_000, { beginData: { stackTrace: [] } }),
  ];
  const t = analyzeSegment(events, 'completion').windows[0].tasks[0];
  assert.equal(t.forcedMs, 80);
  assert.equal(t.lifecycleMs, 50);
  assert.deepEqual(t.callback, {
    event: 'EventDispatch',
    fn: null,
    src: null,
    type: 'message',
    forcedMs: 80,
  });
  assert.deepEqual(t.forcedStacks, [
    { stack: '(no stack) in EventDispatch message', ms: 80, count: 1 },
  ]);
});

test('CPU samples from two profiles that reuse node ids are kept apart and classed by source', () => {
  const P = (id, startTime) => ({
    name: 'Profile',
    ph: 'P',
    id,
    pid: 1,
    tid: 1,
    ts: startTime,
    args: { data: { startTime } },
  });
  // Chunks come from the sampler thread (tid 9), not the profiled main thread.
  const C = (id, nodes, samples, timeDeltas) => ({
    name: 'ProfileChunk',
    ph: 'P',
    id,
    pid: 1,
    tid: 9,
    ts: 0,
    args: { data: { cpuProfile: { nodes, samples }, timeDeltas } },
  });
  const node = (id, parent, functionName, url = '') => ({
    id,
    parent,
    callFrame: { functionName, url, scriptId: url ? 5 : 0, lineNumber: 1, columnNumber: 1 },
  });
  const events = [
    ...completionMarks,
    X('RunTask', 11 * S, 300_000),
    P('0x1', 11 * S),
    C(
      '0x1',
      [
        node(1, undefined, '(root)'),
        node(2, 1, 'burn', `${EXT}/stream/offscreen.js`),
        node(3, 2, 'readThen', ASSET),
      ],
      [2, 2, 3],
      [0, 1000, 1000],
    ),
    P('0x2', 12 * S),
    C('0x2', [node(1, undefined, '(root)'), node(2, 1, '(garbage collector)')], [2, 2], [0, 500]),
  ];
  const w = analyzeSegment(events, 'completion').windows[0];
  assert.deepEqual(w.profile.selfMs, { butter: 2, chatgpt: 1, gc: 1 });
  assert.equal(w.profile.samples, 5);
  assert.equal(w.profile.butterInclusiveMs, 3);
  assert.deepEqual(w.profile.butterByFile, { 'butter:stream/offscreen.js': 2 });
  assert.deepEqual(w.profile.butterFns, [{ fn: 'burn@butter:stream/offscreen.js', ms: 2 }]);
  assert.deepEqual(w.tasks[0].profile, {
    samples: 3,
    selfMs: { butter: 2, chatgpt: 1 },
    butterInclusiveMs: 3,
    butterFns: [{ fn: 'burn@butter:stream/offscreen.js', ms: 2 }],
  });
});

test('a reload segment splits at fixture-ready, across a new document in a new renderer process', () => {
  const nd = { offsetMs: 5000, nav: 'N2' };
  const events = [
    mark('reload-start', 2 * S),
    X('RunTask', 2.5 * S, 300_000),
    { ...mark('fixture-ready', 6 * S, nd), pid: 2, tid: 2 },
    X('RunTask', 5 * S, 800_000, {}, { pid: 2, tid: 2 }),
    X('RunTask', 7 * S, 1_200_000, {}, { pid: 2, tid: 2 }),
    { ...mark('reload-settle', 18 * S, nd), pid: 2, tid: 2 },
  ];
  const r = analyzeSegment(events, 'reload');
  assert.deepEqual(r.threads.sort(), ['1:1', '2:2']);
  const [nav, ready] = r.windows;
  assert.equal(nav.name, 'reload-nav');
  assert.deepEqual(
    nav.tasks.map((t) => [t.startMs, t.durMs]),
    [
      [3000, 800],
      [500, 300],
    ],
  );
  assert.equal(ready.name, 'reload-ready');
  assert.deepEqual(
    ready.tasks.map((t) => [t.startMs, t.durMs]),
    [[1000, 1200]],
  );
  assert.deepEqual(ready.counts, { 200: 1, 500: 1, 1000: 1, 2000: 0 });
  // Each document's marks share one offset between the trace clock and its page clock.
  assert.deepEqual(r.clock, [
    { nav: 'N1', offsetMs: 1000, spreadMs: 0, marks: 1 },
    { nav: 'N2', offsetMs: 5000, spreadMs: 0, marks: 2 },
  ]);
});

test('a mark made before the trace started is placed from its re-emitted lf:ref copy', () => {
  const ref = mark('ref:enter', 9 * S, { detail: { t: 3000 } }); // the page clock read 8000 at 9 s
  const m = analyzeSegment([ref, ...completionMarks], 'completion').marks;
  assert.deepEqual(m.enter, { pageMs: 3000, ts: 4 * S, nav: 'N1', ref: true });
});

test('the nodes to resolve are the layout roots and invalidated nodes of the three longest tasks', () => {
  const task = (at, ms, rootId, invalId) => [
    X('RunTask', at, ms * 1000),
    X('Layout', at + 10, 5000, { endData: { layoutRoots: [{ nodeId: rootId, nodeName: 'DIV' }] } }),
    {
      name: 'StyleRecalcInvalidationTracking',
      ph: 'I',
      ts: at + 20,
      pid: 1,
      tid: 1,
      args: {
        data: {
          nodeId: invalId,
          nodeName: 'P',
          reason: 'Inline CSS style declaration was mutated',
        },
      },
    },
  ];
  const events = [
    ...completionMarks,
    ...task(11 * S, 300, 1, 2),
    ...task(12 * S, 900, 3, 1),
    ...task(13 * S, 600, 5, 6),
    ...task(14 * S, 100, 7, 8),
  ];
  assert.deepEqual(
    nodeTargets(analyzeSegment(events, 'completion')),
    [
      { nodeId: 3, kind: 'root', node: 'DIV' },
      { nodeId: 1, kind: 'invalidated', node: 'P' },
      { nodeId: 5, kind: 'root', node: 'DIV' },
      { nodeId: 6, kind: 'invalidated', node: 'P' },
      { nodeId: 1, kind: 'root', node: 'DIV' },
      { nodeId: 2, kind: 'invalidated', node: 'P' },
    ].filter((x, i, a) => a.findIndex((y) => y.nodeId === x.nodeId) === i),
  );
});

test('a task cut by the end of the trace is kept and flagged as clipped', () => {
  // The trace's last event is the completion-end mark at 15 s: the open task ends there.
  const events = [
    ...completionMarks,
    X('RunTask', 11 * S, 50_000),
    { name: 'RunTask', ph: 'B', ts: 14.5 * S, pid: 1, tid: 1, args: {} },
    X('Layout', 14.6 * S, 100_000),
  ];
  const w = analyzeSegment(events, 'completion').windows[0];
  const t = w.tasks.find((x) => x.clipped);
  assert.equal(t.durMs, 500);
  assert.equal(t.lifecycleMs, 100);
  assert.equal(w.tasks.filter((x) => !x.clipped).length, 1);
});

test('URLs reduce to their source class and never keep a host, query or UUID', () => {
  assert.equal(reduceUrl(`${EXT}/stream/offscreen.js?v=1`), 'butter:stream/offscreen.js');
  assert.equal(
    reduceUrl('https://cdn.oaistatic.com/assets/617936-3f9a1b2c.js'),
    'chatgpt:617936-3f9a1b2c.js',
  );
  assert.equal(reduceUrl(`https://chatgpt.com/c/${UUID}`), 'chatgpt:(document)');
  assert.equal(reduceUrl('https://private.example.org/acct/x.js'), 'other');
  assert.equal(reduceUrl('__playwright_evaluation_script__'), 'harness');
  assert.equal(reduceUrl(''), '');
});

test('a planted private URL, UUID and node id string never reach the segment model', () => {
  const PRIV = `https://private.example.org/u/${UUID}/app.js`;
  const events = [
    ...completionMarks,
    X('RunTask', 11 * S, 300_000),
    X('FunctionCall', 11 * S + 1, 200_000, {
      data: { functionName: `on_${UUID}`, url: `https://chatgpt.com/c/${UUID}?x=1` },
    }),
    X('Layout', 11 * S + 2, 100_000, {
      beginData: {
        stackTrace: [frame(`f ${UUID}`, PRIV), frame('g', `${EXT}/a/${UUID}.js?q=${UUID}`)],
      },
      endData: {
        layoutRoots: [
          { nodeId: 9, nodeName: `DIV id='${UUID}' class='acct-a1b2c3d4e5f6a7b8c9d0'` },
        ],
      },
    }),
    {
      name: 'LayoutInvalidationTracking',
      ph: 'I',
      ts: 11 * S + 3,
      pid: 1,
      tid: 1,
      args: { data: { nodeId: 9, nodeName: `P id='${UUID}'`, reason: `Style changed ${PRIV}` } },
    },
  ];
  const text = JSON.stringify(analyzeSegment(events, 'completion').windows);
  assert.equal(text.includes('private.example'), false);
  assert.equal(text.includes(UUID), false);
  assert.deepEqual(sanitizedProblems(text), []);
  assert.match(text, /f <id>@other:1:2 < g@butter:a\/<id>\.js:1:2/);
});

test('the sanitizer flags URLs, extension origins, UUIDs and long id-like tokens', () => {
  assert.deepEqual(
    sanitizedProblems('{"fn":"ReadableStreamDefaultReader","src":"chatgpt:617936.3f9a1b2c.js"}'),
    [],
  );
  assert.equal(sanitizedProblems('see https://x.org').length, 1);
  assert.equal(sanitizedProblems(`${EXT}/a.js`).length > 0, true);
  assert.equal(sanitizedProblems(`id ${UUID}`).length, 1);
  assert.equal(sanitizedProblems('token aB3dE5gH7jK9mN1pQ3sT5').length, 1);
});

test('a window belongs to the tasks that start in it or lie mostly in it, and runs to the trace edge when its end mark is lost', () => {
  const start = mark('sweep-up-start', 10 * S);
  // Ends 0.2 ms into the window: not the window's.
  const before = [X('RunTask', 8 * S, 2 * S + 200), start, X('RunTask', 14 * S, 500_000)];
  const w = analyzeSegment(before, 'sweep-up').windows[0];
  assert.equal(w.truncated, true);
  assert.deepEqual(
    w.tasks.map((t) => t.durMs),
    [500],
  );
  // Starts 0.1 s before the window and runs 3 s: mostly inside, so it counts.
  const across = [X('RunTask', 9.9 * S, 3 * S), start, mark('sweep-up-end', 20 * S)];
  const whole = analyzeSegment(across, 'sweep-up').windows[0];
  assert.equal(whole.truncated, false);
  assert.deepEqual(
    whole.tasks.map((t) => t.durMs),
    [3000],
  );
  const noStart = [X('RunTask', 1 * S, 1000), mark('sweep-up-end', 2 * S)];
  assert.deepEqual(analyzeSegment(noStart, 'sweep-up').windows[0].missing, ['sweep-up-start']);
});

test('the profiler start stall is listed apart and never scored; an inline script reduces to (document)', () => {
  const events = [
    ...completionMarks,
    X('RunTask', 10.5 * S, 3 * S),
    X('V8.InvokeApiInterruptCallbacks', 10.6 * S, 2.8 * S, {}, { cat: 'v8' }),
    X('RunTask', 14 * S, 400_000),
  ];
  const w = analyzeSegment(events, 'completion').windows[0];
  assert.deepEqual(w.tracerStart, [{ startMs: 500, durMs: 3000 }]);
  assert.deepEqual(
    w.tasks.map((t) => t.durMs),
    [400],
  );
  assert.equal(w.counts[2000], 0);
  assert.equal(reduceUrl(`https://chatgpt.com/g/g-p-abc/c/${UUID}`), 'chatgpt:(document)');
});

test('the traced lead before the completion window is its own window, stream-late', () => {
  const events = [
    X('RunTask', 1 * S, 900_000), // 39 s before in-progress-gone: the lead
    X('RunTask', 33 * S, 700_000), // 7 s before: the completion window
    mark('in-progress-gone', 40 * S),
    mark('completion-end', 45 * S),
  ];
  const [completion, late] = analyzeSegment(events, 'completion').windows;
  assert.deepEqual(
    [completion.name, completion.fromMs, completion.tasks[0].durMs],
    ['completion', -8000, 700],
  );
  assert.deepEqual([late.name, late.toMs, late.tasks[0].durMs], ['stream-late', -8000, 900]);
});

test('a task that crosses two adjacent windows counts for one of them: the one that holds its middle', () => {
  const events = [
    X('RunTask', 1 * S, 100_000), // the trace starts 39 s before in-progress-gone
    // Starts 8150 ms before in-progress-gone (in stream-late), lies mostly in completion.
    X('RunTask', 31.85 * S, 331_000),
    X('Layout', 31.9 * S, 200_000, { beginData: { stackTrace: [frame('read', ASSET)] } }),
    mark('in-progress-gone', 40 * S),
    mark('completion-end', 45 * S),
  ];
  const [completion, late] = analyzeSegment(events, 'completion').windows;
  assert.deepEqual(
    completion.tasks.map((t) => t.durMs),
    [331],
  );
  assert.deepEqual(
    late.tasks.map((t) => t.durMs),
    [100],
  );
  assert.equal(late.totalForcedMs, 0);
});

test('a window ends at its tail after the key mark, also when the page made its end mark late', () => {
  const reload = [
    mark('reload-start', 1 * S),
    mark('fixture-ready', 5 * S, { nav: 'N2' }),
    X('RunTask', 7 * S, 3 * S),
    X('RunTask', 17.1 * S, 700_000), // 12.1 s after ready: past the 12 s tail
    mark('reload-settle', 17.8 * S, { nav: 'N2' }), // the 12 s timer ran 0.8 s late
  ];
  const ready = analyzeSegment(reload, 'reload').windows.find((w) => w.name === 'reload-ready');
  assert.equal(ready.toMs, 12000);
  assert.deepEqual(
    ready.tasks.map((t) => t.durMs),
    [3000],
  );
  const wide = analyzeSegment(reload, 'reload', { tails: { reload: 20000 } }).windows.find(
    (w) => w.name === 'reload-ready',
  );
  assert.equal(wide.toMs, 12800); // never past the end mark
  assert.equal(wide.tasks.length, 2);
  const completion = [
    mark('in-progress-gone', 10 * S),
    X('RunTask', 15.2 * S, 600_000),
    mark('completion-end', 15.9 * S),
  ];
  const w = analyzeSegment(completion, 'completion').windows[0];
  assert.equal(w.toMs, 5000);
  assert.equal(w.tasks.length, 0);
});

test('an error line for the log keeps no call log, header, URL or id', () => {
  const e = new Error(
    `apiRequestContext.get: connect ECONNREFUSED 127.0.0.1:9\nCall log:\n  - → GET https://chatgpt.com/backend-api/conversation/${UUID}\n  - Authorization: Bearer TOKENSECRET456\n  - cookie: sess=COOKIESECRET123`,
  );
  const line = errorLine(e);
  assert.equal(line, 'apiRequestContext.get: connect ECONNREFUSED 127.0.0.1:9');
  assert.equal(
    errorLine(new Error(`goto https://chatgpt.com/c/${UUID} Bearer abc.def-123`)),
    'goto chatgpt:(document) Bearer <redacted>',
  );
});

test("the sampler's blocking total leaves out the frame of the tracer's start", () => {
  const row = (s, d) => ({ s, d, b: d - 50, script: d, frameCb: 0, render: 0, scripts: [] });
  const sampler = {
    layout: false,
    frames: [],
    longestGapMs: 0,
    loaf: [row(1000, 3050), row(9000, 850), row(20000, 250)],
  };
  const traced = samplerSummary(sampler, 30000, 900); // the trace began at 900 ms
  assert.equal(traced.loafBlockingMs, 1000);
  assert.equal(traced.tracerStartBlockingMs, 3000);
  assert.equal(traced.longestScoredMs, 850);
  assert.equal(samplerSummary(sampler, 30000, null).loafBlockingMs, 4000); // untraced: nothing to leave out
});
