// The popup's storage row (#108), Bookmarks: what it says it holds, its Clear, the question that
// asks first, and "Cleared", over the worker's answers.
const test = require('node:test');
const assert = require('node:assert/strict');
const { popup, rows, descriptions, tick } = require('./helpers/popup-fixture.cjs');

const saved = { 'butter-bookmark-usage': { count: 12, bytes: 4_200 } };
const inUse = {};
const started = async (butter = inUse, answers = saved) => {
  const f = popup(answers);
  f.finish({ butter }, {});
  await tick();
  return f;
};
test('the popup has one card; the usage bar and the storage line are gone', async () => {
  const f = await started();
  assert.equal([...f.html().matchAll(/<div class="card[ "]/g)].length, 1);
  assert.deepEqual(
    rows(f.html()).map((r) => r.key),
    ['rail', 'bookmarks', 'streaming'],
  );
  assert.doesNotMatch(f.html(), /class="(?:jar|use)/);
  // The row's label points at its own switch, so the Clear button inside it is not the label's control.
  assert.match(
    f.html(),
    /<label class="row" for="sw-bookmarks">(?:(?!<\/label>).)*id="sw-bookmarks"/,
  );
});

test('the bookmarks row shows what is saved, then Clear, in both languages', async () => {
  const f = await started();
  assert.equal(descriptions(f.html()).bookmarks, '12 saved, about 4 KB [Clear]');
  // The saved line is a live region; Clear is a real button outside it.
  assert.match(
    f.html(),
    /<div class="d"><span id="d-bookmarks" role="status">12 saved, about 4 KB<\/span> <button type="button" class="lk" data-clear="ask" data-store="bookmarks">Clear<\/button><\/div>/,
  );
  f.changed({ butter: { newValue: { ...inUse, lang: 'zh' } } }, 'local');
  await tick();
  assert.equal(descriptions(f.html()).bookmarks, '已保存 12 个，约 4 KB [清除]');
});

test('with nothing saved the row shows its description and no Clear', async () => {
  const g = await started(inUse, {});
  assert.equal(descriptions(g.html()).bookmarks, 'Select text to save a spot in an answer');
  assert.doesNotMatch(g.html(), /data-clear/);
});

test('bookmarks saved show their count and Clear with Bookmarks or Butter off', async () => {
  for (const butter of [{ opts: { bookmark: false } }, { enabled: false }]) {
    const f = await started(butter);
    assert.equal(descriptions(f.html()).bookmarks, '12 saved, about 4 KB [Clear]');
  }
});

test('with the rail off and Bookmarks on, the saved ones read hidden, not lost, with Clear', async () => {
  const f = await started({ opts: { rail: false } });
  assert.equal(descriptions(f.html()).bookmarks, '12 hidden while rail is off [Clear]');
  f.changed({ butter: { newValue: { lang: 'zh', opts: { rail: false } } } }, 'local');
  assert.equal(descriptions(f.html()).bookmarks, '12 个，导航条关闭时隐藏 [清除]');
});

test('while the rail is broken, Bookmarks that are on wait for it', async () => {
  const f = await started();
  f.changed({ butterFailures: { newValue: { rail: { rail: true } } } }, 'session');
  assert.equal(descriptions(f.html()).bookmarks, 'Waiting for the question rail');
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.equal(descriptions(f.html()).bookmarks, '等待问题导航条恢复');
  f.changed({ butter: { newValue: { opts: { bookmark: false } } } }, 'local');
  assert.equal(descriptions(f.html()).bookmarks, '12 saved, about 4 KB [Clear]');
});

test('with the rail off and Bookmarks on and nothing saved, the row says it needs the rail', async () => {
  const f = await started({ opts: { rail: false } }, {});
  assert.equal(descriptions(f.html()).bookmarks, 'Needs the question rail');
  f.changed({ butter: { newValue: { lang: 'zh', opts: { rail: false } } } }, 'local');
  assert.equal(descriptions(f.html()).bookmarks, '需要先打开问题导航条');
  f.changed({ butter: { newValue: { opts: {} } } }, 'local');
  assert.equal(descriptions(f.html()).bookmarks, 'Select text to save a spot in an answer');
});

test('usage that cannot be read says Unavailable', async () => {
  const f = await started(inUse, { 'butter-bookmark-usage': { error: 'bookmark-storage' } });
  assert.equal(descriptions(f.html()).bookmarks, 'Unavailable');
  assert.equal(f.sent.filter((m) => m.type === 'butter-bookmark-usage').length, 3, 'retried');
});

