// The pointer between ChatGPT's page, the pointer sheet and the rail frame during a jump (extension/rail/frames.js,
// sheet.js, frame.js, pointer.js), over the fake frames (test/helpers/rail-boot.mjs), each event with its time: what
// the page hears of late must not undo where the pointer is now.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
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

test('a bookmark card is the page’s also during a jump: over the gap onto it, and off it', () => {
  const nav = setup();
  nav.setMarks({ q2: [false, false] });
  nav.jumping(0);
  const p = pointer(nav),
    card = nav.inPage.select('.card'),
    frames = nav.pageHost.shadowRoot.children.filter((el) =>
      /^(frame|sheet)/.test(el.className),
    ).length;
  p.enter(2, 1000);
  assert.equal(nav.select('.card'), card);
  assert.deepEqual([p.shows(), frames], [true, 2], 'and no sheet for it');
  p.leave(1100);
  card.emit('pointerenter', { clientX: 900, clientY: 400, timeStamp: 1150 });
  p.wait(500);
  assert.deepEqual([p.shows(), p.hot()], [true, true]);
  card.emit('pointerleave', { clientX: 300, clientY: 400, timeStamp: 1700 });
  p.wait(500);
  assert.deepEqual([p.shows(), p.hot()], [false, false]);
});

// What a press and a release make (extension/rail/press.js), in the order they are heard of.
function joined(...heard) {
  const log = [],
    ctx = vm.createContext({}),
    source = new URL('../extension/rail/press.js', import.meta.url);
  vm.runInContext(fs.readFileSync(source, 'utf8'), ctx);
  const half = ctx.ButterRailPress(({ x, y }) => log.push(`click at ${x}, ${y}`));
  for (const [press, by, on, y, at, button = 0] of heard)
    half({ press, by, on: on === 'rail', x: 1200, y, at, button });
  return log;
}

test('a press on one side and its release on the other make one click, in either order; no other pair does', () => {
  const down = true,
    up = false,
    click = ['click at 1200, 30'];
  const table = [
    [
      'sheet, page',
      [
        [down, 'sheet', 'rail', 30, 100],
        [up, 'page', 'rail', 30, 200],
      ],
      click,
    ],
    [
      'page, sheet',
      [
        [down, 'page', 'rail', 30, 100],
        [up, 'sheet', 'rail', 30, 200],
      ],
      click,
    ],
    [
      'the page’s press fell on a sheet',
      [
        [down, 'stray', 'rail', 30, 100],
        [up, 'page', 'rail', 30, 200],
      ],
      click,
    ],
    [
      'release heard of first',
      [
        [up, 'page', 'rail', 30, 200],
        [down, 'sheet', 'rail', 30, 100],
      ],
      click,
    ],
    [
      'the other way round',
      [
        [up, 'sheet', 'rail', 30, 200],
        [down, 'page', 'rail', 30, 100],
      ],
      click,
    ],
    [
      'one side: the browser’s own click',
      [
        [down, 'sheet', 'rail', 30, 100],
        [up, 'sheet', 'rail', 30, 200],
      ],
      [],
    ],
    [
      'let go elsewhere',
      [
        [down, 'sheet', 'rail', 30, 100],
        [up, 'page', null, 30, 200],
      ],
      [],
    ],
    [
      'pressed elsewhere',
      [
        [down, 'page', null, 30, 100],
        [up, 'sheet', 'rail', 30, 200],
      ],
      [],
    ],
    [
      'an older press, heard of after a whole click elsewhere',
      [
        [up, 'sheet', 'rail', 50, 200],
        [down, 'sheet', 'rail', 70, 300],
        [up, 'sheet', 'rail', 70, 400],
        [down, 'page', 'rail', 50, 100],
      ],
      [],
    ],
    [
      'an older whole click, heard of while a press is held',
      [
        [down, 'sheet', 'rail', 30, 300],
        [down, 'page', 'rail', 50, 100],
        [up, 'page', 'rail', 50, 200],
        [up, 'page', 'rail', 30, 400],
      ],
      click,
    ],
    [
      'never twice',
      [
        [down, 'sheet', 'rail', 30, 100],
        [up, 'page', 'rail', 30, 200],
        [up, 'page', 'rail', 30, 210],
        [up, 'sheet', 'rail', 30, 220],
      ],
      click,
    ],
    [
      'another button pressed meanwhile',
      [
        [down, 'sheet', 'rail', 30, 100],
        [down, 'sheet', 'rail', 30, 120, 1],
        [up, 'sheet', 'rail', 30, 140, 1],
        [up, 'page', 'rail', 30, 200],
      ],
      [],
    ],
  ];
  for (const [what, heard, does] of table) assert.deepEqual(joined(...heard), does, what);
});
