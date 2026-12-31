// Which wheel events stop a jump from the rail: the reader's wish to scroll does; a trackpad's momentum from
// before the click and a brush of a finger don't. The turn tracker (extension/rail/turns.js) and the jump
// (extension/rail/jump.js) over test/helpers/rail-virtualizer.mjs, whose chat follows every wheel event.
import assert from 'node:assert/strict';
import test from 'node:test';
import { setup, TOPS } from './helpers/rail-virtualizer.mjs';

const LAND = TOPS[3] - 64;
// Wheel events 16 ms apart from now on, each moving the chat by its delta.
const wheel = async (nav, deltas, every = 16) => {
  for (const deltaY of deltas) {
    nav.scroller.emit('wheel', { deltaY, timeStamp: nav.now() });
    nav.page(nav.scroller.scrollTop + deltaY);
    await nav.run(every);
  }
};
// A flick's momentum: it only gets slower.
const flick = (from, n) =>
  Array.from({ length: n }, (_, i) => Math.sign(from) * Math.max(1, Math.abs(from) * 0.93 ** i));

test('momentum from before the click: the jump goes on, lands and stays there while the chat still coasts', async () => {
  for (const [from, n] of [
    [60, 30], // over before the landing
    [60, 120], // and long after it
    [-60, 120],
  ]) {
    const nav = setup();
    nav.page(800);
    const all = flick(from, n);
    await wheel(nav, all.slice(0, 5));
    nav.jump.go(3);
    await wheel(nav, all.slice(5));
    await nav.run(4000);
    assert.ok(
      Math.abs(nav.scroller.scrollTop - LAND) <= 2,
      `${from} ${n}: ${nav.scroller.scrollTop}`,
    );
    assert.deepEqual([nav.st.pinned, nav.st.flying], [true, false]);
  }
});

test('a brush of under 8 px during a jump: it goes on', async () => {
  for (const deltas of [[1], [-1, -1, -2], [0, 0], [3, 4]]) {
    const nav = setup();
    nav.jump.go(3);
    await nav.run(48);
    await wheel(nav, deltas);
    await nav.run(4000);
    assert.ok(Math.abs(nav.scroller.scrollTop - LAND) <= 2, `${deltas}: ${nav.scroller.scrollTop}`);
  }
});

test("the reader's scroll stops a jump: a notch, a slow finger, one after a pause, one that turns round", async () => {
  for (const [name, before, after] of [
    ['a notch', [], [100]],
    ['a slow finger', [], [2, 2, 2, 2]],
    ['after a pause', [60, 50], ['pause', 12]],
    ['turning round', [60, 50], [40, -12]],
  ]) {
    const nav = setup();
    nav.page(800);
    await wheel(nav, before);
    nav.jump.go(3);
    await nav.run(16);
    for (const d of after)
      if (d === 'pause') await nav.run(176);
      else await wheel(nav, [d]);
    assert.equal(nav.st.flying, false, name);
    const at = nav.scroller.scrollTop;
    await nav.run(4000);
    assert.equal(nav.scroller.scrollTop, at, `${name}: the chat stays with the reader`);
    assert.equal(nav.st.pinned, false, name);
  }
});

test('a scroll after the landing lets go of the question, however small', async () => {
  const nav = setup();
  nav.jump.go(3);
  await nav.run(4000);
  assert.equal(nav.st.pinned, true);
  await wheel(nav, [-1]);
  assert.equal(nav.st.pinned, false);
});
