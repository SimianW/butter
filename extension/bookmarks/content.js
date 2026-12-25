// Isolated world. Bookmarks on the page: the Bookmark cell of the selection pill (selection/pill.js),
// the shortcut, what the marker (bookmarks/marker.js) draws, where a jump lands, and the page facts and
// user intent the bookmark session (bookmarks/session.js) works from: it owns the store client
// (bookmarks/client.js), the marks the history rail (rail/rail.js) and the marker draw, and the
// notification on every save and remove (bookmarks/notice.js). The rules live in bookmarks/model.js.
(() => {
  const B = ButterBookmarks,
    // Answer roots, message ids, turns and an answer's paragraphs (its top-level blocks, each item
    // of a top-level list on its own, #51): page/reader.js.
    R = ButterPageReader,
    K = ButterCommandKeys; // the Bookmark command's key and its relay: commands/keys.js
  // A paragraph's text and what a bookmark covers of it: bookmarks/paragraph.js.
  const { textNodes, textOf, measure, offsetOf, fillOf } = ButterParagraph;
  const HEADER = 52; // ChatGPT's fixed header overlaps the top of the chat's scroller (rail/model.js)
  const strings = (zh) => (zh ? { sel: '为选中内容加书签' } : { sel: 'Bookmark selection' });
  const zh = () => document.documentElement?.getAttribute('data-butter-lang') === 'zh';
  let TXT = strings(zh());
  // Off with the rail or Bookmarks switched off, or Butter paused (which lists every key).
  const bookmarksOff = () =>
    /(^| )(rail|bookmark)( |$)/.test(document.documentElement?.getAttribute('data-butter-off'));
  const convOfPath = () => /\/c\/([0-9a-f-]{36})/.exec(location.pathname)?.[1] ?? null;

  // ---- The session, over the store client, the page reader and the DOM below. Ids are hashed
  // (SHA-256 hex).
  const sha256 = (s) =>
    crypto.subtle
      .digest('SHA-256', new TextEncoder().encode(s))
      .then((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''));
  const session = ButterBookmarkSession({
    store: ButterBookmarkStore.send,
    hash: sha256,
    page: {
      answers: () =>
        R.answersIn(document).map(({ root, id }) => ({
          id,
          paragraphs: () => (root.isConnected ? paragraphs(root) : undefined),
        })),
      // One look at the mounted turns for all the questions asked; a turn's answers are looked for
      // when its question is first asked about. Of two turns with one key the first counts.
      answered() {
        const turns = new Map(
            R.turns()
              .reverse()
              .map((turn) => [R.turnKeyOf(turn), turn]),
          ),
          known = new Map();
        return (ask) => {
          if (!turns.has(ask)) return false;
          if (!known.has(ask)) known.set(ask, R.answersIn(turns.get(ask)).length > 0);
          return known.get(ask);
        };
      },
      locate,
      landed: (b) => ButterBookmarkMarker.flash(b.key),
      marker(turn, raw, b, seen) {
        const block = blockIn(turn, raw, b, seen);
        return block && (spans(block, b) ? { dot: block } : fillOf(block, b));
      },
    },
    off: bookmarksOff,
    requestAccount: () => document.dispatchEvent(new CustomEvent('butter-account-request')),
    publish(conv, marks) {
      globalThis.ButterRail?.setMarks(conv, marks);
      ButterBookmarkMarker.show(marks.groups);
    },
    outcome: (kind, b, undo) => globalThis.ButterBookmarkNotice?.[kind](b, undo),
  });
  // The account hash from history/conversation-main.js.
  document.addEventListener('butter-account', (e) => {
    if (session.setAccount(e.detail)) pill();
  });
  document.dispatchEvent(new CustomEvent('butter-account-request'));

  // Staleness follows the page between renders: a regenerated answer or a switched version shows
  // after a click on the page, and the rail is checked again as the pointer or focus reaches it.
  document.addEventListener('click', () => session.recheck(), { capture: true, passive: true });
  const toRail = (e) => {
    if (e.target?.localName === 'chatgpt-butter-nav' && e.relatedTarget !== e.target)
      session.check();
  };
  document.addEventListener('pointerover', toRail, { capture: true, passive: true });
  document.addEventListener('focusin', toRail, { capture: true });
  // Called by the rail whenever it renders a conversation's questions.
  // `complete`: `items` reach back to the conversation's start (no earlier page left to load).
  // `revision`: the rail's revision of `items`, published back with their marks.
  globalThis.ButterBookmarkPage = {
    sync(conv, items, complete = false, revision = null) {
      session.view(conv, items, complete, revision);
      ButterBookmarkMarker.redraw();
    },
    // Called by the rail as ChatGPT mounts a turn in the visible chat.
    mounted: (turn) => ButterBookmarkMarker.mounted(turn),
  };

  // A rendered answer's paragraph texts by index (undefined past the last), each read from the page
  // when first asked for: a long answer has hundreds, and its bookmarks need a few.
  const paragraphs = (answer) => {
    const blocks = R.paragraphsOf(answer),
      texts = [];
    return (i) => (texts[i] ??= blocks[i] && textOf(blocks[i]));
  };
  // The reader's selection inside one answer, as a bookmark's range: anchored to its first
  // paragraph, ending at that answer's last selected paragraph. `blocks` are the paragraphs it
  // touches. Null when nothing is selected or the selection holds no answer text. With `full` false
  // only whether there is such a range: its first lines aren't measured.
  const selection = (full = true) => {
    const s = getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return null;
    const r = s.getRangeAt(0),
      common = r.commonAncestorContainer,
      el = common.nodeType === Node.ELEMENT_NODE ? common : common.parentElement;
    if (!el) return null;
    const inside = R.paragraphOf(el);
    let blocks = inside ? [inside] : R.paragraphsIn(el).filter((b) => r.intersectsNode(b));
    const home = R.answerOf(blocks[0])?.root;
    blocks = blocks.filter((b) => home && R.answerOf(b)?.root === home);
    if (!blocks.length) return null;
    const siblings = R.paragraphsOf(home),
      first = blocks[0],
      last = blocks.at(-1),
      paras = [];
    for (const b of blocks) paras[siblings.indexOf(b)] = textOf(b);
    const from = siblings.indexOf(first),
      to = siblings.indexOf(last);
    const a = B.anchor(
      paras,
      {
        para: from,
        offset: first.contains(r.startContainer)
          ? offsetOf(first, r.startContainer, r.startOffset)
          : 0,
      },
      {
        para: to,
        offset: last.contains(r.endContainer)
          ? offsetOf(last, r.endContainer, r.endOffset)
          : paras[to].length,
      },
    );
    if (!a) return null;
    if (!full) return { block: siblings[a.para], blocks };
    const parts = [];
    for (let p = a.para; p <= a.last.para; p++)
      parts.push({
        block: siblings[p],
        from: p === a.para ? a.start : 0,
        to: p === a.last.para ? a.last.offset : paras[p].length,
      });
    const ends = measure(parts);
    return {
      block: siblings[a.para],
      blocks,
      start: a.start,
      end: a.end,
      excerpt: B.excerpt(a.text, ends),
      line: B.firstLine(a.text, ends),
      spans: a.last.para > a.para,
    };
  };
  // The chat's scroller: the nearest ancestor of `el` that scrolls.
  const scrollerOf = (el) => {
    let s = el.parentElement;
    while (
      s &&
      !(s.scrollHeight > s.clientHeight && /auto|scroll/.test(getComputedStyle(s).overflowY))
    )
      s = s.parentElement;
    return s;
  };
  // With nothing selected: the first answer paragraph whose top is at or below ChatGPT's header.
  // Only the turns showing below the header are read, and only their answers' blocks measured.
  const topBlock = () => {
    const turns = R.turns(),
      boxes = turns.map((t) => t.getBoundingClientRect()),
      seen = boxes.findIndex((b) => b.height && b.bottom > HEADER);
    if (seen < 0) return null;
    const box = scrollerOf(turns[seen])?.getBoundingClientRect(),
      line = Math.max(0, box?.top ?? 0) + HEADER,
      bottom = box?.bottom ?? innerHeight;
    const blocks = turns
      .filter((t, i) => boxes[i].height && boxes[i].bottom > line && boxes[i].top < bottom)
      .flatMap((t) => R.answersIn(t).flatMap((a) => R.paragraphsOf(a.root)));
    const tops = blocks.map((b) => b.getBoundingClientRect().top);
    return blocks[B.topParagraph(tops, line)] ?? null;
  };
  // A bookmark's paragraph in its question's turn, given its answer's raw id (the session keeps
  // them); null when it is stale now: its answer, paragraph or text no longer there. `seen` keeps
  // the turn's answers as read, by raw id, for a caller with several bookmarks.
  const blockIn = (turn, raw, b, seen = new Map()) => {
    if (!seen.has(raw)) {
      const root = raw && R.answersIn(turn).find((a) => a.id === raw)?.root,
        blocks = root ? R.paragraphsOf(root) : [];
      seen.set(raw, { blocks, texts: blocks.map(textOf) });
    }
    const { blocks, texts } = seen.get(raw),
      block = blocks[b.para];
    return block && B.matches(b, texts) ? block : null;
  };
  // Whether bookmark `b`, in paragraph `block`, runs on into later ones.
  const spans = (block, b) => B.spans(b, textOf(block));
  // Where a bookmark's text is, in px below the top of its question's turn; null (the rail lands at
  // the question's start) when it is stale now. One that spans several paragraphs is at its first
  // one's top, where its only sign, the margin dot, is: a landing puts what is above under the header.
  function locate(turn, raw, b) {
    const block = blockIn(turn, raw, b);
    if (!block) return null;
    let top = block.getBoundingClientRect().top;
    if (b.start > 0 && !spans(block, b)) {
      const at = textNodes(block).findLast((x) => x.start <= b.start);
      if (at && b.start - at.start < at.n.data.length) {
        const r = document.createRange();
        r.setStart(at.n, b.start - at.start);
        r.setEnd(at.n, b.start - at.start + 1);
        top = r.getClientRects()[0]?.top ?? top;
      }
    }
    return top - turn.getBoundingClientRect().top;
  }

  // Bookmark a paragraph: the whole of it, or `range` (`selection`'s) from it.
  // Every save, by the Bookmark cell or the shortcut, comes through here; the session stores it and
  // shows the notification.
  function create(block, range = null) {
    const answer = R.answerOf(block),
      id = answer?.id,
      ask = R.turnKeyOf(block), // the question's message id
      conv = convOfPath();
    if (!id || !ask || !conv || !session.signedIn) return;
    const text = textOf(block),
      ends = range ? null : measure([{ block, from: 0, to: text.length }]);
    session.create({
      id,
      ask,
      conv,
      para: R.paragraphsOf(answer.root).indexOf(block),
      start: range ? range.start : 0,
      end: range ? range.end : text.length,
      excerpt: range ? range.excerpt : B.excerpt(text, ends),
      line: range ? range.line : B.firstLine(text, ends),
      spans: range?.spans,
    });
  }
  // ---- The Bookmark cell of the selection pill (selection/pill.js): shown for a selection the
  // shortcut would bookmark (inside one answer) while bookmarks are on, Butter enabled and the tab
  // shows a conversation. It saves that range, clears the selection and the pill. Its label shows the key Chrome reports for the command.
  const ICON =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 2.5h8a.5.5 0 0 1 .5.5v10.6a.3.3 0 0 1-.48.24L8 10.9l-4.02 2.94a.3.3 0 0 1-.48-.24V3a.5.5 0 0 1 .5-.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function pill() {
    globalThis.ButterPill?.update();
  }
  ButterPill.register({
    id: 'bookmark',
    feature: ['rail', 'bookmark'],
    icon: ICON,
    label: () => TXT.sel,
    keys: () => K.keyHint(K.key('bookmark')),
    shortcut: () => K.ariaKeys(K.key('bookmark')),
    wants() {
      if (!session.signedIn || !convOfPath() || !selection(false)) return false;
      K.read('bookmark', pill); // read each time the cell shows
      return true;
    },
    activate() {
      const range = bookmarksOff() ? null : selection();
      if (range) create(range.block, range);
      getSelection()?.removeAllRanges();
      ButterPill.hide();
    },
  });
  document.addEventListener('butter-settings', () => {
    TXT = strings(zh());
    session.refresh(); // reads the conversation once bookmarks are on, or clears its marks when off
  });
  ButterBookmarkStore.cleared(() => session.cleared()); // the popup's Clear: dots and rows go

  // ---- The bookmark shortcut (the `bookmark` command, relayed by commands/worker.js): the selection
  // inside one answer, or with nothing selected the paragraph at the top; elsewhere, nothing.
  K.on('bookmark', () => {
    if (bookmarksOff() || !session.signedIn || !convOfPath()) return;
    const s = getSelection();
    if (s && !s.isCollapsed) {
      const range = selection();
      if (range) create(range.block, range);
      return;
    }
    const block = topBlock();
    if (block) create(block);
  });
})();
