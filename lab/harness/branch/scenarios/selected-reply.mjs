// ---- The selected reply (#125): on a page of several turns, a selection in the earlier reply and
// one in the latest each branch from their own reply. The new tab opens More actions of that reply's
// turn only, never another turn's, branches from it, and sends once in the branch. A shot of each
// while ChatGPT's menu is open, with Butter's card hidden for the shot so the menu shows.
import assert from 'node:assert/strict';
import { HOST, inShadow, sentInBranch, settle } from '../driver.mjs';

export default {
  name: 'selected-reply',
  description: "A selection in the earlier reply and one in the latest: the new tab opens More actions of the selected reply's turn only, branches from that reply, and sends once in the branch; shots with the menu open",
  scene: 'slow=1500',
  async run({ open, ask, capture, pass, BRANCH }) {
    for (const [name, selector, turn, message] of [
      ['earlier', '#quote', 't-earlier', 'm-earlier'],
      ['latest', '#latest', 't-latest', 'm-latest'],
    ]) {
      const page = await open();
      const dest = await ask(page, { selector });
      await inShadow(dest, '.card').waitFor();
      // ChatGPT's first menu, open under Butter's card: shown for the shot, then covered again.
      await dest.waitForFunction(() => document.querySelector('[role=menu]'), null, { timeout: 15_000 });
      await dest.evaluate((host) => (document.querySelector(host).style.visibility = 'hidden'), HOST);
      await capture(dest, `selected-${name}`);
      await dest.evaluate((host) => (document.querySelector(host).style.visibility = ''), HOST);
      await sentInBranch(dest);
      assert.deepEqual(await dest.evaluate(() => fixture.moreTurns), [turn], `${name}: More actions of the selected reply's turn only`);
      assert.deepEqual(await dest.evaluate(() => fixture.branchedFrom), [message], `${name}: branched from the selected reply`);
      assert.deepEqual((await dest.evaluate(() => fixture.sent)).map((m) => m.conv), [BRANCH], `${name}: sent once, in the branch`);
      assert.equal(await page.evaluate(() => fixture.sent.length), 0, `${name}: nothing sent in the original`);
      await settle(dest);
      await dest.close();
      await page.close();
      pass(`selected reply (${name}): its own turn's menu, branched from it, sent once in the branch`);
    }
  },
};
