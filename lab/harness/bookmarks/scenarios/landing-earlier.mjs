// Earlier history: a jump to a bookmark in unloaded history, from the earlier-history card, loads its
// pages and lands on its text; one over several paragraphs, as here, flashes its margin dot.
import { landingDriver, mark } from '../landing.mjs';
import { railWait } from '../../driver/rail.mjs';

const EARLY = { ...mark(2, 2), spans: true };

export default {
  name: 'landing-earlier',
  description: 'A jump to a bookmark in unloaded history loads its pages and lands on its text; its margin dot flashes',
  scene: { first: 7, pageDelay: 300 },
  store: [EARLY],
  async run(qa) {
    const { open, page, check, pages } = qa;
    const { earlierRowJump, land } = landingDriver(qa);
    await open('light');
    await railWait(page, () => document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.bdot:not(.gone)').length === 1, null, { timeout: 5000 });
    const l = await land(EARLY, async () => {
      await earlierRowJump(EARLY);
      await page.waitForFunction((id) => document.querySelector(`[data-fx-answer="${id}"]`), qa.answer(EARLY.turn), { timeout: 15000 });
    });
    check('landing: a bookmark in unloaded history: its pages load and the jump ends on its text, and its margin dot flashes once', pages() >= 2 && Math.abs(l.line - 64) <= 6 && !l.flash && l.dots === 1, { ...l, pages: pages() });
  },
};
