// extension/storage/legacy-cleanup.js: the pre-alpha.11 layout cache in chatgpt.com's storage is
// deleted when it is there, and nothing else is touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { deleteLegacy, LEGACY } = require('../extension/storage/legacy-cleanup.js');

const storage = (names) => {
  const deleted = [];
  return {
    deleted,
    databases: async () => names.map((name) => ({ name, version: 1 })),
    deleteDatabase: (name) => deleted.push(name),
  };
};

test('deletes the pre-alpha.11 layout cache from the page origin when it is there', async () => {
  const idb = storage(['other', LEGACY]);
  await deleteLegacy(idb);
  assert.deepEqual(idb.deleted, [LEGACY]);
});

test('deletes nothing when the old cache is gone', async () => {
  const idb = storage(['other']);
  await deleteLegacy(idb);
  assert.deepEqual(idb.deleted, []);
});

test('a failed lookup deletes nothing and does not throw', async () => {
  const idb = {
    databases: async () => {
      throw new Error('blocked');
    },
    deleteDatabase: () => assert.fail('must not delete'),
  };
  await deleteLegacy(idb);
});

test('a browser without databases() deletes nothing and does not throw', async () => {
  await deleteLegacy({ deleteDatabase: () => assert.fail('must not delete') });
});
