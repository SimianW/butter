// Bookmarks, pure: the excerpt rule, grouping, resolution to live or stale, and the hover card.
// No DOM or chrome.* here; loaded by the content scripts and the service worker, and by node --test.
((root) => {
  const LINES = 3,
    CHARS = 240;
  // The marked text cut to its first three rendered lines and to at most 240 characters, whichever
  // is shorter. `ends` are the UTF-16 offsets where its rendered lines end, as the page measured
  // them. Characters are code points, so CJK text and emoji are never split. Whitespace runs
  // collapse to one space, as the page renders them.
  function excerpt(text, ends = []) {
    const cut = [...ends].sort((a, b) => a - b)[LINES - 1] ?? text.length;
    const flat = text.slice(0, cut).replace(/\s+/g, ' ').trim();
    return [...flat].slice(0, CHARS).join('').trim();
  }
  // How many characters of that excerpt its first rendered line holds (`ends` as for `excerpt`),
  // stored as `line`: staleness checks that the paragraph still holds this first line.
  function firstLine(text, ends = []) {
    const first = Math.min(...ends, text.length);
    const line = [...text.slice(0, first).replace(/\s+/g, ' ').trim()].length;
    return Math.min(line, [...excerpt(text, ends)].length);
  }
  // A bookmark is identified by where it points: the same paragraph and range is one bookmark.
  const key = (b) => JSON.stringify([b.account, b.conv, b.msg, b.para, b.start, b.end]);
  // The stored record, rebuilt from an allowlist: hashed ids, positions, the excerpt and its time.
  // Anything else (page text beyond the excerpt, raw ids, urls) never reaches the store. `ask`, the
  // hashed id of the question the bookmark was made under, `asked`, that question's time
  // (ChatGPT's `create_time`, seconds since the epoch; #66), `line`, the length of the
  // excerpt's first rendered line, and `spans`, true when the selection ended in a later paragraph
  // (`spans` below), are optional: older records lack them, and `asked` is unknown
  // for a question sent in the tab. `turn` is that question's index among the questions loaded
  // then, so it counts from wherever the loaded history started: only a fallback for ordering.
  const hash = (s) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
  const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
  const stamp = (x) => Number.isFinite(x) && x >= 0;
  function clean(b) {
    if (
      !b ||
      !['account', 'conv', 'msg'].every((k) => hash(b[k])) ||
      !int(b.turn, 1_000_000) ||
      !int(b.para, 100_000) ||
      !int(b.start, 10_000_000) ||
      !int(b.end, 10_000_000) ||
      b.start > b.end ||
      typeof b.excerpt !== 'string' ||
      !b.excerpt ||
      [...b.excerpt].length > CHARS ||
      !stamp(b.time) ||
      (b.ask !== undefined && !hash(b.ask)) ||
      (b.asked !== undefined && !stamp(b.asked)) ||
      (b.line !== undefined && !(int(b.line, CHARS) && b.line > 0)) ||
      (b.spans !== undefined && b.spans !== true)
    )
      return null;
    const { account, conv, msg, turn, para, start, end, excerpt, time } = b;
    const out = { account, conv, msg, turn, para, start, end, excerpt, time };
    if (b.ask !== undefined) out.ask = b.ask;
    if (b.asked !== undefined) out.asked = b.asked;
    if (b.line !== undefined) out.line = b.line;
    if (b.spans) out.spans = true;
    return out;
  }
  // `items` is the conversation as loaded, oldest first: `{ msg: hashed message id, q: is a
  // question, at: its time in seconds, absent when unknown }`. Returns `[{ question, bookmarks }]`
  // by question index (0 = the first listed question), each list in answer order: message,
  // paragraph, then range.
  // A bookmark whose message isn't listed stays under the question it was made under, after the
  // others: its `ask` when that question is listed. Else, when the tab saw its question or message
  // leave the branch for an edit (`replaced`: hashed question or message id -> the hashed id of the
  // question that took its place; bookmarks/session.js) and that question is listed, it goes under
  // that question, whatever its time and with or without one. Otherwise, while earlier history
  // isn't loaded (`complete` false), one whose message isn't `shown(msg)` (rendered now) belongs to
  // that earlier history unless its question's time (`asked`) is known to be within the loaded
  // items (`within`): it goes in the group `EARLIER` (-1), the rail's earlier-history dots, oldest
  // first. Else (its question was edited away, or the chat is complete) it goes under the first
  // listed question asked after its own (the last when none was), or without times under its
  // question's position at creation (`turn`, clamped to the last question).
  const EARLIER = -1;
  const known = (x) => Number.isFinite(x);
  // The time of the oldest loaded item, undefined when no item has one.
  function oldest(items) {
    const times = items.map((x) => x.at).filter(known);
    return times.length ? Math.min(...times) : undefined;
  }
  // The bookmark's question was asked at or after the oldest loaded item: not in earlier history.
  const within = (b, start) => known(b.asked) && known(start) && b.asked >= start;
  // Unlisted bookmarks under one question or on the earlier dots, oldest question first: by `asked`
  // when both have it. Records without it (made before #66, or under a question sent in the tab)
  // come before timed ones, among themselves by `turn`: a total order whatever the store returns.
  const older = (x, y) =>
    known(x.asked) && known(y.asked)
      ? x.asked - y.asked
      : known(x.asked) - known(y.asked) || x.turn - y.turn;
  // The listed question an edit put in place of the bookmark's question or message, if any.
  const successor = (b, replaced, asked) =>
    [b.ask, b.msg].map((id) => replaced.get(id)).find((q) => asked.has(q));
  function group(
    bookmarks,
    items,
    { complete = true, shown = () => false, replaced = new Map() } = {},
  ) {
    const where = new Map(),
      asked = new Map(), // a question's hashed id -> its index
      timed = []; // the listed questions with a time: { question, at }, oldest first
    let question = -1;
    items.forEach((x, i) => {
      if (x.q) {
        asked.set(x.msg, ++question);
        if (known(x.at)) timed.push({ question, at: x.at });
      } else if (question >= 0) where.set(x.msg, { question, rank: i });
    });
    const last = question;
    if (last < 0) return [];
    const start = oldest(items);
    const under = (b) =>
      known(b.asked) && timed.length
        ? (timed.find((t) => t.at > b.asked)?.question ?? last)
        : Math.min(b.turn, last);
    const placed = bookmarks.map((b) => {
      const w = where.get(b.msg);
      if (w) return { b, question: w.question, rank: w.rank };
      if (asked.has(b.ask)) return { b, question: asked.get(b.ask), rank: Infinity };
      const next = successor(b, replaced, asked);
      if (next) return { b, question: asked.get(next), rank: Infinity };
      const earlier = !complete && !shown(b.msg) && !within(b, start);
      return { b, question: earlier ? EARLIER : under(b), rank: Infinity };
    });
    // Bookmarks on one listed message (the same rank) need no question order: answer order.
    placed.sort(
      (x, y) =>
        x.question - y.question ||
        x.rank - y.rank ||
        (x.rank === Infinity ? older(x.b, y.b) : 0) ||
        x.b.para - y.b.para ||
        x.b.start - y.b.start ||
        x.b.end - y.b.end ||
        x.b.time - y.b.time,
    );
    const out = [];
    for (const p of placed) {
      if (out.at(-1)?.question !== p.question) out.push({ question: p.question, bookmarks: [] });
      out.at(-1).bookmarks.push(p.b);
    }
    return out;
  }
  // Resolution (#55): whether each bookmark still points at its text. `view` is what the page
  // shows now: `paragraphs(msg)` gives a rendered answer's paragraph texts by hashed message id, as
  // `matches` takes them (undefined when that message isn't rendered), and is asked once for all of
  // an answer's bookmarks; `mounted(question)` whether that question's turn is in the DOM, and
  // `complete` whether `items` reaches back to the conversation's start.
  // A bookmark is live when its message is rendered, its paragraph exists and the paragraph's text
  // still contains the excerpt's first line (its first `line` characters; records without `line`
  // check the first `HEAD`). It is stale when the paragraph or its text no longer
  // matches, when its question is shown with another answer (regenerated), when its question (`ask`)
  // is listed with another answer, or when its message and question have left a complete
  // conversation, or have left the loaded part of an incomplete one (its question's time, `asked`,
  // is within the loaded items: an edit took them off the branch; #66), or when the tab saw an
  // edit replace them (`view.replaced`, as for `group`). Records without `asked` and outside
  // `replaced` can't tell that from earlier history. Otherwise (not rendered now) it keeps what
  // `last` remembers for it, live by default. A bookmark in the earlier, unloaded history (the `EARLIER` group) is live:
  // nothing can be known about it yet. Returns `group`'s groups with each bookmark copied with its `stale` flag,
  // plus `stale` on a group whose bookmarks are all stale; `last` is updated. Nothing is stored, so
  // a bookmark that resolves again (the original version switched back) is live again.
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  const HEAD = 40; // about one rendered line, for records stored without `line`
  // `paragraphs`: the answer's paragraph texts, an array or a function that gives the one at an index
  // (undefined past the last).
  function matches(b, paragraphs) {
    const text = typeof paragraphs === 'function' ? paragraphs : (i) => paragraphs[i];
    const own = flat(text(b.para) ?? '');
    if (!own) return false;
    const head = [...flat(b.excerpt)].slice(0, b.line ?? HEAD).join('');
    if (own.includes(head)) return true;
    // A selection that ran on into the next paragraphs: its first line starts in this one, so it
    // ends within `head.length` of this one's end, and nothing further is read.
    let run = own;
    for (let i = b.para + 1; run.length < own.length + head.length; i++) {
      const next = text(i);
      if (next === undefined) break;
      const more = flat(next);
      if (more) run += ` ${more}`;
    }
    const at = run.indexOf(head);
    return at >= 0 && at < own.length;
  }
  // Whether the bookmark's selection ran on into later paragraphs, of which its range holds only the
  // first one's part; `text` is that paragraph's. Records from before `spans` say so only by their
  // range, which goes to the paragraph's end, and their excerpt: that part, then a space, then more.
  // When the part alone filled the excerpt they can't be told from a bookmark inside one paragraph,
  // and count as one.
  const spans = (b, text) =>
    !!b.spans ||
    (b.end === text.length && flat(b.excerpt).startsWith(`${flat(text.slice(b.start))} `));
  function resolve(bookmarks, items, view, last = new Map()) {
    const listed = new Set(items.map((x) => x.msg)),
      replaced = view.replaced ?? new Map(),
      questions = new Set(items.filter((x) => x.q).map((x) => x.msg));
    const read = new Map(); // message -> its paragraphs, for all its bookmarks
    const paragraphs = (msg) => {
      if (!read.has(msg)) read.set(msg, view.paragraphs(msg));
      return read.get(msg);
    };
    const shown = (msg) => !!paragraphs(msg),
      start = oldest(items);
    // Questions listed with an answer. An answer that streamed in this tab isn't listed until a
    // reload, so a listed question without one says nothing about the bookmark.
    const answered = new Set();
    let question = -1;
    for (const x of items) x.q ? question++ : question >= 0 && answered.add(question);
    return group(bookmarks, items, { complete: view.complete, shown, replaced }).map((g) => {
      if (g.question === EARLIER) {
        const rows = g.bookmarks.map((b) => ({ ...b, stale: false }));
        return { question: EARLIER, bookmarks: rows, stale: false };
      }
      const rows = g.bookmarks.map((b) => {
        const shown = paragraphs(b.msg);
        let stale = null;
        if (shown) stale = !matches(b, shown);
        else if (!listed.has(b.msg)) {
          if (listed.has(b.ask))
            stale = answered.has(g.question) || view.mounted(g.question) ? true : null;
          else if (successor(b, replaced, questions) || view.complete || within(b, start))
            stale = true;
        } else if (view.mounted(g.question)) stale = true;
        if (stale === null) stale = last.get(b.key) ?? false;
        last.set(b.key, stale);
        return { ...b, stale };
      });
      return { question: g.question, bookmarks: rows, stale: pale(rows) };
    });
  }
  // A question's dot turns hollow only when every one of its bookmarks is stale.
  const pale = (rows) => rows.length > 0 && rows.every((b) => b.stale);
  // A selection in an answer, as a bookmark's anchor. `paras` are the answer's paragraphs as
  // rendered text; `from` and `to` are `{ para, offset }` in UTF-16 units, in document order.
  // Returns `{ para, start, end, text, last }`: the range within the first paragraph, the selected
  // text, and where the selection ends (`{ para, offset }`).
  // A selection across paragraphs is anchored to its first one, up to that paragraph's end; its text
  // keeps every selected paragraph, one per line, for the three-line excerpt.
  // Whitespace at either end is left out, so the same words are the same bookmark; a selection of
  // only whitespace anchors nothing (null).
  function anchor(paras, from, to) {
    // A boundary between the two halves of a surrogate pair (an emoji) takes the whole character.
    const low = (p, i) => /[\udc00-\udfff]/.test(paras[p][i] ?? '');
    from = { ...from, offset: from.offset - (low(from.para, from.offset) ? 1 : 0) };
    to = { ...to, offset: to.offset + (low(to.para, to.offset) ? 1 : 0) };
    const space = (p, i) => /\s/.test(paras[p][i]);
    for (;;) {
      if (from.para > to.para || (from.para === to.para && from.offset >= to.offset)) return null;
      if (from.offset >= paras[from.para].length) from = { para: from.para + 1, offset: 0 };
      else if (space(from.para, from.offset)) from.offset++;
      else break;
    }
    for (;;) {
      if (to.offset <= 0) to = { para: to.para - 1, offset: paras[to.para - 1].length };
      else if (space(to.para, to.offset - 1)) to.offset--;
      else break;
    }
    const parts = [];
    for (let p = from.para; p <= to.para; p++)
      parts.push(
        paras[p].slice(p === from.para ? from.offset : 0, p === to.para ? to.offset : undefined),
      );
    const end = from.para === to.para ? to.offset : paras[from.para].length;
    return { para: from.para, start: from.offset, end, text: parts.join('\n'), last: to };
  }
  // With nothing selected the shortcut bookmarks the first answer paragraph whose top is at or below
  // `line` (the bottom of ChatGPT's fixed header). `tops` are the paragraphs' tops in document
  // order; returns its index, or -1 when none is.
  const topParagraph = (tops, line) => tops.findIndex((top) => top >= line);
  // The rail's bookmark dot (#71), one beside each tick whose question holds bookmarks. Its
  // diameter: 4 px while ticks are 6 px apart or more, else the pitch minus 2 px, never under 2,
  // so dots on neighbouring rows don't touch.
  const dotSize = (pitch) => (pitch >= 6 ? 4 : Math.max(2, pitch - 2));
  // Px from a mark's right end to the dot's right edge, for a mark `width` px long: the dot sits
  // 4 px left of it. Earlier history's dot (#72) sits beside the rail's three dots this way.
  const TICK = 12,
    GAP = 4;
  const dotBeside = (width) => width + GAP;
  // Beside a tick: the tick is 12 px times its scale (12 at rest, 21 for the question being read,
  // up to 31 under the pointer).
  const dotRight = (scale) => dotBeside(TICK * scale);
  // 'solid', or when every bookmark under the question is stale 'hollow' (a 1 px inner ring), or
  // 'faint' (solid at 45 %) when the dot is too small for a ring.
  const dotLook = (rows, size) => (!pale(rows) ? 'solid' : size >= 4 ? 'hollow' : 'faint');
  // What the rail's hover card shows for one question's bookmarks (`rows`, already in answer
  // order). `at` places the question: `{ n, total }`, `{ back }` (1 = the latest question) while
  // earlier questions aren't loaded and the total is unknown, or `{ earlier: true }` for the
  // bookmarks in that unloaded history, on the rail's earlier-history dots. One bookmark gets the
  // single card; several get a list. `label` is what the three dots' name appends for earlier
  // history (#72); `wait` the meta line while earlier messages load for a click.
  // Question `k` from the end, 1 the latest: its name while the number of questions is unknown.
  const fromLatest = (k, zh) =>
    zh
      ? `最近第 ${k} 个问题`
      : k === 1
        ? 'latest question'
        : `${k - 1} question${k === 2 ? '' : 's'} back`;
  const sentence = (s) => s[0].toUpperCase() + s.slice(1);
  function card(rows, at, zh = false) {
    const k = rows.length,
      single = k === 1,
      earlier = !!at.earlier;
    const where = zh
      ? earlier
        ? '更早的问题'
        : at.back != null
          ? fromLatest(at.back, zh)
          : `第 ${at.n} / ${at.total} 个问题`
      : earlier
        ? single
          ? 'earlier question'
          : 'earlier questions'
        : at.back != null
          ? fromLatest(at.back, zh)
          : `question ${at.n} of ${at.total}`;
    const meta = zh
      ? single
        ? `书签 · ${where}`
        : `${where} · ${k} 个书签`
      : single
        ? `Bookmark · ${where}`
        : `${sentence(where)} · ${k} bookmarks`;
    const tag = zh ? '回答已变化' : 'answer changed';
    // One stale bookmark: the meta line says so. The footer explains where a click on a stale one lands,
    // and for earlier history what a click on the three dots themselves does.
    const stale = single && !earlier && !!rows[0].stale;
    const warn = earlier
      ? zh
        ? '点击三个点回到第一个问题，途中加载更早的内容。'
        : 'Click the dots to go to the first question. Earlier ones load on the way.'
      : stale
        ? zh
          ? `找不到这一段了。点击会跳到${at.back != null ? '这个问题' : `第 ${at.n} 个问题`}的开头。`
          : `This paragraph can't be found any more. Clicking opens ${at.back != null ? 'its question' : `question ${at.n}`} instead.`
        : rows.some((b) => b.stale)
          ? zh
            ? '已变化的书签会跳到问题开头。'
            : 'Changed ones open the question instead.'
          : null;
    return {
      single,
      meta: stale ? (zh ? `书签 · ${tag}` : `Bookmark · ${tag}`) : meta,
      rows,
      label: earlier ? `${meta}${zh ? '：' : ': '}${texts(rows, zh)}` : label(rows, zh),
      stale,
      warn,
      tag,
      wait: zh ? '正在加载更早的问题…' : 'Loading earlier questions…',
    };
  }
  // The card a tick shows when its question `q` holds bookmarks (#70): the question card's text,
  // cut at 400 characters as that card cuts it, then the bookmarks (`rows`, in answer order) with
  // `card`'s rules for one, several and a stale one. The visible meta line stays the question
  // card's own; `group` names the card, with the meta line `card` gives.
  function questionCard(q, rows, at, zh = false) {
    const c = card(rows, at, zh);
    return {
      text: q.length > 400 ? q.slice(0, 400) + '…' : q,
      single: c.single,
      rows,
      stale: c.stale,
      warn: c.warn,
      tag: c.tag,
      group: c.meta,
    };
  }
  // The bookmarks' text for an accessible name, a stale one marked so.
  const texts = (rows, zh) =>
    rows
      .map((b) =>
        !b.stale ? b.excerpt : zh ? `${b.excerpt}（回答已变化）` : `${b.excerpt} (answer changed)`,
      )
      .join(zh ? '；' : '; ');
  // How many bookmarks, and their text: appended to a tick's name.
  function label(rows, zh = false) {
    const k = rows.length,
      t = texts(rows, zh);
    if (zh) return k === 1 ? `书签：${t}` : `${k} 个书签：${t}`;
    return k === 1 ? `Bookmark: ${t}` : `${k} bookmarks: ${t}`;
  }
  // A tick's accessible name: its question's first 120 characters and, when the question holds
  // bookmarks (#70), `label` after it.
  const tickLabel = (q, rows = [], zh = false) =>
    rows.length ? `${q.slice(0, 120)} · ${label(rows, zh)}` : q.slice(0, 120);
  // The rail's three earlier-history dots' accessible name (#72): their `hint` and, when that
  // history holds bookmarks, the earlier card's `label` after it.
  const moreLabel = (hint, rows = [], zh = false) =>
    rows.length ? `${hint} · ${card(rows, { earlier: true }, zh).label}` : hint;
  const api = {
    EARLIER,
    excerpt,
    firstLine,
    key,
    clean,
    hash,
    group,
    resolve,
    matches,
    spans,
    pale,
    anchor,
    topParagraph,
    dotSize,
    dotBeside,
    dotRight,
    dotLook,
    fromLatest,
    sentence,
    card,
    questionCard,
    label,
    tickLabel,
    moreLabel,
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ButterBookmarks = api;
})(globalThis);
