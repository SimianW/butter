// Earlier history: a jump to a bookmark in unloaded history, from the earlier-history card, loads its
// pages and lands on its text.
import { landingDriver, mark } from '../landing.mjs';

const EARLY = mark(2, 2);

export default {
  name: 'landing-earlier',
  description: 'A jump to a bookmark in unloaded history loads its pages and lands on its text, with no flash',
  scene: { first: 7, pageDelay: 300 },
  store: [EARLY],
  async run(qa) {
    const { open, page, check, pages } = qa;
    const { earlierRowJump, land } = landingDriver(qa);
    await open('light');
    await page.waitForFunction(() => document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.bdot:not(.gone)').length === 1, null, { timeout: 5000 });
    const l = await land(EARLY, async () => {
      await earlierRowJump(EARLY);
      await page.waitForFunction((id) => document.querySelector(`[data-fx-answer="${id}"]`), qa.answer(EARLY.turn), { timeout: 15000 });
    });
    check('landing: a bookmark in unloaded history: its pages load and the jump ends on its text, with no flash', pages() >= 2 && Math.abs(l.line - 64) <= 6 && !l.flash, { ...l, pages: pages() });
  },
};
