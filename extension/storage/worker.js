// The service worker: the install migration, the session's feature failures, and the
// extension-origin IndexedDB that bookmarks (bookmarks/worker.js) keep, with one queue (`serial`)
// for its requests. Branch, bookmarks and command keys load here.
/* exported database, request, serial -- bookmarks/worker.js uses them */
importScripts(
  '../shared/status.js',
  '../branch/logic.js',
  '../branch/worker.js',
  '../bookmarks/model.js',
  '../bookmarks/worker.js',
  '../commands/keys.js',
  '../commands/worker.js',
);
// Install and update (#158): a new install keeps the experimental defaults (the rail and Bookmarks
// off); the first update to this version keeps an existing user's rail and Bookmarks as they were.
// ButterStatus.migrate decides, once per install; this writes its answer over the current value.
// An install or update also deletes what Remember long-chat layouts left behind: the keys it kept
// beside `butter`, and, by opening the database, its saved layouts (database(), version 3).
// Registered at the top level so Chrome finds it when it wakes the worker for the event.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install' || reason === 'update') {
    chrome.storage.local.remove(ButterStatus.retiredKeys).catch(() => {});
    database().catch(() => {});
  }
  return chrome.storage.local
    .get('butter')
    .then(({ butter }) => {
      const next = ButterStatus.migrate(butter, reason);
      if (next) return chrome.storage.local.set({ butter: next });
    })
    .catch(() => {});
});
let statusQueue = Promise.resolve();
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id || message?.type !== 'butter-status-record') return;
  statusQueue = statusQueue
    .catch(() => {})
    .then(async () => {
      const { butterFailures } = await chrome.storage.session.get('butterFailures');
      const failures = ButterStatus.updateFailures(butterFailures, message.states);
      await chrome.storage.session.set({ butterFailures: failures });
      return failures;
    });
  statusQueue.then(respond, () => respond({}));
  return true;
});
let opened;
const request = (r) =>
  new Promise((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
// The database keeps the name it had when it held saved layouts. Version 1 had the layouts
// (`geometry`) and `state`; version 2 added bookmarks (bookmarks/worker.js); version 3 deletes the
// layouts and their keys in `state` (the layouts Clear's request ids and its generation), and
// keeps bookmarks and their own keys in `state`.
const LAYOUT_STATE = ['clears', 'generation'];
function database() {
  return (opened ||= new Promise((ok, no) => {
    const r = indexedDB.open('butter-layouts-v1', 3);
    r.onupgradeneeded = (e) => {
      const db = r.result;
      if (e.oldVersion < 1) db.createObjectStore('state');
      if (e.oldVersion < 2)
        db.createObjectStore('bookmarks', { keyPath: 'key' }).createIndex('conversation', [
          'account',
          'conv',
        ]);
      if (db.objectStoreNames.contains('geometry')) db.deleteObjectStore('geometry');
      const state = r.transaction.objectStore('state');
      for (const key of LAYOUT_STATE) state.delete(key);
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => {
      opened = null;
      no(r.error);
    };
  }));
}
let queue = Promise.resolve();
const serial = (fn) => {
  const next = queue.then(() => fn());
  queue = next.catch(() => {});
  return next;
};
