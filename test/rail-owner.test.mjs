// Who has the pointer over the rail (extension/rail/owner.js), driven directly with a fake page: the focus
// decides, a press in the page is let finish, a press heard of late takes the focus only if the reader
// has not gone on, and a deletion by key waits for a press that may still be on its way.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../extension/rail/owner.js', import.meta.url), 'utf8');

function setup() {
  const listeners = {},
    timers = [],
    log = [],
    host = { name: 'rail' },
    document = { body: { name: 'body' }, documentElement: { name: 'html' } };
  let stop = false; // the focus in the rail is on a stop, not on a row
  document.activeElement = document.body;
  const ctx = vm.createContext({
    document,
    performance: { timeOrigin: 0 },
    addEventListener: (type, f) => (listeners[type] ??= []).push(f),
    queueMicrotask: (f) => f(),
    setTimeout: (f, ms) => timers.push([f, ms]),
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
  });
  const fire = (type, e = {}) => listeners[type]?.forEach((f) => f({ timeStamp: 0, ...e }));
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
    take: () => log.splice(0),
    host,
    body: document.body,
    editor: { name: 'editor' },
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

test('a bookmark deleted by a key right after the sheets had the pointer waits for their word', () => {
  const t = setup(),
    ran = [];
  t.owner.run(true);
  t.focus(t.host, false);
  t.owner.once(() => ran.push('first'));
  const asks = t.take().filter((x) => x.startsWith('ask'));
  assert.deepEqual([ran, asks], [[], ['ask 1']]);
  t.owner.press({ id: 'q5', at: 0 });
  t.owner.answer({ n: 1 });
  assert.deepEqual(ran, [], 'a press came before the key: not this row’s');
  t.owner.once(() => ran.push('second'));
  t.owner.answer({ n: 2 });
  assert.deepEqual(ran, ['second']);
  t.wait(100);
  t.owner.answer({ n: 3 });
  t.owner.once(() => ran.push('at once'));
  assert.deepEqual(ran, ['second', 'at once'], 'nothing is on its way any more');
});
