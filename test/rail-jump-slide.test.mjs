// Issue #160: a far jump's slide-in snapped its last part instead of sliding. The trip's arrive,
// when no question is drawn, slides the chat the last `lead` px onto the target with the browser's smooth scrolling; the pin's
// ResizeObserver, seeing a turn below the target grow mid-slide, wrote scrollTop to the landing spot,
// which stops a smooth scroll in Chrome and lands the rest of the way in one frame. The jump
// (extension/rail/jump.js) runs over the chat in test/helpers/rail-jump-setup.mjs with a trip whose
// arrive is a smooth scroll the test moves on, frame by frame.
import assert from 'node:assert/strict';
import test from 'node:test';
import { setup } from './helpers/rail-jump-setup.mjs';

// q2 is 1436 px away in a chat of 700 px turns: a trip, going down. It waits `lead` = 24 px short
// of its landing spot (1436) while hidden, then slides in.
const LAND = 1500 - 64,
  LEAD = 24;

// The trip's arrive as the browser runs it. With a lead and away from `top()`, a smooth scroll from
// where the chat waits to `top()`, which `slide.at(f)` moves to fraction f of the way while it runs; any other
// write to scrollTop while it runs stops it there and ends it, as a script's write stops a smooth
// scroll in Chrome (`slide.cut`: that write). Otherwise no scroll, only the fade (`slide.runs`
// false). Either way the arrive resolves on `slide.end()` (or when cut, as on scrollend);
// `reject`: it rejects at once instead.
function sliding(nav, { reject = false } = {}) {
  const slide = { runs: false, cut: null, from: 0, to: 0, moving: false, end: () => {} };
  let top = nav.scroller.scrollTop;
  Object.defineProperty(nav.scroller, 'scrollTop', {
    get: () => top,
    set(v) {
      top = v;
      if (slide.runs && !slide.moving) {
        slide.cut = v;
        slide.end();
      }
    },
  });
  slide.at = (f) => {
    if (!slide.runs) return;
    slide.moving = true;
    nav.scroller.scrollTop = slide.from + (slide.to - slide.from) * f;
    slide.moving = false;
  };
  nav.trip.arrive = function (lead, to) {
    nav.trips.push(['arrive', this.tok, nav.now(), lead]);
    this.tok = null;
    if (reject) return Promise.reject(new Error('arrive failed'));
    slide.runs = !!(to && lead) && Math.abs(to() - top) >= 1;
    if (slide.runs) [slide.from, slide.to] = [top, to()];
    return new Promise((r) => {
      slide.end = () => {
        slide.runs = false;
        r();
      };
    });
  };
  return slide;
}

// Starts the far jump to q2 and steps until its trip arrives: the slide has begun.
async function slideIn(opts) {
  const nav = setup({ count: 10, gap: 700, ...opts });
  const slide = sliding(nav);
  nav.jump.go(2);
  await nav.run(8000, () => nav.of('arrive').length > 0);
  assert.equal(nav.of('arrive').length, 1, 'control: the trip arrived');
  return { nav, slide };
}

test('a turn below the target growing mid-slide does not cut the slide short', async () => {
  const { nav, slide } = await slideIn();
  assert.deepEqual([slide.runs, slide.from, slide.to], [true, LAND - LEAD, LAND], 'control');
  slide.at(0.5);
  nav.resize(nav.els.get('q3')); // a turn below mounts or grows: the target does not move
  assert.equal(
    slide.cut,
    null,
    `bug: the pin wrote scrollTop ${slide.cut} mid-slide, stopping the smooth scroll there`,
  );
  assert.equal(nav.scroller.scrollTop, LAND - LEAD / 2, 'still sliding');
  slide.at(1);
  slide.end();
  await nav.run(3000);
  assert.equal(nav.scroller.scrollTop, LAND);
  assert.equal(nav.st.pinned, true);
  // Pinned again after the slide: the pin corrects at once.
  nav.els.get('q2').top += 50;
  nav.resize(nav.els.get('q2'));
  assert.equal(nav.scroller.scrollTop, LAND + 50, 'the pin follows again once stopped');
});

