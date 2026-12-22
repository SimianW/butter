// The bookmark session (bookmarks/session.js), through its interface only, in the test tab of
// test/helpers/bookmark-session.cjs: an in-memory store and a planted page.
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../extension/bookmarks/model.js');
const {
  sha,
  settle,
  A,
  OTHER,
  TEXT,
  ITEMS,
  tab,
  shown,
} = require('./helpers/bookmark-session.cjs');

test('an account switch during a read publishes only the new account’s bookmarks', async () => {
  const t = tab();
  const mine = t.store.put(),
    theirs = t.store.put({ account: OTHER });
  t.store.hold();
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  assert.equal(t.store.held.length, 1, "A's read is waiting");
  t.session.setAccount(OTHER);
  await settle();
  assert.equal(t.store.held.length, 2);
  t.store.release(1); // the other account's read answers first
  await settle();
  t.store.release(0); // A's late answer is dropped
  await settle();
  assert.deepEqual(t.marks(), { q1: [[theirs, false, false]] });
  assert.ok(!t.published.some((p) => JSON.stringify(t.marks(p)).includes(mine)));
});

test('a chat switch during a read publishes only the chat in view', async () => {
  const t = tab();
  t.store.put();
  const there = t.store.put({ conv: sha('conv-2') });
  t.store.hold();
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  t.session.view('conv-2', [...ITEMS], true, 2);
  await settle();
  t.store.release(1);
  await settle();
  const count = t.published.length;
  t.store.release(0);
  await settle();
  assert.equal(t.published.length, count, 'the first chat is never published');
  assert.equal(t.last().conv, 'conv-2');
  assert.equal(t.last().revision, 2);
  assert.deepEqual(t.marks(), { q1: [[there, false, false]] });
});

test("a new bookmark stores its question's time from the listed question (#66)", async () => {
  const t = tab();
  t.page.texts.set('a1', [TEXT]).set('a2', ['Another answer.']);
  t.session.setAccount(A);
  const timed = [{ ...ITEMS[0], at: 1731140000.5 }, ITEMS[1], { ...ITEMS[2], at: 1731140100.25 }];
  t.session.view('conv-1', [...timed, ITEMS[3]], true, 1);
  await settle();
  await t.save({ id: 'a2', ask: 'q2' });
  await settle();
  const [stored] = t.store.rows.values();
  assert.equal(stored.asked, 1731140100.25);
  // A question sent in this tab carries no time: the record has none either.
  t.session.view('conv-1', ITEMS, true, 2);
  await settle();
  await t.save({ id: 'a1', ask: 'q1', para: 2 });
  await settle();
  const untimed = [...t.store.rows.values()].find((b) => b.para === 2);
  assert.equal('asked' in untimed, false);
});

test('a streamed answer, unmounted: its raw id still lands, and its staleness is remembered', async () => {
  const t = tab();
  // The answer streamed in this tab: on the page, never listed.
  const listed = [{ id: 'q1', q: 'First' }];
  t.page.texts.set('s1', [TEXT]);
  t.page.answered.add('q1');
  t.session.setAccount(A);
  t.session.view('conv-1', listed, true, 1);
  await settle();
  await t.save({ id: 's1' });
  await settle();
  const [[key]] = t.marks().q1;
  assert.deepEqual(t.marks().q1, [[key, false, true]], 'grows in under its question');
  // The answer changes (an edit), and the pointer reaches the rail.
  t.page.texts.set('s1', ['Something else entirely.']);
  t.session.check();
  await settle();
  assert.deepEqual(t.marks().q1, [[key, true, false]], 'stale');
  // ChatGPT unmounts the turn; the rail renders again.
  t.page.texts.delete('s1');
  t.page.answered.delete('q1');
  t.session.view('conv-1', [...listed], true, 2);
  await settle();
  assert.deepEqual(t.marks().q1, [[key, true, false]], 'still stale, as last seen');
  t.page.texts.set('s1', [TEXT]); // mounted again, as saved
  const m = t.last().groups.get('q1');
  assert.equal(m.land({}), 10);
  assert.deepEqual(t.page.located, ['s1'], 'the page is asked for the raw id');
  m.landed(m.bookmarks[0]);
  assert.deepEqual(t.page.landed, [key], 'and told of a jump that stopped there');
});

