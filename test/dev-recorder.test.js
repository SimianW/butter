// The dev build's activity recorder (dev/recorder.js): its time, count and byte caps, the
// snapshot's shape, the privacy filter that drops text, ids and URLs, and file naming. Unit seam,
// pure functions.
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createRecorder,
  fileName,
  downloadPath,
  serialize,
} = require('../extension/dev/recorder.js');

const meta = (now, extra = {}) => ({
  now,
  date: new Date(2026, 10, 8, 21, 14, 3),
  bug: 1,
  round: 1,
  version: '0.1.0-alpha.15+dev.1',
  trigger: 'shortcut',
  sources: {},
  ...extra,
});

test('events older than the 30 s window are not in the snapshot', () => {
  const rec = createRecorder();
  rec.record('rail-jump', { jump: 1, path: 'glide' }, 1_000);
  rec.record('rail-try', { jump: 1, try: 1 }, 20_000);
  rec.record('rail-end', { jump: 1, outcome: 'landed' }, 40_000);
  const snap = rec.snapshot(meta(50_000));
  assert.deepEqual(
    snap.events.map((e) => e.type),
    ['rail-try', 'rail-end'],
  );
});

test('the count cap holds under a flood and keeps the newest events', () => {
  const rec = createRecorder({ maxEvents: 2_000 });
  for (let i = 0; i < 10_000; i++) rec.record('rail-try', { jump: i }, 1_000 + i);
  const snap = rec.snapshot(meta(11_000));
  assert.equal(snap.events.length, 2_000);
  assert.equal(snap.events[0].jump, 8_000);
  assert.equal(snap.events.at(-1).jump, 9_999);
});

test('the byte cap holds under a flood and keeps the newest events', () => {
  const rec = createRecorder({ maxEvents: 100_000, maxBytes: 10_000 });
  for (let i = 0; i < 10_000; i++)
    rec.record('rail-try', { jump: i, try: 3, estimate: 120, live: true, frames: 14 }, 1_000 + i);
  const snap = rec.snapshot(meta(11_000));
  assert.ok(JSON.stringify(snap.events).length <= 10_000);
  assert.ok(snap.events.length > 50, `kept ${snap.events.length}`);
  assert.equal(snap.events.at(-1).jump, 9_999);
});

test('snapshot events come oldest first with t in ms relative to the save', () => {
  const rec = createRecorder();
  rec.record('rail-jump', { jump: 2, path: 'trip' }, 10_000.4);
  rec.record('rail-try', { jump: 2, try: 1 }, 10_250.6);
  rec.record('rail-end', { jump: 2, outcome: 'landed', expired: false }, 12_000);
  const snap = rec.snapshot(meta(13_500));
  assert.deepEqual(snap.events, [
    { type: 'rail-jump', t: -3500, jump: 2, path: 'trip' },
    { type: 'rail-try', t: -3249, jump: 2, try: 1 },
    { type: 'rail-end', t: -1500, jump: 2, outcome: 'landed', expired: false },
  ]);
});

test('the snapshot carries the #32 top-level fields', () => {
  const rec = createRecorder();
  const date = new Date(Date.UTC(2026, 10, 8, 13, 14, 3, 250));
  const snap = rec.snapshot(
    meta(5_000, {
      date,
      bug: 4,
      round: 2,
      sources: { settings: () => ({ enabled: true }) },
    }),
  );
  assert.equal(snap.kind, 'butter-diag');
  assert.equal(snap.formatVersion, 1);
  assert.equal(snap.bug, 4);
  assert.equal(snap.round, 2);
  assert.equal(snap.savedAt, '2026-11-08T13:14:03.250Z');
  assert.equal(snap.version, '0.1.0-alpha.15+dev.1');
  assert.equal(snap.trigger, 'shortcut');
  assert.deepEqual(snap.settings, { enabled: true });
  assert.deepEqual(snap.events, []);
  assert.equal(snap.redacted, 0);
  assert.deepEqual(Object.keys(snap).slice(0, 8), [
    'kind',
    'formatVersion',
    'bug',
    'round',
    'savedAt',
    'version',
    'trigger',
    'settings',
  ]);
});

