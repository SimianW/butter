// A jump from a bookmark's row lands on the bookmark's own first line, 64 px below the scroller's
// top, and nothing flashes: the marker already shows the text. From far, from near by, and from the
// same row again, when there is nowhere to go. One over several paragraphs flashes its margin dot, once
// for each jump. A stale bookmark lands on its question, whose bubble flashes.
import { PARA, RUN, SEL, STALE, T, landingDriver } from '../landing.mjs';

export default {
  name: 'landing',
  description: "A row's jump lands on the bookmark's first line and flashes nothing, or its margin dot; a stale one lands on its question with the bubble's flash",
  scene: { edited: [STALE.turn] },
  store: [PARA, SEL, RUN, STALE],
  async run(qa) {
    const { check } = qa;
    const { openChat, rowJump, land, toStart } = landingDriver(qa);
    const on = (l, dots = 0) => Math.abs(l.line - 64) <= 6 && !l.flash && l.dots === dots; // a line's box is a little taller than its text
    await openChat('light');
    await toStart();
    const far = await land(SEL, () => rowJump(T, SEL));
    check('landing: a far jump ends on the line the bookmark starts on, with no flash', far.moved > 1000 && on(far), far);
    const near = await land(PARA, () => rowJump(T, PARA));
    check('landing: a jump near by ends on its line, with no flash', near.moved < 0 && on(near), near);
    const again = await land(PARA, () => rowJump(T, PARA));
    check('landing: the same row again stays there, with no flash', again.moved === 0 && on(again), again);
    const run = await land(RUN, () => rowJump(T, RUN));
    check('landing: a jump to one over several paragraphs ends on its first one, whose dot flashes once', run.moved > 0 && on(run, 1), run);
    const rerun = await land(RUN, () => rowJump(T, RUN));
    check('landing: the same row again flashes the dot again', rerun.moved === 0 && on(rerun, 1), rerun);
    await toStart();
    const stale = await land(STALE, () => rowJump(STALE.turn, STALE));
    check("landing: a stale bookmark ends on its question, whose bubble flashes", Math.abs(stale.question - 64) <= 2 && stale.flash && !stale.dots, stale);
  },
};
