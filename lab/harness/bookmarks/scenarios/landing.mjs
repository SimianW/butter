// A jump from a bookmark's row lands on the bookmark's own first line, 64 px below the scroller's
// top, and nothing flashes: the marker already shows the text. From far, from near by, and from the
// same row again, when there is nowhere to go. A stale bookmark lands on its question, whose bubble
// flashes.
import { PARA, SEL, STALE, T, landingDriver } from '../landing.mjs';

export default {
  name: 'landing',
  description: "A row's jump lands on the bookmark's first line and flashes nothing; a stale one lands on its question with the bubble's flash",
  scene: { edited: [STALE.turn] },
  store: [PARA, SEL, STALE],
  async run(qa) {
    const { check } = qa;
    const { openChat, rowJump, land, toStart } = landingDriver(qa);
    const on = (l) => Math.abs(l.line - 64) <= 6 && !l.flash; // a line's box is a little taller than its text
    await openChat('light');
    await toStart();
    const far = await land(SEL, () => rowJump(T, SEL));
    check('landing: a far jump ends on the line the bookmark starts on, with no flash', far.moved > 1000 && on(far), far);
    const near = await land(PARA, () => rowJump(T, PARA));
    check('landing: a jump near by ends on its line, with no flash', near.moved < 0 && on(near), near);
    const again = await land(PARA, () => rowJump(T, PARA));
    check('landing: the same row again stays there, with no flash', again.moved === 0 && on(again), again);
    await toStart();
    const stale = await land(STALE, () => rowJump(STALE.turn, STALE));
    check("landing: a stale bookmark ends on its question, whose bubble flashes", Math.abs(stale.question - 64) <= 2 && stale.flash, stale);
  },
};
