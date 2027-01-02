// The page half's end of the rail's port (extension/rail/link.js) driven directly: what it posts, when,
// and how often.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const ButterRailLink = createRequire(import.meta.url)('../extension/rail/link.js');

function setup() {
  const facts = { on: false, marks: [1, []] }, // name -> value, or [signature, value]
    tasks = [],
    frames = [],
    posted = [],
    made = [];
  const read = () =>
    Object.entries(facts).map(([name, v]) => [
      name,
      Array.isArray(v) ? v[0] : v,
      () => (made.push(name), Array.isArray(v) ? v[1] : v),
    ]);
  const link = ButterRailLink(read, {
    task: (f) => tasks.push(f),
    frame: (f) => frames.push(f),
  });
  const run = (list) => list.splice(0).forEach((f) => f());
  return {
    facts,
    link,
    made,
    port: { postMessage: (m) => posted.push(m) },
    task: () => run(tasks),
    frame: () => run(frames),
    frames,
    take: () => posted.splice(0),
  };
}

test('a view that connects hears every fact; later only what changed, once per task', () => {
  const t = setup();
  t.link.publish();
  t.task();
  t.link.connect(t.port);
  assert.deepEqual(t.take(), [{ type: 'state', on: false, marks: [] }]);
  t.frame();
  t.facts.on = true;
  t.link.publish();
  t.link.publish();
  assert.deepEqual(t.take(), [], 'not before the task ends');
  t.made.length = 0;
  t.task();
  assert.deepEqual(t.take(), [{ type: 'state', on: true }]);
  assert.deepEqual(t.made, ['on'], 'no value is made for a fact that did not change');
  t.link.connect(t.port);
  assert.deepEqual(t.take(), [{ type: 'state', on: true, marks: [] }], 'a new view hears it all');
});

test('at most one message per frame; the last state of a frame is not lost', () => {
  const t = setup();
  t.link.connect(t.port);
  t.take();
  for (const on of [true, false, true]) {
    t.facts.on = on;
    t.link.publish();
    t.task();
  }
  assert.deepEqual(t.take(), [], 'one went out in this frame already');
  t.frame();
  assert.deepEqual(t.take(), [{ type: 'state', on: true }]);
  t.frame();
  assert.deepEqual([t.take(), t.frames.length], [[], 0], 'nothing changed: no message, no frame');
});

test('a single message follows the facts it depends on, also within a frame', () => {
  const t = setup();
  t.link.connect(t.port);
  t.take();
  t.facts.marks = [2, ['b']];
  t.link.send({ type: 'found', id: 'q1' });
  assert.deepEqual(t.take(), [
    { type: 'state', marks: ['b'] },
    { type: 'found', id: 'q1' },
  ]);
});
