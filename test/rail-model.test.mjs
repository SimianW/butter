// The rail presentation model (extension/rail/model.js) through its interface: geometry, the
// hover wave and what lights a tick, and the bookmark dots and names. The card, its keys and the
// earlier wait are in test/rail-card.test.mjs. Browser facts (focus, hit-testing, pixels) stay
// in lab/harness/bookmarks-qa.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  box,
  conv,
  dotAt,
  EARLIER,
  questions,
  rail,
  RailModel,
  REST,
  top,
} from './helpers/rail-model.mjs';

test('the rail inset keeps overlay scrollbars clear and follows a gutter that comes and goes', () => {
  for (const gutter of [0, 15, 20]) {
    const r = rail({ gutter });
    const inset = () => r.m.layout(1200).css.find(([k]) => k === '--r')[1];
    assert.equal(inset(), `${gutter ? 200 + gutter + 4 : 212}px`);
    assert.equal(r.m.inset(1200), parseFloat(inset()));
    r.point(2);
    assert.equal(inset(), `${gutter ? 200 + gutter + 4 : 212}px`, 'hover keeps it');
    r.m.measure(box(900, 15));
    assert.equal(inset(), '219px');
    r.m.measure(box(900, 0));
    assert.equal(inset(), '212px', 'replaced, not accumulated');
  }
  assert.equal(RailModel().inset(1200), 0, 'before a box');
});

test('the rail shows from two questions in a wide enough chat, or for one with a bookmark or unloaded history', () => {
  assert.equal(rail({ count: 2 }).m.shows(false), true);
  const r = rail({ count: 1 });
  assert.equal(r.m.shows(false), false, 'one question: nowhere else to go');
  r.marks({ q0: [false] });
  assert.equal(r.m.shows(false), true, 'but a bookmark to go to');
  r.marks({});
  assert.equal(r.m.shows(false), false);
  assert.equal(rail({ count: 0 }).m.shows(false), false, 'no question: no rail');
  const e = rail({ count: 1, hasPrev: true });
  assert.equal(e.m.shows(false), true, 'one question and the three dots');
  assert.equal(e.m.layout(1200).moreHidden, false);
  assert.equal(e.m.shows(true), false, 'the rail switched off');
  e.m.measure({ ...box(), width: 559 });
  assert.equal(e.m.shows(false), false, 'narrower than 560 px');
});

test('one question: one tick lit at the active scale, no three dots, the rail centred and 34 px high', () => {
  const r = rail({ count: 1, marks: { q0: [false] } });
  const l = r.m.layout(1200),
    css = Object.fromEntries(l.css);
  assert.equal(l.bars.length, 1);
  assert.equal(l.moreHidden, true);
  assert.equal(css['--pitch'], '14px');
  // The reading region runs 52..760 px; the rail is 2 × 10 px padding and one 14 px pitch.
  assert.equal(css['--y'], `${406 - 34 / 2}px`);
  assert.equal(r.m.tickY(0), 406, "the tick on the reading region's centre");
  r.kick(['q0']); // the question on screen: the lit band
  r.settle();
  assert.deepEqual(r.bars(), [[1.75, 1, 1]], 'ACTIVE: 21 px');
  // Opening shows the prediction, the latest question, which is the only one.
  r.m.opening(true);
  r.render();
  assert.deepEqual(r.bars(), [[1.75, 1, 1]]);
  r.m.opening(false);
  // The wave under the pointer, and back.
  r.point(0);
  r.settle();
  assert.deepEqual(r.bars(), [[2.6, 1, 1.6]]);
  r.m.leave();
  r.kick();
  r.settle();
  assert.deepEqual(r.bars(), [[1.75, 1, 1]]);
  // Any y over the rail is the one tick; there are no three dots above it.
  const t = top(r.m);
  assert.deepEqual(
    [t - 16, t - 1, t, t + 13, t + 1000].map((y) => r.m.indexAt(y)),
    [0, 0, 0, 0, 0],
  );
});

test("one question's bookmark: its dot 4 px left of the single tick, on its row", () => {
  const r = rail({ count: 1, marks: { q0: [false] } });
  r.kick(['q0']);
  r.settle();
  const d = r.decorate();
  assert.deepEqual(
    d.dots.map((x) => [x.id, x.q, x.size, x.look]),
    [['q0', 0, 4, 'solid']],
  );
  assert.deepEqual(d.labels, ['Question 0 · Bookmark: B0']);
  // Right edge: the 21 px lit tick and the 4 px gap; centre: 10 px padding and half a pitch.
  assert.deepEqual(dotAt(r.dots.get('q0'), 4), { right: 25, center: 17 });
  assert.deepEqual(r.marks({}).drop, [['q0', true]], 'removed: it fades out');
});

