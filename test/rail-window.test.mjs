// The window of a long rail (extension/rail/window.js) by itself: its limits, following, revealing, the wheel,
// staying on its questions as the list changes, easing, and telling its place to another window.
import assert from 'node:assert/strict';
import test from 'node:test';
import Window from '../extension/rail/window.js';

const names = (n, from = 0) => Array.from({ length: n }, (_, i) => `q${i + from}`);
// A window of 100 ticks' room, 6 px each, over `ids`.
function setup(ids, { dpr = 1, pitch = 6, size = 600 } = {}) {
  let list = ids;
  const w = Window((id) => {
    const i = list.indexOf(id);
    return i < 0 ? undefined : i;
  });
  const fit = (next, room = {}) => w.fit((list = next), { pitch, size, dpr, ...room });
  fit(ids);
  return { w, fit };
}
const hidden = (w) => [w.above, w.below];

test('ticks that fit have no window: nothing hidden, nothing moves, no place to tell', () => {
  const { w } = setup(names(100));
  assert.equal(w.long, false);
  for (const move of [() => w.wheel({ deltaY: 50 }), () => w.follow(90, 99), () => w.reveal(99)])
    assert.equal(move(), false);
  assert.deepEqual([w.offset, hidden(w), w.spot], [0, [0, 0], null]);
  assert.deepEqual([w.y(0), w.index(0), w.index(599), w.index(900)], [3, 0, 99, 99]);
});

test('the first place has what is read in its middle, at once; later it scrolls just enough', () => {
  const { w } = setup(names(300));
  w.follow(150, 151);
  assert.equal(w.offset, 606, 'centred: 300 px above the two ticks’ middle');
  assert.deepEqual(hidden(w), [101, 99]);
  assert.equal(w.follow(126, 126), false, 'still in the middle half');
  assert.equal(w.follow(200, 200), true);
  w.settle();
  assert.equal(w.y(200) + 3, 450, 'the middle half ends with it');
  w.follow(10, 10);
  w.settle();
  assert.deepEqual([w.offset, hidden(w)], [0, [0, 200]], 'no further than the first tick');
  w.follow(20, 90);
  w.settle();
  assert.equal(w.y(20) - 3, 0.25 * 600 - 30, 'more than half of it: the first ones count');
});

test('a tick to reveal comes clear of the fade, and one that is clear moves nothing', () => {
  const { w } = setup(names(300));
  w.follow(150, 150);
  w.reveal(299);
  w.settle();
  assert.deepEqual([w.y(299), hidden(w)], [597, [200, 0]]);
  w.reveal(203);
  assert.equal(w.end(203) - 3, 24);
  w.reveal(100);
  w.settle();
  assert.equal(w.y(100) - 3, 24);
  assert.equal(w.reveal(150), false);
});

test('the wheel moves it at once, by pixels, lines or pages, no further than the ends, and keeps small turns', () => {
  const { w } = setup(names(300));
  w.follow(0, 0);
  assert.equal(w.wheel({ deltaY: 60, deltaMode: 0 }), true);
  assert.deepEqual([w.offset, hidden(w)], [60, [10, 190]]);
  w.wheel({ deltaY: 3, deltaMode: 1 });
  assert.equal(w.offset, 108);
  w.wheel({ deltaY: 1, deltaMode: 2 });
  assert.equal(w.offset, 708);
  w.wheel({ deltaY: 5000 });
  assert.deepEqual([w.offset, hidden(w)], [1200, [200, 0]]);
  assert.equal(w.wheel({ deltaY: 5000 }), false);
  w.wheel({ deltaY: -6 });
  assert.equal(w.offset, 1194, 'what was turned past the end is not owed');
  for (let i = 0; i < 10; i++) w.wheel({ deltaY: -0.3 });
  assert.equal(w.offset, 1191);
});

test('older questions come in above, and newer below: it stays on the same questions', () => {
  const { w, fit } = setup(names(300));
  w.follow(150, 150);
  const top = w.y(150);
  fit([...names(40, -40), ...names(300)]);
  assert.equal(w.y(190), top);
  fit([...names(40, -40), ...names(310)]);
  assert.equal(w.y(190), top);
  // On its way, it goes on to the same question.
  w.follow(300, 300);
  w.glide(0.5);
  const [now, end] = [w.y(300), w.end(300)];
  assert.notEqual(now, end);
  fit([...names(50, -50), ...names(310)]);
  assert.deepEqual([w.y(310), w.end(310)], [now, end]);
  // The thread cut after an edit: no further than the new end.
  fit(names(120));
  assert.deepEqual([w.offset, w.below], [120, 0]);
});

test('a rail that grows too long stays on the questions it had until it goes after the reading', () => {
  const { w, fit } = setup(names(90), { size: 540 });
  fit([...names(60, -60), ...names(90)], { size: 600 });
  assert.equal(w.y(60) - 3, 60, 'as near to the top as the last tick lets it');
  fit([...names(160, -160), ...names(90)], { size: 600 });
  assert.equal(w.y(160) - 3, 60);
});

test('another chat: no place until the first one, which is there at once', () => {
  const { w, fit } = setup(names(300));
  w.follow(299, 299);
  fit(Array.from({ length: 200 }, (_, i) => `other${i}`));
  assert.deepEqual([w.offset, w.spot], [0, null]);
  w.follow(199, 199);
  assert.equal(w.offset, 600, 'no easing from the other chat’s place');
});

test('it eases: each frame nearer, on whole device pixels at every step', () => {
  for (const dpr of [1, 1.1, 1.25, 1.5, 2]) {
    const pitch = Math.ceil(6 * dpr * 64 - 1e-6) / 64 / dpr,
      { w } = setup(names(300), { dpr, pitch, size: 97 * pitch });
    w.follow(0, 0);
    w.follow(250, 250);
    let was = 0,
      n = 0;
    for (let more = true; more; n++) {
      more = w.glide(0.24);
      assert.ok(w.offset >= was);
      assert.ok(Math.abs(w.offset * dpr - Math.round(w.offset * dpr)) < 1e-6, `dpr ${dpr}`);
      was = w.offset;
    }
    assert.ok(n > 10 && n < 60, `${n} frames`);
    assert.equal(w.y(250), w.end(250));
    w.reveal(299);
    w.settle();
    assert.ok(w.y(299) + pitch / 2 <= 97 * pitch + 1e-6, 'the last tick is whole');
    assert.ok(97 * pitch - w.y(299) - pitch / 2 < 1 / dpr);
  }
});

test('its place told to another window: the same ticks, also when that one has other questions above', () => {
  const a = setup(names(300)),
    b = setup([...names(40, -40), ...names(300)]);
  a.w.follow(150, 150);
  a.w.wheel({ deltaY: 7 });
  b.w.aim(a.w.spot);
  assert.equal(b.w.y(190), a.w.y(150));
  assert.equal(b.w.aim({ id: 'unknown', px: 0 }), false);
  assert.equal(b.w.aim(null), false);
  assert.equal(b.w.y(190), a.w.y(150));
});

test('a tick at a y is one that it shows', () => {
  const { w } = setup(names(300));
  w.follow(150, 150);
  w.wheel({ deltaY: 4 });
  const [above, below] = hidden(w);
  for (const y of [-50, 0, 1, 599, 650]) {
    const i = w.index(y);
    assert.ok(i >= above && i < 300 - below, `${y}: ${i}`);
  }
  for (let i = above; i < 300 - below; i++) assert.equal(w.index(w.y(i)), i);
});
