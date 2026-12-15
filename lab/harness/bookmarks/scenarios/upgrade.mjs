// Existing users have a version-2 database with saved layouts and bookmarks: the upgrade to
// version 3 deletes the layouts (the `geometry` store and its keys in `state`) and keeps every
// bookmark. Reaches into the worker's connection (`opened`, `database()`) to rebuild a version-2
// database.
export default {
  name: 'upgrade',
  description: 'A version-2 database upgrades with its layouts deleted and its bookmarks kept',
  async run({ worker, check }) {
    const upgrade = await worker.evaluate(async () => {
      const done = (r) => new Promise((ok, no) => ((r.onsuccess = () => ok(r.result)), (r.onerror = () => no(r.error))));
      (await opened)?.close();
      opened = null;
      await done(indexedDB.deleteDatabase('butter-layouts-v1'));
      const v2 = indexedDB.open('butter-layouts-v1', 2);
      v2.onupgradeneeded = () => {
        v2.result.createObjectStore('geometry', { keyPath: 'key' }).createIndex('conversation', ['account', 'conv']);
        v2.result.createObjectStore('state');
        v2.result.createObjectStore('bookmarks', { keyPath: 'key' }).createIndex('conversation', ['account', 'conv']);
        v2.transaction.objectStore('geometry').put({ key: 'fixture-row', account: 'a', conv: 'c' });
        v2.transaction.objectStore('state').put(3, 'generation');
        v2.transaction.objectStore('state').put([], 'bookmarkClears');
        v2.transaction.objectStore('bookmarks').put({ key: 'fixture-bookmark', account: 'a', conv: 'c' });
      };
      (await done(v2)).close();
      const db = await database();
      const tx = db.transaction(['state', 'bookmarks']);
      return {
        version: db.version,
        stores: [...db.objectStoreNames],
        state: await done(tx.objectStore('state').getAllKeys()),
        bookmarks: (await done(tx.objectStore('bookmarks').getAll())).map((b) => b.key),
        index: [...tx.objectStore('bookmarks').indexNames],
      };
    });
    check('a version-2 database upgrades with its layouts deleted and its bookmarks kept',
      upgrade.version === 3 && !upgrade.stores.includes('geometry') && upgrade.state.join() === 'bookmarkClears' &&
        upgrade.bookmarks.join() === 'fixture-bookmark' && upgrade.index.includes('conversation'), upgrade);
  },
};