test('history prepended during a wave keeps each tick with its question; new ones start at rest', () => {
  const r = rail();
  r.point(2);
  r.frame();
  r.frame();
  const before = new Map(r.bars().map((b, j) => [`q${j}`, b]));
  assert.ok(before.get('q2')[0] > 1 && before.get('q2')[0] < 2.6, 'mid-wave');
  r.m.page({ conv, before: 'q0', hasPrev: true, items: questions(2, -2) });
  r.render();
  const after = r.bars();
  assert.deepEqual(after.slice(0, 2), [REST, REST]);
  for (let j = 0; j < 5; j++) assert.deepEqual(after[j + 2], before.get(`q${j}`), `q${j}`);
  assert.equal(r.m.qs[4].id, 'q2');
  assert.equal(r.m.index('q2'), 4);
});

test('what lights a tick: opening over a flying jump over the lit band and the pinned question', () => {
  const r = rail();
  const show = (ids) => (r.kick(ids), r.settle(), r.lit());
  assert.deepEqual(show(['q1']), [1], 'the band');
  r.m.setActive('q3');
  r.m.journey({ pinned: true });
  assert.deepEqual(show(['q1']), [1, 3], 'the band and the pinned question');
  r.m.journey({ flying: true });
  assert.deepEqual(show(['q1']), [3], 'flying: its target alone');
  r.m.opening(true);
  assert.deepEqual(show(['q1']), [4], 'opening: the latest question');
  r.m.opening(false);
  r.m.journey({ flying: false, pinned: false });
  assert.deepEqual(show(['q1']), [1]);
  assert.equal(r.m.setActive('q3'), false, 'the active tick did not move');
  assert.equal(r.m.setActive('q0'), true);
});

test('a chat opening shows its prediction at once: the latest tick lit without easing', () => {
  const r = rail();
  r.m.opening(true);
  r.m.page({ conv, before: null, hasPrev: false, items: questions(6) });
  const l = r.render();
  assert.deepEqual(l.bars.at(-1), ['scale(1.750, 1.000)', '1.000']);
  assert.deepEqual(l.bars[0], ['scale(1.000, 1.000)', '0.400']);
});

test('the rail turned off between frames: the pending frame stops the wave, and it starts again on Back', () => {
  const r = rail();
  r.point(2);
  r.frame();
  r.m.leave();
  r.kick();
  assert.equal(r.due(), true);
  r.m.open(null); // the home page: the questions go before the bars do
  r.render();
  assert.equal(r.frame(), null);
  assert.equal(r.m.moving, false);
  r.kick();
  assert.equal(r.due(), false, 'no frame while the rail is off');
  r.m.open(conv);
  r.render();
  assert.equal(r.m.qs.length, 5, 'the conversation was kept');
  r.point(2);
  r.settle();
  assert.deepEqual(r.bars()[2], [2.6, 1, 1.6]);
});

test("a frame whose timestamp predates the kick keeps every tick's line between its start and its target", () => {
  const r = rail();
  r.point(2);
  r.settle();
  const swollen = r.bars();
  assert.deepEqual(swollen[2], [2.6, 1, 1.6]);
  r.advance(1000); // the page was busy after the frame started
  r.m.leave();
  r.kick(); // stores the newer time
  const between = () =>
    r.bars().forEach((b, i) =>
      b.forEach((v, k) => {
        const lo = Math.min(swollen[i][k], REST[k]) - 0.001,
          hi = Math.max(swollen[i][k], REST[k]) + 0.001;
        assert.ok(v >= lo && v <= hi, `bar ${i}, axis ${k}: ${v}`);
      }),
    );
  r.frame(10_000); // earlier than the kick by much more than one frame
  between();
  r.frame(10_001);
  between();
  r.settle();
  assert.deepEqual(
    r.bars(),
    swollen.map(() => REST),
  );
});

