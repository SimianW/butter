// The page's layout cache after Smoother scrolling (or layouts) is switched off and on again, and
// after a Clear of saved layouts, with a setup of the open chat in flight: the store asks
// seek/preview-texts-main.js for the chat's texts again, which sends only what its conversation
// data cache still holds. Unit seam, the MAIN-world scripts in a vm over the worker fixture
// (test/helpers/layout-page.cjs).
const test = require('node:test'),
  assert = require('node:assert/strict');
const { fixture, conv, record } = require('./helpers/layout-page.cjs');
// Smoother scrolling off and on again while the open chat's texts are still being set up: the close
// retires that setup, so the reopen asks preview-texts-main.js to send the chat's texts again, from
// its cache of the conversation data, and the saved record is used with no new data. The fixture
// has that module (`previewTexts`) and feeds it ChatGPT's conversation data as `chat()`.
// `holdLoads(f, n)` holds the worker's first `n` reads of saved layouts, each until its
// `release(i)`; `held()` counts those reached. The toggle waits for `held()`, not for a count of
// event-loop turns, since a slow thread-pool hash would outlast any count.
const other = '11111111-1111-1111-1111-111111111111';
const chat = (id = conv, answer = 'answer') => ({
  conv: id,
  before: false,
  j: {
    messages: [
      { id: 't', author: { role: 'user' }, content: { parts: ['question'] } },
      { id: 'm', author: { role: 'assistant' }, content: { parts: [answer] } },
    ],
  },
});
// What preview-texts-main.js makes of chat(): one turn, its answer ending in a newline.
const chatTexts = { t: { q: 'question', answer: 'answer\n', ids: ['m'], msg: 'm' } };
const open = (f, enabled) =>
  f.event('butter-layout-response', JSON.stringify({ state: true, enabled }));
const until = async (reached, what) => {
  const end = Date.now() + 5000;
  while (!reached()) {
    assert.ok(Date.now() < end, what);
    await new Promise(setImmediate);
  }
};
const holdLoads = (f, n) => {
  const message = f.storage.worker.message,
    gates = [];
  let count = 0;
  f.storage.worker.message = async (m) => {
    if (m.type === 'butter-layout-load' && count < n) {
      const i = count++;
      await new Promise((release) => (gates[i] = release));
    }
    return message(m);
  };
  return { held: () => count, release: (i) => gates[i]() };
};
// A worker whose disk holds the saved record of chat `id`, written by an earlier page.
const savedWorker = async (id = conv) => {
  const saved = fixture();
  saved.ctx.location.pathname = '/c/' + id;
  await saved.api.setTexts(id, chatTexts);
  saved.api.record('t', record);
  await saved.api.flush();
  assert.equal(saved.disk.size, 1);
  return saved.storage.worker;
};
const toggleDuringSetup = async (hold) => {
  const f = fixture({ worker: await savedWorker(), previewTexts: true });
  const { held, release } = hold(f);
  // The store opens (the bridge's state reply) and starts its first read before the data arrives.
  await new Promise(setImmediate);
  f.event('butter-seek-data', chat());
  await until(held, 'the setup reached its hold');
  open(f, false);
  assert.equal(Object.keys(f.api.records(f.sc)).length, 0, 'closed: none used');
  open(f, true);
  await release();
  // No new conversation data: the reopen alone brings the saved record back.
  await until(
    () => Object.keys(f.api.records(f.sc)).length === 1,
    'reopened: the saved one is used',
  );
  const prepared = f.api.prepare(f.sc, ['t']);
  assert.equal(prepared.storedTurns, 1);
  assert.equal(prepared.decisions[0].after.fromStorage, true);
};
test('a toggle while the saved layouts are being read still uses the saved record, with no new data', () =>
  toggleDuringSetup((f) => {
    // Hold the worker's first read of saved layouts.
    const h = holdLoads(f, 1);
    return { held: () => h.held() > 0, release: async () => h.release(0) };
  }));
test('a toggle while the texts are being hashed still uses the saved record, with no new data', () =>
  toggleDuringSetup((f) => {
    // Hold the first hash after the first read: the per-turn digest.
    const original = f.storage.worker.message;
    let first = true;
    f.storage.worker.message = async (m) => {
      const result = await original(m);
      if (first && m.type === 'butter-layout-load') f.control.hold = !(first = false);
      return result;
    };
    return { held: () => !!f.control.release, release: () => f.control.release() };
  }));

// The same after a Clear of saved layouts: it retires the setup in flight too, and new layouts are
// saved at once, with no new conversation data.
test('a Clear while the saved layouts are being read still lets the open chat save layouts', async () => {
  const f = fixture({ worker: await savedWorker(), previewTexts: true });
  const h = holdLoads(f, 1);
  await new Promise(setImmediate);
  f.event('butter-seek-data', chat());
  await until(() => h.held() > 0, 'the setup reached its hold');
  await f.storage.worker.message({ type: 'butter-layout-clear' });
  assert.equal(f.disk.size, 0, 'cleared');
  h.release(0);
  await until(() => (f.api.record('t', record), f.api.dump().pending === 1), 'the chat records');
  await f.api.flush();
  assert.equal(f.disk.size, 1, 'the new layout is saved under the open chat');
});

