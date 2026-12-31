// The bookmark store in the service worker (bookmarks/worker.js via storage/worker.js): create,
// read back, delete, partitions by account, rejected input, usage, Clear and its retries.
// Unit seam over test/helpers/worker-fixture.cjs.
const test = require('node:test'),
  assert = require('node:assert/strict');
const { workerFixture } = require('./helpers/worker-fixture.cjs');

const h = (c) => c.repeat(64);
const mark = (o = {}) => ({
  account: h('a'),
  conv: h('c'),
  msg: h('1'),
  turn: 0,
  para: 2,
  start: 0,
  end: 40,
  excerpt: 'Postgres skips an index when it expects',
  time: 1000,
  ...o,
});
// Responses come from the worker's own realm: compare them as plain data.
const send = async (f, message, sender) => {
  const result = await f.message(message, sender);
  return result === undefined ? result : JSON.parse(JSON.stringify(result));
};
const create = (f, bookmark) => send(f, { type: 'butter-bookmark-create', bookmark });
const list = (f, account = h('a'), conv = h('c')) =>
  send(f, { type: 'butter-bookmark-list', account, conv });
const remove = (f, bookmark) =>
  send(f, {
    type: 'butter-bookmark-delete',
    account: bookmark.account,
    conv: bookmark.conv,
    key: bookmark.key,
  });
const excerpts = async (...args) => (await list(...args)).bookmarks.map((b) => b.excerpt);

test('a created bookmark is read back for its conversation', async () => {
  const f = workerFixture();
  const made = await create(f, mark());
  assert.equal(made.created, true);
  assert.equal(made.bookmark.excerpt, mark().excerpt);
  assert.deepEqual(await excerpts(f), [mark().excerpt]);
  assert.deepEqual(await excerpts(f, h('a'), h('d')), []);
});

test('the same paragraph and range is saved once, keeping the first bookmark', async () => {
  const f = workerFixture();
  const first = await create(f, mark());
  const again = await create(f, mark({ time: 5000, excerpt: 'Postgres skips an index' }));
  assert.equal(again.created, false);
  assert.deepEqual(again.bookmark, first.bookmark);
  await create(f, mark({ start: 5, end: 12, excerpt: 'skips' }));
  assert.deepEqual(await excerpts(f), [mark().excerpt, 'skips']);
});

test('delete removes one bookmark and only within its own account and conversation', async () => {
  const f = workerFixture();
  const { bookmark } = await create(f, mark());
  await create(f, mark({ para: 3, excerpt: 'another paragraph' }));
  assert.deepEqual(await remove(f, { ...bookmark, account: h('b') }), { deleted: false });
  assert.deepEqual(await remove(f, { ...bookmark, conv: h('d') }), { deleted: false });
  assert.deepEqual(await remove(f, bookmark), { deleted: true });
  assert.deepEqual(await remove(f, bookmark), { deleted: false });
  assert.deepEqual(await excerpts(f), ['another paragraph']);
});

test('bookmarks are partitioned by account', async () => {
  const f = workerFixture();
  await create(f, mark({ excerpt: 'first account' }));
  await create(f, mark({ account: h('b'), excerpt: 'second account' }));
  assert.deepEqual(await excerpts(f, h('a')), ['first account']);
  assert.deepEqual(await excerpts(f, h('b')), ['second account']);
});

test('unknown accounts, raw ids and malformed bookmarks are rejected', async () => {
  const f = workerFixture();
  for (const account of [null, '', 'raw-user-id', 'A'.repeat(64)]) {
    assert.deepEqual(await create(f, mark({ account })), { error: 'bookmark-identity' });
    assert.deepEqual(await list(f, account), { error: 'bookmark-identity' });
    assert.deepEqual(await remove(f, { ...mark({ account }), key: 'k' }), {
      error: 'bookmark-identity',
    });
  }
  assert.deepEqual(await list(f, h('a'), 'raw-conversation-id'), { error: 'bookmark-identity' });
  assert.deepEqual(await create(f, mark({ msg: 'raw-message-id' })), {
    error: 'bookmark-protocol',
  });
  assert.deepEqual(await create(f, mark({ excerpt: 'x'.repeat(241) })), {
    error: 'bookmark-protocol',
  });
  assert.deepEqual(await send(f, { type: 'butter-bookmark-list', version: 2 }), {
    error: 'bookmark-protocol',
  });
  assert.equal(
    await send(f, { type: 'butter-bookmark-create', bookmark: mark() }, { id: 'other' }),
    undefined,
  );
  assert.equal(f.marks.size, 0);
});

