// Who has the pointer over the rail (extension/rail/owner.js), driven directly with a fake page: the focus
// decides, a press in the page is let finish, a press heard of late takes the focus only if the reader
// has not gone on, and a deletion by key waits for a press that may still be on its way.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../extension/rail/owner.js', import.meta.url), 'utf8');

function setup({ moved = true } = {}) {
  const listeners = {},
    timers = [],
    frames = [],
    log = [],
    host = { name: 'rail' },
    sheet = { name: 'sheet' },
    document = { body: { name: 'body' }, documentElement: { name: 'html' } };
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
  });
  ctx.window = ctx;
  vm.runInContext(source, ctx, { filename: 'rail/owner.js' });
  const inside = []; // the listeners in the rail's shadow root
  const owner = ctx.ButterRailOwner({
    host,
    root: { addEventListener: (type, f) => inside.push(f) },
    keys: { onStop: () => stop, press: (id) => log.push(`press ${id}`) },
    change: (sheets) => log.push(sheets ? 'sheets' : 'page'),
    ask: (n) => log.push(`ask ${n}`),
    slack: () => 2,
    settled() {},
    // The rail is x 100 and up; its sheet is `sheet`.
    rail: { is: (el) => el === sheet, at: (x) => x >= 100 },
  });
  const fire = (type, e = {}) =>
    listeners[type]?.forEach((f) =>
      f({ type, timeStamp: 0, composedPath: () => [e.on ?? document.activeElement], ...e }),
    );
  if (moved) fire('pointermove', { on: document.body });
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
    // The page draws `n` times.
    draw(n) {
      while (n--) frames.splice(0).forEach((f) => f());
    },
    // An Enter on what has the focus: whether it got through.
    enter(e = {}) {
      let through = true;
      const stop = () => (through = false);
      fire('keydown', { key: 'Enter', preventDefault: stop, stopImmediatePropagation: stop, ...e });
      if (!e.held) fire('keyup', { key: 'Enter' });
      return through;
    },
    sheet,
    take: () => log.splice(0),
    host,
    body: document.body,
    editor: { name: 'editor', isContentEditable: true },
    field: { name: 'field', localName: 'input' },
  };
}

test('the sheets have the pointer with the focus on a stop or on nothing, the page with it anywhere else', () => {
  const t = setup();
  t.focus(t.editor);
  assert.deepEqual(t.take(), [], 'nothing before the frame draws');
  t.owner.run(true);
  assert.deepEqual(t.take(), [], 'the page has it from the start');
  t.focus(t.body);
  t.focus(t.host, true);
  t.focus(t.host, false); // a row of the card
  t.focus(t.host, true);
  t.focus(t.editor);
  assert.deepEqual(t.take(), ['sheets', 'page', 'sheets', 'page']);
  t.owner.run(false);
  t.focus(t.body);
  assert.deepEqual(t.take(), [], 'no frame: the page keeps it');
});

test('after a load the page keeps the pointer until it first hears of it', () => {
  const t = setup({ moved: false });
  t.owner.run(true);
  t.focus(t.body);
  assert.deepEqual(t.take(), [], 'it may rest on the rail');
  t.fire('pointermove', { on: t.body });
  assert.deepEqual(t.take(), ['sheets']);
});

test('a press in the page is let finish before the sheets get the pointer; an editor gets it at once', () => {
  const t = setup();
  t.focus(t.editor);
  t.owner.run(true);
  t.fire('pointerdown');
  t.focus(t.host, true);
  t.fire('pointerup');
  assert.deepEqual(t.take(), [], 'its click is still to come');
  t.wait(0);
  assert.deepEqual(t.take(), ['sheets']);
  t.fire('pointerdown');
  t.focus(t.editor);
  assert.deepEqual(t.take(), ['page']);
  t.fire('pointermove', { buttons: 0 }); // let go outside the window
  t.focus(t.body);
  assert.deepEqual(t.take(), ['sheets']);
});

test('a script that moves the focus while the window is not in use is noticed as the pointer comes', () => {
  const t = setup();
  t.owner.run(true);
  t.focus(t.body);
  t.take();
  t.moved(t.editor); // no focus event
  t.fire('pointerover');
  assert.deepEqual(t.take(), ['page']);
});

