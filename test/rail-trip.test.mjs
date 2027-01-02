// The trip (extension/rail/trip.js) driven directly, with a recorder for `animate()`: each call's
// element, keyframes and options, whether it was cancelled, and a `finish()` that settles its
// `finished` promise. The chat: a scroller 900 px tall holding content > wrapper > window > turn. It
// has no question bubble, so none is drawn here: the chat's fades, the three dots' lines, and whose
// trip it is. The drawn question: test/rail-trip-chromium.test.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = ['rows', 'look', 'trip']
  .map((name) => fs.readFileSync(new URL(`../extension/rail/${name}.js`, import.meta.url), 'utf8'))
  .join('\n');
const LINES = { n: 1, lines: true, max: 12_000 }, // the three dots
  PLAIN = { n: 1, question: null, max: 12_000 }; // a question that can't be drawn

function setup({ reduce = false } = {}) {
  const animations = [],
    timers = [],
    scrolls = [];
  const element = (name, parent = null) => ({
    name,
    parentElement: parent,
    isConnected: true,
    style: {},
    replaceChildren() {},
    animate(keyframes, options) {
      let finish;
      const a = {
        el: name,
        keyframes,
        options,
        cancelled: false,
        finished: new Promise((r) => (finish = r)),
        cancel() {
          a.cancelled = true;
        },
      };
      a.finish = finish;
      animations.push(a);
      return a;
    },
  });
  const scroller = element('scroller');
  const listeners = [];
  Object.assign(scroller, {
    scrollTop: 2000,
    clientHeight: 900,
    contains: (el) => {
      for (let p = el; p; p = p.parentElement) if (p === scroller) return true;
      return false;
    },
    scrollTo(options) {
      scrolls.push(options);
    },
    addEventListener: (type, callback, options) => listeners.push({ type, callback, options }),
  });
  const content = element('content', scroller),
    wrapper = element('wrapper', content),
    win = element('window', wrapper),
    turn = element('turn', win);
  const ctx = vm.createContext({
    matchMedia: (query) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }),
    getComputedStyle: (el) => ({ opacity: el.opacity ?? '1' }),
    requestAnimationFrame: (callback) => setImmediate(callback),
    setTimeout(callback, ms) {
      timers.push({ callback, ms });
    },
  });
  vm.runInContext(source, ctx, { filename: 'rail/trip.js' });
  const warp = element('warp'),
    streak = element('streak');
  const trip = ctx.ButterRailTrip({
    warp,
    streak,
    asked: element('asked'),
    scroller: () => scroller,
  });
  const of = (name) => animations.filter((a) => a.el === name);
  return {
    trip,
    warp,
    scroller,
    content,
    turn,
    element,
    animations,
    of,
    timers,
    scrolls,
    listeners,
  };
}
const plain = (x) => JSON.parse(JSON.stringify(x));
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r));
};
const OUT = [{ opacity: 1 }, { opacity: 0 }],
  IN = [{ opacity: 0 }, { opacity: 1 }];

test('depart fades the chat out in 140 ms and moves it a little toward the target, with no lines', () => {
  const t = setup();
  t.trip.depart(t.turn, -1, 1, PLAIN);
  assert.equal(t.trip.active, true);
  const [off] = t.of('content');
  assert.deepEqual(plain(off.keyframes), OUT);
  assert.deepEqual(plain(off.options), {
    duration: 140,
    easing: 'cubic-bezier(.2,.7,.4,1)',
    fill: 'forwards',
  });
  assert.deepEqual(plain(t.scrolls), [{ top: 2014, behavior: 'smooth' }]); // the chat moves up
  assert.deepEqual(
    t.timers.map((x) => x.ms).filter((ms) => ms < 1000),
    [140],
  );
  assert.equal(t.of('warp').length + t.of('streak').length, 0);
  assert.equal(t.trip.asked, false);
});

test('the farther the question, the more the leaving chat moves, up to 20 questions', () => {
  const moved = (n) => {
    const t = setup();
    t.trip.depart(t.turn, 1, 1, { ...PLAIN, n });
    return 2000 - t.scrolls[0].top;
  };
  assert.deepEqual(
    [1, 3, 10, 20, 200].map((n) => Math.round(moved(n))),
    [14, 29, 46, 56, 56],
  );
});