test('reduced motion: no slide runs, so the pin keeps correcting while the chat fades in', async () => {
  const { nav, slide } = await slideIn({ reduced: true });
  assert.equal(slide.runs, false, 'control: no lead, no smooth scroll');
  assert.equal(nav.scroller.scrollTop, LAND);
  nav.els.get('q2').top += 50; // a turn above it grows during the fade
  nav.resize(nav.els.get('q2'));
  assert.equal(nav.scroller.scrollTop, LAND + 50, 'corrected at once, not after the fade');
  slide.end();
  await nav.run(3000);
  assert.equal(nav.scroller.scrollTop, LAND + 50);
});

test('the target moving mid-slide is aligned as soon as the slide stops', async () => {
  const { nav, slide } = await slideIn();
  slide.at(0.5);
  nav.els.get('q2').top += 80; // a turn above it grows: the slide heads for a stale top
  nav.resize(nav.els.get('q2'));
  slide.at(1); // where it was headed when it began
  slide.end();
  await nav.step();
  assert.equal(nav.scroller.scrollTop, LAND + 80, 'aligned in the frame the slide stopped');
});

test('the reader stopping the slide: nothing stays pinned or followed', async () => {
  const { nav, slide } = await slideIn();
  slide.at(0.5);
  nav.jump.cancel(); // the reader's wheel; their scroll then stops the slide
  slide.end();
  await nav.run(3000);
  assert.deepEqual([nav.st.pinned, nav.st.flying], [false, false]);
  const at = nav.scroller.scrollTop;
  nav.els.get('q2').top += 80;
  nav.resize(nav.els.get('q2'));
  nav.resize(nav.els.get('q3'));
  assert.equal(nav.scroller.scrollTop, at, 'no longer followed');
});

test('a click mid-slide: the new jump pins and follows its own question', async () => {
  const { nav, slide } = await slideIn();
  slide.at(0.5);
  nav.jump.go(3); // q3 is near now: a glide, whose scroll stops the slide
  nav.scroller.emit('scrollend');
  await nav.run(3000);
  assert.deepEqual([nav.st.active, nav.st.pinned], ['q3', true]);
  assert.equal(nav.scroller.scrollTop, 2200 - 64);
  nav.els.get('q3').top += 40;
  nav.resize(nav.els.get('q4'));
  assert.equal(nav.scroller.scrollTop, 2200 - 64 + 40, 'followed: nothing suppresses its pin');
});

test('the deadline passing mid-slide: the target is still aligned, and stays pinned', async () => {
  const { nav, slide } = await slideIn();
  slide.at(0.5);
  await nav.run(12_000, () => false, 100); // past the trip's 12 s deadline, still sliding
  nav.els.get('q2').top += 80;
  nav.resize(nav.els.get('q2'));
  slide.at(1);
  slide.end();
  await nav.run(3000);
  assert.equal(nav.scroller.scrollTop, LAND + 80, 'aligned although settle no longer runs');
  assert.equal(nav.st.pinned, true);
  nav.els.get('q2').top += 20;
  nav.resize(nav.els.get('q3'));
  assert.equal(nav.scroller.scrollTop, LAND + 100, 'and followed');
});

test('an arrive that fails leaves the question pinned and followed', async () => {
  const nav = setup({ count: 10, gap: 700 });
  sliding(nav, { reject: true });
  let failed = null;
  nav.jump.go(2).catch((e) => (failed = e));
  await nav.run(8000, () => failed);
  assert.match(String(failed), /arrive failed/, 'control: the jump saw it fail');
  assert.equal(nav.st.pinned, true);
  nav.els.get('q2').top += 50;
  nav.resize(nav.els.get('q3'));
  assert.equal(nav.scroller.scrollTop, LAND + 50);
});
