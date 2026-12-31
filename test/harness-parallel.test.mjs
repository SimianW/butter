// Running a harness's scenarios side by side (lab/harness/runner/parallel.mjs), with a small script
// in place of a harness: no browser and no X display. A task that fails, or that dies before it
// writes its summary, must fail the run; one whose scenario was skipped must not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { mergeSummaries, runTasks } from '../lab/harness/runner/parallel.mjs';

const SCRIPT = `
import fs from 'node:fs';
const { KIND, SUMMARY, LOG } = process.env;
fs.appendFileSync(LOG, KIND + '\\n');
if (KIND === 'dies') process.exit(1);
const results = KIND === 'skipped' ? [] : [{ name: KIND + ' works', pass: KIND !== 'fails' }];
fs.writeFileSync(SUMMARY, JSON.stringify({ results, skipped: KIND === 'skipped' ? [KIND] : [], foreign: KIND === 'foreign' ? ['x'] : [] }));
console.log('scenario ' + KIND);
console.log('last line');
process.exit(KIND === 'passes' || KIND === 'long' ? 0 : 1);
`;

async function run(kinds, jobs = 2) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'butter-parallel-'));
  const lines = [];
  try {
    const script = path.join(dir, 'script.mjs'),
      LOG = path.join(dir, 'log');
    await fs.writeFile(script, SCRIPT);
    const tasks = kinds.map((KIND, i) => {
      const summary = path.join(dir, `${i}.json`);
      return { name: KIND, long: KIND === 'long', summary, env: { KIND, LOG, SUMMARY: summary } };
    });
    const done = await runTasks({ script, tasks, jobs, display: false, log: (l) => lines.push(l) });
    return { done, lines, started: (await fs.readFile(LOG, 'utf8')).trim().split('\n') };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('a failing task, a foreign request and a task that dies are not ok; a skipped one is', async () => {
  const kinds = ['passes', 'fails', 'foreign', 'dies', 'skipped'];
  const { done, lines } = await run(kinds);
  assert.deepEqual(
    done.map((d) => [d.name, d.ok]),
    [
      ['passes', true],
      ['fails', false],
      ['foreign', false],
      ['dies', false],
      ['skipped', true],
    ],
  );
  assert.ok(lines.includes('FAIL dies: exited with 1 and no summary'));
  assert.ok(lines.includes('[passes] scenario passes'), 'a pass drops its last line');
  assert.ok(lines.includes('[fails] scenario fails\n[fails] last line'), 'a failure keeps it');
});

test('the summaries are joined in task order, and a missing one is a failing result', async () => {
  const { done } = await run(['passes', 'dies', 'foreign', 'skipped'], 4);
  assert.deepEqual(mergeSummaries(done), {
    results: [
      { name: 'passes works', pass: true },
      { name: 'dies wrote no summary', pass: false },
      { name: 'foreign works', pass: true },
    ],
    skipped: ['skipped'],
    foreign: ['x'],
  });
});

test('a long task starts first', async () => {
  const { done, started } = await run(['passes', 'fails', 'long'], 1);
  assert.deepEqual(started, ['long', 'passes', 'fails']);
  assert.deepEqual(
    done.map((d) => d.name),
    ['passes', 'fails', 'long'],
  );
});
