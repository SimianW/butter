// Test helper: `workerFixture` runs the real storage/worker.js (and the bookmark store it imports)
// in a vm with an in-memory IndexedDB and chrome.storage, with counters and failure injection.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto').webcrypto;
// `local` holds chrome.storage.local keys stored beside `butter`.
function workerFixture({ now = Date.now(), initialSettings = {}, local = {} } = {}) {
  const state = new Map(),
    marks = new Map(),
    changes = [],
    events = [],
    // `initialSettings: null` stores no settings at all, as on a new install.
    settings = { ...local, ...(initialSettings === null ? {} : { butter: initialSettings }) };
  let changed;
  const listeners = [],
    installListeners = [];
  const counters = { opens: 0, reads: 0, writes: 0 };
  let storageFailures = 0; // chrome.storage.local.set calls still to fail
  let databaseFailure = null; // how the next bookmark getAll fails: 'read' or 'abort'
  const database = {
    transaction(stores, mode = 'readonly') {
      const tx = {};
      // As in Chrome: a readonly transaction refuses every write.
      const writing = () => {
        if (mode !== 'readwrite') throw new Error('ReadOnlyError');
      };
      let completion;
      const touch = () => {
        if (completion) clearImmediate(completion);
        completion = setImmediate(() => (tx.error ? tx.onabort?.() : tx.oncomplete?.()));
      };
      tx.objectStore = (name) => {
        const data = name === 'state' ? state : marks;
        const req = (fn) => {
          const r = {};
          touch();
          queueMicrotask(() => {
            try {
              r.result = structuredClone(fn());
            } catch (error) {
              r.error = error;
              r.onerror?.();
              return;
            }
            r.onsuccess?.();
          });
          return r;
        };
        return {
          get: (key) => req(() => data.get(key)),
          getAll: () =>
            req(() => {
              counters.reads++;
              const failure = databaseFailure;
              databaseFailure = null;
              if (failure === 'read') throw new Error('read failed');
              if (failure === 'abort') tx.error = new Error('transaction aborted');
              return [...data.values()];
            }),
          put(x, key = x.key) {
            writing();
            counters.writes++;
            data.set(key, structuredClone(x));
            touch();
          },
          delete(key) {
            writing();
            data.delete(key);
            touch();
          },
          clear() {
            writing();
            data.clear();
            touch();
          },
          index: () => ({
            getAll: ([account, conv]) =>
              req(() => {
                counters.reads++;
                return [...data.values()].filter((x) => x.account === account && x.conv === conv);
              }),
          }),
        };
      };
      touch();
      return tx;
    },
  };
  const chrome = {
    runtime: {
      id: 'butter-test',
      getURL: (file = '') => `chrome-extension://butter-test/${file}`,
      onMessage: { addListener: (fn) => listeners.push(fn) },
      onInstalled: { addListener: (fn) => installListeners.push(fn) },
    },
    storage: {
      local: {
        get: async () => structuredClone(settings),
        set: async (value) => {
          if (storageFailures > 0 && storageFailures--) throw new Error('storage write failed');
          Object.assign(settings, value);
          changes.push(value);
          for (const fn of events)
            fn(
              Object.fromEntries(Object.entries(value).map(([k, newValue]) => [k, { newValue }])),
              'local',
            );
        },
        remove: async (keys) => {
          for (const key of [keys].flat()) delete settings[key];
        },
      },
      onChanged: { addListener: (fn) => (changed = fn) },
    },
  };
  const ctx = {
    ButterStatus: require('../../extension/shared/status.js'),
    crypto,
    chrome,
    TextEncoder,
    Date: class extends Date {
      static now() {
        return now;
      }
    },
    indexedDB: {
      open() {
        counters.opens++;
        const r = { result: database };
        queueMicrotask(() => r.onsuccess());
        return r;
      },
    },
  };
  const source = fs.readFileSync(path.join(__dirname, '../../extension/storage/worker.js'), 'utf8');
  // The worker's imports are globals here, except the bookmark store, which runs in the worker.
  const boot = (c) => {
    vm.createContext(c);
    c.importScripts = (...files) => {
      for (const file of files)
        if (file.startsWith('../bookmarks/'))
          vm.runInContext(
            fs.readFileSync(path.join(__dirname, '../../extension/storage', file), 'utf8'),
            c,
          );
    };
    vm.runInContext(source, c);
  };
  boot(ctx);
  return {
    state,
    marks,
    restart: () => {
      listeners.length = 0; // the old worker is gone
      installListeners.length = 0;
      boot({ ...ctx });
    },
    counters,
    changes,
    settings,
    events,
    message: (message, sender = { id: 'butter-test' }) =>
      new Promise((resolve) => {
        // As in Chrome: every listener sees the message, and the first response wins.
        const m = { version: 1, requestId: crypto.randomUUID(), ...message };
        let responded = false;
        const respond = (x) => {
          if (!responded) resolve(x);
          responded = true;
        };
        const handled = listeners.map((fn) => fn(m, sender, respond)).some((x) => x === true);
        if (!handled && !responded) resolve(undefined);
      }),
    changeSettings: (butter) => {
      settings.butter = butter;
      changed({ butter: { newValue: butter } }, 'local');
    },
    advance: (ms) => (now += ms),
    installListeners,
    // Chrome installs or updates the extension: its install event, with `reason`.
    installed: (reason, previousVersion) =>
      installListeners.forEach((fn) => fn({ reason, previousVersion })),
    // Chrome runs an extension command (its key was pressed) in this tab.
    // The next `n` chrome.storage.local writes fail, as when the worker stops mid-request.
    failStorageWrites: (n = 1) => (storageFailures = n),
    // The next read of the whole store fails ('read'), or succeeds in a transaction that then
    // aborts ('abort').
    failStoreRead: (how) => (databaseFailure = how),
  };
}
module.exports = { workerFixture };