test('only the allowlisted fields and the hashed ids reach the store', async () => {
  const f = workerFixture();
  await create(f, { ...mark(), url: 'https://chatgpt.com/c/raw', text: 'the whole answer' });
  const [stored] = f.marks.values();
  assert.deepEqual(Object.keys(stored).sort(), [
    'account',
    'conv',
    'end',
    'excerpt',
    'key',
    'msg',
    'para',
    'start',
    'time',
    'turn',
  ]);
});

for (const [name, initialSettings] of [
  ['the default settings', {}],
  ['Butter paused', { enabled: false }],
])
  test(`bookmarks are saved and read with ${name}`, async () => {
    const f = workerFixture({ initialSettings });
    await create(f, mark());
    assert.deepEqual(await excerpts(f), [mark().excerpt]);
  });

test('bookmarks survive a worker restart', async () => {
  const f = workerFixture();
  await create(f, mark());
  f.restart();
  assert.deepEqual(await excerpts(f), [mark().excerpt]);
});

// The popup's bookmark usage and Clear: whole-store requests from an extension page (no tab).
const usage = (f, sender) => send(f, { type: 'butter-bookmark-usage' }, sender);
const clearAll = (f, requestId = crypto.randomUUID(), sender) =>
  send(f, { type: 'butter-bookmark-clear', requestId }, sender);
const utf8 = (s) => new TextEncoder().encode(s).length;

test('usage counts every bookmark of every account and conversation, and sums their bytes', async () => {
  const f = workerFixture();
  assert.deepEqual(await usage(f), { count: 0, bytes: 0 });
  await create(f, mark());
  await create(f, mark({ conv: h('d'), excerpt: 'another conversation' }));
  await create(f, mark({ account: h('b'), excerpt: 'Ünïcödé in another account' }));
  const rows = [...f.marks.values()];
  assert.deepEqual(await usage(f), {
    count: 3,
    bytes: rows.reduce((sum, r) => sum + utf8(JSON.stringify(r)), 0),
  });
});

test('clear empties the store for every account, returns zero usage and writes the cleared token', async () => {
  const f = workerFixture();
  await create(f, mark());
  await create(f, mark({ account: h('b') }));
  assert.deepEqual(await clearAll(f), { count: 0, bytes: 0 });
  assert.equal(f.marks.size, 0);
  assert.deepEqual(await usage(f), { count: 0, bytes: 0 });
  const tokens = f.changes.filter((c) => 'butterBookmarksCleared' in c);
  assert.equal(tokens.length, 1);
  assert.match(tokens[0].butterBookmarksCleared, /^[a-f0-9-]{36}$/);
});

test('a retried clear with the same request id deletes nothing saved since', async () => {
  const f = workerFixture();
  await create(f, mark());
  const id = crypto.randomUUID();
  await clearAll(f, id);
  await create(f, mark({ excerpt: 'saved after the clear' }));
  assert.deepEqual(await clearAll(f, id), { count: 1, bytes: (await usage(f)).bytes });
  assert.deepEqual(await excerpts(f), ['saved after the clear']);
});

test('a retried clear whose first token write failed still tells the tabs', async () => {
  const f = workerFixture();
  await create(f, mark());
  const id = crypto.randomUUID();
  f.failStorageWrites(1);
  assert.deepEqual(await clearAll(f, id), { error: 'bookmark-storage' });
  assert.equal(f.marks.size, 0);
  assert.deepEqual(await clearAll(f, id), { count: 0, bytes: 0 });
  assert.equal(f.changes.filter((c) => 'butterBookmarksCleared' in c).length, 1);
});

test('a retry after a failed token write keeps a bookmark saved in between', async () => {
  const f = workerFixture();
  await create(f, mark());
  const id = crypto.randomUUID();
  f.failStorageWrites(1);
  await clearAll(f, id);
  await create(f, mark({ excerpt: 'saved between the tries' }));
  assert.equal((await clearAll(f, id)).count, 1);
  assert.deepEqual(await excerpts(f), ['saved between the tries']);
  assert.equal(f.changes.filter((c) => 'butterBookmarksCleared' in c).length, 1);
});