test('the wave converges without overshoot, stays finite over long frames, and goes quiet at rest', () => {
  const r = rail({ count: 60, hasPrev: true });
  const pitch = r.m.tickY(1) - r.m.tickY(0);
  r.point(30);
  const target = r.bars().map((_, i) => {
    const d = ((i - 30) * pitch) / 20,
      g = Math.exp((-d * d) / 2);
    return [1 + 1.6 * g, i === 30 ? 1 : 0.4 + 0.35 * g, 1 + 0.6 * g];
  });
  let previous = r.bars();
  for (let i = 0; i < 100 && r.due(); i++) {
    r.advance(i === 0 ? 60_000 : 16);
    r.frame();
    const now = r.bars();
    now.forEach((b, j) =>
      b.forEach((v, k) => {
        assert.ok(Number.isFinite(v));
        const lo = Math.min(previous[j][k], target[j][k]) - 0.001,
          hi = Math.max(previous[j][k], target[j][k]) + 0.001;
        assert.ok(v >= lo && v <= hi, `bar ${j}, axis ${k}: ${v}`);
      }),
    );
    previous = now;
  }
  assert.equal(r.due(), false);
  previous.forEach((b, j) => b.forEach((v, k) => assert.ok(Math.abs(v - target[j][k]) <= 0.001)));
  // At rest: a kick runs one frame that changes nothing and asks for no other.
  r.kick();
  const f = r.frame();
  assert.deepEqual(f.bars, []);
  assert.equal(f.moving, false);
  assert.equal(r.m.moving, false);
});

test('a bookmark dot keeps 4 px from its tick through every wave frame and stays inside the rail', () => {
  const r = rail({ count: 8 });
  const d = r.marks({ q1: [false], q3: [false, false], q6: [true] });
  assert.deepEqual(
    d.dots.map((x) => [x.id, x.create, x.q, x.size, x.look]),
    [
      ['q1', true, 1, 4, 'solid'],
      ['q3', true, 3, 4, 'solid'],
      ['q6', true, 6, 4, 'hollow'],
    ],
  );
  const pitch = r.m.tickY(1) - r.m.tickY(0);
  const beside = () => {
    const bars = r.bars();
    for (const [id, t] of r.dots) {
      const q = Number(id.slice(1)),
        x = dotAt(t, 4);
      assert.ok(Math.abs(x.right - (12 * bars[q][0] + 4)) <= 0.02, `${id}: ${x.right}`);
      assert.ok(Math.abs(x.center - (10 + (q + 0.5) * pitch)) <= 0.01, `${id} on its row`);
      assert.ok(6 + x.right + 4 <= 52, `${id} inside the rail`);
    }
  };
  beside();
  assert.equal(dotAt(r.dots.get('q1'), 4).right, 16, 'at rest: 12 + 4');
  r.point(3);
  let widest = 0;
  while (r.due()) {
    r.frame();
    beside();
    widest = Math.max(widest, ...[...r.dots.values()].map((t) => dotAt(t, 4).right));
  }
  assert.ok(Math.abs(widest - (12 * 2.6 + 4)) <= 0.01, `follows a 31 px tick: ${widest}`);
  r.m.leave();
  r.kick();
  while (r.due()) {
    r.frame();
    beside();
  }
  assert.equal(
    r.marks({ q1: [false], q3: [false] }).dots.every((x) => !x.create),
    true,
  );
});

test('however many questions there are, a dot is 4 px, with room for its ring, and clear of the next row’s', () => {
  for (const count of [6, 97, 120, 1000]) {
    const r = rail({ count });
    assert.ok(r.m.tickY(1) - r.m.tickY(0) >= 6, `${count} questions`);
    const [live, stale] = r.marks({ q2: [false], q5: [true] }).dots;
    assert.deepEqual([live.size, live.look], [4, 'solid']);
    assert.deepEqual([stale.size, stale.look], [4, 'hollow']);
  }
});

test("earlier history's dot: 4 px, solid, 4 px left of the three dots on their row; still under the pointer", () => {
  const r = rail({ count: 4, hasPrev: true });
  const d = r.marks({ '-1': [true, false], q1: [false] });
  assert.deepEqual(d.dots[0], {
    id: EARLIER,
    create: true,
    fresh: false,
    q: EARLIER,
    size: 4,
    look: null,
  });
  assert.deepEqual(dotAt(r.dots.get(EARLIER), 4), { right: 21, center: 18 });
  r.point(EARLIER);
  r.settle();
  assert.deepEqual(dotAt(r.dots.get(EARLIER), 4), { right: 21, center: 18 });
  // All of earlier history loaded: the three dots go, and their dot with them, at once.
  r.m.page({ conv, before: 'q0', hasPrev: false, items: [] });
  r.render();
  assert.equal(r.dots.has(EARLIER), false);
});