// The confirm row of a store: its question, its second line, and its two buttons.
const ask = (html, store) =>
  html
    .match(
      new RegExp(
        `<div class="row ask"><div class="t"><div class="n">(.*?)</div><div class="d">(.*?)</div></div><button type="button" class="btn danger" data-clear="confirm" data-store="${store}"[^>]*>(.*?)</button><button type="button" class="btn" data-clear="cancel" data-store="${store}"[^>]*>(.*?)</button></div>`,
      ),
    )
    ?.slice(1);

test('Clear on bookmarks asks first with the count; Cancel puts the row back; the red Clear clears', async () => {
  const f = await started(inUse, {
    ...saved,
    'butter-bookmark-clear': { count: 0, bytes: 0 },
  });
  f.clear('bookmarks', 'ask');
  assert.deepEqual(ask(f.html(), 'bookmarks'), [
    'Clear 12 bookmarks?',
    'From every chat. No undo.',
    'Clear',
    'Cancel',
  ]);
  assert.equal(rows(f.html()).length, 2, 'the question replaces the whole row, switch and icon');
  f.clear('bookmarks', 'cancel');
  assert.equal(descriptions(f.html()).bookmarks, '12 saved, about 4 KB [Clear]');
  assert.equal(f.sent.filter((m) => m.type === 'butter-bookmark-clear').length, 0);
  f.clear('bookmarks', 'ask');
  f.clear('bookmarks', 'confirm');
  await tick();
  const clears = f.sent.filter((m) => m.type === 'butter-bookmark-clear');
  assert.equal(clears.length, 1);
  assert.equal(clears[0].version, 1);
  assert.match(clears[0].requestId, /^[a-f0-9-]{36}$/);
  assert.equal(descriptions(f.html()).bookmarks, 'Cleared');
  assert.match(f.html(), /<span id="d-bookmarks" role="status">Cleared<\/span>/);
  assert.equal(f.timers.at(-1).ms, 2000);
});

test('a failed clear says Unavailable and offers Clear again', async () => {
  const f = await started(inUse, {
    ...saved,
    'butter-bookmark-clear': { error: 'bookmark-storage' },
  });
  f.clear('bookmarks', 'ask');
  f.clear('bookmarks', 'confirm');
  await tick();
  assert.equal(descriptions(f.html()).bookmarks, 'Unavailable [Clear]');
  f.clear('bookmarks', 'ask');
  assert.equal(ask(f.html(), 'bookmarks')[0], 'Clear 12 bookmarks?');
});

test('toggling the storage row’s switch puts its question away', async () => {
  const f = await started(inUse);
  f.clear('bookmarks', 'ask');
  assert.notEqual(ask(f.html(), 'bookmarks'), undefined);
  f.toggle('bookmarks');
  await tick();
  assert.equal(ask(f.html(), 'bookmarks'), undefined);
  assert.equal(f.saved.at(-1).butter.opts.bookmark, false);
});

test('the bookmarks cleared token from another page refreshes the count', async () => {
  let count = 12;
  const f = await started(inUse, {
    ...saved,
    'butter-bookmark-usage': () => ({ count, bytes: count * 350 }),
  });
  assert.equal(descriptions(f.html()).bookmarks, '12 saved, about 4 KB [Clear]');
  count = 0;
  f.changed({ butterBookmarksCleared: { newValue: 'token' } }, 'local');
  await tick();
  assert.equal(descriptions(f.html()).bookmarks, 'Select text to save a spot in an answer');
});

// Switching off the switch the row needs while its question is open (#171 review L2): with
// bookmarks saved, the row with the rail off still shows what it holds and Clear ("12 hidden while
// rail is off"), so its question stays open and its Clear still clears.
test('switching the question rail off while Bookmarks asks keeps the question', async () => {
  let held = saved['butter-bookmark-usage'];
  const f = await started(inUse, {
    ...saved,
    'butter-bookmark-usage': () => held,
    'butter-bookmark-clear': () => (held = { count: 0, bytes: 0 }),
  });
  f.clear('bookmarks', 'ask');
  f.toggle('rail');
  await tick();
  f.changed({ butter: { newValue: f.saved.at(-1).butter } }, 'local');
  await tick();
  assert.equal(ask(f.html(), 'bookmarks')[0], 'Clear 12 bookmarks?');
  f.clear('bookmarks', 'confirm');
  await tick();
  assert.equal(f.sent.filter((m) => m.type === 'butter-bookmark-clear').length, 1);
  // Nothing saved now, but "Cleared" shows for its 2 s before "Needs the question rail".
  assert.equal(descriptions(f.html()).bookmarks, 'Cleared');
  f.timers.at(-1).fn();
  await tick();
  assert.equal(descriptions(f.html()).bookmarks, 'Needs the question rail');
});
