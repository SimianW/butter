// The long-frame trace model's scoring rules (lab/harness/long-frame-trace-model.mjs and
// long-frame-analyze.mjs, #195): which window a task counts for and where a window ends, the
// profiler's start stall, the traced lead before completion, what an error line may keep, the
// sampler's blocking total, CPU sample weights, the list of tasks Butter's own code forces, and
// that a failed analysis fails the run that called it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { reduceUrl, analyzeSegment, errorLine } from '../lab/harness/long-frame-trace-model.mjs';
import { samplerSummary, analyzeRun, scoreAnalysis } from '../lab/harness/long-frame-analyze.mjs';
import { EXT, UUID, ASSET, S, X, mark, frame, completionMarks } from './helpers/trace-events.mjs';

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

test('a negative profile delta never gives a sample a negative weight', () => {
  const chunk = {
    name: 'ProfileChunk',
    ph: 'P',
    id: '0x1',
    pid: 1,
    tid: 9,
    ts: 0,
    args: {
      data: {
        cpuProfile: {
          nodes: [
            { id: 1, callFrame: { functionName: '(root)', url: '' } },
            {
              id: 2,
              parent: 1,
              callFrame: { functionName: 'burn', url: `${EXT}/stream/offscreen.js` },
            },
          ],
          samples: [2, 2, 2, 2],
        },
        timeDeltas: [0, 500, -200, 500],
      },
    },
  };
  const profile = { name: 'Profile', ph: 'P', id: '0x1', pid: 1, tid: 1, ts: 11 * S, args: {} };
  const events = [...completionMarks, X('RunTask', 11 * S, 300_000), profile, chunk];
  const w = analyzeSegment(events, 'completion').windows[0];
  // Gaps to the next sample: 500, -200 (kept as 0), 500, and the last sample's own 500 µs.
  assert.deepEqual(w.profile.selfMs, { butter: 1.5 });
});

test("every task of 200 ms or more that Butter's code forces or runs in is listed, also below the five longest", () => {
  const long = [0, 1, 2, 3, 4].map((i) => X('RunTask', (13 + i * 0.5) * S, 400_000));
  const events = [
    mark('in-progress-gone', 20 * S),
    ...long,
    // Sixth by length: Butter's dark() forces style from a ChatGPT event.
    X('RunTask', 16 * S, 250_000),
    X('EventDispatch', 16 * S + 100, 240_000, { data: { type: 'visibilitychange' } }),
    X('UpdateLayoutTree', 16 * S + 200, 200_000, {
      elementCount: 7000,
      beginData: { stackTrace: [frame('dark', `${EXT}/rail/rail.js`, 174, 65)] },
    }),
    // The page's own read through a Butter getter wrapper: listed, but not Butter's own.
    X('RunTask', 16.5 * S, 300_000),
    X('Layout', 16.5 * S + 100, 50_000, {
      beginData: {
        stackTrace: [
          frame('get', `${EXT}/seek/layout-cache-main.js`, 711, 24),
          frame('anchorX', ASSET),
        ],
      },
    }),
    X('RunTask', 17 * S, 150_000), // under 200 ms: not listed
    X('UpdateLayoutTree', 17 * S + 100, 100_000, {
      beginData: { stackTrace: [frame('dark', `${EXT}/rail/rail.js`, 174, 65)] },
    }),
    mark('completion-end', 25 * S),
  ];
  const w = analyzeSegment(events, 'completion').windows[0];
  assert.deepEqual(
    w.tasks.map((t) => t.durMs),
    [400, 400, 400, 400, 400],
  );
  assert.deepEqual(w.butterTasks, [
    {
      startMs: -4000,
      durMs: 250,
      forcedMs: 200,
      butterForcedMs: 200,
      butterSelfMs: 0,
      own: true,
      stack: 'dark@butter:rail/rail.js:174:65',
      event: 'EventDispatch visibilitychange',
      styleElements: 7000,
    },
    {
      startMs: -3500,
      durMs: 300,
      forcedMs: 50,
      butterForcedMs: 50,
      butterSelfMs: 0,
      own: false,
      stack: 'get@butter:seek/layout-cache-main.js:711:24 < anchorX@chatgpt:617936-3f9a1b2c.js:1:2',
      event: null,
      styleElements: 0,
    },
  ]);
});

test('a run whose sampling passed and whose analysis failed counts a FAIL, as the live run scores it', () => {
  // The live run's own counter (long-frame-live.mjs): its exit status is 1 when `fails` is not 0.
  const score = (analyze) => {
    const out = { fails: 0, lines: [], reports: 0 };
    const verdict = (ok, check, why) => {
      if (!ok) out.fails++;
      out.lines.push(ok ? `PASS ${check}` : `FAIL ${check}: ${why}`);
    };
    scoreAnalysis(analyze, verdict, () => out.reports++);
    return out;
  };
  const run = (manifest) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-analysis-'));
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest));
    try {
      return {
        ...score(() => analyzeRun(dir)),
        summary: JSON.parse(fs.readFileSync(path.join(dir, 'summary.json'), 'utf8')),
      };
    } finally {
      fs.rmSync(dir, { recursive: true });
    }
  };
  // Every check of the sampling passed; the page sampler has its window.
  const sampled = {
    label: 'T-1',
    verdicts: [{ check: 'completion-marks', ok: true }],
    sampler: { completion: { loaf: [], frames: [], longestGapMs: 0 } },
  };

  const clean = run(sampled);
  assert.equal(clean.fails, 0);
  assert.deepEqual(clean.lines, ['PASS summary-sanitized']);
  assert.equal(clean.reports, 1);

  // The analyzer refuses to write the summary: an id-like token reached it.
  const refused = run({ ...sampled, fixture: UUID });
  assert.equal(refused.fails, 1);
  assert.match(refused.lines[0], /^FAIL summary-sanitized: 1 unsafe tokens/);
  assert.deepEqual(refused.summary, { label: 'unsanitized', withheld: 1 });

  // The analyzer throws: one failing verdict, with the error's first line only.
  const thrown = score(() => {
    throw Error(`no summary for ${UUID}\n    at analyzeRun`);
  });
  assert.equal(thrown.fails, 1);
  assert.equal(thrown.lines.length, 1);
  assert.match(thrown.lines[0], /^FAIL analysis: /);
  assert.doesNotMatch(thrown.lines[0], new RegExp(`${UUID}|analyzeRun`));
});