test('a source that throws becomes unavailable and the rest of the snapshot still saves', () => {
  const rec = createRecorder();
  rec.record('rail-end', { jump: 1, outcome: 'landed' }, 900);
  const snap = rec.snapshot(
    meta(1_000, {
      sources: {
        settings: () => {
          throw new Error('storage gone: https://chatgpt.com/c/secret');
        },
        failures: () => ({ streaming: { throttle: true } }),
        rail: {
          state: () => {
            throw new TypeError('x');
          },
        },
      },
    }),
  );
  assert.deepEqual(snap.settings, { unavailable: 'error' });
  assert.deepEqual(snap.rail, { state: { unavailable: 'error' } });
  assert.deepEqual(snap.failures, { streaming: { throttle: true } });
  assert.equal(snap.events.length, 1);
  assert.doesNotMatch(JSON.stringify(snap), /secret|storage gone/);
});

test('the privacy filter drops text, ID-shaped strings and URLs and counts them in redacted', () => {
  const rec = createRecorder();
  const text = 'What is the integral of x squared?',
    id = '6a1f0c2e-8b7d-4c3e-9f10-2d4b6a8c0e12',
    url = 'https://chatgpt.com/c/6a1f0c2e-8b7d-4c3e-9f10-2d4b6a8c0e12';
  rec.record('rail-cancel', { jump: 1, cause: text }, 900);
  rec.record('rail-end', { jump: 1, outcome: id }, 950);
  const snap = rec.snapshot(
    meta(1_000, {
      sources: {
        settings: () => ({ enabled: true, lang: 'zh', note: 'hello' }),
        rail: {
          order: () => ({ questions: 2, missing: [url, 1] }),
        },
      },
    }),
  );
  const json = JSON.stringify(snap);
  for (const planted of [text, id, url]) assert.ok(!json.includes(planted), planted);
  assert.deepEqual(snap.events, [
    { type: 'rail-cancel', t: -100, jump: 1 },
    { type: 'rail-end', t: -50, jump: 1 },
  ]);
  assert.deepEqual(snap.settings, { enabled: true, lang: 'zh' });
  assert.deepEqual(snap.rail.order, { questions: 2, missing: [1] });
  // cause text, outcome id, settings.note (unknown key), the url in missing.
  assert.equal(snap.redacted, 4);
});

test('the privacy filter keeps only allowed value types and drops unknown keys', () => {
  const rec = createRecorder();
  rec.record(
    'rail-try',
    { jump: 1, live: false, waitMs: null, frames: 'fourteen', secretKey: 1 },
    0,
  );
  rec.record('mystery', { jump: 1 }, 0);
  rec.record('rail-cancel', { type: 'rail-end', t: 5, cause: 'wheel' }, 0);
  const snap = rec.snapshot(meta(0));
  assert.deepEqual(snap.events, [
    { t: 0, type: 'rail-try', jump: 1, live: false, waitMs: null },
    { t: 0, type: 'rail-cancel', cause: 'wheel' },
  ]);
  // frames is a string outside the codes, secretKey is unknown, the event type is unknown, and a
  // caller's own type and t fields are not fields.
  assert.equal(snap.redacted, 5);
});

test('file names carry the bug number and local time; the path carries the round', () => {
  // new Date(y, m, d, h, min, s) is local time, as the names are.
  const at = new Date(2026, 10, 8, 21, 14, 3);
  assert.equal(fileName(4, at), 'bug-04_21-14-03.json');
  assert.equal(fileName(1, new Date(2026, 0, 1, 7, 5, 9)), 'bug-01_07-05-09.json');
  assert.equal(fileName(12, new Date(2026, 0, 1, 0, 0, 0)), 'bug-12_00-00-00.json');
  assert.equal(fileName(100, at), 'bug-100_21-14-03.json');
  assert.equal(downloadPath(1, 2, at), 'butter-diag/round-1/bug-02_21-14-03.json');
  assert.equal(downloadPath(13, 4, at), 'butter-diag/round-13/bug-04_21-14-03.json');
});

