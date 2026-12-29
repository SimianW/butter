// The pointer between ChatGPT's page, the pointer sheet and the rail frame during a jump (extension/rail/frames.js,
// sheet.js, frame.js, over-card.js), over the fake frames (test/helpers/rail-boot.mjs), each event with its time: what
// the page hears of late must not undo where the pointer is now.
import assert from 'node:assert/strict';
import test from 'node:test';
import { setup } from './helpers/rail-boot.mjs';
import { sheetOf } from './helpers/rail-frames.mjs';

const ROW = 14, // px a tick is high
  FIRST = 10 + ROW / 2; // the first tick's middle, in the sheet

function pointer(nav) {
  const sheet = sheetOf(nav.pageHost);
  const at = (i, timeStamp) => ({ clientX: 30, clientY: FIRST + i * ROW, timeStamp });
  return {
    enter(i, time) {
      sheet.document.documentElement.emit('pointerenter', at(i, time));
      sheet.window.emit('pointermove', at(i, time));
    },
    leave: (time) => sheet.document.documentElement.emit('pointerleave', at(0, time)),
    page: (clientX, clientY, timeStamp) =>
      nav.window.emit('pointermove', { clientX, clientY, timeStamp }),
    shows: () => nav.select('.card').classList.contains('show'),
    text: () => nav.select('.text').textContent,
    hot: () => nav.select('.rail').classList.contains('hot'),
    wait(ms) {
      nav.advanceClock(ms);
      nav.runTimers();
    },
  };
}

test('the sheet drives the rail; a page move from before it had the pointer changes nothing', () => {
  const nav = setup(),
    p = pointer(nav);
  nav.jumping(0);
  p.enter(2, 1000);
  assert.deepEqual([p.hot(), p.shows(), p.text()], [true, true, 'Question 2']);
  p.page(700, 300, 990); // the page's next frame brings the move from before
  p.page(1100, 400, 1000); // and the one that crossed onto the rail
  assert.deepEqual([p.hot(), p.shows()], [true, true]);
  p.leave(1100);
  assert.deepEqual([p.hot(), p.shows()], [false, false]);
});

test('a leave the sheet never heard of: a later move on the page takes the card away', () => {
  const nav = setup(),
    p = pointer(nav);
  nav.jumping(0);
  p.enter(2, 1000);
  p.page(700, 300, 1200);
  assert.deepEqual([p.hot(), p.shows()], [false, false]);
  p.enter(3, 1300);
  assert.deepEqual(
    [p.shows(), p.text()],
    [true, 'Question 3'],
    'and the rail hears the next visit',
  );
});

test('a click the rail frame hears of only after the pointer has left still jumps, and lights nothing', () => {
  const nav = setup(),
    p = pointer(nav),
    { window } = sheetOf(nav.pageHost);
  nav.jumping(0);
  p.enter(2, 1000);
  p.page(700, 300, 1200);
  const late = { clientX: 30, clientY: FIRST + 2 * ROW };
  window.emit('click', { ...late, timeStamp: 1190 });
  window.emit('pointermove', { ...late, timeStamp: 1191 });
  assert.equal(nav.scroller.scrollTop, nav.turns[2].top - 64);
  assert.deepEqual([p.hot(), p.shows()], [false, false]);
  p.enter(3, 1300);
  assert.equal(p.hot(), true, 'a new visit counts');
});

test('a bookmark card under the pointer stays when the page hears of an older move beside it', () => {
  const nav = setup();
  nav.setMarks({ q2: [false, false] });
  Object.assign(nav.select('.card'), { offsetWidth: 280, offsetHeight: 100 });
  nav.jumping(0);
  const p = pointer(nav),
    card = sheetOf(nav.pageHost, 'card');
  p.enter(2, 1000);
  assert.equal(p.shows(), false, 'not before the page has put the sheet there');
  nav.frame();
  assert.equal(p.shows(), true);
  assert.equal(card.classList.contains('up'), true, 'its sheet is over the card');
  assert.equal(card.style.width, '280px');
  p.leave(1100);
  card.document.documentElement.emit('pointerenter', { clientX: 9, clientY: 9, timeStamp: 1150 });
  p.page(300, 400, 1140);
  p.wait(500);
  assert.equal(p.shows(), true);
  p.page(300, 400, 1700); // now it is off the card
  p.wait(500);
  assert.equal(p.shows(), false);
  assert.equal(card.classList.contains('up'), false);
});
