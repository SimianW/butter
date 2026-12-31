// The bookmark session (bookmarks/session.js) in a chat without bookmarks, in the test tab of
// test/helpers/bookmark-session.cjs: what it leaves unread, and that a bookmark made, brought back or
// read later still has all it needs.
const test = require('node:test');
const assert = require('node:assert/strict');
const { sha, settle, A, TEXT, ITEMS, tab, shown } = require('./helpers/bookmark-session.cjs');

const keysAt = (t, id) => t.marks()[id]?.map(([key]) => key);
// What the page is asked for when the rail jumps to the first bookmark under question `id`.
const landsOn = (t, id) => {
  t.last().groups.get(id).land({});
  return t.page.located.at(-1);
};
// An answer that streamed in this tab: on the page under q1, never listed.
const LISTED = [{ id: 'q1', q: 'First' }];
async function streamed() {
  const t = tab();
  t.page.texts.set('s1', [TEXT]);
  t.page.answered.add('q1');
  t.session.setAccount(A);
  t.session.view('conv-1', LISTED, true, 1);
  await settle();
  return t;
}
const unmount = (t) => {
  t.page.texts.delete('s1');
  t.page.answered.delete('q1');
};

test('a chat without bookmarks: no answers read, no message id hashed, every revision published', async () => {
  const t = await shown();
  const steps = [
    ['conv-2', ITEMS, true], // another chat
    ['conv-1', [...ITEMS], true], // back to a kept one
    ['conv-1', [{ id: 'q0', q: 'Zeroth' }, { id: 'a0' }, ...ITEMS], false], // an earlier page
    ['conv-1', [...ITEMS, { id: 'q3', q: 'Third' }], true], // a question sent
  ];
  let revision = 1;
  for (const [conv, items, complete] of steps) {
    t.session.view(conv, items, complete, ++revision);
    await settle();
    assert.deepEqual([t.last().conv, t.last().revision, t.marks()], [conv, revision, {}]);
  }
  assert.equal(t.published.length, 1 + 1 + steps.length, 'no account, then one for each view');
  assert.equal(t.page.scans, 0);
  assert.deepEqual(t.hashed, ['conv-1', 'conv-2'], 'only what the lists are asked for by');
});

test('from a chat with bookmarks to one without: the marks are cleared', async () => {
  const t = await shown();
  await t.save();
  await settle();
  assert.equal(t.last().groups.size, 1);
  const { scans } = t.page;
  t.session.view('conv-2', [...ITEMS], true, 2);
  await settle();
  assert.deepEqual([t.last().conv, t.last().revision, t.marks()], ['conv-2', 2, {}]);
  assert.equal(t.page.scans, scans);
  t.session.view('conv-1', [...ITEMS], true, 3);
  await settle();
  assert.equal(t.last().groups.size, 1);
  assert.equal(t.page.scans, scans + 1, 'with bookmarks the answers are read');
});

test('the first bookmark, on a streamed answer that unmounts while it is saved: its raw id lands', async () => {
  const t = await streamed();
  t.store.hold();
  t.save({ id: 's1' });
  await settle();
  unmount(t);
  t.store.release(0);
  await settle();
  assert.equal(t.last().groups.size, 1);
  assert.equal(landsOn(t, 'q1'), 's1');
});

test('the last bookmark removed, its streamed answer unmounted, then Undo: its raw id lands', async () => {
  const t = await streamed();
  await t.save({ id: 's1' });
  await settle();
  const g = t.last().groups.get('q1'),
    [{ key }] = g.bookmarks;
  await g.remove(g.bookmarks[0]);
  await settle();
  assert.deepEqual(t.marks(), {});
  unmount(t);
  t.session.view('conv-1', [...LISTED], true, 2);
  await settle();
  await t.outcomes.at(-1).undo();
  await settle();
  assert.deepEqual(t.marks(), { q1: [[key, false, true]] });
  assert.equal(landsOn(t, 'q1'), 's1');
});

test('Clear, then a new bookmark on a streamed answer that unmounts: its raw id lands', async () => {
  const t = await streamed();
  await t.save({ id: 's1' });
  await settle();
  t.store.rows.clear(); // the popup's Clear emptied the store
  t.session.cleared();
  await settle();
  assert.deepEqual([t.last().revision, t.marks()], [1, {}]);
  t.page.texts.set('s2', [TEXT]); // answered again
  await t.save({ id: 's2' });
  t.page.texts.clear();
  await settle();
  assert.equal(landsOn(t, 'q1'), 's2');
});