test('a version or trigger outside the expected shapes is not copied into the snapshot', () => {
  const rec = createRecorder();
  const good = rec.snapshot(meta(0, { version: '0.1.0-alpha.15+dev.3', trigger: 'button' }));
  assert.equal(good.version, '0.1.0-alpha.15+dev.3');
  assert.equal(good.trigger, 'button');
  assert.equal(rec.snapshot(meta(0, { version: '0.1.0' })).version, '0.1.0');
  const bad = rec.snapshot(meta(0, { version: 'see https://x.test', trigger: 'typed text' }));
  assert.equal(bad.version, null);
  assert.equal(bad.trigger, null);
  assert.equal(bad.redacted, 2);
});

test('a serialized snapshot parses back to itself and puts each event on its own line', () => {
  const rec = createRecorder();
  rec.record('rail-jump', { jump: 1, path: 'glide' }, 100);
  rec.record('rail-end', { jump: 1, tries: 1 }, 200);
  const snap = rec.snapshot(meta(1_000, { sources: { settings: () => ({ enabled: true }) } }));
  const text = serialize(snap);
  assert.deepEqual(JSON.parse(text), snap);
  const lines = text.split('\n');
  assert.ok(lines.includes('    {"t":-900,"type":"rail-jump","jump":1,"path":"glide"},'), text);
  assert.ok(lines.includes('    {"t":-800,"type":"rail-end","jump":1,"tries":1}'), text);
  assert.ok(lines.includes('  "kind": "butter-diag",'), text);
  assert.deepEqual(JSON.parse(serialize(rec.snapshot(meta(99_000)))).events, []);
});

test('turns is a group: each part is read alone and fails alone', () => {
  const rec = createRecorder();
  const snap = rec.snapshot(
    meta(1_000, {
      sources: {
        turns: {
          order: () => {
            throw new Error('order gone');
          },
          math: () => [{ index: 0, formulas: 3, withoutKatex: 1 }],
        },
      },
    }),
  );
  assert.deepEqual(snap.turns, {
    order: { unavailable: 'error' },
    math: [{ index: 0, formulas: 3, withoutKatex: 1 }],
  });
  assert.equal(snap.redacted, 0);
});

test('text, IDs and URLs planted in turns are dropped and counted', () => {
  const rec = createRecorder();
  const text = 'Prove that the sum of two odd numbers is even',
    tex = '\\int_0^1 x^2 \\, dx',
    id = '6a1f0c2e-8b7d-4c3e-9f10-2d4b6a8c0e12',
    url = 'https://chatgpt.com/c/6a1f0c2e-8b7d-4c3e-9f10-2d4b6a8c0e12';
  const snap = rec.snapshot(
    meta(1_000, {
      sources: {
        turns: {
          order: () => ({ count: 1, idsReason: id, mounted: url }),
          math: () => [{ index: 0, formulas: 1, other: text, source: tex }],
        },
      },
    }),
  );
  const json = JSON.stringify(snap);
  for (const planted of [text, tex, id, url, 'chatgpt.com'])
    assert.ok(!json.includes(planted), planted);
  assert.deepEqual(snap.turns.order, { count: 1 });
  assert.deepEqual(snap.turns.math, [{ index: 0, formulas: 1 }]);
  // idsReason id, mounted url, math other text, math source.
  assert.equal(snap.redacted, 4);
});

test('the whole file stays under its cap: oldest events go first, then the largest part', () => {
  const rows = (n) => Array.from({ length: n }, (_, index) => ({ index, formulas: 26 }));
  const rec = createRecorder({ maxFileBytes: 20_000 });
  for (let i = 0; i < 400; i++)
    rec.record('rail-try', { jump: i, try: 3, estimate: 120 }, 1_000 + i);
  // Small enough with fewer events: only old events are dropped.
  let snap = rec.snapshot(meta(2_000, { sources: { turns: { order: () => ({ count: 3 }) } } }));
  let text = serialize(snap);
  assert.ok(text.length <= 20_000, `${text.length} bytes`);
  assert.ok(snap.eventsDropped > 0 && snap.events.length > 0);
  assert.equal(snap.events.at(-1).jump, 399);
  assert.equal(snap.events.length + snap.eventsDropped, 400);
  assert.deepEqual(snap.turns.order, { count: 3 });
  // A source part larger than the cap on its own: all events go, then that part.
  snap = rec.snapshot(
    meta(2_000, {
      sources: {
        turns: { order: () => ({ count: 3 }), math: () => rows(2_000) },
      },
    }),
  );
  text = serialize(snap);
  assert.ok(text.length <= 20_000, `${text.length} bytes`);
  assert.deepEqual(snap.turns.math, { unavailable: 'too-large' });
  assert.deepEqual(snap.turns.order, { count: 3 });
  assert.ok(snap.events.length > 0, 'events come back once the large part is gone');
});