test('the three dots: lines fade in and stream while their pages load', () => {
  const t = setup();
  t.trip.depart(t.turn, 1, 1, LINES);
  assert.equal(t.warp.style.visibility, 'visible');
  assert.deepEqual(plain(t.of('warp')[0].keyframes), IN);
  const [loop] = t.of('streak');
  assert.equal(plain(loop.keyframes)[1].transform, 'translateY(420px)');
  assert.equal(loop.options.iterations, Infinity);
  assert.ok(Math.abs(loop.options.duration - 420 / 2.25) < 1e-9, '2.5 screens a second');
});

test('a turn whose content box is not inside the scroller, or is the scroller, is not faded', () => {
  const t = setup();
  t.trip.depart(null, 1, 1, PLAIN);
  t.trip.end();
  const loose = setup();
  loose.content.parentElement = null; // the content box is outside the scroller
  loose.trip.depart(loose.turn, 1, 1, PLAIN);
  loose.trip.end();
  for (const x of [t, loose]) assert.equal(x.of('content').length, 0);
  // A turn two wrappers below the scroller: its third ancestor is the scroller itself.
  const shallow = setup();
  const turn = shallow.element(
    'turn',
    shallow.element('window', shallow.element('wrapper', shallow.scroller)),
  );
  shallow.trip.depart(turn, 1, 1, PLAIN);
  shallow.trip.end();
  assert.equal(shallow.of('scroller').length, 0, 'the scroller is never faded');
});

test('arrive fades the chat in, 200 ms, and scrolls the last `lead` px unless already there', async () => {
  const t = setup();
  t.trip.depart(t.turn, -1, 1, PLAIN);
  t.scrolls.length = 0;
  const done = t.trip.arrive(-24, () => 3000);
  const [off, back] = t.of('content');
  assert.equal(off.cancelled, true);
  assert.deepEqual(plain(back.keyframes), IN);
  assert.deepEqual(plain(back.options), { duration: 200, easing: 'ease-out' });
  assert.deepEqual(plain(t.scrolls), [{ top: 3000, behavior: 'smooth' }]);
  const end = t.listeners.find((x) => x.type === 'scrollend');
  assert.equal(end.options.once, true);
  end.callback();
  await done;
  assert.equal(t.timers.at(-1).ms, 1500, 'scrollend or 1.5 s');
  assert.equal(t.trip.active, true, 'still fading in');
  back.finish();
  await settle();
  assert.equal(t.trip.active, false);

  const there = setup();
  there.trip.depart(there.turn, -1, 1, PLAIN);
  there.scrolls.length = 0;
  const at = there.trip.arrive(-24, () => there.scroller.scrollTop + 0.5);
  assert.equal(there.scrolls.length, 0);
  there.of('content')[1].finish();
  await at;
  assert.equal(await there.trip.arrive(-24, () => 0), undefined, 'no trip: resolves at once');
});

test('the lines fade out as the chat fades in, and are gone after it, even on a busy page', async () => {
  const t = setup();
  t.trip.depart(t.turn, 1, 1, LINES);
  t.trip.arrive(24, () => 1500);
  const [fadeIn, out] = t.of('warp');
  assert.deepEqual(plain(out.keyframes), OUT);
  t.timers.find((x) => x.ms === 500).callback(); // the fade's end was never heard of
  await settle();
  assert.equal(t.trip.active, false);
  assert.equal(t.warp.style.visibility, 'hidden');
  assert.deepEqual(
    [fadeIn, out, t.of('streak')[0]].map((a) => a.cancelled),
    [true, true, true],
  );
});

test('end puts everything back at once, before and during the arrival', () => {
  for (const arriving of [false, true]) {
    const t = setup();
    t.trip.depart(t.turn, 1, 1, LINES);
    if (arriving) t.trip.arrive(24, () => 1500);
    t.trip.end();
    assert.equal(t.trip.active, false);
    assert.ok(t.animations.every((a) => a.cancelled));
    assert.equal(t.warp.style.visibility, 'hidden');
  }
});

test('a click while a trip arrives departs anew, the chat fading out from where it is', () => {
  const t = setup();
  t.trip.depart(t.turn, 1, 1, PLAIN);
  t.trip.arrive(0, () => 2000);
  assert.equal(t.trip.take(2), false, 'one arriving is not taken over');
  t.content.opacity = '0.4';
  t.trip.depart(t.turn, 1, 2, PLAIN);
  assert.deepEqual(plain(t.of('content').at(-1).keyframes), [{ opacity: 0.4 }, { opacity: 0 }]);
  assert.ok(
    t
      .of('content')
      .slice(0, -1)
      .every((a) => a.cancelled),
  );
});

