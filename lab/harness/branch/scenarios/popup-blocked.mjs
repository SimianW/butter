// ---- Pop-up blocked: no new tab; the box keeps the question and says why in a foot that shows
// only then (the reason in --err on the left, wrapping, as an alert; "Esc close" on the right), the
// job is dropped, and a later Enter works once pop-ups are allowed: that Enter removes the foot at
// once. Near the viewport's bottom edge, the box that grows by the foot stays inside the viewport.
// The blocked case is simulated where Butter calls window.open (driver.mjs `blocker`).
import assert from 'node:assert/strict';
import { blocker, boxClosed, chipOf, foot, HOST, inShadow, rects, select, sentInBranch, settle } from '../driver.mjs';

const BLOCKED = 'Chrome blocked the new tab. Allow pop-ups for chatgpt.com, then try again.';

// Select the quote and open the question box with `question` typed.
const openBox = async (page, question = 'What does RAG mean here?') => {
  await select(page);
  await chipOf(page).waitFor();
  await settle(page);
  await chipOf(page).click();
  await inShadow(page, 'textarea').fill(question);
};

// The question box and the quote, in viewport coordinates.
const boxAndQuote = (page) =>
  page.evaluate((host) => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#quote'));
    return {
      box: document.querySelector(host).shadowRoot.querySelector('.qpop').getBoundingClientRect().toJSON(),
      quote: range.getBoundingClientRect().toJSON(),
      height: innerHeight,
    };
  }, HOST);

export default {
  name: 'popup-blocked',
  description: "A blocked pop-up: no new tab, the question kept in the box with the whole reason in a foot (--err, alert, Esc close on the right), the job dropped; Enter works once pop-ups are allowed and removes the foot; near the bottom edge the grown box stays in the viewport",
  async run({ open, context, worker, capture, pass }) {
    const page = await open();
    await openBox(page);
    const pages = context.pages().length;
    const block = await blocker(context, page);
    await block(true);
    assert.equal((await foot(page)).shown, false, 'no foot before the Enter');
    await inShadow(page, 'textarea').press('Enter');
    await page.waitForTimeout(1_000);
    assert.equal(context.pages().length, pages, 'no new tab opened');
    assert.equal(await inShadow(page, 'textarea').inputValue(), 'What does RAG mean here?');
    const f = await foot(page);
    assert.equal(f.shown, true, 'the foot shows with the reason');
    assert.equal(f.reason, BLOCKED, 'the reason');
    assert.equal(f.role, 'alert', 'the reason is an alert');
    assert.equal(f.color, f.err, 'the reason in --err');
    assert.equal(f.esc, 'Esc close', 'Esc close on the right');
    assert.ok(f.escRight && f.reasonLeft, `reason left, Esc close right ${JSON.stringify(f)}`);
    assert.ok(f.whole, 'the whole reason shows, not cut off');
    assert.equal((await rects(page)).chip, null, 'button stays hidden while the box stays open');
    const rows = await worker.evaluate(() => chrome.storage.session.get(null));
    assert.deepEqual(Object.keys(rows).filter((k) => k.startsWith('butterBranch.')), [], 'job dropped');
    await settle(page);
    await capture(page, 'blocked', 1280, 'light');
    // The question box still works once pop-ups are allowed; that Enter removes the foot at once,
    // while the box waits for the new tab's claim.
    await block(false);
    await block.detach();
    // The box closes once the new tab claims the job, which can be soon after the Enter: an
    // observer records whether the box was still open when the foot went.
    await page.evaluate((host) => {
      const box = document.querySelector(host).shadowRoot.querySelector('.qpop');
      window.footGone = null;
      new MutationObserver((records) => {
        if (window.footGone === null && records.some((r) => [...r.removedNodes].some((n) => n.classList?.contains('foot'))))
          window.footGone = { boxOpen: box.isConnected };
      }).observe(box, { childList: true });
    }, HOST);
    const next = context.waitForEvent('page');
    await inShadow(page, 'textarea').press('Enter');
    await page.waitForFunction(() => window.footGone !== null, null, { timeout: 2_000 }).catch(() => {});
    assert.deepEqual(await page.evaluate(() => window.footGone), { boxOpen: true }, 'the next Enter removes the foot, the box still open');
    const dest = await next;
    await sentInBranch(dest, { timeout: 20_000 });
    await boxClosed(page);
    await dest.close();
    await page.close();
    pass('pop-up blocked: no tab, question kept with the reason in a foot that the next Enter removes; a later Enter works');

    // Near the bottom edge: the box opens under the quote with less room left below it than the
    // foot takes. Measure the room at the top of the chat, then push the quote down to leave 20 px.
    const probe = await open();
    await openBox(probe);
    await settle(probe);
    const room = (g) => g.height - 16 - g.box.bottom;
    const pad = Math.round(room(await boxAndQuote(probe)) - 20);
    await probe.close();
    const low = await open(`pad=${pad}`);
    await openBox(low);
    await settle(low);
    const rest = await boxAndQuote(low);
    assert.ok(rest.box.top >= rest.quote.bottom, `low: the bare box opens under the quote ${JSON.stringify(rest)}`);
    assert.ok(room(rest) < 30, `low: less room below than a foot takes (${room(rest)} px)`);
    const lowBlock = await blocker(context, low);
    await lowBlock(true);
    await inShadow(low, 'textarea').press('Enter');
    await inShadow(low, '.foot').waitFor();
    await settle(low);
    const grown = await boxAndQuote(low);
    assert.ok(grown.box.height > rest.box.height, 'low: the box grew by the foot');
    assert.ok(grown.box.top >= 16 && grown.box.bottom <= grown.height - 16 + 0.5, `low: the grown box inside the viewport ${JSON.stringify(grown)}`);
    assert.ok(
      grown.box.bottom <= grown.quote.top - 8 + 0.5 || grown.box.top >= grown.quote.bottom,
      `low: the grown box does not cover the quote ${JSON.stringify(grown)}`,
    );
    await capture(low, 'blocked-low', 1280, 'light');
    await lowBlock(false);
    await lowBlock.detach();
    await inShadow(low, 'textarea').press('Escape');
    await low.close();
    pass('pop-up blocked near the bottom edge: the box grown by the foot stays inside the viewport, off the quote');
  },
};
