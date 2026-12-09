// Ask in branch: pure rules shared by the content scripts, the worker and node --test.
// No browser APIs here.
(() => {
  const formatMessage = (quote, question) =>
    `${String(quote)
      .trim()
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n')}\n\n${String(question).trim()}`;

  // Whether the composer still holds `text`. ChatGPT's composer reads back each line break
  // between its paragraphs as a blank line (live, 2026-11-08), so blank lines don't count.
  const lines = (s) =>
    String(s)
      .trim()
      .replace(/\n\s*\n/g, '\n');
  const sameDraft = (draft, text) => lines(draft) === lines(text);

  const text = (s) => typeof s === 'string' && !!s.trim();

  // Conversation identity: a saved `/c/<uuid>` or an unsaved native branch
  // `/c/local-chatgpt:<uuid>` (URL-encoded in the route). Anything else is unreadable (null).
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const validIdentity = (id) =>
    typeof id === 'string' && UUID.test(id.replace(/^local-chatgpt:/, ''));
  const identity = (url) => {
    try {
      const parsed = new URL(url);
      if (parsed.origin !== 'https://chatgpt.com') return null;
      const segment = /\/c\/([^/]+)\/?$/.exec(parsed.pathname)?.[1];
      const id = decodeURIComponent(segment || '').toLowerCase();
      return validIdentity(id) ? id : null;
    } catch {
      return null;
    }
  };
  const saved = (id) => validIdentity(id) && !id.startsWith('local-chatgpt:');
  const isBranch = (current, original) =>
    validIdentity(current) && validIdentity(original) && current !== original;

  // ChatGPT's labels, English and Simplified Chinese, as seen on the live page (2026-11-07).
  // Structural cues (roles, icons, attributes) are tried first; labels are the fallback.
  const exact = (...names) => new RegExp(`^(?:${names.join('|')})$`);
  // ChatGPT's own selection toolbar ("Ask ChatGPT", "Ask in side chat") is read in page/reader.js.
  const labels = {
    workComposer: exact('Work with ChatGPT', '使用 ChatGPT Work'),
    more: exact('More actions', '更多操作'),
    branch: exact('Branch conversation', '创建对话分支'),
    newChat: exact('Branch in new chat', '在新聊天中创建分支'),
  };

  // Menus and buttons as page.js describes them: { popup, icons: [href], label, testid }.
  // Each role names its structural match and its label fallback. "Branch in new chat" has no icon
  // or test id, so only its exact label (on a leaf item) identifies it, never its position: its
  // sibling is "Branch into Work mode".
  const hasIcon = (it, name) => (it.icons || []).some((href) => String(href).includes(name));
  const ROLES = {
    more: {
      shape: (it) => it.testid === 'message-more-button' || hasIcon(it, 'icon-ellipsis-horizontal'),
      label: (it) => labels.more.test(it.label),
    },
    branch: {
      shape: (it) => it.popup && hasIcon(it, 'icon-branch'),
      label: (it) => it.popup && labels.branch.test(it.label),
    },
    newchat: { shape: () => false, label: (it) => !it.popup && labels.newChat.test(it.label) },
  };
  const pick = (items, role) => {
    const r = ROLES[role];
    return items.find(r.shape) || items.find(r.label) || null;
  };

  // Work/Codex mode, from page.js facts: composer = { placement, chat } (the composer form's
  // data-composer-placement and data-chatgpt-composer attributes), label = the composer's
  // aria-label, sideChat = ChatGPT's selection toolbar offers "Ask in side chat".
  const isWorkMode = ({ composer, label, sideChat } = {}) =>
    !!(composer?.placement && !composer.chat) ||
    labels.workComposer.test(label || '') ||
    !!sideChat;

  const temporaryUrl = (url) => {
    try {
      return new URL(url).searchParams.get('temporary-chat') === 'true';
    } catch {
      return false;
    }
  };

  // Why the button stays hidden on this page, or null. Only saved Chat-mode conversations where
  // ChatGPT offers a branch action qualify. branchAction null means unknown (e.g. the only reply
  // is still streaming and has no actions yet), which doesn't hide the button.
  const hiddenReason = ({ identity: id, temporary, work, branchAction } = {}) => {
    if (temporary) return 'temporary';
    if (!saved(id)) return 'unsaved';
    if (work) return 'work';
    if (branchAction === false) return 'no-branch-action';
    return null;
  };

  // A selection the button may act on: text inside one assistant reply (not an editable or a
  // formula), on a page where ChatGPT can make a branch (page = facts from page.js).
  const qualifies = ({ text: selected, start, end, identity: id, excluded, page } = {}) =>
    text(selected) &&
    !!start &&
    start === end &&
    !excluded &&
    !!page &&
    hiddenReason({ ...page, identity: id }) === null;

  // What a press of the `branch` command does (#126), from four facts about this tab: off (Ask in
  // branch switched off or Butter paused), overlay (the new tab's overlay is up), boxOpen (the
  // question box is open) and qualifies (the selection passes the cell's rule, read at the press).
  // 'open' the question box, 'focus' its input, or 'nothing', which is silent.
  const shortcutAction = ({ off, overlay, boxOpen, qualifies: ok } = {}) => {
    if (off || overlay) return 'nothing';
    if (boxOpen) return 'focus';
    return ok ? 'open' : 'nothing';
  };

  // The quote for a selection that touches formulas: the selected text, with every formula it
  // touches, even partly, written whole as its LaTeX source: `$…$` inline, `$$…$$` on its own line
  // for display math. Paragraphs are separated by a blank line, other blocks by a line break.
  // range: { startContainer, startOffset, endContainer, endOffset }, as a DOM Range. dom describes
  // the page's nodes, so this runs on any tree with nodeType, nodeName, data, childNodes and
  // parentNode:
  //   formula(el) → { tex, display } for a formula's element, else null;
  //   layout(el) → 'inline', 'line', 'paragraph', 'cell' or 'hidden' (left out of the quote);
  //   pre(el) → true when whitespace inside it is kept.
  // Returns null when a touched formula has no LaTeX source.
  const quoteOf = (range, dom) => {
    const isFormula = (n) => n.nodeType === 1 && !!dom.formula(n);
    // The outermost formula holding node, or null.
    const formulaOf = (node) => {
      let found = null;
      for (let n = node; n; n = n.parentNode) if (isFormula(n)) found = n;
      return found;
    };
    const ancestors = new Set();
    for (let n = range.startContainer; n; n = n.parentNode) ancestors.add(n);
    let root = range.endContainer;
    while (root && !ancestors.has(root)) root = root.parentNode;
    if (!root) return null;
    const outer = formulaOf(root);
    if (outer) root = outer.parentNode || outer;
    let pre = false;
    for (let n = root; n; n = n.parentNode)
      if (n.nodeType === 1) {
        if (dom.layout(n) === 'hidden') return ''; // all of it is inside a hidden element
        if (dom.pre(n)) pre = true;
      }

    // The subtree in document order: text, formulas, and line gaps where blocks start and end.
    const items = [],
      startOf = new Map(),
      endOf = new Map();
    const walk = (node, keep) => {
      startOf.set(node, items.length);
      if (node.nodeType === 3) items.push({ text: node.data, pre: keep });
      else if (node.nodeType === 1) {
        const formula = node !== root && dom.formula(node);
        if (formula) items.push({ formula });
        else if (node.nodeName === 'BR') items.push({ text: '\n', pre: true });
        else {
          const layout = dom.layout(node);
          if (layout !== 'hidden') {
            const gap = { paragraph: 2, line: 1 }[layout] || 0;
            const inner = keep || dom.pre(node);
            if (gap) items.push({ gap });
            for (const child of node.childNodes) walk(child, inner);
            if (gap) items.push({ gap });
            else if (layout === 'cell') items.push({ text: ' ', pre: false });
          }
        }
      }
      endOf.set(node, items.length);
    };
    walk(root, pre);

    // A boundary inside a formula moves out to take the whole formula; one inside a hidden
    // element (never walked) moves out to that element's place.
    const point = (container, offset, end) => {
      const formula = formulaOf(container);
      if (formula) return { i: startOf.get(formula), off: end ? Infinity : 0 };
      let walked = container;
      while (!startOf.has(walked)) walked = walked.parentNode;
      if (walked !== container) return { i: startOf.get(walked), off: 0 };
      if (container.nodeType === 3) return { i: startOf.get(container), off: offset };
      const child = container.childNodes[offset];
      return { i: startOf.get(child) ?? endOf.get(container), off: 0 }; // no child there, or a hidden element's own
    };
    const a = point(range.startContainer, range.startOffset, false),
      b = point(range.endContainer, range.endOffset, true);

    let out = '',
      gap = 0;
    const put = (s, keep) => {
      if (!s) return;
      if (gap && out) {
        out = out.replace(/[ \t]+$/, '') + '\n'.repeat(gap);
        if (!keep) s = s.replace(/^[ \t]+/, '');
      } else if (!keep && /\s$/.test(out)) s = s.replace(/^[ \t]+/, '');
      gap = 0;
      out += s;
    };
    for (let i = a.i; i <= b.i && i < items.length; i++) {
      const it = items[i];
      if (it.gap) gap = Math.max(gap, it.gap);
      else if (it.text !== undefined) {
        const s = it.text.slice(i === a.i ? a.off : 0, i === b.i ? b.off : undefined);
        put(it.pre ? s : s.replace(/[ \t\n\r\f]+/g, ' '), it.pre);
      } else {
        if (i === b.i && b.off === 0) break;
        const { tex, display } = it.formula;
        if (!text(tex)) return null;
        if (!display) {
          put(`$${tex.trim().replace(/\s+/g, ' ')}$`, true);
          continue;
        }
        // A blank line would end the quoted math block, so blank lines go.
        const lines = tex
          .trim()
          .split(/\r\n?|\n/)
          .map((line) => line.trimEnd())
          .filter((line) => line.trim());
        gap = Math.max(gap, 1);
        put(`$$${lines.join('\n')}$$`, true);
        gap = 1;
      }
    }
    return out.trim();
  };

  // Handoff: the original tab hands { original, quote, question, target, answer? } to the worker,
  // which keeps it in session storage until the new tab claims it once. Short-lived on purpose.
  // target: the turn key of the turn that holds the selected reply (page/reader.js turnKeyOf, the
  // id of the turn's question), which the new tab branches from. answer: the selected answer's
  // message id (page/reader.js answerOf), when it has one: a turn showing another version of the
  // reply (a regenerated answer) is not the selected reply.
  const TTL = 60_000;
  const PREFIX = 'butterBranch.';
  const JOB_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const TARGET_MAX = 200; // a turn key is a message id: 36 characters live
  const validTarget = (target) => text(target) && target.length <= TARGET_MAX;
  const validJob = (job) =>
    !!job &&
    saved(job.original) &&
    text(job.quote) &&
    text(job.question) &&
    validTarget(job.target) &&
    (job.answer === undefined || validTarget(job.answer));
  // The tab's URL first: sender.url keeps the URL the document loaded with, so after ChatGPT
  // routes to another conversation (a sidebar click) it still names the previous one.
  const senderIdentity = (sender) => identity(sender?.tab?.url || sender?.url);
  const jobId = (hash) => {
    const id = /^#butter-branch=([0-9a-f-]{36})$/.exec(hash || '')?.[1];
    return id && JOB_ID.test(id) ? id : null;
  };
  const expired = (row, now) =>
    !Number.isFinite(row?.at) || row.at > now || now - row.at >= TTL || !validJob(row.job);
  const handoff = (storage) => ({
    async put(id, job, sender, now) {
      if (!JOB_ID.test(id || '') || !validJob(job) || senderIdentity(sender) !== job.original)
        return { error: 'invalid' };
      const { original, quote, question, target, answer } = job;
      await storage.set({
        [PREFIX + id]: {
          at: now,
          tab: sender?.tab?.id,
          job: { original, quote, question, target, ...(answer === undefined ? {} : { answer }) },
        },
      });
      return { ok: true };
    },
    async claim(id, sender, now) {
      if (!JOB_ID.test(id || '')) return { error: 'invalid' };
      const key = PREFIX + id,
        row = (await storage.get(key))[key];
      if (!row) return { missing: true };
      await storage.remove(key);
      // origin: the tab that put the job, so it can learn whether the hand-over happened.
      const origin = row.tab;
      if (expired(row, now)) return { error: 'expired', origin };
      if (sender?.tab?.id === row.tab || senderIdentity(sender) !== row.job.original)
        return { error: 'sender', origin };
      return { job: row.job, origin };
    },
    async prune(now) {
      const rows = await storage.get(null);
      const keys = Object.keys(rows).filter((k) => k.startsWith(PREFIX) && expired(rows[k], now));
      if (keys.length) await storage.remove(keys);
    },
  });

  // Run failures that say the feature itself is broken (ChatGPT changed its menus or routes, or
  // Butter hit a page error), as opposed to a reply that is still being written (stream) or a
  // chat that no longer holds the selected reply (reach).
  const CONFIRMED = new Set(['more', 'branch', 'newchat', 'identity', 'load', 'error']);
  const confirmedFailure = (cause) => CONFIRMED.has(cause);

  // The new tab's run waits between its checks. Chrome can hold a hidden tab's page timers for
  // tens of seconds once the page has rendered a long reply, which would stop the run until the
  // tab is shown again; a reply from the extension worker still arrives. So the wait is a message
  // to the worker (branch/worker.js), and a page timer only when the worker gives no answer:
  // still starting, restarted, or the extension reloaded under this page.
  const sleeper = (send, timer) => async (ms) => {
    const result = await send({ type: 'butter-branch-delay', ms }).catch(() => null);
    if (!result?.ok) await new Promise((resolve) => timer(resolve, ms));
  };

  globalThis.ButterBranch = {
    TTL,
    sleeper,
    confirmedFailure,
    formatMessage,
    sameDraft,
    quoteOf,
    identity,
    saved,
    isBranch,
    validJob,
    validTarget,
    qualifies,
    hiddenReason,
    shortcutAction,
    temporaryUrl,
    isWorkMode,
    labels,
    pick,
    jobId,
    handoff,
  };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterBranch;
})();
