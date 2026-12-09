// ---- A turn of two visible answer messages with the selection in the first (#238): the new tab
// opens More actions of the turn's last visible reply, once, never the first's, as ChatGPT's More
// actions belongs to the turn (#125); the branch keeps both of the turn's messages, and Butter's
// question is sent once, in the branch. The fixture's `two` gives each message its own action row,
// so pressing the first message's More actions would show, and keeps the turn's messages up to the
// one whose More actions opened.
import assert from 'node:assert/strict';
import { sentInBranch, settle } from '../driver.mjs';

export default {
  name: 'two',
  description: "A turn of two visible answers with the selection in the first: the new tab opens More actions of the turn's last answer only, the branch keeps both answers, and sends once in the branch",
  scene: 'two',
  async run({ open, ask, pass, BRANCH }) {
    const page = await open();
    assert.equal(await page.locator('[data-turn-key="t-earlier"] [data-markdown-text-style]').count(), 2, 'two answers in the turn');
    const dest = await ask(page);
    await sentInBranch(dest);
    const seen = await dest.evaluate(() => ({
      turns: fixture.moreTurns,
      messages: fixture.moreMessages,
      from: fixture.branchedFrom,
      kept: fixture.branchedKept,
      sent: fixture.sent.map((m) => m.conv),
    }));
    assert.deepEqual(seen.turns, ['t-earlier'], "More actions of the selected reply's turn only, once");
    assert.deepEqual(seen.messages, ['m-earlier-b'], "More actions of the turn's last answer, not the selected one's");
    assert.deepEqual(seen.from, ['m-earlier-b'], "branched from the turn's last answer");
    assert.deepEqual(seen.kept, [['m-earlier', 'm-earlier-b']], 'the branch keeps both answers of the turn');
    assert.deepEqual(seen.sent, [BRANCH], 'sent once, in the branch');
    assert.equal(await page.evaluate(() => fixture.sent.length), 0, 'nothing sent in the original');
    await settle(dest);
    await dest.close();
    await page.close();
    pass("two answers in a turn, selection in the first: the turn's last More actions, both answers kept, sent once in the branch");
  },
};
