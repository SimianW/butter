// Who has the pointer over the rail (extension/rail/owner.js), driven directly with a fake page: the pointer
// sheets only during a jump with the focus on a stop. And what holds while a press on a sheet may still be
// on its way: no Enter sends, a late press takes the focus unless the reader has gone on, a deletion by key waits.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../extension/rail/owner.js', import.meta.url), 'utf8');

function setup() {
  const listeners = {},
    timers = [],
    frames = [],
    log = [],
    host = { name: 'rail' },
    document = { body: { name: 'body' }, documentElement: { name: 'html' } };
  let now = 0;
  let stop = false; // the focus in the rail is on a stop, not on a row
  document.activeElement = document.body;
  const ctx = vm.createContext({
    document,
    performance: { timeOrigin: 0 },
    addEventListener: (type, f) => (listeners[type] ??= []).push(f),
    queueMicrotask: (f) => f(),
    setTimeout: (f, ms) => timers.push([f, ms]),
    clearTimeout() {},
    requestAnimationFrame: (f) => frames.push(f),
    cancelAnimationFrame: (n) => (frames[n - 1] = () => {}),
  });
  ctx.window = ctx;
  vm.runInContext(source, ctx, { filename: 'rail/owner.js' });
  let scrolls; // and the one that hears its card's list scroll
  const inside = []; // the listeners in the rail's shadow root
  const owner = ctx.ButterRailOwner({
    host,
    root: { addEventListener: (type, f) => (type === 'scroll' ? (scrolls = f) : inside.push(f)) },
    keys: { onStop: () => stop, press: (id) => log.push(`press ${id}`) },
    change: (sheets) => log.push(sheets ? 'sheets' : 'page'),
    ask: (n) => log.push(`ask ${n}`),
    slack: () => 2,
    settled() {},
  });
  const fire = (type, e = {}) =>
    listeners[type]?.forEach((f) =>
      f({ type, timeStamp: 0, composedPath: () => [e.on ?? document.activeElement], ...e }),
    );
  return {
    owner,
    fire,
    // The timers due within `ms`.
    wait: (ms) => timers.splice(0).forEach((t) => (t[1] <= ms ? t[0]() : timers.push(t))),
    // As in a browser, a move within the rail is heard only in its shadow root.
    focus(el, onStop = false) {
      const within = el === host && document.activeElement === host;
      if (!within) fire('focusout', { relatedTarget: el });
      stop = onStop;
      document.activeElement = el;
      if (within) inside.forEach((f) => f());
      else fire('focusin');
    },
    moved: (el) => (document.activeElement = el),
    scrolls: () => scrolls(),
    // The page draws `n` times.
    draw(n, ms = 16) {
      while (n--) {
        now += ms;
        frames.splice(0).forEach((f) => f(now));
      }
    },
    // An Enter on what has the focus: whether it got through.
    enter(e = {}) {
      let through = true;
      const stop = () => (through = false);
      fire('keydown', { key: 'Enter', preventDefault: stop, stopImmediatePropagation: stop, ...e });
      if (!e.held) fire('keyup', { key: 'Enter' });
      return through;
    },
    take: () => log.splice(0),
    host,
    body: document.body,
    editor: { name: 'editor', isContentEditable: true, closest: () => null },
    inDialog: { name: 'dialog', localName: 'textarea', closest: () => ({}) },
    field: { name: 'field', localName: 'input' },
  };
}

// The reader clicked a tick: the focus is there and its jump has begun.
function clicked() {
  const t = setup();
  t.owner.run(true);
  t.fire('pointerdown');
  t.focus(t.host, true);
  t.owner.jump(true);
  t.fire('pointerup');
  assert.deepEqual(t.take(), [], 'its click is still to come');
  t.wait(0);
  assert.deepEqual(t.take(), ['sheets']);
  return t;
}
const answer = (t) => {
  const asks = t.take().filter((x) => x.startsWith('ask'));
  t.owner.answer({ n: +asks.at(-1).split(' ')[1] });
};

