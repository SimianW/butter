// Isolated world. The bookmark session (`ButterBookmarkSession`): a tab's bookmarks over time. It
// owns which account and conversation are in view, the conversation's list (read once from the
// store, read again after it was unavailable, after bookmarks were off and after a Clear), the raw ids behind hashed ones (kept across
// unmounts: an answer that streamed in this tab is never in a page GET), the staleness last seen
// in the tab, the edits seen in the tab (which question replaced which on the shown branch, #66),
// the dots that grow in, and the store writes: create, remove and their Undo. It
// publishes `{ revision, groups }` toward the rail and the marker, where `revision` is the rail's
// revision of the items they were resolved against, and hands each save and remove to the
// notification with its Undo. Nothing is read while bookmarks are off (the rail or Bookmarks switched off, or Butter
// paused; back on, the list is read again). The popup's Clear drops every list (`cleared`).
// No DOM and no chrome.* here: bookmarks/content.js builds it over the store client and the page
// reader; test/bookmark-session.test.js over an in-memory store and planted pages.
//
// Adapters:
// - `store(type, fields)`: resolves to the worker's response (bookmarks/client.js `send`).
// - `hash(string)`: resolves to its SHA-256 hex digest.
// - `page.answers()`: the answers rendered now, `[{ id, paragraphs() }]` by raw message id;
//   `paragraphs()` gives their texts as bookmarks/model.js `matches` takes them (an array, or a
//   function by index that reads the page as it is called), or undefined once the answer left the
//   page.
//   `page.answered()`: looks at the page once and gives a function of a question id, to be used
//   before the page can change: that question's turn is mounted with an answer in it.
//   `page.locate(turn, rawId, bookmark)`: the rail's landing offset, null when the bookmark is stale;
//   `page.landed(bookmark)`: the rail's jump to it has stopped (bookmarks/content.js).
//   `page.marker(turn, rawId, bookmark, seen)`: what the marker draws for it
//   (bookmarks/marker.js).
// - `off()`: bookmarks are off: Butter paused, or the rail or Bookmarks switched off.
//   `requestAccount()`: asks history/conversation-main.js again.
// - `publish(conv, { revision, groups })`: toward ButterRail.setMarks and the marker
//   (bookmarks/marker.js). `revision` is null when the groups were resolved against no items (no
//   conversation or account, or the rail off).
// - `outcome(kind, bookmark, undo)`: 'saved', 'already' or 'removed', toward the notification;
//   `undo()` (none for 'already') takes the save or the remove back. 'unsaved' or 'unremoved' when the
//   store did not do it.
(() => {
  const B = globalThis.ButterBookmarks || require('./model.js');

  function ButterBookmarkSession({ store, hash, page, off, requestAccount, publish, outcome }) {
    let account = null; // the account hash; null until history/conversation-main.js sends it
    const digests = new Map();
    const digest = (s) => {
      if (!digests.has(s)) digests.set(s, hash(s));
      return digests.get(s);
    };
    const lists = new Map(); // `${account} ${conv}` -> Promise of that conversation's bookmarks
    const listOf = (owner, conv) => {
      const key = `${owner} ${conv}`;
      if (!lists.has(key))
        lists.set(
          key,
          digest(conv)
            .then((h) => store('butter-bookmark-list', { account: owner, conv: h }))
            .then((r) => {
              if (Array.isArray(r.bookmarks)) return r.bookmarks;
              lists.delete(key); // unavailable: try again the next time the rail asks
              return [];
            }),
        );
      return lists.get(key);
    };

    // ---- Marks for the rail: one per question that holds bookmarks.
    let view = { conv: null, items: [], revision: null },
      shownList = [], // the bookmarks of the conversation in view
      serial = 0,
      sent = '', // what the rail was last sent: question, bookmarks and their stale flags
      sentRevision = null; // and the revision it was sent with
    // Hashed message id -> raw id: each message bookmarked in this tab, and each one listed or on the
    // page while its conversation held bookmarks.
    const rawOf = new Map();
    const fresh = new Set(); // keys of bookmarks just made in this tab: their dot grows in
    let onDots = new Set(); // keys of the bookmarks last sent on the earlier-history dots
    const seen = new Map(); // key -> stale, as last resolved in this tab; never stored (#55)
    // Edits seen in this tab (#66): conversation -> Map(raw id of a question or message an edit took
    // off the branch -> raw id of the question that took its place). In memory only, never stored:
    // after a reload the time rule in bookmarks/model.js is all there is.
    const replacedBy = new Map();
    // The rail's items went from `before` to `after` for the same conversation. An edit is what
    // rail/conversations.js `addSent` makes of one: the items up to the edited question's parent
    // kept, everything after them gone, and new items after them starting with the edit. A newest
    // page whose branch replaced questions after a kept prefix counts too: the shown branch moved
    // off them, whoever made the edit (another tab, or a version switch). Only that shape counts:
    // an earlier page (nothing kept at the front), a newest page that replaces the window, or a
    // reconcile (old items after the cut) records nothing.
    function edited(conv, before, after) {
      let k = 0;
      while (k < before.length && k < after.length && before[k].id === after[k].id) k++;
      if (!k) return;
      const had = new Set(before.map((x) => x.id)),
        dropped = before.slice(k),
        added = after.slice(k);
      const next = added.find((x) => x.q != null)?.id;
      if (!next || !dropped.some((x) => x.q != null) || added.some((x) => had.has(x.id))) return;
      if (!replacedBy.has(conv)) replacedBy.set(conv, new Map());
      const map = replacedBy.get(conv),
        gone = new Set(dropped.map((x) => x.id));
      // Edited again: what pointed at the edit now points at its replacement.
      for (const [old, to] of map) if (gone.has(to)) map.set(old, next);
      for (const x of dropped) map.set(x.id, next);
    }
    // `quiet`: only a re-check of staleness, so the rail hears nothing when nothing changed: the
    // same groups for the same revision, none fresh.
    async function refresh(quiet = false) {
      const token = ++serial,
        { conv, items, complete, revision } = view,
        owner = account;
      // Nothing is read while bookmarks are off (Bookmarks or the rail switched off, or Butter
      // paused), and what was read is dropped: back on, the store is read again.
      const isOff = off();
      if (isOff) lists.clear();
      if (!conv || !owner || isOff) {
        if (!owner && !isOff) requestAccount();
        publish(conv, { revision: null, groups: new Map() });
        return;
      }
      const bookmarks = await listOf(owner, conv);
      if (token !== serial) return;
      // Most chats hold no bookmarks: then no answer is read and no message id hashed, as finding the
      // answers visits every element of the page, the hidden chats' too.
      const any = bookmarks.length > 0;
      // The answers rendered now: a version the list doesn't hold can be on screen.
      const rendered = any ? page.answers() : [],
        ids = rendered.map((a) => a.id);
      const edits = any ? [...(replacedBy.get(conv) ?? [])] : [];
      const [hashes, shown, moved] = await Promise.all([
        Promise.all(any ? items.map((x) => digest(x.id)) : []),
        Promise.all(ids.map(digest)),
        Promise.all(edits.map((pair) => Promise.all(pair.map(digest)))),
      ]);
      if (token !== serial) return;
      // Kept, not rebuilt: an answer that streamed in this tab is never listed, so once ChatGPT
      // unmounts it its raw id is known only from when it was on the page. Message ids are unique.
      hashes.forEach((h, i) => rawOf.set(h, items[i].id));
      shown.forEach((h, i) => rawOf.set(h, ids[i]));
      shownList = bookmarks;
      const questions = items.filter((x) => x.q != null);
      const onPage = new Map(shown.map((h, i) => [h, rendered[i]]));
      let answered; // one look at the page for all bookmarks, taken when the first one needs it
      const groups = B.resolve(
        bookmarks,
        items.map((x, i) => ({ msg: hashes[i], q: x.q != null, at: x.at })),
        {
          complete,
          replaced: new Map(moved),
          paragraphs: (msg) => onPage.get(msg)?.paragraphs(),
          // Its turn is mounted with an answer in it: an answer that isn't the bookmarked one replaced it.
          mounted: (q) => (answered ??= page.answered())(questions[q].id),
        },
        seen,
      );
      // A question's id, or B.EARLIER for the bookmarks in earlier history the rail hasn't loaded.
      const idOf = (g) => (g.question === B.EARLIER ? B.EARLIER : questions[g.question].id);
      const sig = JSON.stringify(
        groups.map((g) => [idOf(g), g.bookmarks.map((b) => [b.key, b.stale])]),
      );
      if (quiet && sig === sent && revision === sentRevision && !fresh.size) return;
      sent = sig;
      sentRevision = revision;
      const marks = new Map(),
        dots = new Set(groups.find((g) => g.question === B.EARLIER)?.bookmarks.map((b) => b.key));
      for (const g of groups) {
        const first = g.bookmarks[0];
        // `bookmarks` in answer order, each with its `stale` flag; `stale` when all of them are;
        // `land(turn, b)` and `landed(b)` for the rail's jump, `remove(b)` for its ×,
        // `marker(turn, b, seen)` for the marker. A bookmark that leaves the dots for its question's
        // tick (its answer loaded) grows in there, as a new one does.
        marks.set(idOf(g), {
          count: g.bookmarks.length,
          fresh: g.bookmarks.some(
            (b) => fresh.has(b.key) || (g.question !== B.EARLIER && onDots.has(b.key)),
          ),
          bookmarks: g.bookmarks,
          stale: g.stale,
          land: (turn, b = first) => page.locate(turn, rawOf.get(b.msg), b),
          landed: (b) => page.landed(b),
          marker: (turn, b, seen) => page.marker(turn, rawOf.get(b.msg), b, seen),
          remove: (b) => remove(owner, conv, [b]),
        });
      }
      fresh.clear();
      onDots = dots;
      publish(conv, { revision, groups: marks });
    }
    const inView = (owner, conv) => owner === account && conv === view.conv;

    // The page's copy of a conversation's list: a bookmark made or brought back (its dot grows in),
    // or one deleted.
    const keep = (list, b) => {
      if (list.some((x) => x.key === b.key)) return;
      list.push(b);
      fresh.add(b.key);
    };
    const drop = (list, key) => {
      const at = list.findIndex((b) => b.key === key);
      if (at >= 0) list.splice(at, 1);
    };
    // Bookmark a passage of answer `id` (raw), under question `ask` (raw) in conversation `conv`
    // (raw): its paragraph, range, excerpt and first line's length as the page measured them, and
    // whether the selection `spans` several paragraphs.
    // "Bookmark saved" with Undo, which deletes it (then its dot goes), or "Already bookmarked".
    async function create({ id, ask, conv, para, start, end, excerpt, line, spans }) {
      const owner = account;
      if (!id || !ask || !conv || !owner || !excerpt) return;
      const questions = view.conv === conv ? view.items.filter((x) => x.q != null) : [];
      // Its question's time orders it in earlier history (#66); unknown for one sent in this tab.
      const asked = questions.find((x) => x.id === ask)?.at;
      const [convHash, msg, askHash] = await Promise.all([digest(conv), digest(id), digest(ask)]);
      // The chat's first bookmark: `refresh` read no ids before it, and this answer may unmount before
      // the next one.
      rawOf.set(msg, id);
      const bookmark = {
        account: owner,
        conv: convHash,
        msg,
        ask: askHash,
        turn: Math.max(
          0,
          questions.findIndex((x) => x.id === ask),
        ),
        para,
        start,
        end,
        excerpt,
        line,
        time: Date.now(),
      };
      if (Number.isFinite(asked)) bookmark.asked = asked;
      if (spans) bookmark.spans = true;
      const r = await store('butter-bookmark-create', { bookmark });
      if (!r.bookmark) return outcome('unsaved', bookmark);
      const list = await listOf(owner, conv);
      if (r.created) keep(list, r.bookmark);
      if (inView(owner, conv)) refresh();
      if (!r.created) return outcome('already', r.bookmark);
      // Undo after the tab moved on still deletes from the bookmark's own conversation; its list
      // is looked up again then, as a Clear since may have dropped the one read here.
      outcome('saved', r.bookmark, async () => {
        const { account: a, conv: c, key } = r.bookmark;
        const d = await store('butter-bookmark-delete', { account: a, conv: c, key });
        if (!d.deleted) return;
        drop(await listOf(owner, conv), key);
        if (inView(owner, conv)) refresh();
      });
    }
    // × on a rail card: deletes bookmarks from the store and from the page's copy of the list.
    // "Bookmark removed", whose Undo stores it again (the same key and time) and brings its dot back.
    async function remove(owner, conv, bookmarks) {
      const h = await digest(conv);
      const done = await Promise.all(
        bookmarks.map((b) =>
          store('butter-bookmark-delete', { account: owner, conv: h, key: b.key }).then(
            (r) => r.deleted !== undefined && b.key,
          ),
        ),
      );
      const list = await listOf(owner, conv);
      for (const key of done) if (key) drop(list, key);
      if (inView(owner, conv)) refresh();
      const gone = bookmarks.filter((b) => done.includes(b.key)).at(-1);
      if (!gone) return outcome('unremoved', bookmarks.at(-1));
      // The list is looked up again at Undo time: a Clear since then dropped the one read here.
      outcome('removed', gone, async () => {
        const r = await store('butter-bookmark-create', { bookmark: gone });
        if (!r.bookmark) return;
        keep(await listOf(owner, conv), r.bookmark);
        if (inView(owner, conv)) refresh();
      });
    }

    // Staleness follows the page between renders: a regenerated answer or a switched version shows
    // after a click on the page, and the rail is checked again as the pointer or focus reaches it.
    let checks = [];
    return {
      get signedIn() {
        return !!account;
      },
      // The account hash from history/conversation-main.js. True when it changed.
      setAccount(id) {
        const next = B.hash(id) ? id : null;
        if (next === account) return false;
        account = next;
        replacedBy.clear();
        refresh();
        return true;
      },
      // The rail rendered conversation `conv`'s `items` (raw ids, oldest first, with each message's
      // time `at` when known) at `revision`.
      // `complete`: they reach back to the conversation's start (no earlier page left to load).
      // New items for the same conversation in an edit's shape record the edit (`edited`).
      view(conv, items, complete = false, revision = null) {
        if (conv === view.conv && items === view.items && complete === view.complete) return;
        if (conv && conv === view.conv) edited(conv, view.items, items);
        view = { conv, items, complete, revision };
        refresh();
      },
      // Settings changed: reads the conversation once bookmarks are on, or clears its marks.
      refresh: () => refresh(),
      // The popup's Clear emptied the store (its token): every list read is dropped, and the
      // conversation in view is read and published again, so its dots and card rows go.
      cleared() {
        lists.clear();
        shownList = [];
        refresh();
      },
      // The pointer or focus reached the rail: staleness is checked again now.
      check() {
        if (shownList.length) refresh(true);
      },
      // A click on the page: checked again about 0.6 s and 2.5 s later.
      recheck() {
        if (!shownList.length) return;
        checks.forEach(clearTimeout);
        checks = [600, 2500].map((ms) => setTimeout(() => refresh(true), ms));
      },
      create,
    };
  }
  globalThis.ButterBookmarkSession = ButterBookmarkSession;
  if (typeof module !== 'undefined') module.exports = ButterBookmarkSession;
})();
