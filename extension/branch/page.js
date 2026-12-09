// Isolated world. Ask in branch: ChatGPT DOM lookups, and the page adapter that run.js drives. The
// adapter aims at the job's target, the turn of the selected reply: it reaches that turn through the
// rail's Reach (ButterRail.reach, rail/reach.js) and opens More actions of that turn only.
// Selectors were checked on the live page on 2026-11-07 (notes/runs/2026-11-07-ask-in-branch-27
// and -29). Menus are matched by ButterBranch.pick: structure (roles, icons) first, then English or
// Simplified Chinese labels. The "Branch in new chat" item has no test id or icon, so it is
// matched by its exact label and never by menu position (its sibling is "Branch into Work mode").
(() => {
  const B = ButterBranch,
    // Replies, turns and ChatGPT's "Ask ChatGPT" selection button: page/reader.js.
    R = ButterPageReader,
    { visible } = R;
  const COMPOSER =
    '#prompt-textarea[contenteditable="true"], .ProseMirror[contenteditable="true"][role="textbox"]';
  // Live: English "Send", Chinese "发送", no test id; the composer form's submit button.
  const SEND = [
    '[data-testid="send-button"]',
    ...['Send prompt', 'Send', 'Send message', '发送', '发送提示', '发送消息'].map(
      (name) => `button[aria-label="${name}"]`,
    ),
  ].join(', ');

  const label = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim();
  // What ButterBranch.pick needs to know about a button or menu item.
  const describe = (el) => ({
    el,
    popup: el.getAttribute('aria-haspopup') === 'menu',
    icons: [...el.querySelectorAll('use')].map((u) => u.getAttribute('href') || ''),
    label: label(el),
    testid: el.dataset.testid,
  });
  const scroller = () => [...document.querySelectorAll('.thread-scroll-container')].find(visible);
  const composer = () => [...document.querySelectorAll(COMPOSER)].find(visible) || null;
  // The rounded box around the composer, for placing the line above it.
  const composerBox = () => {
    for (let el = composer(); el && el !== document.body; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (parseFloat(s.borderTopLeftRadius) >= 16 && s.backgroundColor !== 'rgba(0, 0, 0, 0)')
        return el.getBoundingClientRect();
    }
    return composer()?.getBoundingClientRect() || null;
  };
  // The row the line takes over: ChatGPT's own text within `band` px above the composer box
  // `rect`, such as its "ChatGPT can make mistakes" disclaimer, whose box ends on the composer's
  // top edge (live, 2026-11-07). Found by hit-testing the band, so it needs no selector; the
  // conversation's text scrolling behind doesn't count. Of several, the one nearest the composer.
  // Returns its box, its type, and the page background behind it (the first ancestor with an
  // opaque background-color; null when none, so the line keeps its own), or null when none.
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const opaque = (color) => {
    const inner = /\(([^)]*)\)/.exec(color)?.[1];
    if (!inner) return false; // "transparent"
    let alpha = inner.includes('/') ? inner.split('/')[1] : null;
    if (alpha === null && /^rgba?\(/.test(color)) alpha = inner.split(',')[3] ?? null;
    if (alpha === null) return true;
    alpha = alpha.trim();
    return (alpha.endsWith('%') ? parseFloat(alpha) / 100 : parseFloat(alpha)) >= 1;
  };
  const disclaimerRow = (rect, band) => {
    let found = null;
    for (let y = rect.top - 1; y > rect.top - band; y -= 5)
      for (let i = 0; i < 5; i++)
        for (const el of document.elementsFromPoint(rect.left + 4 + ((rect.width - 8) * i) / 4, y))
          if (
            ownText(el) &&
            !R.looseTurnOf(el) &&
            (!found || el.getBoundingClientRect().bottom > found.getBoundingClientRect().bottom)
          )
            found = el;
    if (!found) return null;
    let background = null;
    for (let el = found; el && !background; el = el.parentElement) {
      const color = getComputedStyle(el).backgroundColor;
      if (opaque(color)) background = color;
    }
    const { left, top, width, height } = found.getBoundingClientRect();
    const s = getComputedStyle(found);
    return { left, top, width, height, background, fontSize: s.fontSize, lineHeight: s.lineHeight };
  };
  // Formulas, for ButterBranch.quoteOf. ChatGPT renders them with KaTeX (live, 2026-11-07):
  // .katex inline, .katex-display > .katex for display math, each keeping its LaTeX source in
  // annotation[encoding="application/x-tex"]; the wrapper's data-math-source holds it too.
  const FORMULA = '.katex';
  // A citation tag: the source pill after a sentence, inside a user-select: none wrapper, holding
  // an icon <svg>, a favicon <img> and the truncated source name (live, 2026-11-11:
  // test/fixtures/page/live-snapshot.html), and a "+N" count when it cites more than one source.
  // It is not the reply's text: the quote leaves it out, and its images don't exclude a selection.
  const CITATION = '[data-testid="chatgpt-citation"]';
  // A selection may not start or end in these, nor touch NON_TEXT, outside a formula or citation.
  const EXCLUDED = 'textarea, input, [contenteditable="true"], math, img, svg',
    NON_TEXT = 'math, img, video, canvas, iframe';
  const quoteDom = {
    formula(el) {
      const display = el.matches('.katex-display');
      if (!display && !(el.matches('.katex') && !el.parentElement?.closest('.katex-display')))
        return null;
      const tex =
        el.querySelector('annotation[encoding="application/x-tex"]')?.textContent ??
        el.closest('[data-math-source]')?.getAttribute('data-math-source') ??
        null;
      return { tex, display };
    },
    layout(el) {
      if (el.closest(CITATION)) return 'hidden';
      const { display } = getComputedStyle(el);
      if (display === 'none') return 'hidden';
      if (display === 'table-cell') return 'cell';
      if (/^(inline|contents|ruby)/.test(display)) return 'inline';
      return /^(P|H[1-6]|UL|OL|PRE|BLOCKQUOTE|TABLE|HR)$/.test(el.tagName) ? 'paragraph' : 'line';
    },
    pre: (el) => /^pre/.test(getComputedStyle(el).whiteSpace),
  };

  const streaming = () =>
    !!(scroller() || document).querySelector('[data-talvt-turn-state="in_progress"]') ||
    [...document.querySelectorAll('[data-testid="stop-button"]')].some(visible);

  // More actions of one reply: a button of the reply's own turn, outside the reply text, never
  // a button of a later turn (a user turn under this one has none).
  const moreOf = (reply) => {
    const turn = R.looseTurnOf(reply);
    for (let scope = reply; scope; scope = scope.parentElement) {
      const candidates = [...scope.querySelectorAll('button')].filter(
        (el) => visible(el) && R.replyOf(el) === null && (!turn || R.looseTurnOf(el) === turn),
      );
      const more = B.pick(candidates.map(describe), 'more')?.el;
      if (more) return more;
      if (!turn || scope === turn) break;
    }
    return null;
  };

  // Whether the page is in Work mode (ButterBranch.isWorkMode), read from the visible composer and
  // ChatGPT's selection toolbar. The new chat shortcut (new-chat/content.js) reads it here too.
  const work = () => {
    const editor = composer(),
      form = editor?.closest('form');
    return B.isWorkMode({
      composer: form && {
        placement: form.hasAttribute('data-composer-placement'),
        chat: form.hasAttribute('data-chatgpt-composer'),
      },
      label: editor?.getAttribute('aria-label'),
      sideChat: !!R.nativeAsk()?.sideChat,
    });
  };
  // What decides whether ChatGPT can branch here (ButterBranch.hiddenReason). Evidence for each
  // signal is in notes/runs/2026-11-07-ask-in-branch-29/report.md.
  const facts = () => {
    const replies = R.replies().filter(visible);
    const branchAction = replies.some((r) => moreOf(r)) ? true : streaming() ? null : false;
    return {
      temporary:
        B.temporaryUrl(location.href) ||
        // The Temporary Chat switch while it's on.
        [...document.querySelectorAll('use[href*="chat-bubble-checkmark-dashed"]')].some(visible),
      work: work(),
      branchAction,
    };
  };

  // The Ask in branch cell's rule, read at the moment it is asked (the cell's wants(), or the
  // shortcut's press): the page selection as `{ range, quote, identity, target }` when it lies in
  // one reply and is quotable on a page where ChatGPT can branch (ButterBranch.qualifies), else
  // null. target: the turn key of the turn that holds the reply, which the new tab branches from;
  // a reply in no keyed turn does not qualify. answer: the selected answer's message id, or
  // undefined when it has none yet.
  const elementOf = (node) => (node?.nodeType === 1 ? node : node?.parentElement);
  const selection = () => {
    const s = document.getSelection();
    if (!s || s.rangeCount !== 1 || s.isCollapsed) return null;
    const range = s.getRangeAt(0);
    const start = R.replyOf(range.startContainer),
      end = R.replyOf(range.endContainer);
    // Formulas are fine (quoted as LaTeX), and so are citation tags (left out of the quote);
    // editable controls, images and other non-text regions are not.
    const selectable = (el) => !!el.closest(`${FORMULA}, ${CITATION}`);
    const inside = (node, selector) => {
      const el = elementOf(node)?.closest(selector);
      return !!el && !selectable(el);
    };
    const touching = (selector) =>
      !!start && [...start.querySelectorAll(selector)].some((el) => range.intersectsNode(el));
    const excluded =
      inside(range.startContainer, EXCLUDED) ||
      inside(range.endContainer, EXCLUDED) ||
      (!!start &&
        [...start.querySelectorAll(NON_TEXT)].some(
          (el) => !selectable(el) && range.intersectsNode(el),
        ));
    const identity = B.identity(location.href),
      // Chrome's own text skips a citation tag's label but puts a line break in its place.
      text =
        touching(FORMULA) || touching(CITATION) ? B.quoteOf(range, quoteDom) || '' : s.toString();
    const target = start && R.turnKeyOf(start),
      answer = R.answerOf(range.startContainer)?.id;
    if (!B.validTarget(target)) return null;
    if (!B.qualifies({ text, start, end, identity, excluded, page: facts() })) return null;
    return { range: range.cloneRange(), quote: text.trim(), identity, target, answer };
  };

  // Brings the end of turn `turn` (its action row) into view in scroller `box`: the last turn by
  // scrolling to the chat's end, as before the target; an earlier one by putting its end in the
  // middle of the scroller, clear of the composer, with the leave gesture first so ChatGPT stops
  // following the end. Leaves a turn whose end already shows alone.
  const END_CLEAR = 200; // px above the scroller's bottom the composer may cover
  const lastTurnIn = (box) =>
    R.turns()
      .filter((t) => box.contains(t))
      .at(-1);
  const endInView = (box, turn) => {
    if (!box) return;
    if (lastTurnIn(box) === turn) {
      box.scrollTop = box.scrollHeight;
      return;
    }
    const b = box.getBoundingClientRect(),
      end = turn.getBoundingClientRect().bottom;
    if (end >= b.top + 40 && end <= b.bottom - END_CLEAR) return;
    const top = Math.max(0, box.scrollTop + end - (b.top + box.clientHeight / 2));
    ButterLeaveGesture.leave(box, top);
    box.scrollTop = top;
  };

  // A turn's visible replies, in order; More actions of the last opens, and it belongs to the turn.
  const shownReplies = (turn) => R.replies(turn).filter(visible);
  // A reply's answer id: the answer it is in, or, as in ChatGPT's Dil renderer, the one it holds
  // (the answer root sits inside the markdown root there).
  const answerIdOf = (reply) => (R.answerOf(reply) ?? R.answersIn(reply)[0])?.id ?? null;

  // The page adapter for run.js. One per run.
  function adapter() {
    let reach = null, // the reach in progress (ButterRail.reach): { step(), progress }
      turn = null, // the target's turn element as last seen, and since when
      turnSince = 0;
    // One step of the reach: the target's mounted turn element, 'pending' or 'missing'.
    const step = () => reach?.step() ?? 'pending';
    const menuItems = () => [...document.querySelectorAll('[role="menuitem"]')].filter(visible);
    const conversationOf = (el) =>
      el.closest('[data-chatgpt-selection-conversation-id]')?.dataset
        .chatgptSelectionConversationId;
    return {
      identity: () => B.identity(location.href),
      isLoaded: () => !!composer() && R.replies().some(visible),
      isStreaming: streaming,
      // The branch's own conversation has rendered: composer, a reply, and (where ChatGPT marks
      // message wrappers with their conversation) wrappers that belong to this identity.
      isRendered(id) {
        if (!composer()) return false;
        const replies = R.replies().filter(visible);
        if (!replies.length) return false;
        const owners = replies.map(conversationOf).filter(Boolean);
        return !owners.length || owners.includes(id);
      },
      // Reach (rail/reach.js): `reach(target)` starts bringing the target's turn into the page,
      // quietly; `reachTarget()` advances it one step: 'mounted', 'pending' or 'missing' (not in
      // the chat, with no earlier history left); `reachProgress()` counts what moved it on.
      reach(target) {
        reach = ButterRail.reach(target);
        turn = null;
      },
      reachTarget() {
        const found = step();
        return typeof found === 'string' ? found : 'mounted';
      },
      reachProgress: () => reach?.progress ?? 0,
      // The answer ids of the target turn's visible replies (none while none can be read); null
      // while the turn is not mounted.
      shownAnswers() {
        const found = step();
        return typeof found === 'string'
          ? null
          : shownReplies(found).map(answerIdOf).filter(Boolean);
      },
      // More actions of the target reply: once its turn is mounted, brings the turn's end into
      // view and waits until the turn element has stayed the same for 400 ms. Only a button of
      // that turn, never one of another turn; with `answer`, only while that answer is one of the
      // turn's visible replies.
      targetMenu(answer) {
        const found = step();
        if (typeof found === 'string') return null;
        endInView(scroller(), found);
        if (found !== turn) {
          turn = found;
          turnSince = performance.now();
          return null;
        }
        if (performance.now() - turnSince < 400) return null;
        const shown = shownReplies(found),
          last = shown.at(-1);
        if (!last || (answer !== undefined && !shown.some((r) => answerIdOf(r) === answer)))
          return null;
        const more = moreOf(last);
        return more && found.contains(more) ? more : null;
      },
      isVisible: () => document.visibilityState === 'visible',
      branchItem: () => B.pick(menuItems().map(describe), 'branch')?.el || null,
      newChatItem: () => B.pick(menuItems().map(describe), 'newchat')?.el || null,
      press(el) {
        if (el.getAttribute('role') === 'menuitem') {
          el.click();
          return;
        }
        // Radix opens the top-level dropdown on pointerdown, not on an untrusted click.
        el.focus({ preventScroll: true });
        const init = { bubbles: true, cancelable: true, pointerType: 'mouse', button: 0 };
        el.dispatchEvent(new PointerEvent('pointerdown', { ...init, buttons: 1 }));
        el.dispatchEvent(new PointerEvent('pointerup', init));
      },
      dismissMenus() {
        for (let i = 0; i < 2 && document.querySelector('[role="menu"]'); i++)
          (document.activeElement || document.body).dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
          );
      },
      composerText() {
        const el = composer();
        return el ? el.innerText.replace(/ /g, ' ').trim() : null;
      },
      fill(text) {
        const el = composer();
        if (!el) return false;
        el.focus({ preventScroll: true });
        return document.execCommand('insertText', false, text);
      },
      sendButton() {
        const el = composer();
        const form = el?.closest('form');
        const usable = (b) =>
          visible(b) && !b.disabled && b.getAttribute('aria-disabled') !== 'true';
        return (
          [...(form || document).querySelectorAll(SEND)].find(usable) ||
          // Structural fallback: the composer form's submit button (labels vary by language).
          [...(form?.querySelectorAll('button[type="submit"]') || [])].find(usable) ||
          null
        );
      },
      send(button) {
        button.click();
        return true;
      },
    };
  }

  globalThis.ButterBranchPage = {
    adapter,
    composer,
    composerBox,
    disclaimerRow,
    work,
    facts,
    quoteDom,
    FORMULA,
    CITATION,
    EXCLUDED,
    NON_TEXT,
    selection,
  };
})();
