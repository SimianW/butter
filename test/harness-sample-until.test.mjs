// The harnesses' sampling loop (lab/harness/runner/sample.mjs), with fake steps: no browser. It
// samples until the step settles, and a step that rejects ends the sampling and is thrown to the
// caller, which is how lab/harness/popup-thinking.mjs reaches its setup error.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleUntil } from '../lab/harness/runner/sample.mjs';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

test('samples until the step resolves, at least once', async () => {
  let n = 0;
  await sampleUntil(pause(60), () => n++, 10);
  const then = n;
  assert.ok(then >= 2, `${then} samples`);
  await sampleUntil(Promise.resolve(), () => n++, 10);
  assert.equal(n, then + 1);
});

test(
  'a step that rejects ends the sampling and is thrown to the caller',
  { timeout: 2000 },
  async () => {
    let n = 0;
    const step = pause(30).then(() => Promise.reject(Error('the page closed')));
    await assert.rejects(
      sampleUntil(step, () => n++, 10),
      /the page closed/,
    );
    const then = n;
    await pause(50);
    assert.equal(n, then, 'no sample after the rejection');
  },
);
