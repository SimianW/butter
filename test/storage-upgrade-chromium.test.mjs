// The database upgrade that deletes saved layouts (storage/worker.js, version 3), in headless
// Chromium's real IndexedDB: a version-2 database (saved layouts in `geometry`, the layouts' keys
// and the bookmarks' key in `state`, three bookmarks) and a version-1 one (layouts only) are
// upgraded by the worker's own install event. The worker script runs in a page, with
// chrome.storage and the scripts it imports stubbed.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const worker = readFileSync(`${root}extension/storage/worker.js`, 'utf8');
const NAME = 'butter-layouts-v1';
const BOOKMARKS = [1, 2, 3].map((i) => ({
  key: `bookmark-${i}`,
  account: 'a'.repeat(64),
  conv: 'c'.repeat(64),
  excerpt: `Fixture paragraph ${i}`,
}));
const CLEARS = [{ id: '00000000-0000-4000-8000-000000000001', time: 1 }];

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global indexedDB -- runs in the page */

// A page on its own origin, with `version` of the database as an earlier Butter left it.
async function pageWith(version) {
  const page = await browser.newPage();
  await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('https://butter.invalid/');
  await page.evaluate(
    async ({ NAME, version, BOOKMARKS, CLEARS }) => {
      const r = indexedDB.open(NAME, version);
      r.onupgradeneeded = () => {
        const db = r.result;
        db.createObjectStore('geometry', { keyPath: 'key' }).createIndex('conversation', [
          'account',
          'conv',
        ]);
        const state = db.createObjectStore('state');
        const geometry = r.transaction.objectStore('geometry');
        for (const key of ['row-1', 'row-2']) geometry.put({ key, account: 'a', conv: 'c' });
        state.put(7, 'generation');
        state.put(CLEARS, 'clears');
        if (version < 2) return;
        const marks = db.createObjectStore('bookmarks', { keyPath: 'key' });
        marks.createIndex('conversation', ['account', 'conv']);
        for (const b of BOOKMARKS) marks.put(b);
        state.put(CLEARS, 'bookmarkClears');
      };
      await new Promise((ok, no) => ((r.onsuccess = ok), (r.onerror = () => no(r.error))));
      r.result.close();
    },
    { NAME, version, BOOKMARKS, CLEARS },
  );
  return page;
}

// Runs the worker and fires its install event with `reason`. An update must upgrade the database
// by itself; after an install the bookmarks store opens it (`database()`) on first use. Then reads
// the database back through a connection of its own.
async function install(page, reason) {
  return page.evaluate(
    async ({ worker, NAME, reason }) => {
      const installed = [];
      globalThis.importScripts = () => {};
      globalThis.ButterStatus = { migrate: () => undefined, retiredKeys: [] };
      globalThis.chrome = {
        runtime: {
          onInstalled: { addListener: (fn) => installed.push(fn) },
          onMessage: { addListener() {} },
        },
        storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} } },
      };
      (0, eval)(worker);
      installed.forEach((fn) => fn({ reason }));
      if (reason === 'update') {
        const version = async () =>
          (await indexedDB.databases()).find((d) => d.name === NAME)?.version;
        for (let i = 0; i < 100 && (await version()) !== 3; i++)
          await new Promise((r) => setTimeout(r, 20));
      } else await globalThis.database();
      const done = (r) =>
        new Promise(
          (ok, no) => ((r.onsuccess = () => ok(r.result)), (r.onerror = () => no(r.error))),
        );
      const db = await done(indexedDB.open(NAME));
      const stores = [...db.objectStoreNames];
      const tx = db.transaction(stores.filter((s) => s !== 'geometry'));
      const state = tx.objectStore('state');
      const out = {
        version: db.version,
        stores,
        state: Object.fromEntries(
          await Promise.all(
            (await done(state.getAllKeys())).map(async (k) => [k, await done(state.get(k))]),
          ),
        ),
        bookmarks: stores.includes('bookmarks')
          ? await done(tx.objectStore('bookmarks').getAll())
          : null,
        index: stores.includes('bookmarks') ? [...tx.objectStore('bookmarks').indexNames] : null,
      };
      db.close();
      return out;
    },
    { worker, NAME, reason },
  );
}

test('an update deletes the saved layouts and their state keys, and keeps every bookmark', async () => {
  const page = await pageWith(2);
  try {
    const db = await install(page, 'update');
    assert.equal(db.version, 3);
    assert.deepEqual(db.stores.sort(), ['bookmarks', 'state']);
    assert.deepEqual(db.state, { bookmarkClears: CLEARS });
    assert.deepEqual(db.bookmarks, BOOKMARKS);
    assert.deepEqual(db.index, ['conversation']);
  } finally {
    await page.close();
  }
});

test('a version-1 database (layouts only) upgrades to bookmarks and an empty state', async () => {
  const page = await pageWith(1);
  try {
    const db = await install(page, 'update');
    assert.equal(db.version, 3);
    assert.deepEqual(db.stores.sort(), ['bookmarks', 'state']);
    assert.deepEqual(db.state, {});
    assert.deepEqual(db.bookmarks, []);
  } finally {
    await page.close();
  }
});

test('a new install creates bookmarks and state, and never a layouts store', async () => {
  const page = await browser.newPage();
  await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('https://butter.invalid/');
  try {
    const db = await install(page, 'install');
    assert.equal(db.version, 3);
    assert.deepEqual(db.stores.sort(), ['bookmarks', 'state']);
    assert.deepEqual(db.state, {});
    assert.deepEqual(db.bookmarks, []);
  } finally {
    await page.close();
  }
});
