// A rail with more questions than fit, through the rail presentation model (extension/rail/model.js): how close
// its ticks get, the window of them and the room around it, and what the pointer, the keyboard, the card and the
// bookmark dots find in it. The window by itself: test/rail-window.test.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { box, conv, dotAt, EARLIER, questions, rail } from './helpers/rail-model.mjs';

const pitch = (r) => r.m.tickY(1) - r.m.tickY(0);
// The reading is at `ids`; the window goes after it.
const read = (r, ...ids) => {
  r.m.band(ids);
  r.m.follow();
  r.kick(ids);
  r.settle();
};
const edges = (r, n) => {
  const { above, below } = r.m.view;
  return [r.m.tickY(above), r.m.tickY(n - 1 - below)];
};

test('ticks are 14 px apart, then closer, but never under 6 px: from there on a window shows a part', () => {
  for (const [count, px, view] of [
    [12, 14, null],
    [60, 9.734375, null],
    [97, 6.015625, null],
    [98, 6, { offset: 0, above: 0, below: 1 }],
    [1000, 6, { offset: 0, above: 0, below: 903 }],
  ]) {
    const r = rail({ count });
    assert.equal(pitch(r), px, `${count} questions`);
    assert.deepEqual(r.m.view, view, `${count} questions`);
  }
  // At a fractional ratio as near to 6 px as layout can have it, from above.
  for (const dpr of [0.9, 1.1, 1.25, 1.5, 1.75]) {
    const p = pitch(rail({ count: 300, dpr }));
    assert.ok(p >= 6 && p < 6.02, `${dpr}: ${p}`);
  }
});

test('the rail’s height follows from the questions and the chat alone, and holds the ticks, the dots and the counts', () => {
  const r = rail({ count: 300, hasPrev: true }),
    seat = () => r.m.seat(1200),
    { y, height } = seat();
  for (const at of ['q0', 'q150', 'q299']) {
    read(r, at);
    assert.deepEqual([seat().y, seat().height], [y, height], at);
    const [first, last] = edges(r, 300);
    assert.ok(first - 3 >= y + 10 + 16 + 14 - 6, 'below the three dots and a count');
    assert.ok(last + 3 <= y + height - 10 - 14 + 6, 'above the other count');
  }
  assert.ok(y >= 52 && y + height <= 900 - 140, 'between the header and the composer');
  for (const h of [320, 500]) {
    const s = rail({ count: 300, height: h }).m.seat(1200);
    assert.ok(s.y >= 52 && s.y + s.height <= h - 140, `a chat ${h} px high`);
  }
});

test('the window goes after the reading, eased in the wave’s frames, its ticks and dots with it', () => {
  const r = rail({ count: 300 });
  r.marks({ q0: [false], q150: [false] });
  read(r, 'q0');
  r.m.band(['q150']);
  r.m.follow();
  r.kick(['q150']);
  const ys = [];
  while (r.due()) {
    r.frame();
    ys.push(r.m.tickY(150));
    const { y } = r.m.seat(1200);
    assert.ok(Math.abs(dotAt(r.dots.get('q150'), 4).center - (r.m.tickY(150) - y)) < 0.01);
  }
  assert.ok(ys.length > 10 && ys.every((y, i) => !i || y <= ys[i - 1]));
  const [first, last] = edges(r, 300),
    quarter = (last - first) / 4;
  assert.ok(Math.abs(ys.at(-1) - (last - quarter)) < 6, 'where the middle half ends');
  assert.deepEqual([r.m.view.above, r.m.view.below], [78, 125]);
});

test('the pointer finds the ticks that show, also at the edges; a count is no stop', () => {
  const r = rail({ count: 300, hasPrev: true });
  read(r, 'q150');
  const { above, below } = r.m.view,
    [first, last] = edges(r, 300),
    at = (y) => [r.m.indexAt(y), r.m.stopAt(20, y)];
  assert.ok(above > 0 && below > 0);
  assert.deepEqual(at(first), [above, above]);
  assert.deepEqual(at(last), [299 - below, 299 - below]);
  assert.deepEqual(at(first - 10), [above, null], 'the count above');
  assert.deepEqual(at(last + 10), [299 - below, null], 'the count below');
  const dots = r.m.seat(1200).y + 10 + 8;
  assert.deepEqual(at(dots), [EARLIER, EARLIER], 'the three dots are above that');
  assert.equal(r.m.stopY(EARLIER), dots);
});

test('under the pointer the wheel moves the ticks at once, and the card and the wave go to the tick there now', () => {
  const r = rail({ count: 300 });
  read(r, 'q150');
  r.point(150);
  const y = r.m.tickY(150);
  r.m.wheel({ deltaY: 60, deltaMode: 0 });
  r.m.move(0, y);
  assert.equal(r.m.indexAt(y), 160);
  const card = r.m.hover(r.m.indexAt(y));
  assert.deepEqual([card.text, card.cy], ['Question 160', y]);
  r.kick();
  r.settle();
  assert.deepEqual(r.bars()[160], [2.6, 1, 1.6]);
});

test('a window on its way is there as soon as the pointer comes', () => {
  const r = rail({ count: 300 });
  read(r, 'q0');
  r.m.band(['q250']);
  r.m.follow();
  r.m.move(0, 400);
  assert.equal(r.m.tickY(250), r.m.stopY(250));
});

test('a stop revealed for the keyboard: its card is where the tick comes to rest', () => {
  const r = rail({ count: 300 });
  read(r, 'q0');
  r.m.focusAt('q299');
  r.m.reveal(299);
  const card = r.m.hover(299);
  r.kick();
  assert.notEqual(r.m.tickY(299), card.cy, 'still on its way');
  r.settle();
  assert.equal(r.m.tickY(299), card.cy);
  assert.equal(r.bars()[299][1], 1);
});

test('older questions come in above: what the pointer has stays under it', () => {
  const r = rail({ count: 300, hasPrev: true });
  read(r, 'q150');
  r.point(150);
  const y = r.m.tickY(150);
  r.m.page({ conv, before: 'q0', hasPrev: true, items: questions(40, -40) });
  r.render();
  assert.equal(r.m.indexAt(y), 190);
  assert.equal(r.m.qs[190].id, 'q150');
  assert.equal(r.m.tickY(190), y);
  assert.equal(r.m.shown, 190);
});

test('the bars keep to the device pixels wherever the window is', () => {
  for (const dpr of [1.1, 1.25, 1.5]) {
    const r = rail({ count: 300, dpr });
    for (const at of ['q0', 'q133', 'q299']) {
      read(r, at);
      const { nudges } = r.m.layout(1200, dpr),
        thick = new Set(
          nudges.map((dy, i) => {
            const top = (r.m.tickY(i) - 1 + dy) * dpr;
            return Math.round(top + 2 * dpr) - Math.round(top);
          }),
        );
      assert.deepEqual([...thick], [Math.round(2 * dpr)], `${dpr}, ${at}`);
    }
  }
});

test('a window too low for a middle still shows what is read', () => {
  const r = rail({ count: 300 });
  r.m.measure(box(260));
  r.render();
  read(r, 'q150');
  const { above, below } = r.m.view;
  assert.ok(above <= 150 && 299 - below >= 150);
});