test('a press heard of late takes the focus unless the reader has gone on since', () => {
  const t = setup();
  t.owner.run(true);
  t.owner.press({ id: 'q1', at: 100 });
  t.focus(t.editor);
  t.fire('keydown', { key: 'a', timeStamp: 200 });
  t.take();
  t.owner.press({ id: 'q2', at: 150 });
  assert.deepEqual(t.take(), [], 'a letter was typed after it');
  t.owner.press({ id: 'q3', at: 250 });
  assert.deepEqual(t.take(), ['press q3'], 'it was the last thing done');
  t.focus(t.host, false);
  t.take();
  t.owner.press({ id: 'q4', at: 150 });
  assert.deepEqual(t.take(), ['press q4'], 'a row of the card is the rail’s own');
});

test('one Enter in an editor is dropped while a press on the sheet may be on its way, and only then', () => {
  const t = setup();
  t.owner.run(true);
  t.fire('pointerover', { on: t.sheet });
  t.focus(t.editor);
  assert.equal(t.enter({ shiftKey: true }), true, 'a line break');
  assert.equal(t.enter({ isComposing: true }), true, 'an input method’s');
  assert.equal(t.enter({ keyCode: 229 }), true, 'an input method’s, the old way');
  t.focus(t.field);
  assert.equal(t.enter(), true, 'a field’s');
  t.focus(t.editor);
  assert.equal(t.enter({ held: true }), false);
  assert.equal(t.enter({ repeat: true }), false, 'held down');
  assert.equal(t.enter(), true, 'struck again');
  assert.equal(t.enter(), true);
});

test('the sheet is asked once Chrome sends it no more presses; its answer ends the doubt, or 2 s do', () => {
  const t = setup();
  t.owner.run(true);
  t.fire('pointerover', { on: t.sheet });
  t.focus(t.editor);
  t.take();
  t.draw(1);
  assert.deepEqual(t.take(), []);
  t.draw(1);
  const [ask] = t.take();
  t.owner.answer({ n: +ask.split(' ')[1] });
  assert.equal(t.enter(), true);
  // Again, without an answer.
  t.focus(t.body);
  t.focus(t.editor);
  assert.equal(t.enter(), false);
  t.focus(t.body);
  t.fire('pointerover', { on: t.body });
  t.wait(2000);
  t.focus(t.editor);
  assert.equal(t.enter(), true, 'the pointer has left, and nothing came for 2 s');
});

test('a pointer that was not on the rail drops no Enter; one that was there while the page was busy does', () => {
  const t = setup();
  t.owner.run(true);
  t.focus(t.editor);
  assert.equal(t.enter(), true, 'nothing is known of the pointer');
  t.focus(t.body);
  t.fire('pointerover', { on: t.body });
  t.fire('pointermove', { on: t.body, getCoalescedEvents: () => [{ clientX: 50 }] });
  t.focus(t.editor);
  assert.equal(t.enter(), true, 'over the chat');
  // The focus moved and the page has not drawn since: what follows happened while it was busy.
  t.focus(t.body);
  t.focus(t.editor);
  t.fire('pointermove', {
    on: t.body,
    getCoalescedEvents: () => [{ clientX: 120 }, { clientX: 50 }],
  });
  assert.equal(t.enter(), false, 'on the rail and off again');
  // Once it has drawn, the page's own ticks are there.
  t.draw(2);
  const [ask] = t.take().filter((x) => x.startsWith('ask'));
  t.owner.answer({ n: +ask.split(' ')[1] });
  t.fire('pointermove', { on: t.body, getCoalescedEvents: () => [{ clientX: 120 }] });
  assert.equal(t.enter(), true);
});

test('a dropped Enter does not count as the reader going on: the late press takes the focus', () => {
  const t = setup();
  t.owner.run(true);
  t.fire('pointerover', { on: t.sheet });
  t.focus(t.editor);
  t.enter({ timeStamp: 300 });
  t.take();
  t.owner.press({ id: 'q2', at: 200 });
  assert.deepEqual(t.take(), ['press q2']);
});

test('a bookmark deleted by a key while a press may be on its way waits for the sheet’s word', () => {
  const t = setup(),
    ran = [];
  const asked = () =>
    +t
      .take()
      .filter((x) => x.startsWith('ask'))
      .at(-1)
      .split(' ')[1];
  t.owner.run(true);
  t.owner.once(() => ran.push('no pointer'));
  t.fire('pointerover', { on: t.sheet });
  t.focus(t.host, false);
  t.owner.once(() => ran.push('first'));
  assert.deepEqual(ran, ['no pointer']);
  const n = asked();
  t.owner.press({ id: 'q5', at: 0 });
  t.owner.answer({ n });
  assert.deepEqual(ran, ['no pointer'], 'a press came before the key: not this row’s');
  t.owner.once(() => ran.push('second'));
  t.owner.answer({ n: asked() });
  assert.deepEqual(ran, ['no pointer', 'second']);
});