// The store as a full measure reads it now.
const measured = (f) => {
  const rows = [...f.marks.values()];
  return {
    count: rows.length,
    bytes: rows.reduce((sum, r) => sum + utf8(JSON.stringify(r)), 0),
  };
};
// Asks for usage, checks it against a full measure, and returns how many whole reads it took.
const usageReads = async (f) => {
  const before = f.counters.reads;
  assert.deepEqual(await usage(f), measured(f));
  return f.counters.reads - before;
};

test('usage reads the store once, then again only after a create, a delete or a clear', async () => {
  const f = workerFixture();
  await create(f, mark({ excerpt: 'Ünïcödé' }));
  assert.equal(await usageReads(f), 1, 'the first usage');
  assert.equal(await usageReads(f), 0, 'nothing changed');
  const { bookmark } = await create(f, mark({ account: h('b') }));
  assert.equal(await usageReads(f), 1, 'after a create');
  await list(f);
  assert.equal(await usageReads(f), 0, 'a list changes nothing');
  await remove(f, bookmark);
  assert.equal(await usageReads(f), 1, 'after a delete');
  assert.equal(await usageReads(f), 0);
  await clearAll(f);
  assert.equal(await usageReads(f), 1, 'after a clear');
  assert.equal(await usageReads(f), 0);
});

test('usage asked together with writes answers in the order asked', async () => {
  const f = workerFixture();
  const counts = await Promise.all([
    usage(f),
    create(f, mark()),
    usage(f),
    create(f, mark({ para: 3 })),
    usage(f),
    clearAll(f),
    usage(f),
  ]);
  assert.deepEqual(
    counts.filter((r) => 'count' in r).map((r) => r.count),
    [0, 1, 2, 0, 0],
  );
});

for (const how of ['read', 'abort'])
  test(`usage is measured again after a failed measure (${how})`, async () => {
    const f = workerFixture();
    await create(f, mark());
    f.failStoreRead(how);
    assert.deepEqual(await usage(f), { error: 'bookmark-storage' });
    assert.equal(await usageReads(f), 1);
    assert.equal(await usageReads(f), 0);
  });

test('a clear that fails after emptying the store leaves no old usage', async () => {
  const f = workerFixture();
  await create(f, mark());
  assert.equal(await usageReads(f), 1);
  f.failStorageWrites(1);
  const id = crypto.randomUUID();
  assert.deepEqual(await clearAll(f, id), { error: 'bookmark-storage' });
  assert.equal(await usageReads(f), 1);
  await create(f, mark({ excerpt: 'saved between the tries' }));
  assert.deepEqual(await clearAll(f, id), measured(f), 'the retry answers with the current usage');
  assert.equal((await usage(f)).count, 1);
});

test('a restarted worker measures usage again', async () => {
  const f = workerFixture();
  await create(f, mark());
  assert.equal(await usageReads(f), 1);
  assert.equal(await usageReads(f), 0);
  f.restart();
  assert.equal(await usageReads(f), 1);
});

test('usage and clear are refused from a tab, from another extension and without a valid request', async () => {
  const f = workerFixture();
  await create(f, mark());
  const tab = { id: 'butter-test', tab: { id: 7 }, url: 'https://chatgpt.com/c/x' };
  assert.deepEqual(await usage(f, tab), { error: 'bookmark-sender' });
  assert.deepEqual(await clearAll(f, undefined, tab), { error: 'bookmark-sender' });
  assert.equal(await usage(f, { id: 'other' }), undefined);
  assert.equal(await clearAll(f, undefined, { id: 'other' }), undefined);
  assert.deepEqual(await clearAll(f, 'not-an-id'), { error: 'bookmark-protocol' });
  // The popup page open in a tab of its own is still an extension page.
  const popupTab = {
    id: 'butter-test',
    tab: { id: 8 },
    url: 'chrome-extension://butter-test/popup/popup.html',
  };
  assert.equal((await usage(f, popupTab)).count, 1);
  assert.deepEqual(await send(f, { type: 'butter-bookmark-usage', version: 2 }), {
    error: 'bookmark-protocol',
  });
  assert.equal(f.marks.size, 1);
});
