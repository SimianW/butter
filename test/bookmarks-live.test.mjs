// bookmarks-live on the runner (lab/harness/bookmarks-live/), with a fake lab: no browser. A throw
// must leave its message out of summary.json and the console (its stack goes only to the private
// error file); the summary is written last, with the cleanup's results, even when setup throws
// halfway; any later scenario run alone is skipped with its reason, not crashed; and the lab step
// takes the lock on LAB_ID or borrows the one LAB_OWNER holds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runLive } from '../lab/harness/bookmarks-live/harness.mjs';
import { createRecord } from '../lab/harness/bookmarks-live/record.mjs';
import { suites } from '../lab/harness/bookmarks-live/scenarios.mjs';

const SECRET = 'private answer text at https://chatgpt.com/c/0123abcd-0000-4000-8000-000000000000';

// Runs `scenarios` through runLive with `launch(defer, record)`, capturing the console, as a full
// run (no ONLY) unless `full` is false. Returns the result, the console lines, the summary and the
// error file (null when none was written).
async function live(scenarios, launch, mode = 'matrix', full = true) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'butter-live-'));
  const errorFile = path.join(dir, 'error.txt');
  const record = createRecord({
    out: path.join(dir, 'out'),
    mode,
    testedHead: 'test',
    errorFile,
    verbose: false,
  });
  const lines = [],
    log = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  try {
    const ok = await runLive({
      scenarios,
      record,
      launch: (defer) => launch(defer, record),
      verbose: false,
      full,
    });
    console.log = log;
    const summary = await fs.readFile(path.join(dir, 'out', 'summary.json'), 'utf8');
    const error = await fs.readFile(errorFile, 'utf8').catch(() => null);
    const mode600 = error === null ? null : (await fs.stat(errorFile)).mode & 0o777;
    return { ok, lines, summary, error, mode600, record };
  } finally {
    console.log = log;
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('a live scenario that throws private text: only its phase and error class reach the summary and console', async () => {
  const launch = async (defer) => {
    defer(() => {});
    return {};
  };
  const { ok, lines, summary, error, mode600 } = await live(
    [
      {
        name: 'bookmark-paragraph',
        async run(t) {
          await t.check('the Bookmark cell is named Bookmark selection', true, { stored: 1 });
          t.rec.phase = 'bookmark-paragraph-click';
          throw new TypeError(SECRET);
        },
      },
      {
        name: 'delete',
        run: (t) => t.check('card delete removes both test bookmarks', true, { remaining: 0 }),
      },
    ],
    launch,
  );
  assert.equal(ok, false);
  assert.ok(
    !summary.includes('private answer text') && !summary.includes('chatgpt.com/c/'),
    summary,
  );
  assert.ok(
    !lines.join('\n').includes('private answer text') &&
      !lines.join('\n').includes('chatgpt.com/c/'),
    lines.join('\n'),
  );
  assert.ok(
    lines.includes('FAIL bookmark-paragraph threw: phase=bookmark-paragraph-click error=TypeError'),
    lines.join('\n'),
  );
  const s = JSON.parse(summary);
  assert.deepEqual(s.failure, { phase: 'bookmark-paragraph-click', kind: 'TypeError' });
  assert.deepEqual(
    s.checks.map((c) => [c.name, c.pass]),
    [
      ['the Bookmark cell is named Bookmark selection', true],
      ['card delete removes both test bookmarks', true],
    ],
  );
  // The stack is kept, privately, for the person running the lab.
  assert.ok(error.includes(SECRET) && error.includes('at '), error);
  assert.equal(mode600, 0o600);
});

test('setup throwing halfway: the cleanups run in reverse order and the summary written last holds their results', async () => {
  const order = [];
  // As lab.mjs registers them: release, then restore (which runs first); then setup throws.
  const launch = async (defer, { summary }) => {
    defer(() => {
      order.push('release');
      summary.cleanup.labLockReleased = true;
    });
    defer(async () => {
      order.push('restore');
      summary.cleanup.restored = true;
    });
    throw new Error(SECRET);
  };
  const { ok, lines, summary } = await live(
    [{ name: 'load-fixture', run: (t) => t.check('real long fixture loaded', true) }],
    launch,
  );
  const s = JSON.parse(summary);
  assert.equal(ok, false);
  assert.deepEqual(order, ['restore', 'release']);
  assert.deepEqual(s.cleanup, { restored: true, labLockReleased: true });
  assert.deepEqual(s.failure, { phase: 'setup', kind: 'Error' });
  assert.deepEqual(s.checks, []);
  assert.ok(s.finishedUtc);
  assert.ok(!summary.includes('private answer text'), summary);
  assert.ok(!lines.join('\n').includes('private answer text'), lines.join('\n'));
  assert.ok(lines.includes('FAIL setup threw: phase=setup error=Error'), lines.join('\n'));
});

// A fresh run's state: the lab's page not on the fixture (no rail), the run's store empty, no target.
const fresh = async () => ({
  railState: async () => ({ ticks: 0, marks: 0, more: false, stale: 0, busy: 0 }),
  storedCount: async () => 0,
  hasTarget: async () => false,
  page: { evaluate: async () => null },
});

for (const [mode, list] of Object.entries(suites))
  for (const scenario of list.filter((s) => s.precondition))
    test(`${mode}: ${scenario.name} alone is skipped with its reason, not run`, async () => {
      const { lines, summary } = await live([scenario], fresh, mode);
      assert.ok(
        lines.includes(`skip ${scenario.name}: the fixture chat is not loaded`),
        lines.join('\n'),
      );
      assert.ok(!lines.some((l) => l.includes('threw')), lines.join('\n'));
      assert.deepEqual(JSON.parse(summary).skipped, [
        `${scenario.name}: the fixture chat is not loaded`,
      ]);
    });

test('every scenario but the first of each suite and the dark theme pass declares a precondition', () => {
  const without = Object.values(suites)
    .flat()
    .filter((s) => !s.precondition)
    .map((s) => s.name);
  assert.deepEqual(without, ['load-fixture', 'wash-theme-light', 'wash-theme-dark']);
});

test('a precondition past "loaded" names what is missing', async () => {
  const loaded = async () => ({
    ...(await fresh()),
    railState: async () => ({ ticks: 12, marks: 0, more: false, stale: 0, busy: 0 }),
    hasTarget: async () => true,
    storedCount: async () => 1,
  });
  const later = suites.matrix.find((s) => s.name === 'drag-bookmarked');
  const { lines } = await live([later], loaded);
  assert.ok(
    lines.includes('skip drag-bookmarked: needs 2 stored test bookmarks, has 1'),
    lines.join('\n'),
  );
});

// A fixture-loaded page with an empty store: a full run's state after load-fixture, had the
// bookmarks been lost. `lists`: the top-level lists list-item's precondition finds.
const loadedEmpty = (lists) => async () => ({
  railState: async () => ({ ticks: 12, marks: 0, more: false, stale: 0, busy: 0 }),
  storedCount: async () => 0,
  hasTarget: async () => true,
  loadEarlier: async () => ({}),
  page: {
    evaluate: async () => ({
      lists,
      items: 0,
      maxMeasuredOffset: 0,
      targetFound: false,
      paragraph: null,
    }),
  },
});
const passing = { name: 'load-fixture', run: (t) => t.check('real long fixture loaded', true) };

test('a full run that skips a later scenario fails; with ONLY the same skip does not', async () => {
  const later = suites.matrix.find((s) => s.name === 'drag-bookmarked');
  const full = await live([passing, later], loadedEmpty(1));
  assert.equal(full.ok, false);
  assert.ok(full.lines.includes('FAIL: a full run skipped drag-bookmarked'), full.lines.join('\n'));
  const only = await live([passing, later], loadedEmpty(1), 'matrix', false);
  assert.equal(only.ok, true, only.lines.join('\n'));
});

test("a full run whose only skip is list-item's missing top-level list passes", async () => {
  const listItem = suites.matrix.find((s) => s.name === 'list-item');
  const { ok, lines, summary } = await live([passing, listItem], loadedEmpty(0));
  assert.equal(ok, true, lines.join('\n'));
  assert.deepEqual(JSON.parse(summary).skipped, [
    'list-item: no top-level list in mounted fixture answers',
  ]);
});

test('a scenario that throws releases the mouse before the next one runs, even when mouse.up throws', async () => {
  const events = [];
  const launch = async () => ({
    page: {
      mouse: {
        up: () => {
          events.push('mouse up');
          throw new Error('page closed');
        },
      },
    },
  });
  const { lines } = await live(
    [
      {
        name: 'jump-during-drag',
        run: () => {
          throw new Error(SECRET);
        },
      },
      { name: 'unloaded-row', run: (t) => (events.push('next scenario'), t.check('next', true)) },
    ],
    launch,
  );
  assert.deepEqual(events, ['mouse up', 'next scenario']);
  assert.ok(
    lines.includes('FAIL jump-during-drag threw: phase=jump-during-drag error=Error'),
    lines.join('\n'),
  );
});

// The held drags as drag.mjs records them: content.js and session.js each report coverage (the
// seek listener calls the session during a drag), with zero bookmark work, mounts and storage.
test('drag-bookmarked: drags covering both bookmark scripts with zero work pass the matched comparison', async () => {
  const observation = (arm, repetition) => ({
    arm,
    repetition,
    held: true,
    updates: 4,
    mounts: 0,
    additions: 0,
    p95FrameMs: 16.7,
    bookmarkCoverageScripts: 2,
    bookmarkWork: { refresh: 0, paragraphs: 0, locate: 0 },
    storage: { reads: 0, messages: 0 },
  });
  const scenario = suites.matrix.find((s) => s.name === 'drag-bookmarked');
  const { ok, lines, summary } = await live([scenario], async (defer, record) => {
    // The empty arm, from drag-empty earlier in a full run.
    for (let i = 1; i <= 3; i++) record.summary.drags.push(observation('empty', i));
    return {
      ...(await loadedEmpty(1)()),
      storedCount: async () => 2,
      drag: async (arm, n) => record.summary.drags.push(observation(arm, n)),
    };
  });
  const checks = JSON.parse(summary).checks.map((c) => [c.name, c.pass]);
  assert.deepEqual(
    checks,
    [['matched drag comparison with bookmarks versus empty', true]],
    lines.join('\n'),
  );
  assert.equal(ok, true, lines.join('\n'));
});

// The lab step of launchLive (bookmarks-live/lab.mjs) with a fake lab library, stopped right after
// the lock is taken: the lab it asks for, and which cleanups it registers. `locks`: the owner of
// each held lock that lockStatus reports (lab 2 and perf), as lib/lab.mjs's rows give them.
async function lockStep({ labId, owner, mode = 'wash', locks = {} }) {
  const { launchLive } = await import('../lab/harness/bookmarks-live/lab.mjs');
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'butter-live-home-')),
    source = path.join(home, 'ext'),
    calls = [],
    defers = [],
    HOME = process.env.HOME;
  await fs.mkdir(path.join(home, 'snap/chromium/common'), { recursive: true });
  await fs.mkdir(source);
  await fs.writeFile(path.join(source, 'manifest.json'), '{}');
  const lab = { id: 2, profile: path.join(home, 'profile') };
  const L = {
    acquire: (which, opts) => (
      calls.push(['acquire', which, opts.perf]),
      { ...lab, owner: opts.owner }
    ),
    getLab: (which, req) => (calls.push(['getLab', which, req.needsFixture]), lab),
    lockStatus: (which) => (
      calls.push(['lockStatus', which]),
      [2, 'perf'].map((id) => ({ lab: id, held: id in locks, owner: locks[id] ?? null }))
    ),
    release: (l) => (calls.push(['release', l.owner]), { lab_released: true, perf_released: true }),
    restore: async (l) => {
      calls.push(['restore', l.owner]);
      return { ok: true, composer: '', pages: [], browser: { extensions: [] } };
    },
    browserArgs: () => {
      throw new Error('stop after the lock step');
    },
  };
  const record = createRecord({
    out: path.join(home, 'out'),
    mode,
    testedHead: 'test',
    errorFile: path.join(home, 'err'),
    verbose: false,
  });
  process.env.HOME = home;
  try {
    await assert.rejects(
      launchLive({
        L,
        mode,
        source,
        fixture: 'demo-en12',
        record,
        defer: (f) => defers.push(f),
        labId,
        owner,
      }),
      /stop after the lock step|LAB_OWNER needs LAB_ID|LAB_OWNER .* does not hold/,
    );
  } finally {
    process.env.HOME = HOME;
    for (const f of defers.reverse()) await f();
    await fs.rm(home, { recursive: true, force: true });
  }
  return { calls, cleanup: record.summary.cleanup };
}

