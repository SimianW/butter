// Remember long-chat layouts (#183): stored layouts restored as a reopened chat's turns mount, with
// no read by ChatGPT to trigger it. The real store, recorder and cache over the fake DOM of
// height-cache-fixture.cjs and the worker of layout-fixture.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const { fixture, layoutReady } = require('./helpers/height-cache-fixture.cjs');
const { workerFixture } = require('./helpers/layout-fixture.cjs');

// A stored layout is restored as its turn mounts or changes, and for mounted turns when the stored
// records become available. Turn a is recorded and written to the store in one page load; the
// returned fixture is the reload over that store, with layouts on, the account known and the turn
// not yet mounted.
const CONV = '00000000-0000-0000-0000-000000000000';
const TEXTS = { a: { q: 'question', answer: 'sample', ids: ['m1'], msg: 'm1' } };
const settle = () => new Promise(setImmediate);
// With `themes`, the first load records the turn once under each root class.
async function reopened({ off = null, account = 'a'.repeat(64), themes = [''] } = {}) {
  const worker = workerFixture();
  const first = fixture({ storage: worker });
  layoutReady(first);
  first.store.account();
  await settle();
  await first.context.__butterLayoutCache.setTexts(CONV, TEXTS);
  first.blocks.push(first.item);
  first.mutation([{ target: {}, addedNodes: [first.turn], removedNodes: [] }]);
  for (const theme of themes) {
    first.context.document.documentElement.className = theme;
    first.resize([
      { target: first.turn, contentRect: { height: 500 } },
      { target: first.item, contentRect: { height: 26 } },
    ]);
    first.flush();
    await first.context.__butterLayoutCache.flush();
  }
  assert.equal(worker.disk.size, themes.length, 'the first load stored its layouts');
  const f = fixture({ storage: worker });
  layoutReady(f, off);
  f.store.event('butter-account', account);
  await settle();
  f.blocks.push(f.item);
  return f;
}
const mount = (f) => f.mutation([{ target: {}, addedNodes: [f.turn], removedNodes: [] }]);
const storedTexts = (f) => f.context.__butterLayoutCache.setTexts(CONV, TEXTS);
const restoredTurns = (f) => f.context.__heightCacheDump().stats.restored;
const isRestored = (f) =>
  f.turn.style.contentVisibility === 'auto' &&
  f.turn.style.containIntrinsicSize === 'auto 500px' &&
  f.item.style.contentVisibility === 'auto' &&
  f.item.style.containIntrinsicSize === 'auto 26px' &&
  // The mark stream/offscreen.js reads: a restored block is neither veiled nor held.
  [f.turn, f.item].every((el) => el.marks?.has('data-butter-restored'));

test('a reopened chat restores a stored layout as its turn mounts, with no read by ChatGPT', async () => {
  const f = await reopened();
  await storedTexts(f);
  f.nativeReads.length = 0;
  mount(f);
  assert.ok(isRestored(f), JSON.stringify([f.turn.style, f.item.style]));
  assert.equal(restoredTurns(f), 1);
  assert.equal(f.nativeReads.length, 0, 'restore reads no layout');
});

test('stored layouts that become available after their turn mounted restore it', async () => {
  const f = await reopened();
  mount(f);
  assert.equal(restoredTurns(f), 0, 'nothing stored is known yet');
  f.nativeReads.length = 0;
  await storedTexts(f);
  assert.ok(isRestored(f), JSON.stringify([f.turn.style, f.item.style]));
  assert.equal(restoredTurns(f), 1);
});

test('a turn that misses its stored layout tries again on its next change', async () => {
  const f = await reopened();
  await storedTexts(f);
  f.c.math = false;
  mount(f);
  assert.equal(restoredTurns(f), 0);
  assert.equal(f.context.__heightCacheDump().stats.restoreMisses['math-pending'], 1);
  f.c.math = true;
  f.mutation([
    { type: 'attributes', attributeName: 'data-math-source', target: f.item, addedNodes: [] },
  ]);
  assert.ok(isRestored(f));
  assert.equal(restoredTurns(f), 1);
});

