// A side chat open beside the chat: the chat keeps its rail, its questions and its jumps, and the
// side chat gets a rail of its own. Page facts from the lab on 2026-12-22: the side chat's scroller
// sits under [data-work-side-chat] in the same page, the URL stays the chat's, its first send has
// no conversation id, and its turn keys are the message ids of its own conversation's responses.
// test/helpers/rail-boot.mjs boots the rail over a fake DOM.
import assert from 'node:assert/strict';
import test from 'node:test';
import { conversation, setup } from './helpers/rail-boot.mjs';
import { insetOf, viewOf } from './helpers/rail-frames.mjs';

const SIDE = 'abcdefab-1234-1234-1234-123456789abc';
const hosts = (nav) => nav.document.body.children.filter((x) => x.tagName === 'chatgpt-butter-nav');
// The page's host shows the frames, the one in the frame the rail: both say so.
const on = (host) =>
  host.getAttribute('data-on') === '' && viewOf(host).getAttribute('data-on') === '';
const ticks = (host) => viewOf(host).shadowRoot.querySelector('.ticks').children;
const names = (host) => ticks(host).map((t) => t.getAttribute('aria-label'));
const settle = (nav) => {
  nav.flush();
  nav.advanceClock(150); // the turn tracker's reconcile
  nav.runTimers();
  nav.flush();
};
const MAIN = [0, 1, 2, 3, 4].map((i) => `Question ${i}`);
const sidePage = (items) => ({ type: 'page', conv: SIDE, before: null, hasPrev: false, items });

test('a side chat opens: the chat keeps its rail in place, and the side chat gets its own', () => {
  const nav = setup();
  const inset = insetOf(nav.pageHost);
  nav.sideChat(['s0', 's1']);
  settle(nav);
  assert.equal(on(nav.pageHost), true);
  assert.equal(insetOf(nav.pageHost), inset, "still at the chat's edge");
  assert.deepEqual(names(nav.pageHost), MAIN);
  const [, side] = hosts(nav);
  assert.ok(side && on(side), 'a second rail');
  assert.equal(insetOf(side), 12, "at the side chat's edge");
  assert.deepEqual(names(side), ['Text of s0', 'Text of s1']);
});

test('each rail jumps its own chat', () => {
  const nav = setup();
  const s = nav.sideChat(['s0', 's1', 's2']);
  settle(nav);
  const [main, side] = hosts(nav);
  const click = (host, i) =>
    host.shadowRoot
      .querySelector('.rail')
      .emit('click', { detail: 0, target: host.shadowRoot.querySelector('.ticks').children[i] });
  click(main, 3);
  assert.deepEqual([nav.scroller.scrollTop, s.scroller.scrollTop], [nav.turns[3].top - 64, 0]);
  click(side, 2);
  assert.deepEqual(
    [nav.scroller.scrollTop, s.scroller.scrollTop],
    [nav.turns[3].top - 64, s.turns[2].top - 64],
  );
});

test("the side chat's questions never join the chat's, from its first send on", () => {
  const nav = setup();
  // The first send has no conversation id; the side chat's page follows a few seconds later.
  nav.send({ type: 'send', conv: null, parent: 'root', item: { id: 's0', q: 'Side 0' } });
  const s = nav.sideChat(['s0']);
  settle(nav);
  assert.deepEqual(names(nav.pageHost), MAIN);
  nav.send(sidePage([{ id: 's0', q: 'Side 0' }, { id: 'b0' }]));
  nav.send({ type: 'send', conv: SIDE, parent: 'b0', item: { id: 's1', q: 'Side 1' } });
  s.add('s1');
  nav.navigate(`/c/${conversation}`); // the 700 ms poll; the URL stays the chat's
  settle(nav);
  assert.deepEqual(names(nav.pageHost), MAIN);
  assert.deepEqual(names(hosts(nav)[1]), ['Side 0', 'Side 1']);
});

test('a side chat reopened or reloaded shows every question of its conversation, mounted or not', () => {
  const nav = setup();
  nav.send(sidePage(['s0', 's1', 's2', 's3'].map((id) => ({ id, q: `Side ${id}` }))));
  nav.sideChat(['s2', 's3']);
  nav.flush();
  assert.deepEqual(names(hosts(nav)[1]), ['Side s0', 'Side s1', 'Side s2', 'Side s3']);
  assert.deepEqual(names(nav.pageHost), MAIN);
});

test("a send in one chat leaves the other's jump alone", async () => {
  const nav = setup();
  nav.sideChat(['s0', 's1']);
  settle(nav);
  nav.inPage.select('.rail').emit('click', { detail: 0, target: nav.inPage.ticks()[2] });
  nav.send({ type: 'send', conv: SIDE, parent: 's1', item: { id: 's2', q: 'Side 2' } });
  nav.scroller.emit('scrollend');
  for (let i = 0; i < 80; i++) {
    nav.frame();
    await Promise.resolve();
  }
  nav.turns[2].top += 200;
  nav.resize(nav.turns[2]);
  assert.equal(nav.scroller.scrollTop, nav.turns[2].top - 64, 'the question is still pinned');
});

test("the side chat closed: its rail goes, the chat's stays", () => {
  const nav = setup();
  const s = nav.sideChat(['s0']);
  settle(nav);
  s.scroller.isConnected = false;
  for (const t of s.turns) t.isConnected = false;
  nav.resize(s.scroller, 0);
  settle(nav);
  assert.deepEqual(hosts(nav).map(on), [true, false]);
  assert.deepEqual(names(nav.pageHost), MAIN);
});

test("the side chat's full view covers the chat: the chat's rail hides until it is back", () => {
  const nav = setup();
  nav.sideChat(['s0', 's1'], { left: 0, right: 1200 });
  settle(nav);
  for (const covered of [true, false]) {
    nav.pane.inert = covered;
    nav.attribute(nav.pane, 'inert');
    settle(nav);
    assert.deepEqual(hosts(nav).map(on), [!covered, true]);
  }
});
