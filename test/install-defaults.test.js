// The service worker applies the defaults once per install: a new install starts with the rail and
// Bookmarks on; the first update to defaults version 6 deletes what only removed features read
// (Smoother scrolling, Remember long-chat layouts, the cv switch, Ask in branch) and keeps the rest.
const test = require('node:test');
const assert = require('node:assert/strict');
const status = require('../extension/shared/status.js');
const { workerFixture } = require('./helpers/worker-fixture.cjs');
// The worker runs in its own realm: compare plain copies.
const plain = (x) => JSON.parse(JSON.stringify(x));
// The settings writes only (the worker also writes its own tokens, such as a bookmarks clear).
const writes = (w) => plain(w.changes.filter((c) => 'butter' in c));
const settled = async () => {
  for (let i = 0; i < 5; i++) await new Promise(setImmediate);
};

test('the worker listens for the install event at its top level, once', () => {
  const w = workerFixture({ initialSettings: null });
  assert.equal(w.installListeners.length, 1);
  w.restart();
  assert.equal(w.installListeners.length, 1, 'a restarted worker registers it again, at start');
});

test('a new install writes the marker; the rail and Bookmarks read on', async () => {
  const w = workerFixture({ initialSettings: null });
  w.installed('install');
  await settled();
  assert.deepEqual(writes(w), [{ butter: status.migrate(undefined, 'install') }]);
  const s = status.normalize(w.settings.butter);
  assert.deepEqual([s.opts.rail, s.opts.bookmark], [true, true]);
  // A later update keeps the new defaults.
  w.installed('update', '0.1.0.23');
  await settled();
  assert.equal(writes(w).length, 1);
});

test('the first update writes what the migration returns, keeping every other field', async () => {
  for (const butter of [
    null,
    { lang: 'zh', enabled: false, opts: { rail: false, branch: false } },
    { layoutConsent: 'granted', opts: { layout: true, bookmark: false, older: true, seek: true } },
    { layoutConsent: 'declined', bookmarkNotice: 'acknowledged' },
    { defaultsVersion: 1, opts: { rail: true, bookmark: true, seek: true } },
    { defaultsVersion: 3, opts: { older: true, seek: true, cv: false } },
    { defaultsVersion: 4, opts: { cv: true, branch: false } },
    { defaultsVersion: 5, opts: { branch: false, rail: true } },
  ]) {
    const w = workerFixture({ initialSettings: butter });
    w.installed('update', '0.1.0.22');
    await settled();
    const expected = status.migrate(butter ?? undefined, 'update');
    assert.deepEqual(writes(w), [{ butter: expected }], JSON.stringify(butter));
    const s = status.normalize(w.settings.butter);
    assert.equal(s.opts.rail, butter?.opts?.rail !== false);
    assert.equal(s.opts.bookmark, butter?.opts?.bookmark !== false);
    assert.deepEqual(
      ['older', 'seek', 'cv', 'branch'].filter((k) => k in (w.settings.butter.opts ?? {})),
      [],
      "Smoother scrolling's switches, the content-visibility switch and Ask in branch's are gone",
    );
    w.installed('update', '0.1.0.23');
    await settled();
    assert.equal(writes(w).length, 1, 'once only');
  }
});

test('an install or update deletes the keys only layouts read and keeps every other key', async () => {
  const local = {
    butterLayoutCleared: 'token',
    butterLayoutMigrated: true,
    butterBookmarksCleared: 'token',
    butterDev: { round: 2, bugs: 3 },
  };
  const w = workerFixture({
    initialSettings: { defaultsVersion: 2, layoutConsent: 'granted', opts: { layout: true } },
    local,
  });
  w.installed('update', '0.1.0.24');
  await settled();
  assert.deepEqual(Object.keys(w.settings).sort(), [
    'butter',
    'butterBookmarksCleared',
    'butterDev',
  ]);
  assert.deepEqual(plain(w.settings.butter), { defaultsVersion: 6, opts: {} });
  // Chrome can report a reinstall over kept storage as an install.
  const reinstalled = workerFixture({ initialSettings: { layoutConsent: 'granted' }, local });
  reinstalled.installed('install');
  await settled();
  assert.deepEqual(Object.keys(reinstalled.settings).sort(), [
    'butter',
    'butterBookmarksCleared',
    'butterDev',
  ]);
  assert.deepEqual(plain(reinstalled.settings.butter), { defaultsVersion: 6 });
  const other = workerFixture({ initialSettings: {}, local });
  other.installed('chrome_update');
  await settled();
  assert.ok('butterLayoutCleared' in other.settings, 'a Chrome update deletes nothing');
});

test('other reasons write nothing', async () => {
  for (const reason of ['chrome_update', 'shared_module_update']) {
    const w = workerFixture({ initialSettings: { opts: { rail: false } } });
    w.installed(reason);
    await settled();
    assert.deepEqual(writes(w), []);
  }
});