test('a restored turn is not restored again as it changes', async () => {
  const f = await reopened();
  await storedTexts(f);
  mount(f);
  assert.equal(restoredTurns(f), 1);
  const hits = f.context.__heightCacheDump().stats.hits.length;
  f.mutation([{ target: f.item, addedNodes: [], removedNodes: [] }]);
  mount(f);
  await storedTexts(f);
  assert.equal(restoredTurns(f), 1);
  assert.equal(f.context.__heightCacheDump().stats.hits.length, hits, 'no further attempt');
});

test('a turn whose answer is generating gets its stored layout only once it completes', async () => {
  const f = await reopened();
  await storedTexts(f);
  f.c.complete = false;
  mount(f);
  assert.equal(restoredTurns(f), 0);
  await storedTexts(f);
  assert.equal(restoredTurns(f), 0, 'not while it generates');
  f.c.complete = true;
  f.mutation([
    {
      type: 'attributes',
      attributeName: 'data-talvt-turn-state',
      target: f.turn,
      addedNodes: [],
      removedNodes: [],
    },
  ]);
  assert.ok(isRestored(f));
  assert.equal(restoredTurns(f), 1);
});

test('a restored turn whose answer generates again drops its sizes and its restored mark', async () => {
  const f = await reopened();
  await storedTexts(f);
  mount(f);
  assert.ok(isRestored(f));
  f.c.complete = false;
  f.mutation([
    {
      type: 'attributes',
      attributeName: 'data-talvt-turn-state',
      target: f.turn,
      addedNodes: [],
      removedNodes: [],
    },
  ]);
  for (const el of [f.turn, f.item]) {
    assert.equal(el.style.contentVisibility, '');
    assert.equal(el.marks?.has('data-butter-restored'), false);
  }
});

test('with Smoother scrolling (cv) off, no stored layout is applied', async () => {
  for (const order of ['texts-first', 'mount-first']) {
    const f = await reopened({ off: 'cv' });
    if (order === 'texts-first') await storedTexts(f);
    mount(f);
    if (order === 'mount-first') await storedTexts(f);
    assert.equal(f.turn.style.contentVisibility, undefined, order);
    assert.equal(f.item.style.contentVisibility, undefined, order);
    assert.equal(f.item.marks?.size ?? 0, 0, order);
    assert.equal(restoredTurns(f), 0, order);
  }
});

test("another account's stored layouts, or a stale text set, are never restored", async () => {
  const other = await reopened({ account: 'b'.repeat(64) });
  await storedTexts(other);
  mount(other);
  assert.equal(restoredTurns(other), 0, 'other account');
  assert.equal(other.turn.style.contentVisibility, undefined);
  // Texts set for one account, superseded by an account switch before they finish.
  const f = await reopened();
  mount(f);
  const stale = storedTexts(f);
  f.store.event('butter-account', 'b'.repeat(64));
  await stale;
  await settle();
  assert.equal(restoredTurns(f), 0, 'stale texts');
  assert.equal(f.turn.style.contentVisibility, undefined);
});

test("a stored layout is checked against its own fingerprint's width, not a stale measured one", async () => {
  const f = await reopened();
  // The scroller was prepared at 700 px, then widened back to the recorded 768 px before the texts
  // fingerprinted it: the stored row matches; the remembered 700 px is stale.
  Object.defineProperty(f.sc, 'clientWidth', { value: 700, configurable: true });
  f.context.__butterLayoutCache.adopt({}, f.sc);
  delete f.sc.clientWidth;
  await storedTexts(f);
  mount(f);
  assert.deepEqual({ ...f.context.__heightCacheDump().stats.restoreMisses }, {});
  assert.ok(isRestored(f));
});

