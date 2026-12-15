// Node-side helpers of stream-replay-live.mjs (lab/harness/stream-*.mjs), with fake clocks, a fake
// CDP session and a fake page: no browser.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { tailWindow } from '../lab/harness/stream-laf-report.mjs';
import { traceWindow, TRACE_CATS } from '../lab/harness/stream-run-opts.mjs';
import { fontRows, isStreamDrop, u2DelayMs } from '../lab/harness/stream-ux-probe.mjs';

// A clock that only moves when the code under test pauses (and 5 ms per tick, as a page call would).
function fakeClock() {
  let t = 0;
  const ticks = [];
  const snaps = [];
  return {
    ticks,
    snaps,
    now: () => t,
    pause: async (ms) => {
      t += ms;
    },
    tick: async (el, since) => {
      ticks.push([el, since]);
      t += 5;
    },
    snap: async () => {
      snaps.push(t);
      return { at: t };
    },
  };
}

test('tailWindow: the after snapshot is taken once, 3 s past completion, while the tail keeps ticking to 5 s', async () => {
  const c = fakeClock();
  const after = await tailWindow(c.tick, c.snap, -1000, 5000, c);
  assert.equal(c.snaps.length, 1);
  assert.ok(c.snaps[0] >= 3000 && c.snaps[0] < 3200, `snap at ${c.snaps[0]}`);
  assert.deepEqual(after, { at: c.snaps[0] });
  const later = c.ticks.filter(([, since]) => since > c.snaps[0]);
  assert.ok(later.length >= 5, `${later.length} ticks after the snapshot`);
  assert.ok(c.ticks.at(-1)[1] < 5000 && c.ticks.at(-1)[1] >= 4600);
  assert.equal(c.ticks[0][0] - c.ticks[0][1], 1000, 'el counts from t0');
});

test('tailWindow: after a 1 s tail the snapshot still waits for 3 s', async () => {
  const c = fakeClock();
  await tailWindow(c.tick, c.snap, 0, 1000, c);
  assert.deepEqual(c.snaps, [3000]);
  assert.ok(c.ticks.every(([, since]) => since < 1000));
});

test('isStreamDrop: a fall of more than a viewport counts until the UX probe writes scrollTop', () => {
  const s = { y: 1000, vh: 800 };
  assert.equal(isStreamDrop(9000, s), true);
  assert.equal(isStreamDrop(9000, s, 0), true);
  assert.equal(isStreamDrop(1500, s, 0), false);
  assert.equal(isStreamDrop(null, s, 0), false);
  assert.equal(isStreamDrop(9000, null, 0), false);
  assert.equal(isStreamDrop(9000, s, 1), false);
});

test('u2DelayMs: 2000 by default, U2_DELAY when it is a whole number of ms within the sampling window', () => {
  assert.equal(u2DelayMs({}), 2000);
  assert.equal(u2DelayMs({ U2_DELAY: '' }), 2000);
  assert.equal(u2DelayMs({ U2_DELAY: '6000' }), 6000);
  assert.equal(u2DelayMs({ U2_DELAY: '0' }), 0);
  for (const bad of ['abc', '-1', '1.5', '15000'])
    assert.throws(() => u2DelayMs({ U2_DELAY: bad }), /U2_DELAY/);
});

test('fontRows: font loads on the clock from completion, file names only, files in start order', () => {
  const r = fontRows(
    [[1500.04, ['KaTeX_Main']]],
    [
      {
        name: 'https://cdn.example/a/KaTeX_Size1.woff2?v=2',
        startTime: 1400,
        responseEnd: 1450.06,
      },
      { name: 'https://cdn.example/b/KaTeX_Main.woff2', startTime: 1200, responseEnd: 1300 },
    ],
    1000,
  );
  assert.deepEqual(r.done, [{ rt: 500, families: ['KaTeX_Main'] }]);
  assert.deepEqual(r.files, [
    { start: 200, end: 300, file: 'KaTeX_Main.woff2' },
    { start: 400, end: 450.1, file: 'KaTeX_Size1.woff2' },
  ]);
});

test('traceWindow: the closing tick creates the trace file in a directory that does not exist yet', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trace-'));
  const file = path.join(dir, 'new', 'run.trace.json');
  const cdp = new EventEmitter();
  cdp.send = async (method) => {
    if (method === 'Tracing.start')
      cdp.emit('Tracing.dataCollected', { value: [{ name: 'a' }, { name: 'b' }] });
    if (method === 'Tracing.end') setImmediate(() => cdp.emit('Tracing.tracingComplete'));
    if (method === 'Runtime.evaluate') return { result: { value: 123 } };
    return {};
  };
  const tw = traceWindow(cdp, 10000, 10000, file);
  await tw.tick(5000);
  await tw.tick(15000);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), {
    traceEvents: [{ name: 'a' }, { name: 'b' }],
  });
  assert.deepEqual(await tw.finish(), { started: true, events: 2, pageStart: 123, file });
  fs.rmSync(dir, { recursive: true, force: true });
});

test('traceWindow: extra categories are traced on top of the default ones', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trace-'));
  const cdp = new EventEmitter();
  let cats = null;
  cdp.send = async (method, params) => {
    if (method === 'Tracing.start') cats = params.traceConfig.includedCategories;
    if (method === 'Tracing.end') setImmediate(() => cdp.emit('Tracing.tracingComplete'));
    if (method === 'Runtime.evaluate') return { result: { value: 1 } };
    return {};
  };
  const tw = traceWindow(cdp, 10000, 2000, path.join(dir, 'run.trace.json'), ['x.extra']);
  await tw.tick(8999);
  assert.equal(cats, null);
  await tw.tick(9000);
  assert.deepEqual(cats, [...TRACE_CATS, 'x.extra']);
  await tw.finish();
  fs.rmSync(dir, { recursive: true, force: true });
});