test('redirect keeps the chat hidden; the lines come, turn around and go with what it shows', () => {
  const t = setup();
  t.trip.depart(t.turn, -1, 1, PLAIN);
  t.trip.redirect(1, 2, LINES);
  assert.equal(t.warp.style.visibility, 'visible');
  t.trip.redirect(1, 3, LINES);
  assert.equal(t.of('streak').length, 1, 'the same way: they stream on');
  t.trip.redirect(-1, 4, LINES);
  const [first, second] = t.of('streak');
  assert.equal(first.cancelled, true);
  assert.equal(plain(second.keyframes)[1].transform, 'translateY(-420px)');
  t.trip.redirect(1, 5, PLAIN);
  assert.equal(second.cancelled, true);
  assert.equal(t.warp.style.visibility, 'hidden');
  assert.deepEqual(
    t.timers.map((x) => x.ms).filter((ms) => ms < 1000),
    [140, 140, 140, 140, 140],
  );
  assert.equal(t.of('content').length, 1, 'the chat stays hidden');
  assert.equal(t.of('content')[0].cancelled, false);
});

test('end(tok) ignores other tokens and a trip that is arriving; take(tok) hands the trip over', () => {
  const t = setup();
  assert.equal(t.trip.take(5), false, 'no trip to take');
  t.trip.end(); // nothing to end
  assert.equal(t.animations.length, 0);
  t.trip.depart(t.turn, 1, 1, PLAIN);
  t.trip.end(2);
  assert.equal(t.trip.active, true);
  assert.equal(t.trip.take(2), true);
  t.trip.end(1);
  assert.equal(t.trip.active, true, 'jump 1 no longer owns it');
  t.trip.end(2);
  assert.equal(t.trip.active, false);
  t.trip.depart(t.turn, 1, 3, PLAIN);
  t.trip.arrive(0, () => 2000);
  t.trip.end(3);
  assert.equal(t.trip.active, true, 'it ends by itself');
});

test('reduced motion: nothing scrolls or streams; the chat and the lines still fade', () => {
  const t = setup({ reduce: true });
  t.trip.depart(t.turn, -1, 1, LINES);
  assert.equal(t.scrolls.length, 0);
  assert.equal(t.of('streak').length, 0);
  assert.equal(t.of('content').length, 1);
  assert.equal(t.warp.style.visibility, 'visible');
  t.trip.redirect(1, 2, LINES);
  assert.equal(t.of('streak').length, 0);
  t.trip.arrive(0, () => 3000); // reduced motion lands with no lead
  assert.equal(t.scrolls.length, 0);
});

test('a scroller 0 px tall still streams the lines with a finite duration', () => {
  const t = setup();
  t.scroller.clientHeight = 0; // the chat collapsed before the trip departed or turned around
  t.trip.depart(t.turn, -1, 1, LINES);
  t.trip.redirect(1, 2, LINES);
  const loops = t.of('streak');
  assert.equal(loops.length, 2);
  for (const loop of loops)
    assert.ok(Number.isFinite(loop.options.duration), 'Element.animate throws on Infinity');
});

test('a trip that nobody ends ends itself, a second after its jump could last', async () => {
  const t = setup();
  t.trip.depart(t.turn, 1, 1, LINES);
  t.trip.redirect(1, 2, LINES); // a takeover has the first one's time
  t.timers.find((x) => x.ms === 13_000).callback();
  await settle();
  assert.equal(t.trip.active, false);
  assert.ok(t.animations.every((a) => a.cancelled));
});

test('an arrival that fails halfway still ends', async () => {
  const t = setup();
  t.trip.depart(t.turn, 1, 1, PLAIN);
  t.content.animate = () => {
    throw new Error('refused');
  };
  assert.throws(() => t.trip.arrive(0, () => 2000));
  t.trip.end(1); // the jump gives up: it leaves an arriving trip to itself
  t.timers.find((x) => x.ms === 500).callback();
  await settle();
  assert.equal(t.trip.active, false);
  assert.equal(t.of('content')[0].cancelled, true, 'the chat shows');
});
