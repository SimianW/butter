// ---- A branch that lands during the re-check (1 s after the verification window) is not a
// failure: no failure card is ever shown, and the question is sent once in the branch.
import assert from 'node:assert/strict';
import { inShadow, TIMING_VERIFY } from '../driver.mjs';

export default {
  name: 'late-landing',
  description: 'A branch that lands during the re-check: sent once in the branch, no failure card on the way',
  async run({ open, ask, pass, BRANCH }) {
    const page = await open();
    const dest = await ask(page, { fixture: `land=${TIMING_VERIFY + 1_000}` });
    let sawFailure = false;
    const deadline = Date.now() + 30_000;
    while (!(await dest.evaluate(() => fixture.sent.length))) {
      sawFailure ||= (await inShadow(dest, '.card.err').count()) > 0;
      assert.equal(await inShadow(dest, '.line').count(), 0, 'the run ended unsure: nothing sent');
      assert.ok(Date.now() < deadline, 'nothing sent within 30 s');
      await dest.waitForTimeout(150);
    }
    assert.equal(sawFailure, false, 'failure card shown although the branch landed');
    assert.deepEqual((await dest.evaluate(() => fixture.sent)).map((m) => m.conv), [BRANCH]);
    await dest.close();
    await page.close();
    pass('branch landing during the re-check: ready, no failure card');
  },
};
