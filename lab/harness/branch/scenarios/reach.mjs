// ---- The selected reply not in the new tab's chat (#125), and the selected reply's More actions not
// found: the failure card with the cause sentence, in English and Simplified Chinese, shot by the
// mockup's panel ids (reach-en, reach-zh, more-en, more-zh). A missing reply fails without waiting
// for the no-progress limit, presses nothing, types and sends nothing, and is not reported to the
// popup's status; Try again looks for the same reply again. The selected reply's turn showing
// another version of its answer (a regenerated one) fails the same way, with nothing pressed, also
// while the selected version is still in the turn, hidden.
import assert from 'node:assert/strict';
import { CAUSES, destState, inShadow, settle } from '../driver.mjs';

const ZH = {
  failed: '没能创建分支',
  reach: '在这个对话中找不到你选中的回复。没有发送任何内容。',
  more: '找不到所选回复的 “More actions” 按钮。没有发送任何内容。',
};

export default {
  name: 'reach',
  description: "The selected reply absent from the new tab's chat: failure card with the reach sentence at once (before the no-progress limit), nothing pressed, typed or sent, not reported, Try again looks again; the same for another version of the selected answer shown in its turn (the selected one gone, or hidden); and the more sentence; English and Chinese shots",
  async run({ open, ask, capture, settings, failures, pass, ORIGINAL }) {
    for (const lang of ['en', 'zh']) {
      await settings(lang === 'zh' ? { lang: 'zh' } : {});
      // The selected reply's turn absent from the new tab, as a chat that no longer holds it.
      {
        const page = await open();
        const dest = await ask(page, { fixture: 'absent=t-earlier' });
        await inShadow(dest, '.card').waitFor();
        const shownAt = Date.now();
        const card = inShadow(dest, '.card.err');
        await card.waitFor({ timeout: 40_000 });
        assert.ok(Date.now() - shownAt < 15_000, `${lang}: waited for the no-progress limit`);
        assert.equal(await card.locator('h3').innerText(), lang === 'zh' ? ZH.failed : 'Couldn’t create branch');
        assert.equal(await card.locator('p').innerText(), lang === 'zh' ? ZH.reach : CAUSES.reach, `${lang}: reach sentence`);
        const state = await destState(dest);
        assert.equal(state.presses, 0, `${lang}: no More actions pressed`);
        assert.equal(state.sent, 0, `${lang}: nothing sent`);
        assert.equal(state.composer, '', `${lang}: nothing typed`);
        assert.equal(state.path, `/c/${ORIGINAL}`);
        assert.equal(await page.evaluate(() => fixture.sent.length), 0);
        assert.deepEqual(await failures(), {}, `${lang}: not reported as a broken feature`);
        await dest.mouse.click(5, 5); // no focus ring in the shot (lands on the full-page cover)
        await settle(dest);
        await capture(dest, `reach-${lang}`);
        if (lang === 'en') {
          // Try again looks for the same reply again, and fails the same way.
          await card.getByText('Try again').click();
          await inShadow(dest, '.card:not(.err)').waitFor();
          await inShadow(dest, '.card.err').waitFor({ timeout: 40_000 });
          assert.equal(await card.locator('p').innerText(), CAUSES.reach, 'try again: reach sentence');
          assert.equal((await destState(dest)).presses, 0, 'try again: no More actions pressed');
        }
        await dest.close();
        await page.close();
      }
      // The selected reply's turn showing another version of its answer (a regenerated one); with
      // `regen=hidden`, the selected version is still in the turn, hidden, behind the shown one.
      for (const regen of ['regen', 'regen=hidden']) {
        const page = await open();
        const dest = await ask(page, { fixture: regen });
        const card = inShadow(dest, '.card.err');
        await card.waitFor({ timeout: 40_000 });
        assert.equal(await card.locator('p').innerText(), lang === 'zh' ? ZH.reach : CAUSES.reach, `${lang} ${regen}: reach sentence`);
        const state = await destState(dest);
        assert.equal(state.presses, 0, `${lang} ${regen}: no More actions pressed`);
        assert.equal(state.sent, 0, `${lang} ${regen}: nothing sent`);
        assert.equal(state.composer, '', `${lang} ${regen}: nothing typed`);
        assert.deepEqual(await failures(), {}, `${lang} ${regen}: not reported`);
        await dest.close();
        await page.close();
      }
    }
    // The selected reply's More actions never shows (a confirmed failure, so after the reach cases,
    // which check that nothing was reported).
    for (const lang of ['en', 'zh']) {
      await settings(lang === 'zh' ? { lang: 'zh' } : {});
      {
        const page = await open();
        const dest = await ask(page, { fixture: 'fail=more' });
        const card = inShadow(dest, '.card.err');
        await card.waitFor({ timeout: 40_000 });
        assert.equal(await card.locator('p').innerText(), lang === 'zh' ? ZH.more : CAUSES.more, `${lang}: more sentence`);
        await dest.mouse.click(5, 5);
        await settle(dest);
        await capture(dest, `more-${lang}`);
        await dest.close();
        await page.close();
      }
    }
    await settings({});
    pass('reach and more failure cards, English and Chinese: sentence, nothing pressed or sent, reach not reported; shots');
  },
};