test('a stored entry gone stale while its turn was unmounted gives way to the current one', async () => {
  const f = await reopened({ themes: ['', 'dark'] });
  const api = f.context.__butterLayoutCache;
  await storedTexts(f);
  api.adopt(api.records(f.sc), f.sc); // the light-theme row, adopted by a seek press
  f.context.document.documentElement.className = 'dark';
  await storedTexts(f); // fingerprints the dark theme
  mount(f);
  assert.ok(isRestored(f), 'restored from the dark-theme row');
  assert.equal(restoredTurns(f), 1);
});

// Its blocks keep their restored sizes while skipped, whatever the layout since (a resize lays out
// nothing). A record taken at another viewport or scroller width counts a skipped block as a
// placeholder and is rejected; at the restored layout it is the block's real size (review L8).
test('a restored turn re-recorded after a resize: a skipped block counts as a placeholder', async () => {
  for (const change of ['none', 'viewport', 'scroller']) {
    const f = await reopened();
    await storedTexts(f);
    mount(f);
    assert.ok(isRestored(f), change);
    const base = f.context.getComputedStyle;
    f.context.getComputedStyle = (el) => ({
      ...base(el),
      contentVisibility: el.style?.contentVisibility,
    });
    f.listeners.contentvisibilityautostatechange({ target: f.item, skipped: true });
    if (change === 'viewport') f.context.innerWidth = 1000;
    if (change === 'scroller') Object.defineProperty(f.sc, 'clientWidth', { get: () => 600 });
    f.resize([{ target: f.item, contentRect: { height: 26 } }]);
    f.flush();
    const { records, rejected } = f.context.__heightCacheDump().stats;
    assert.deepEqual(
      { records, placeholder: rejected.placeholder ?? 0 },
      change === 'none' ? { records: 1, placeholder: 0 } : { records: 0, placeholder: 1 },
      change,
    );
  }
});

// The widths alone do not say a restored size still holds: at the same widths, a font change (here
// the root font size) re-lays every block, and a skipped one keeps its old restored size. A record
// at another full layout fingerprint counts it as a placeholder, for a stored restore and for one
// from a record measured this session alike; in the layout it was sized in, it is real (review F1).
test('a restored turn re-recorded after a font change at the same widths: a skipped block counts as a placeholder', async () => {
  for (const source of ['stored', 'warm'])
    for (const change of ['none', 'font']) {
      const label = `${source}, ${change}`;
      let f = await reopened();
      if (source === 'stored') {
        await storedTexts(f);
        mount(f);
      } else {
        f = fixture();
        layoutReady(f);
        f.blocks.push(f.item);
        mount(f);
        f.resize([
          { target: f.turn, contentRect: { height: 500 } },
          { target: f.item, contentRect: { height: 26 } },
        ]);
        f.flush();
        f.context.__butterLayoutCache.get('a').removed = true;
        mount(f);
      }
      assert.ok(isRestored(f), label);
      const base = f.context.getComputedStyle;
      f.context.getComputedStyle = (el) => ({
        ...base(el),
        ...(change === 'font' && { font: '400 18px / 28px system-ui' }), // measured at 16px
        contentVisibility: el.style?.contentVisibility,
      });
      if (change === 'font') {
        const root = f.context.document.documentElement.getAttribute;
        f.context.document.documentElement.getAttribute = (n) =>
          n === 'style' ? 'font-size: 18px' : root(n);
      }
      f.listeners.contentvisibilityautostatechange({ target: f.item, skipped: true });
      f.resize([{ target: f.item, contentRect: { height: 26 } }]);
      f.flush();
      const { records, rejected } = f.context.__heightCacheDump().stats;
      const before = source === 'warm' ? 1 : 0; // the warm turn's first record
      assert.deepEqual(
        { records: records - before, placeholder: rejected.placeholder ?? 0 },
        change === 'none' ? { records: 1, placeholder: 0 } : { records: 0, placeholder: 1 },
        label,
      );
    }
});