test('a snapshot under the file cap has no eventsDropped field', () => {
  const rec = createRecorder();
  rec.record('rail-end', { jump: 1 }, 0);
  assert.equal('eventsDropped' in rec.snapshot(meta(0)), false);
});

test('serialized turns put each math row on its own line', () => {
  const rec = createRecorder();
  const snap = rec.snapshot(
    meta(0, {
      sources: {
        turns: {
          math: () => [
            { index: 0, formulas: 2 },
            { index: 1, formulas: 0 },
          ],
        },
      },
    }),
  );
  const text = serialize(snap);
  assert.deepEqual(JSON.parse(text), snap);
  const lines = text.split('\n');
  assert.ok(lines.includes('      {"index":0,"formulas":2},'), text);
  assert.ok(lines.includes('      {"index":1,"formulas":0}'), text);
});

test('the rail trace events are kept, and a key or string off the allowlist is dropped', () => {
  const rec = createRecorder();
  const events = [
    [
      'rail-jump',
      { jump: 3, target: 7, activeBefore: 2, path: 'takeover', direction: 'up', leave: true },
    ],
    ['rail-try', { jump: 3, try: 1, estimate: 900, written: 836, scrollTopRead: 836 }],
    ['rail-wait', { jump: 3, wait: 'math', durationMs: 40, live: true, pending: false }],
    ['rail-cancel', { jump: 3, cause: 'scrollbar' }],
    ['rail-end', { jump: 3, outcome: 'never-mounted', tries: 8, targetTop: null }],
  ];
  for (const [type, fields] of events) rec.record(type, fields, 1_000);
  // A question's text, a turn key and an unknown code are dropped, each with its key.
  rec.record('rail-end', { jump: 4, outcome: 'gone', turnKey: 'q1', question: 'Why?' }, 1_000);
  rec.record('rail-try', { jump: 4, path: 'https://chatgpt.com/c/1' }, 1_000);
  const snap = rec.snapshot(meta(2_000));
  assert.deepEqual(
    snap.events.map(({ t: _t, ...e }) => e),
    [
      ...events.map(([type, fields]) => ({ type, ...fields })),
      { type: 'rail-end', jump: 4 },
      { type: 'rail-try', jump: 4 },
    ],
  );
  assert.equal(snap.redacted, 4);
});

test("a readiness wait's lost field is kept in the bug file", () => {
  const rec = createRecorder();
  const fields = { jump: 3, wait: 'steady', durationMs: 400, live: true, lost: true };
  rec.record('rail-wait', fields, 1_000);
  const snap = rec.snapshot(meta(2_000));
  assert.deepEqual(
    snap.events.map(({ t: _t, ...e }) => e),
    [{ type: 'rail-wait', ...fields }],
  );
  assert.equal(snap.redacted, 0);
});

test('the rail part is a group: each of its parts is read and filtered on its own', () => {
  const snap = createRecorder().snapshot(
    meta(0, {
      sources: {
        rail: {
          order: () => ({ questions: 3, count: 2, fiberFound: true, missing: [2] }),
          state: () => {
            throw new Error('unreadable');
          },
          ticks: { pitch: 9.6, bars: [{ index: 0, scaleX: 1, label: 'Question' }] },
        },
      },
    }),
  );
  assert.deepEqual(snap.rail, {
    order: { questions: 3, count: 2, fiberFound: true, missing: [2] },
    state: { unavailable: 'error' },
    ticks: { pitch: 9.6, bars: [{ index: 0, scaleX: 1 }] },
  });
  assert.equal(snap.redacted, 1);
});