test('without a jump the page has the pointer, wherever the focus is', () => {
  const t = setup();
  t.owner.run(true);
  for (const [el, stop] of [[t.body], [t.host, true], [t.host, false], [t.editor], [t.body]])
    t.focus(el, stop);
  assert.deepEqual(t.take(), []);
  t.owner.jump(true); // from a row of the card, say: the focus stays
  assert.deepEqual(t.take(), []);
  t.owner.cancelled();
  t.owner.jump(false);
  t.focus(t.host, true);
  assert.deepEqual(t.take(), []);
});

test('the sheets have it from the click on, while the focus is on a stop', () => {
  const t = clicked();
  t.focus(t.host, false); // a row of the card
  t.focus(t.host, true);
  t.focus(t.editor);
  assert.deepEqual(t.take(), ['page', 'sheets', 'page']);
  t.focus(t.body);
  assert.deepEqual(t.take(), []);
  t.focus(t.host, true);
  t.owner.run(false);
  assert.deepEqual(t.take(), ['sheets', 'page'], 'the frame is gone');
});

test('a jump is over once the page has been calm for 500 ms after landing, or 3 s later, or as it is cancelled', () => {
  const t = clicked();
  t.owner.jump(false);
  t.owner.jump(false);
  t.draw(20);
  t.draw(1, 120); // still busy
  t.draw(30);
  assert.deepEqual(t.take(), []);
  t.draw(3);
  assert.deepEqual(t.take(), ['page']);
  // Another click before that goes on.
  const u = clicked();
  u.owner.jump(false);
  u.draw(20);
  u.owner.jump(true);
  u.draw(100);
  assert.deepEqual(u.take(), []);
  u.owner.jump(false);
  u.draw(54, 55); // never calm
  assert.deepEqual(u.take(), []);
  u.draw(2, 55);
  assert.deepEqual(u.take(), ['page']);
  const v = clicked();
  v.owner.cancelled();
  assert.deepEqual(v.take(), ['page']);
});

test('a press held on the rail keeps the sheets up for up to 3 s; Escape does not wait for it', () => {
  for (const [begins, ends] of [
    [(t) => t.owner.sheet('pointerdown'), (t) => t.owner.sheet('pointerup')],
    [(t) => t.owner.sheet('pointerdown'), (t) => t.owner.sheet('pointercancel')],
    [(t) => t.owner.sheet('pointerdown'), (t) => (t.fire('pointerup'), t.wait(0))],
    [(t) => t.fire('pointerdown'), (t) => t.owner.sheet('pointerup')], // it was let go on a sheet
  ]) {
    const t = clicked();
    t.owner.jump(false);
    begins(t);
    t.draw(100);
    assert.deepEqual(t.take(), []);
    ends(t);
    t.draw(30);
    assert.deepEqual(t.take(), [], 'its click may start a jump');
    t.draw(3);
    assert.deepEqual(t.take(), ['page']);
  }
  const t = clicked();
  t.owner.jump(false);
  t.owner.sheet('pointerdown');
  t.draw(200);
  assert.equal(t.take()[0], 'page', 'never let go, as far as it is known');
  const u = clicked();
  u.owner.sheet('pointerdown');
  u.owner.cancelled();
  assert.deepEqual(u.take(), ['page']);
  u.fire('pointerup');
  u.wait(0);
  // Heard of late, after its end: it holds nothing.
  u.owner.sheet('pointerdown');
  u.owner.jump(true);
  u.owner.jump(false);
  u.draw(40);
  assert.deepEqual(
    u.take().filter((x) => !x.startsWith('ask')),
    ['sheets', 'page'],
  );
});