test('bookmarks off and on: one made here on a streamed answer, one made meanwhile in another tab', async () => {
  const t = await streamed();
  const toggle = async (off) => {
    t.state.off = off;
    t.session.refresh();
    await settle();
  };
  await toggle(true);
  assert.deepEqual([t.last().revision, t.marks()], [null, {}]);
  await toggle(false);
  assert.deepEqual([t.last().revision, t.marks()], [1, {}]);
  assert.equal(t.page.scans, 0);
  await t.save({ id: 's1' });
  await settle();
  await toggle(true);
  unmount(t);
  await toggle(false);
  assert.equal(landsOn(t, 'q1'), 's1');

  const other = await shown();
  other.state.off = true;
  other.session.refresh();
  const key = other.store.put(); // on a1, a listed answer
  other.page.texts.clear();
  other.state.off = false;
  other.session.refresh();
  await settle();
  assert.deepEqual(keysAt(other, 'q1'), [key]);
  assert.equal(landsOn(other, 'q1'), 'a1');
});

test('the account arrives after the chat opened: published at its revision, nothing read', async () => {
  const t = tab();
  t.page.texts.set('a1', [TEXT]);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  assert.deepEqual([t.last().revision, t.state.requests], [null, 1]);
  t.session.setAccount(A);
  await settle();
  assert.deepEqual([t.last().revision, t.marks()], [1, {}]);
  assert.equal(t.page.scans, 0);
});

test('a failed list read is published empty; the next one shows the bookmark with its raw id', async () => {
  const t = tab();
  const key = t.store.put();
  t.page.texts.set('a1', [TEXT]);
  t.store.failNextList();
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  assert.deepEqual([t.last().revision, t.marks()], [1, {}]);
  t.page.texts.clear();
  t.session.view('conv-1', [...ITEMS], true, 2);
  await settle();
  assert.deepEqual(keysAt(t, 'q1'), [key]);
  assert.equal(landsOn(t, 'q1'), 'a1');
});

test('an edit seen while the list is empty places a bookmark brought back afterwards', async () => {
  const t = tab();
  // No time stored: only an edit seen in this tab says where it went (#66).
  const key = t.store.put({ msg: sha('a5'), ask: sha('q5') });
  const before = [
    { id: 'h4', q: null },
    { id: 'q5', q: 'Fifth', at: 5000 },
    { id: 'a5', at: 5005 },
  ];
  t.session.setAccount(A);
  t.session.view('conv-1', before, false, 1);
  await settle();
  const g = t.last().groups.get('q5');
  await g.remove(g.bookmarks[0]);
  await settle();
  assert.deepEqual(t.marks(), {});
  t.session.view('conv-1', [before[0], { id: 'q5b', q: 'Fifth, edited', at: 6000 }], false, 2);
  await settle();
  assert.deepEqual(t.marks(), {});
  await t.outcomes.at(-1).undo();
  await settle();
  assert.deepEqual(t.marks(), { q5b: [[key, true, true]] });
});

test('views replaced while the list loads: only the last is published, and only it reads the answers', async () => {
  const t = tab();
  const key = t.store.put();
  t.page.texts.set('a1', [TEXT]);
  t.store.hold();
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS.slice(2), false, 1);
  t.session.view('conv-1', ITEMS, true, 2);
  await settle();
  assert.equal(t.store.held.length, 1, 'one read for both');
  assert.equal(t.published.length, 1, 'only the one without a chat');
  t.store.release(0);
  await settle();
  assert.equal(t.published.length, 2);
  assert.deepEqual([t.last().revision, t.marks()], [2, { q1: [[key, false, false]] }]);
  assert.equal(t.page.scans, 1);
});

test('a switch to a chat without bookmarks while the list loads: the first chat is never published', async () => {
  const t = tab();
  t.store.put(); // in conv-1
  t.page.texts.set('a1', [TEXT]);
  t.store.hold();
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  t.session.view('conv-2', [...ITEMS], true, 2);
  await settle();
  t.store.release(1); // conv-2's list answers first
  await settle();
  t.store.release(0);
  await settle();
  assert.deepEqual(
    t.published.map((p) => [p.conv, p.revision, p.groups.size]),
    [
      [null, null, 0],
      ['conv-2', 2, 0],
    ],
  );
  assert.equal(t.page.scans, 0);
});