test('a bookmark leaves the earlier-history dots for its question, fresh, at the new revision', async () => {
  const t = tab();
  const key = t.store.put(); // on a1, under q1: not loaded yet
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS.slice(2), false, 1);
  await settle();
  assert.deepEqual(t.marks(), { [B.EARLIER]: [[key, false, false]] });
  t.page.texts.set('a1', [TEXT]);
  t.session.view('conv-1', ITEMS, true, 2); // the earlier page loaded
  await settle();
  assert.equal(t.last().revision, 2);
  assert.deepEqual(t.marks(), { q1: [[key, false, true]] });
  t.session.view('conv-1', [...ITEMS], true, 3);
  await settle();
  assert.deepEqual(t.marks(), { q1: [[key, false, false]] }, 'grows in once');
});

test('a duplicate save says "already": nothing fresh, the list unchanged', async () => {
  const t = await shown();
  await t.save();
  await settle();
  await t.save({ excerpt: TEXT.slice(0, 41) });
  await settle();
  assert.deepEqual(
    t.outcomes.map((o) => o.kind),
    ['saved', 'already'],
  );
  assert.equal(t.outcomes[1].undo, undefined, 'nothing to take back');
  assert.equal(t.store.rows.size, 1);
  const [[key]] = t.marks().q1;
  assert.deepEqual(t.marks(), { q1: [[key, false, false]] });
});

test('delete and Undo: the same key and time come back, fresh', async () => {
  const t = await shown();
  await t.save();
  await settle();
  const [b] = t.last().groups.get('q1').bookmarks;
  await t.last().groups.get('q1').remove(b);
  await settle();
  assert.equal(t.store.rows.size, 0);
  assert.deepEqual(t.marks(), {});
  const removed = t.outcomes.at(-1);
  assert.equal(removed.kind, 'removed');
  assert.equal(removed.bookmark.key, b.key);
  await removed.undo();
  await settle();
  const back = [...t.store.rows.values()];
  assert.deepEqual(
    back.map((x) => [x.key, x.time]),
    [[b.key, b.time]],
  );
  assert.deepEqual(t.marks(), { q1: [[b.key, false, true]] });
  // Undo of a save deletes it again.
  const saved = t.outcomes.find((o) => o.kind === 'saved');
  await saved.undo();
  await settle();
  assert.equal(t.store.rows.size, 0);
  assert.deepEqual(t.marks(), {});
});

test('a selection across paragraphs is stored as one that spans; a remove and its Undo keep that', async () => {
  const t = await shown();
  await t.save({ spans: true });
  await t.save({ start: 5, spans: false });
  await settle();
  const stored = () => [...t.store.rows.values()].map((b) => [b.start, b.spans]);
  assert.deepEqual(stored(), [
    [0, true],
    [5, undefined],
  ]);
  const { remove, bookmarks } = t.last().groups.get('q1');
  await remove(bookmarks.find((b) => b.start === 0));
  await settle();
  await t.outcomes.at(-1).undo();
  await settle();
  assert.deepEqual(stored(), [
    [5, undefined],
    [0, true],
  ]);
  assert.equal(t.last().groups.get('q1').bookmarks[0].spans, true);
});

test('Undo after the tab moved on goes to the bookmark’s own chat and account', async () => {
  const t = await shown();
  await t.save();
  await settle();
  const saved = t.outcomes.at(-1),
    reads = t.store.reads();
  t.session.view('conv-2', [...ITEMS], true, 2);
  t.session.setAccount(OTHER);
  await settle();
  const count = t.published.length;
  await saved.undo();
  await settle();
  assert.deepEqual(t.store.log.at(-1), {
    type: 'butter-bookmark-delete',
    account: A,
    conv: sha('conv-1'),
    key: saved.bookmark.key,
  });
  assert.equal(t.store.rows.size, 0);
  assert.equal(t.published.length, count, 'the chat in view hears nothing');
  // Back in conv-1 as A: the cached list was updated, not read again.
  t.session.setAccount(A);
  t.session.view('conv-1', [...ITEMS], true, 3);
  await settle();
  assert.equal(t.store.reads(), reads + 2, 'only conv-2 under each account was read');
  assert.deepEqual(t.marks(), {});
});

test('the publish carries the revision; a quiet check speaks only when something changed', async () => {
  const t = await shown();
  await t.save();
  await settle();
  assert.equal(t.last().revision, 1);
  let count = t.published.length;
  t.session.check();
  await settle();
  assert.equal(t.published.length, count, 'nothing changed: silent');
  // A render's read superseded by a quiet check before it answers: the same groups, but the rail
  // must hear the new revision or an earlier trip waits its full 1.5 s.
  t.session.view('conv-1', [...ITEMS], true, 2);
  t.session.check();
  await settle();
  assert.equal(t.published.length, count + 1);
  assert.equal(t.last().revision, 2);
  count = t.published.length;
  t.session.check();
  await settle();
  assert.equal(t.published.length, count);
  // A changed answer speaks in a quiet check.
  t.page.texts.set('a1', ['Rewritten.']);
  t.session.check();
  await settle();
  assert.equal(t.published.length, count + 1);
  assert.equal(t.marks().q1[0][1], true);
});