test('names: a tick says what its question holds; the three dots append the earlier label', () => {
  const r = rail({ count: 3, hasPrev: true });
  const hint = 'Go to the first question. Earlier ones load on the way.';
  let d = r.marks({ '-1': [false, false], q1: [false] });
  assert.equal(d.more, `${hint} · Earlier questions · 2 bookmarks: B0; B1`);
  assert.deepEqual(d.labels, ['Question 0', 'Question 1 · Bookmark: B0', 'Question 2']);
  d = r.marks({});
  assert.equal(d.more, hint);
  r.m.lang(true);
  assert.equal(r.decorate().more, '回到第一个问题，途中加载更早的内容');
});

test("a question's last bookmark deleted: its dot fades out; with the rail off it goes at once", () => {
  const r = rail({ count: 4 });
  r.marks({ q1: [false] });
  assert.deepEqual(r.marks({}).drop, [['q1', true]]);
  r.marks({ q2: [false] });
  r.render(true); // the rail off
  assert.deepEqual(r.marks({}).drop, [['q2', false]]);
});

test('the tick under a y: the three dots above the first tick while history is unloaded; clamped at both ends', () => {
  const e = rail({ count: 3, hasPrev: true });
  const t = top(e.m);
  assert.deepEqual(
    [t - 16, t - 0.5, t, t + 1000, t - 16.5].map((y) => e.m.indexAt(y)),
    [EARLIER, EARLIER, 0, 2, 0],
  );
  assert.equal(e.point(EARLIER).meta, '', 'the pointer on the three dots shows their card');
  const r = rail({ count: 3 });
  assert.deepEqual(
    [top(r.m) - 8, top(r.m) + 1000].map((y) => r.m.indexAt(y)),
    [0, 2],
  );
  assert.equal(r.point(1).text, 'Question 1');
  r.m.hide();
  assert.equal(r.m.indexAt(400), -2, 'off: no tick');
});

test('the stop under a press: a tick or the three dots, none on the padding or with the rail off', () => {
  const r = rail({ count: 3, hasPrev: true });
  const t = r.m.tickY(0) - (r.m.tickY(1) - r.m.tickY(0)) / 2, // the first tick's top
    end = 2 * r.m.tickY(2) - r.m.tickY(1) - (r.m.tickY(1) - r.m.tickY(0)) / 2;
  assert.deepEqual(
    [t - 17, t - 16, t - 1, t, end - 1, end].map((y) => r.m.stopAt(20, y)),
    [null, EARLIER, EARLIER, 0, 2, null],
  );
  assert.deepEqual(
    [5, 6, 45, 46].map((x) => r.m.stopAt(x, t)),
    [null, 0, 0, null],
  );
  r.m.hide();
  assert.equal(r.m.stopAt(20, t), null);
});

test('the busy tick follows the jump; the rail turns on at a 560 px chat', () => {
  const r = rail();
  r.m.journey({ busy: 'q2' });
  assert.deepEqual(r.m.layout(1200).busy, [false, false, true, false, false]);
  assert.deepEqual([r.m.busyAt(2), r.m.busyAt(1)], [true, false]);
  r.m.measure({ ...box(), width: 560 });
  assert.equal(r.m.shows(false), true);
});

test('geometry: the ticks take 85% of the free height when they are dense, in whole 1/64 px; the rail top is a whole pixel', () => {
  const r = rail({ count: 60 });
  const css = Object.fromEntries(r.m.layout(1200).css);
  // 85% of 900 - 140 - 52 - 2 × 10 px over 60 is 9.74667 px; layout keeps 623/64 px of it.
  const pitch = 9.734375;
  assert.equal(css['--pitch'], `${pitch}px`);
  assert.equal(css['--y'], `${Math.round(406 - (20 + 60 * pitch) / 2)}px`);
  assert.notEqual(406 - (20 + 60 * pitch) / 2, Math.round(406 - (20 + 60 * pitch) / 2));
});

test('opening another chat forgets the active question', () => {
  const r = rail();
  r.m.journey({ pinned: true });
  r.m.setActive('q2');
  r.m.open('other');
  assert.equal(r.m.setActive('q2'), true, 'no active tick any more');
  const s = rail();
  s.m.journey({ pinned: true });
  s.m.setActive('q2');
  s.m.open('other');
  s.m.page({ conv: 'other', before: null, hasPrev: false, items: questions(5) });
  s.render();
  s.settle();
  assert.deepEqual(s.lit(), [], 'nothing pinned in the new chat');
});

