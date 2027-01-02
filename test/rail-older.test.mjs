// Older questions coming in above the loaded ones, over the booted rail (test/helpers/rail-boot.mjs): what
// the reader has under the pointer or the keyboard stays with its question (extension/rail/view.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import { FakeElement } from './helpers/rail-dom.mjs';
import { conversation, setup } from './helpers/rail-boot.mjs';

test('older questions come in above a focused tick: the focus, the tab stop and the card stay with their question', () => {
  const nav = setup({ count: 3, hasPrev: true });
  const { select, ticks } = nav.inPage,
    tick = ticks()[1];
  nav.document.activeElement = nav.pageHost;
  tick.focus();
  select('.rail').emit('focusin', { target: tick });
  nav.frame();
  assert.equal(nav.select('.text').textContent, 'Question 1');
  const at = nav.select('.cardpos').style['--cy'];
  nav.send({
    type: 'page',
    conv: conversation,
    before: 'q0',
    hasPrev: true,
    items: [1, 2].map((i) => ({ id: `old${i}`, q: `Older ${i}` })),
  });
  nav.flush();
  assert.equal(ticks().indexOf(tick), 3);
  assert.equal(tick.getAttribute('aria-label'), 'Question 1');
  assert.equal(FakeElement.focused, tick);
  assert.deepEqual(
    ticks().map((b) => b.tabIndex),
    [-1, -1, -1, 0, -1],
  );
  assert.ok(nav.ticks()[3].classList.contains('ring'), 'the ring is on the question');
  assert.equal(nav.select('.text').textContent, 'Question 1');
  assert.notEqual(nav.select('.cardpos').style['--cy'], at, 'its card went along');
});
