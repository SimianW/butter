// Isolated world. The page reader: how Butter reads ChatGPT's answer structure (answer roots,
// message ids, turns and bookmark paragraphs), its composer and Work mode, and ChatGPT's own "Ask
// ChatGPT" selection button. Callers ask for facts; no selector leaves this file. Where two callers
// read a fact differently, each reading is its own named function here, never merged.
// test/page-reader-contract.test.mjs checks the answer structure against the hand-written pages in
// test/fixtures/page/. Loads before selection/pill.js, bookmarks/content.js and new-chat/content.js.
// Only visible, composer, workMode, nativeAsk, nativeMark, nativeBusy and nativeStyle read layout.
(() => {
  // ---- Answers, as bookmarks read them. An answer root is the element whose children are an
  // answer's blocks: the markdown root, or in ChatGPT's Dil renderer the response root nested
  // inside it behind wrapper layers (one of which can hold an empty sibling).
  const STYLE = '[data-markdown-text-style="assistant-message"]';
  const ANSWER = `:is(${STYLE}:not(:has([class*="DilResponseRoot"])), ${STYLE} [class*="DilResponseRoot"])`;
  // A paragraph (a bookmark's `para`, #51): a top-level block of an answer root (paragraph,
  // heading, code block, table, blockquote), except that each item of a top-level list is a
  // paragraph of its own. Items of a nested list belong to their top-level item.
  const KIDS = [':not(ul, ol)', ':is(ul, ol) > li'],
    PARAGRAPH = KIDS.map((k) => `${ANSWER} > ${k}`).join(', '),
    OWN = KIDS.map((k) => `:scope > ${k}`).join(', ');
  // The element that carries an answer's message id. Older chats wrap the answer in
  // [data-message-author-role="assistant"][data-message-id]; live chats (checked on 2026-11-08,
  // notes/runs/2026-11-08-bookmarks-live) have neither, and the answer's ancestor carries
  // data-chatgpt-selection-message-id instead.
  const MESSAGE =
    '[data-message-author-role="assistant"][data-message-id], [data-chatgpt-selection-message-id]';
  // A turn: ChatGPT's block of one question and its answer, keyed by the question's message id.
  const TURN = '[data-turn-key]';
  // The message box: ChatGPT's ProseMirror editor (live, 2026-11-07).
  const COMPOSER = '.ProseMirror[contenteditable="true"][role="textbox"]';

  const elementOf = (node) => (node?.nodeType === 1 ? node : node?.parentElement);
  const closest = (node, selector) => elementOf(node)?.closest(selector) || null;
  const idOf = (message) =>
    message?.getAttribute('data-message-id') ||
    message?.getAttribute('data-chatgpt-selection-message-id') ||
    null;
  // An answer root as `{ root, id }`; null while it has no message id yet.
  const answerAt = (root) => {
    const id = idOf(root.closest(MESSAGE));
    return id ? { root, id } : null;
  };

  // ---- Labels in English and Simplified Chinese, as seen on the live page (2026-11-07): ChatGPT's
  // "Ask ChatGPT" selection button, and the Work mode composer's.
  const exact = (...names) => new RegExp(`^(?:${names.join('|')})$`);
  const labels = {
    nativeAsk: exact(
      'Ask ChatGPT',
      '询问 ChatGPT',
      '询问ChatGPT',
      '问问 ChatGPT',
      '向 ChatGPT 提问',
    ),
    workComposer: exact('Work with ChatGPT', '使用 ChatGPT Work'),
  };
  const visible = (el) => {
    if (!el?.isConnected || !el.getClientRects().length) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  const label = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim();
  const composer = () => [...document.querySelectorAll(COMPOSER)].find(visible) || null;
  // Work mode, read from the visible composer: its form has data-composer-placement without
  // data-chatgpt-composer, or the composer's label is Work mode's.
  const workMode = () => {
    const editor = composer(),
      form = editor?.closest('form');
    return (
      (!!form?.hasAttribute('data-composer-placement') &&
        !form.hasAttribute('data-chatgpt-composer')) ||
      labels.workComposer.test(editor?.getAttribute('aria-label') || '')
    );
  };
  // ChatGPT's own "Ask ChatGPT" selection button, and the box that draws its toolbar, whose
  // geometry and colors Butter's pill copies: the nearest element with a background that covers
  // the button and is less than twice its height, found on the button's first ancestors or on a
  // child of one. Live on 2026-11-07 that box was an ancestor. Since 2026-12-17 it is a layer beside
  // the button row, which can hold "Ask in side chat" and "Comment" after "Ask ChatGPT". With no
  // such box, the button itself.
  // Live (2026-11-07) the button is transparent at rest and, while hovered, tints only itself with
  // no radius or shadow; that tint is not the box, so a hovered, pressed or focused button is
  // skipped and the toolbar box under it is still found.
  const busy = (el) => el.matches(':hover, :active, :focus-visible');
  const drawsOver = (el, b) => {
    const r = el.getBoundingClientRect();
    return (
      getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)' &&
      r.left <= b.left &&
      r.right >= b.right &&
      r.top <= b.top &&
      r.bottom >= b.bottom &&
      r.height < 2 * b.height
    );
  };
  // The pill looks often, and a walk of the whole page each time is slow in a long chat. So the
  // first look reads every button's label, and later ones only those a MutationObserver saw added or
  // changed; whether a button is visible is read at every look, as a stylesheet alone can change it.
  // `takeRecords` brings in what the page changed just before the look. `nativeWatch` starts the watch
  // and `nativeDone` ends it; between them it calls `changed` after any change of the page, saying
  // whether a button's label may be new, and `resized` when an "Ask ChatGPT" button's size changes,
  // which comes after a frame's layout and before its paint.
  const BUTTON = 'button, [role="button"]';
  let watch = null; // { observer, sizes, unread: buttons to read, asks: those labelled "Ask ChatGPT" }
  const noteButtons = (records) => {
    const { unread, asks } = watch;
    for (const { target, addedNodes, attributeName } of records) {
      if (attributeName && attributeName !== 'role' && attributeName !== 'aria-label') continue;
      // Its role may be gone; while it is a button, the next line has it read again.
      unread.delete(target);
      asks.delete(target);
      for (let b = closest(target, BUTTON); b; b = closest(b.parentElement, BUTTON)) unread.add(b);
      for (const el of addedNodes) {
        if (el.nodeType !== 1) continue;
        if (el.matches(BUTTON)) unread.add(el);
        for (const b of el.querySelectorAll(BUTTON)) unread.add(b);
      }
    }
  };
  const nativeWatch = (changed, resized) => {
    if (watch) return;
    const observer = new MutationObserver((records) => {
      noteButtons(records);
      changed?.(watch.unread.size > 0);
    });
    observer.observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    const sizes = new ResizeObserver(() => resized?.()),
      unread = new Set(document.querySelectorAll(BUTTON));
    watch = { observer, sizes, unread, asks: new Set() };
  };
  const nativeDone = () => {
    watch?.observer.disconnect();
    watch?.sizes.disconnect();
    watch = null;
  };
  const askButton = () => {
    if (watch) noteButtons(watch.observer.takeRecords());
    else nativeWatch();
    const { sizes, unread, asks } = watch;
    for (const b of unread)
      if (b.isConnected && labels.nativeAsk.test(label(b).replace(/^❝\s*/, ''))) {
        asks.add(b);
        sizes.observe(b);
      } else asks.delete(b);
    unread.clear();
    for (const b of asks) if (!b.isConnected) asks.delete(b);
    // The first visible one in the page's order.
    return [...asks]
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .find(visible);
  };
  const nativeAsk = () => {
    const button = askButton();
    if (!button) return null;
    const at = button.getBoundingClientRect();
    let box = button;
    find: for (let el = busy(button) ? button.parentElement : button, i = 0; el && i < 5; i++) {
      for (const c of [el, ...[...el.children].filter((k) => !k.contains(button))])
        if (drawsOver(c, at)) {
          box = c;
          break find;
        }
      el = el.parentElement;
    }
    return { button, box };
  };
  // The toolbar as nativeAsk() last gave it, in few reads: a list as text that differs once it shows,
  // goes, moves, changes its look or is hovered, pressed, focused or let go. '' while the page holds no
  // "Ask ChatGPT" button, shown or not.
  const nativeMark = (native) => {
    if (!native) return watch?.asks.size ? `${[...watch.asks].some(visible)}` : '';
    const { button, box } = native,
      { left, top, right, bottom } = box.getBoundingClientRect(),
      { visibility, backgroundColor, borderRadius, boxShadow } = getComputedStyle(box),
      look = [visibility, backgroundColor, borderRadius, boxShadow, getComputedStyle(button).color];
    return [left, top, right, bottom, busy(button), ...look].join();
  };
  // The label's text style is copied whole, so both labels render alike. Live (2026-11-07) the label
  // is the button's own text: 14px/18px, weight 400, ChatGPT's font stack, and antialiased smoothing,
  // without which macOS draws Butter's label heavier. A label in a child element is read there.
  const labelOf = (button) => {
    const walk = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); ) if (n.textContent.trim()) return n.parentElement;
    return button;
  };
  const nativeStyle = ({ button, box }) => {
    const b = getComputedStyle(box),
      t = getComputedStyle(labelOf(button));
    return {
      height: `${box.getBoundingClientRect().height}px`,
      borderRadius: b.borderRadius,
      boxShadow: b.boxShadow,
      border: b.border,
      backgroundColor: b.backgroundColor,
      color: t.color,
      font: {
        fontFamily: t.fontFamily,
        fontSize: t.fontSize,
        fontWeight: t.fontWeight,
        fontStyle: t.fontStyle,
        letterSpacing: t.letterSpacing,
        lineHeight: t.lineHeight,
        webkitFontSmoothing: t.webkitFontSmoothing,
      },
    };
  };

  globalThis.ButterPageReader = {
    // Answers. `root` (a turn or the document) and `node` may be any node, text nodes too.
    // The identified answers under `root`, in document order: `[{ root, id }]`.
    answersIn: (root) => [...root.querySelectorAll(ANSWER)].map(answerAt).filter(Boolean),
    // The identified answer `node` is in, or null.
    answerOf(node) {
      const root = closest(node, ANSWER);
      return root && answerAt(root);
    },
    // An answer root's paragraphs, in document order: their index is a bookmark's `para`.
    paragraphsOf: (answerRoot) => [...answerRoot.querySelectorAll(OWN)],
    // The paragraph `node` is in, or null.
    paragraphOf: (node) => closest(node, PARAGRAPH),
    // The paragraphs under `el`, of any answer, in document order.
    paragraphsIn: (el) => [...el.querySelectorAll(PARAGRAPH)],
    // Turns, keyed by the question's message id.
    turns: () => [...document.querySelectorAll(TURN)],
    turnByKey: (key) =>
      [...document.querySelectorAll(TURN)].find((t) => t.getAttribute('data-turn-key') === key) ??
      null,
    turnKeyOf: (node) => closest(node, TURN)?.getAttribute('data-turn-key') ?? null,
    // The visible message box, or null; whether the page is in Work mode.
    composer,
    workMode,
    // ChatGPT's selection toolbar.
    labels,
    visible,
    nativeAsk,
    nativeWatch,
    nativeDone,
    nativeMark,
    nativeBusy: ({ button }) => busy(button),
    nativeStyle,
  };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterPageReader;
})();