// A late reply for the chat that was open before: the open chat's layouts still come back.
test('a late read for the previous chat does not keep the open chat from using its saved record', async () => {
  const f = fixture({ worker: await savedWorker(other), previewTexts: true });
  const h = holdLoads(f, 2);
  await new Promise(setImmediate);
  f.event('butter-seek-data', chat(conv));
  await until(() => h.held() === 1, 'the first chat is being read');
  f.ctx.location.pathname = '/c/' + other;
  f.event('butter-seek-data', chat(other));
  await until(() => h.held() === 2, 'the second chat is being read');
  open(f, false);
  open(f, true);
  // The reopen reads the open chat itself; both replies from before it arrive late.
  h.release(0);
  h.release(1);
  await until(() => Object.keys(f.api.records(f.sc)).length === 1, 'the open chat is back');
  assert.equal(f.api.prepare(f.sc, ['t']).storedTurns, 1);
});

// What the reopen's ask must not do: send texts the cache no longer holds.
test('after a reopen, an account change leaves no record written under the next account', async () => {
  const f = fixture({ worker: await savedWorker(), previewTexts: true });
  const h = holdLoads(f, 1);
  await new Promise(setImmediate);
  f.event('butter-seek-data', chat());
  await until(() => h.held() > 0, 'the setup reached its hold');
  open(f, false);
  open(f, true);
  f.event('butter-account', 'b'.repeat(64));
  h.release(0);
  for (let i = 0; i < 20; i++) await new Promise(setImmediate);
  f.api.record('t', record);
  await f.api.flush();
  assert.equal(f.api.dump().pending, 0, 'no setup survived the account change');
  assert.equal(Object.keys(f.api.records(f.sc)).length, 0);
  assert.equal([...f.disk.values()].filter((x) => x.account === 'b'.repeat(64)).length, 0);
});
test('a reopen and an account change in one tick send no texts to the next account', async () => {
  const f = fixture({ worker: await savedWorker(), previewTexts: true });
  f.event('butter-seek-data', chat());
  await until(() => Object.keys(f.api.records(f.sc)).length === 1, 'set up');
  open(f, false);
  open(f, true);
  f.event('butter-account', 'b'.repeat(64));
  for (let i = 0; i < 20; i++) await new Promise(setImmediate);
  f.api.record('t', record);
  await f.api.flush();
  assert.equal(f.api.dump().pending, 0, 'nothing to record against');
  assert.equal([...f.disk.values()].filter((x) => x.account === 'b'.repeat(64)).length, 0);
});

test('after a reopen, a page write leaves no texts of the old data and no setup is replayed', async () => {
  const f = fixture({ worker: await savedWorker(), previewTexts: true });
  f.event('butter-seek-data', chat());
  await until(() => Object.keys(f.api.records(f.sc)).length === 1, 'set up');
  open(f, false);
  open(f, true);
  f.event('butter-seek-write', { conv });
  for (let i = 0; i < 20; i++) await new Promise(setImmediate);
  assert.equal(Object.keys(f.api.records(f.sc)).length, 0, 'the old data is not used again');
  f.api.record('t', record);
  assert.equal(f.api.dump().pending, 0, 'and no record is queued against it');
  f.event('butter-seek-data', chat(conv, 'new answer'));
  await until(
    () => (f.api.record('t', record), f.api.dump().pending === 1),
    'the new data sets up',
  );
  await f.api.flush();
  assert.equal(f.disk.size, 2, 'the new data got its own record');
  assert.equal(Object.keys(f.api.records(f.sc)).length, 1);
});
test('a setup replayed by a reopen cannot overwrite a newer one after a page write', async () => {
  const f = fixture({ worker: await savedWorker(), previewTexts: true });
  f.event('butter-seek-data', chat());
  await until(() => Object.keys(f.api.records(f.sc)).length === 1, 'set up');
  const h = holdLoads(f, 1);
  open(f, false);
  open(f, true);
  await until(() => h.held() > 0, 'the reopen is reading');
  f.event('butter-seek-write', { conv });
  f.event('butter-seek-data', chat(conv, 'new answer'));
  h.release(0);
  await until(
    () => (f.api.record('t', record), f.api.dump().pending === 1),
    'the new data sets up',
  );
  await f.api.flush();
  assert.equal(f.disk.size, 2, 'the record is the new answer`s, not the old one`s');
  assert.equal(Object.keys(f.api.records(f.sc)).length, 1);
});
