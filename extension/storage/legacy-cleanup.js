// Isolated world, document_start. Before 0.1.0-alpha.11, Remember long-chat layouts kept its cache
// in chatgpt.com's own IndexedDB. Its later bridge deleted that cache only after the consent choice,
// and #270 removed the bridge, so a profile that never chose still holds it. PRIVACY.md promises
// that updating deletes every saved layout: this deletes it wherever it is still there.
(() => {
  const LEGACY = 'butter-seek-cold-geometry-v1';
  const deleteLegacy = (idb = globalThis.indexedDB) =>
    Promise.resolve()
      .then(() => idb.databases())
      .then((dbs) => {
        if (dbs.some((db) => db.name === LEGACY)) idb.deleteDatabase(LEGACY);
      })
      .catch(() => {});
  if (typeof module !== 'undefined') module.exports = { deleteLegacy, LEGACY };
  else deleteLegacy();
})();
