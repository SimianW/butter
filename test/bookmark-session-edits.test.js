// The bookmark session (bookmarks/session.js) and edits seen in the tab (#66), in the test tab of
// test/helpers/bookmark-session.cjs: an in-memory store and a planted page.
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../extension/bookmarks/model.js');
const { sha, settle, A, tab } = require('./helpers/bookmark-session.cjs');

// Fred's review of #227: the loaded window starts at question 5 (its parent, a hidden message, is
// the only item before it) and question 5 is edited. rail/conversations.js cuts what followed the
// parent and appends the edit, so the rail lists only the parent and 5'.
const WINDOW = [
  { id: 'h4', q: null },
  { id: 'q5', q: 'Fifth', at: 5000 },
  { id: 'a5', at: 5005 },
  { id: 'q6', q: 'Sixth', at: 5010 },
  { id: 'a6', at: 5015 },
];
const EDITED = [WINDOW[0], { id: 'q5b', q: 'Fifth, edited', at: 6000 }];
test("an edit of the window's first question seen in this tab: its bookmarks are stale under the edit", async () => {
  const t = tab();
  const timed = t.store.put({ msg: sha('a5'), ask: sha('q5'), asked: 5000 }),
    legacy = t.store.put({ msg: sha('a6'), ask: sha('q6') }); // no time: stored before #66
  t.session.setAccount(A);
  t.session.view('conv-1', WINDOW, false, 1);
  await settle();
  assert.deepEqual(t.marks(), { q5: [[timed, false, false]], q6: [[legacy, false, false]] });
  t.session.view('conv-1', EDITED, false, 2);
  await settle();
  assert.deepEqual(t.marks(), {
    q5b: [
      [legacy, true, false],
      [timed, true, false],
    ],
  });
});

test('an earlier page, or a newest page that replaces the window, records no edit', async () => {
  const t = tab();
  // No time: only an edit seen in this tab can move it off the earlier dots.
  const legacy = t.store.put({ msg: sha('a6'), ask: sha('q6') });
  t.session.setAccount(A);
  t.session.view('conv-1', WINDOW.slice(1), false, 1);
  await settle();
  // Questions 3 and 4 load above the window: nothing left it.
  const earlier = [
    { id: 'q3', q: 'Third', at: 3000 },
    { id: 'a3', at: 3005 },
    { id: 'h4', q: null },
    ...WINDOW.slice(1),
  ];
  t.session.view('conv-1', earlier, false, 2);
  await settle();
  assert.deepEqual(t.marks(), { q6: [[legacy, false, false]] });
  // ChatGPT's newest page comes again starting above the loaded items, on another branch (question
  // 3 edited in another tab): the window is replaced, with no edit of this tab's to place it by.
  const other = [
    { id: 'q2', q: 'Second', at: 2000 },
    { id: 'a2', at: 2005 },
    { id: 'q3c', q: 'Third, edited', at: 6000 },
    { id: 'a3c', at: 6005 },
  ];
  t.session.view('conv-1', other, false, 3);
  await settle();
  assert.deepEqual(t.marks(), { [B.EARLIER]: [[legacy, false, false]] });
});
