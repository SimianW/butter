// ---- 3, 4 · New tab: overlay while branching, then verified branch and sent; the card goes and
// ChatGPT's page shows as it is, its disclaimer row uncovered (`reply` checks that in full). The
// original tab is left as it was (URL, draft, scroll, title); the job is claimed once and gone.
import assert from 'node:assert/strict';
import { boxClosed, chipOf, inShadow, lineLook, rects, select, sentInBranch, settle } from '../driver.mjs';

export default {
  name: 'new-tab',
  description: "Mockup states 3 and 4: the new tab shows the working card and title, branches the selected (earlier) reply, verifies it, sends once, then shows ChatGPT's page as it is; the original tab is unchanged",
  scene: 'slow=600&land=600',
  async run({ open, context, worker, pass, BRANCH, QUOTE }) {
    const page = await open();
    await select(page);
    await chipOf(page).waitFor();
    await settle(page);
    await chipOf(page).click();
    await inShadow(page, 'textarea').fill('What does RAG mean here?');
    const before = await page.evaluate(() => ({
      url: location.href,
      draft: document.querySelector('.ProseMirror').innerText,
      scroll: document.querySelector('.thread-scroll-container').scrollTop,
      title: document.title,
    }));
    const next = context.waitForEvent('page');
    await inShadow(page, 'textarea').press('Enter');
    const dest = await next;
    await inShadow(dest, '.card').waitFor();
    assert.match(await inShadow(dest, '.card').innerText(), /Creating branch…[\s\S]*What does RAG mean here\?/);
    assert.equal(await dest.title(), 'Creating branch…', 'tab title while working');
    assert.ok(!dest.url().includes('butter-branch'), 'job id dropped from the URL');
    await sentInBranch(dest);
    assert.equal(await inShadow(dest, '.scrim').count(), 0, 'cover gone');
    const sent = await dest.evaluate(() => fixture.sent);
    assert.deepEqual(
      sent.map((m) => ({ ...m, text: m.text.replace(/\n{3,}/g, '\n\n').trim() })),
      [{ conv: BRANCH, text: `> ${QUOTE}\n\nWhat does RAG mean here?` }],
      'quote and question sent once, in the verified branch',
    );
    // The quote is in the earlier reply: the branch is made from that reply's turn.
    assert.deepEqual(await dest.evaluate(() => fixture.branchedFrom), ['m-earlier'], 'selected reply');
    assert.equal(await dest.evaluate(() => fixture.workClicks), 0, 'never Work mode');
    assert.equal(await dest.title(), 'Branch · Explain Corpus Meaning', 'title restored');
    // Nothing of Butter's in the composer's area: ChatGPT's disclaimer row shows, uncovered.
    await dest.waitForTimeout(250);
    assert.equal(await inShadow(dest, '.line').count(), 0, 'no line');
    assert.equal((await lineLook(dest)).hit, 'disclaimer', 'disclaimer uncovered');
    // The original tab's box closes once the new tab has claimed the job.
    await boxClosed(page);
    // Original tab unchanged.
    const after = await page.evaluate(() => ({
      url: location.href,
      draft: document.querySelector('.ProseMirror').innerText,
      scroll: document.querySelector('.thread-scroll-container').scrollTop,
      title: document.title,
    }));
    assert.deepEqual(after, before, 'original tab unchanged');
    assert.equal(await page.evaluate(() => fixture.sent.length), 0, 'nothing sent in the original');
    // The job was claimed once and is gone; reopening the link does nothing.
    assert.equal((await rects(page)).chip, null, 'button stays hidden while the box stays open');
    const rows = await worker.evaluate(() => chrome.storage.session.get(null));
    assert.deepEqual(Object.keys(rows).filter((k) => k.startsWith('butterBranch.')), []);
    await dest.close();
    await page.close();
    pass('new tab: overlay + title, selected reply branched, identity verified, sent once, no line, the original tab as it was, job gone');
  },
};