test('no change of hands while the card’s list scrolls, on either side, but for 3 s at the most', () => {
  const t = clicked();
  t.owner.jump(false);
  t.draw(20);
  t.scrolls(); // on the frame's side: `rolls`
  t.draw(100);
  assert.deepEqual(t.take(), []);
  t.wait(150);
  t.draw(1);
  assert.equal(t.take()[0], 'page');
  const u = clicked();
  u.owner.jump(false);
  u.scrolls();
  u.draw(200);
  assert.equal(u.take()[0], 'page', 'it never comes to rest');
  // The page's own list, as the jump begins.
  const v = setup();
  v.owner.run(true);
  v.focus(v.host, true);
  v.scrolls();
  v.owner.jump(true);
  assert.deepEqual(v.take(), []);
  v.wait(150);
  assert.deepEqual(v.take(), ['sheets']);
});

test('no Enter sends while a press on the sheet may be on its way', () => {
  const t = clicked();
  t.focus(t.editor);
  assert.equal(t.enter({ shiftKey: true }), true, 'a line break');
  assert.equal(t.enter({ isComposing: true }), true, 'an input method’s');
  assert.equal(t.enter({ keyCode: 229 }), true, 'an input method’s, the old way');
  t.focus(t.field);
  assert.equal(t.enter(), true, 'a field’s');
  t.focus(t.inDialog);
  assert.equal(t.enter(), true, 'a dialog’s');
  t.focus(t.editor);
  assert.equal(t.enter(), false);
  assert.equal(t.enter(), false, 'a second strike is no surer');
  assert.equal(t.enter({ held: true }), false);
  t.draw(1);
  t.take();
  t.draw(1);
  answer(t);
  assert.equal(t.enter({ repeat: true }), false, 'the dropped one, still held down');
  assert.equal(t.enter(), true, 'struck anew');
});

test('a sheet that never answers has nothing to say after 2 s', () => {
  const t = clicked();
  t.focus(t.editor);
  t.wait(2000);
  assert.equal(t.enter(), true);
});

test('a press heard of late takes the focus unless the reader has typed, sent or pressed since', () => {
  for (const [what, e, takes] of [
    ['an arrow', { key: 'ArrowDown' }, true],
    ['Delete', { key: 'Delete' }, true],
    ['Tab', { key: 'Tab' }, true],
    ['Ctrl+A', { key: 'a', ctrlKey: true }, true],
    ['a letter', { key: 'a' }, false],
    ['a paste', { key: 'v', ctrlKey: true }, false],
    ['an input method', { key: 'Process', keyCode: 229 }, false],
    ['a line break', { key: 'Enter', shiftKey: true }, true],
    ['an Enter that was dropped', { key: 'Enter' }, true],
  ]) {
    const t = clicked();
    t.focus(t.editor);
    t.fire('keydown', { ...e, timeStamp: 200, preventDefault() {}, stopImmediatePropagation() {} });
    t.take();
    t.owner.press({ id: 'q1', at: 150 });
    assert.deepEqual(t.take(), takes ? ['press q1'] : [], what);
  }
  const t = clicked();
  t.fire('pointerdown', { timeStamp: 200 });
  t.owner.press({ id: 'q1', at: 150 });
  assert.deepEqual(t.take(), [], 'a press in the page');
  t.owner.press({ id: 'q2', at: 250 });
  assert.deepEqual(t.take(), ['press q2']);
});

test('a bookmark deleted by a key while a press may be on its way waits for the sheet’s word', () => {
  const t = setup(),
    ran = [];
  t.owner.run(true);
  t.owner.once(() => ran.push('no jump'));
  assert.deepEqual(ran, ['no jump']);
  const u = clicked();
  u.focus(u.host, false);
  u.owner.once(() => ran.push('first'));
  u.owner.press({ id: 'q5', at: 0 });
  answer(u);
  assert.equal(ran.length, 1, 'a press came before the key: not this row’s');
  u.owner.once(() => ran.push('second'));
  answer(u);
  assert.deepEqual(ran, ['no jump', 'second']);
});