test('at a fractional device pixel ratio every resting bar is drawn as thick as the others (#115)', () => {
  // Chrome draws a bar round(bottom) - round(top) device pixels thick, its edges in device px at
  // its layout position. A 2 px bar is H = 2 × dpr device px high, and should be drawn round(H)
  // rows thick: its top's offset from the nearest device pixel, in [-0.5, 0.5), sits in the middle
  // of the offsets that draw it so (worked by hand per ratio).
  const phase = { 0.9: 0.1, 1.1: -0.1, 1.25: 0.25, 1.5: 0, 1.75: 0.25 };
  const offset = (x) => x - Math.round(x); // in [-0.5, 0.5): Math.round rounds a half up
  for (const [dpr, want] of Object.entries(phase).map(([k, v]) => [Number(k), v]))
    for (const count of [5, 200]) {
      const r = rail({ count, dpr }),
        l = r.render(),
        H = 2 * dpr,
        pitch = r.m.tickY(1) - r.m.tickY(0),
        at = `dpr ${dpr}, ${count} questions`;
      // Layout keeps each tick's height in 1/64 device px, so the bars' places add up.
      assert.ok(Math.abs(pitch * dpr * 64 - Math.round(pitch * dpr * 64)) < 1e-6, at);
      assert.equal(l.nudges.length, count, at);
      l.nudges.forEach((dy, i) => {
        const t = r.m.tickY(i) - 1 + dy; // the bar's nudged top, CSS px
        const f = offset(t * dpr);
        assert.ok(Math.abs(f - want) < 1e-6, `${at}, bar ${i}: phase ${f}`);
        assert.ok(Math.abs(dy) <= 0.5 / dpr + 1e-9, `${at}, bar ${i}: nudge ${dy}`);
        for (const e of [-1 / 64, 0, 1 / 64]) {
          const top = (t + e) * dpr;
          assert.equal(Math.round(top + H) - Math.round(top), Math.round(H), `${at}, bar ${i}${e}`);
        }
      });
    }
  // At 100% with a whole-pixel pitch every bar already sits on the grid: no nudge, main's styles.
  const r = rail({ dpr: 1 });
  r.kick(['q2']);
  r.settle();
  const l = r.render();
  assert.deepEqual(l.nudges, [0, 0, 0, 0, 0]);
  assert.deepEqual(l.bars, [
    ['scale(1.000, 1.000)', '0.400'],
    ['scale(1.000, 1.000)', '0.400'],
    ['scale(1.750, 1.000)', '1.000'],
    ['scale(1.000, 1.000)', '0.400'],
    ['scale(1.000, 1.000)', '0.400'],
  ]);
});

test('the keyboard’s stop has the wave as the pointer would; with both, the pointer has it', () => {
  const r = rail({ count: 9, hasPrev: true });
  const under = (i) => (r.point(i), r.settle(), r.bars());
  const three = under(3),
    dots = under(EARLIER);
  r.m.leave();
  assert.equal(r.m.focusAt('q3'), true);
  r.kick();
  r.settle();
  assert.deepEqual(r.bars(), three);
  assert.equal(three[3][1], 1);
  assert.ok(Math.max(...three.filter((_, j) => j !== 3).map(([, o]) => o)) < 0.75);
  const six = under(6);
  assert.deepEqual(six[6], [2.6, 1, 1.6], 'the pointer’s place wins');
  assert.ok(six[3][1] < 0.75);
  r.m.leave();
  r.m.focusAt(EARLIER);
  r.kick();
  r.settle();
  assert.deepEqual(r.bars(), dots);
  r.m.focusAt('q3');
  r.m.page({ conv, before: 'q0', hasPrev: true, items: questions(2, -2) });
  r.render();
  r.settle();
  assert.equal(r.bars()[5][1], 1, 'it stays on its question');
  r.m.focusAt(null);
  r.kick();
  r.settle();
  assert.deepEqual(r.bars()[5], REST);
});

test('the current question is the lit one nearest the top of the view', () => {
  const r = rail({ count: 6 });
  assert.equal(r.m.current, -1);
  r.kick(['q3', 'q2', 'q4']);
  assert.equal(r.m.current, 2);
  r.m.setActive('q5');
  r.m.journey({ flying: true });
  assert.equal(r.m.current, 5, 'a jump’s target, before it lands');
});
