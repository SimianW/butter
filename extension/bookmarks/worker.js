// Loaded by the service worker (storage/worker.js, which defines `database`, `request` and the
// `serial` queue). Bookmarks live in the extension-origin database, in their own object store,
// keyed by ButterBookmarks.key and indexed by account and hashed conversation, with no expiry,
// byte cap or eviction.
// The popup's usage and Clear cover the whole store (every account and conversation), so they
// are taken only from extension pages (no tab, or Butter's own URL), never from a content script.
// The whole store's last measured usage, kept because the popup asks every second; null when a
// write may have changed it. Top level, so that a lab fixture that writes the store directly can
// reset it.
let bookmarkTotal = null;
(() => {
  const B = ButterBookmarks;
  const TYPES = ['butter-bookmark-list', 'butter-bookmark-create', 'butter-bookmark-delete'];
  const POPUP = ['butter-bookmark-usage', 'butter-bookmark-clear'];
  // Runs `work` in one transaction. Only a 'readwrite' one can write, and it drops the kept total
  // first, so a write that fails half way leaves no stale one. Callers run in `serial`, so no write
  // starts while usage measures.
  async function bookmarks(mode, work, stores = ['bookmarks']) {
    if (mode === 'readwrite') bookmarkTotal = null;
    const db = await database(),
      tx = db.transaction(stores, mode);
    const done = new Promise((ok, no) => {
      tx.oncomplete = ok;
      tx.onabort = tx.onerror = () => no(tx.error);
    });
    const result = await work(...stores.map((name) => tx.objectStore(name)));
    await done;
    return result;
  }
  // The store's size as the popup shows it: the count, and the UTF-8 length of each row as JSON,
  // summed (an estimate: "about").
  const encoder = new TextEncoder();
  const measure = (all) => ({
    count: all.length,
    bytes: all.reduce((sum, x) => sum + encoder.encode(JSON.stringify(x)).length, 0),
  });
  const usage = async () =>
    (bookmarkTotal ??= await bookmarks('readonly', async (rows) =>
      measure(await request(rows.getAll())),
    ));
  // Clear empties the store once per request id: the popup retries the identical request, which
  // must not delete a bookmark saved after the first try went through. Every accepted request,
  // a retry included, then writes the token, so tabs hear it even when the first try stopped
  // between the two steps; a tab that hears it twice just reads its lists again.
  async function clear(requestId) {
    const result = await bookmarks(
      'readwrite',
      async (rows, state) => {
        const clears = (await request(state.get('bookmarkClears'))) || [];
        if (clears.some((x) => x.id === requestId)) return measure(await request(rows.getAll()));
        state.put([...clears, { id: requestId, time: Date.now() }].slice(-64), 'bookmarkClears');
        rows.clear();
        return { count: 0, bytes: 0 };
      },
      ['bookmarks', 'state'],
    );
    await chrome.storage.local.set({ butterBookmarksCleared: crypto.randomUUID() });
    return result;
  }
  const row = (x) => {
    const b = B.clean(x);
    return b && x.key === B.key(b) ? { ...b, key: x.key } : null;
  };
  function handle(m) {
    const identity = m.type === 'butter-bookmark-create' ? m.bookmark : m;
    if (!B.hash(identity?.account) || !B.hash(identity?.conv))
      return { error: 'bookmark-identity' };
    if (m.type === 'butter-bookmark-list')
      return bookmarks('readonly', async (rows) => ({
        bookmarks: (await request(rows.index('conversation').getAll([m.account, m.conv])))
          .map(row)
          .filter((b) => b && b.account === m.account && b.conv === m.conv),
      }));
    if (m.type === 'butter-bookmark-create') {
      const b = B.clean(m.bookmark);
      if (!b) return { error: 'bookmark-protocol' };
      const key = B.key(b);
      return bookmarks('readwrite', async (rows) => {
        const previous = row((await request(rows.get(key))) || {});
        if (previous) return { bookmark: previous, created: false };
        rows.put({ ...b, key });
        return { bookmark: { ...b, key }, created: true };
      });
    }
    if (typeof m.key !== 'string') return { error: 'bookmark-protocol' };
    return bookmarks('readwrite', async (rows) => {
      const previous = row((await request(rows.get(m.key))) || {});
      if (!previous || previous.account !== m.account || previous.conv !== m.conv)
        return { deleted: false };
      rows.delete(m.key);
      return { deleted: true };
    });
  }
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== chrome.runtime.id) return;
    if (POPUP.includes(message?.type)) {
      // An extension page: the popup (no tab), or one of Butter's pages open in a tab.
      if (sender.tab && !sender.url?.startsWith(chrome.runtime.getURL('')))
        respond({ error: 'bookmark-sender' });
      else if (
        message.version !== 1 ||
        (message.type === 'butter-bookmark-clear' &&
          (typeof message.requestId !== 'string' || !/^[a-f0-9-]{36}$/.test(message.requestId)))
      )
        respond({ error: 'bookmark-protocol' });
      else {
        const work =
          message.type === 'butter-bookmark-usage' ? usage : () => clear(message.requestId);
        serial(work).then(respond, () => respond({ error: 'bookmark-storage' }));
        return true;
      }
      return;
    }
    if (!TYPES.includes(message?.type)) return;
    if (message.version !== 1) {
      respond({ error: 'bookmark-protocol' });
      return;
    }
    serial(() => handle(message)).then(respond, () => respond({ error: 'bookmark-storage' }));
    return true;
  });
})();