test('the live lab takes the lock on LAB_ID, or on the first free lab when unset', async () => {
  assert.deepEqual((await lockStep({ labId: '2' })).calls, [
    ['acquire', '2', false],
    ['restore', 'butter-74-bookmarks-live-wash'],
    ['release', 'butter-74-bookmarks-live-wash'],
  ]);
  assert.deepEqual((await lockStep({})).calls[0], ['acquire', 'auto', false]);
});

test('LAB_OWNER borrows the held lock on LAB_ID: the lab is restored but the lock is not released', async () => {
  const { calls, cleanup } = await lockStep({ labId: '2', owner: 'outer', locks: { 2: 'outer' } });
  assert.deepEqual(calls, [
    ['getLab', '2', 'demo-en12'],
    ['lockStatus', 2],
    ['restore', 'outer'],
  ]);
  assert.equal(cleanup.lockBorrowed, true);
  // Without LAB_ID there is no telling which lab the borrowed lock holds.
  assert.deepEqual((await lockStep({ owner: 'outer' })).calls, []);
});

// A borrowed lock another owner holds (a typo, an expired lock, someone else's run): fail before
// the browser is touched (browserArgs would throw "stop after the lock step") and before a restore
// is registered.
test('LAB_OWNER that does not hold the lab lock fails before any browser action', async () => {
  for (const locks of [{ 2: 'someone-else' }, {}]) {
    const { calls } = await lockStep({ labId: '2', owner: 'outer', locks });
    assert.deepEqual(calls, [
      ['getLab', '2', 'demo-en12'],
      ['lockStatus', 2],
    ]);
  }
});

test('LAB_OWNER for the matrix needs the perf lock too', async () => {
  for (const perf of ['someone-else', undefined]) {
    const { calls } = await lockStep({
      labId: '2',
      owner: 'outer',
      mode: 'matrix',
      locks: { 2: 'outer', perf },
    });
    assert.deepEqual(calls, [
      ['getLab', '2', 'demo-en12'],
      ['lockStatus', 2],
    ]);
  }
  const { calls } = await lockStep({
    labId: '2',
    owner: 'outer',
    mode: 'matrix',
    locks: { 2: 'outer', perf: 'outer' },
  });
  assert.deepEqual(calls.at(-1), ['restore', 'outer']);
});
