// The bookmark session's test tab (test/bookmark-session*.test.js): bookmarks/session.js over an
// async in-memory store whose replies the test can hold and release, and a planted page the test
// changes between steps. What the rail is sent (`publish`) and what the notification is handed
// (`outcome`) are recorded.
const { createHash } = require('node:crypto');
const B = require('../../extension/bookmarks/model.js');
const Session = require('../../extension/bookmarks/session.js');

const sha = (s) => createHash('sha256').update(s).digest('hex');
const tick = () => new Promise(setImmediate);
const settle = async () => {
  for (let i = 0; i < 20; i++) await tick();
};
const A = 'a'.repeat(64),
  OTHER = 'b'.repeat(64);
const TEXT = 'Postgres skips an index when it expects a large share of rows to match.';
// The conversation as the rail lists it, raw ids, oldest first.
const ITEMS = [{ id: 'q1', q: 'First' }, { id: 'a1' }, { id: 'q2', q: 'Second' }, { id: 'a2' }];

// The worker's replies (bookmarks/worker.js), in memory. While `hold()` is on, every request waits
// in `held` until the test releases it; its reply is worked out then.
function memoryStore() {
  const rows = new Map(),
    log = [],
    held = [];
  let holding = false,
    failLists = 0;
  const reply = (type, f) => {
    if (type === 'butter-bookmark-list') {
      if (failLists && failLists--) return { error: 'bookmark-storage' };
      return {
        bookmarks: [...rows.values()]
          .filter((b) => b.account === f.account && b.conv === f.conv)
          .map((b) => ({ ...b })),
      };
    }
    if (type === 'butter-bookmark-create') {
      const b = B.clean(f.bookmark),
        key = B.key(b);
      if (rows.has(key)) return { bookmark: { ...rows.get(key) }, created: false };
      rows.set(key, { ...b, key });
      return { bookmark: { ...b, key }, created: true };
    }
    const p = rows.get(f.key);
    if (!p || p.account !== f.account || p.conv !== f.conv) return { deleted: false };
    rows.delete(f.key);
    return { deleted: true };
  };
  return {
    rows,
    log,
    held,
    send(type, fields) {
      log.push({ type, ...fields });
      if (!holding) return Promise.resolve().then(() => reply(type, fields));
      return new Promise((r) => held.push({ type, fields, go: () => r(reply(type, fields)) }));
    },
    hold: () => (holding = true),
    release: (i) => held.splice(i, 1)[0].go(),
    failNextList: () => failLists++,
    reads: () => log.filter((m) => m.type === 'butter-bookmark-list').length,
    // A stored bookmark, as the page would have made it.
    put(o = {}) {
      const b = B.clean({
        account: A,
        conv: sha('conv-1'),
        msg: sha('a1'),
        ask: sha('q1'),
        turn: 0,
        para: 0,
        start: 0,
        end: 20,
        excerpt: TEXT.slice(0, 40),
        line: 20,
        time: 1000,
        ...o,
      });
      const key = B.key(b);
      rows.set(key, { ...b, key });
      return key;
    },
  };
}

// One tab: the session over the store and a planted page. `page.texts`: the answers rendered now
// (raw id -> paragraph texts); `page.answered`: questions whose turn shows an answer; `page.scans`:
// how often the rendered answers were asked for. `hashed`: what was hashed, in order.
function tab({ store = memoryStore() } = {}) {
  const page = { texts: new Map(), answered: new Set(), located: [], landed: [], scans: 0 },
    hashed = [],
    published = [],
    outcomes = [],
    state = { off: false, requests: 0 };
  const session = Session({
    store: store.send,
    hash: async (s) => (hashed.push(s), sha(s)),
    page: {
      answers() {
        page.scans++;
        return [...page.texts.keys()].map((id) => ({ id, paragraphs: () => page.texts.get(id) }));
      },
      answered: () => (q) => page.answered.has(q),
      locate(turn, raw) {
        page.located.push(raw);
        return raw ? 10 : null;
      },
      landed: (b) => page.landed.push(b.key),
    },
    off: () => state.off,
    requestAccount: () => state.requests++,
    publish: (conv, { revision, groups }) => published.push({ conv, revision, groups }),
    outcome: (kind, bookmark, undo) => outcomes.push({ kind, bookmark, undo }),
  });
  const last = () => published.at(-1);
  // The last publish as { question id: [key, stale, fresh] }.
  const marks = (p = last()) =>
    Object.fromEntries(
      [...p.groups].map(([id, m]) => [id, m.bookmarks.map((b) => [b.key, b.stale, m.fresh])]),
    );
  // Saves a passage of answer `id`: what bookmarks/content.js hands over.
  const save = (o = {}) =>
    session.create({
      id: 'a1',
      ask: 'q1',
      conv: 'conv-1',
      para: 0,
      start: 0,
      end: 20,
      excerpt: TEXT.slice(0, 40),
      line: 20,
      ...o,
    });
  return { session, store, page, hashed, published, outcomes, state, last, marks, save };
}
// A tab signed in, showing conv-1 at revision 1 with both answers rendered.
async function shown(o) {
  const t = tab(o);
  t.page.texts.set('a1', [TEXT]).set('a2', ['Another answer.']);
  t.page.answered.add('q1').add('q2');
  t.session.setAccount(A);
  t.session.view('conv-1', ITEMS, true, 1);
  await settle();
  return t;
}

module.exports = { sha, settle, A, OTHER, TEXT, ITEMS, memoryStore, tab, shown };