test('a list the store could not read is published empty and read again next time', async () => {
  const t = tab();
  const key = t.store.put();
  t.store.failNextList();
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  assert.deepEqual(t.marks(), {});
  t.session.view('conv-1', [...ITEMS], true, 2);
  await settle();
  assert.deepEqual(t.marks(), { q1: [[key, false, false]] });
  t.session.view('conv-1', [...ITEMS], true, 3);
  await settle();
  assert.equal(t.store.reads(), 2, 'read once it answered');
});

test('rail off or paused, or no account: no store reads and empty marks', async () => {
  const t = tab();
  t.store.put();
  t.state.off = true;
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  assert.equal(t.store.reads(), 0);
  assert.deepEqual(
    t.published.map((p) => [p.revision, p.groups.size]),
    [
      [null, 0],
      [null, 0],
    ],
  );
  assert.equal(t.state.requests, 0, 'the account is not asked for while off');
  t.state.off = false;
  t.session.refresh(); // the rail came on
  await settle();
  assert.equal(t.store.reads(), 1);
  assert.equal(t.last().groups.size, 1);
  t.session.setAccount('not a hash');
  await settle();
  assert.equal(t.session.signedIn, false);
  assert.equal(t.state.requests, 1, 'asked again');
  assert.deepEqual([t.last().revision, t.last().groups.size], [null, 0]);
  assert.equal(t.store.reads(), 1);
});

test('Bookmarks off publishes no marks; back on, it reads the store again', async () => {
  const t = await shown();
  const key = t.store.put();
  t.session.refresh();
  await settle();
  assert.equal(t.store.reads(), 1);
  t.state.off = true; // Bookmarks switched off
  t.session.refresh();
  await settle();
  assert.deepEqual([t.last().revision, t.last().groups.size], [null, 0]);
  // Another tab saves a bookmark while this one is off.
  const later = t.store.put({ start: 21, end: 40, excerpt: TEXT.slice(21, 40) });
  t.state.off = false;
  t.session.refresh();
  await settle();
  assert.equal(t.store.reads(), 2, 'read again, not served from before');
  assert.deepEqual(t.marks(), {
    q1: [
      [key, false, false],
      [later, false, false],
    ],
  });
});

test('the cleared token drops the lists and republishes empty marks', async () => {
  const t = tab();
  t.store.put();
  t.page.texts.set('a1', [TEXT]);
  t.page.answered.add('q1');
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  assert.equal(t.last().groups.size, 1);
  t.store.rows.clear(); // the popup's Clear emptied the store
  t.session.cleared();
  await settle();
  assert.deepEqual([t.last().revision, t.last().groups.size], [1, 0]);
  assert.equal(t.store.reads(), 2);
});

test('Undo of a removal still on screen after the Clear brings the bookmark and its dot back', async () => {
  const t = await shown();
  await t.save();
  await settle();
  const [b] = t.last().groups.get('q1').bookmarks;
  await t.last().groups.get('q1').remove(b);
  await settle();
  const removed = t.outcomes.at(-1);
  t.store.rows.clear(); // the popup's Clear emptied the store
  t.session.cleared();
  await settle();
  assert.deepEqual(t.marks(), {});
  await removed.undo();
  await settle();
  assert.deepEqual([...t.store.rows.keys()], [b.key]);
  assert.deepEqual(Object.keys(t.marks()), ['q1']);
  assert.equal(t.marks().q1[0][0], b.key);
});

test('Undo of a save still on screen after the Clear takes the dot away with the bookmark', async () => {
  const t = await shown();
  await t.save();
  await settle();
  const saved = t.outcomes.at(-1),
    { key, ...b } = saved.bookmark;
  t.store.rows.clear(); // the popup's Clear emptied the store
  t.store.put(b); // and another tab saved the same passage again
  t.session.cleared();
  await settle();
  assert.equal(t.marks().q1[0][0], key);
  await saved.undo();
  await settle();
  assert.equal(t.store.rows.size, 0);
  assert.deepEqual(t.marks(), {});
});
