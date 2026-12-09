// Shared evidence for the guarded Ask in branch live checks. Reply text stays in memory.
import { createHash } from 'node:crypto';

const markdown = '[data-markdown-text-style="assistant-message"]';
export const replySelector = `${markdown}, [data-message-author-role="assistant"]:not(:has(${markdown}))`;
export const branchPath = '/backend-api/conversation/new_branch';
export const sendPath =
  /^\/backend-api\/(?:f\/)?conversation(?:\/prepare)?$|^\/backend-api\/sentinel\//;

export const allowNativeBranch = (context) =>
  context.route('**/*', (route) => {
    const request = route.request(),
      url = new URL(request.url());
    if (
      request.method() === 'POST' &&
      url.hostname === 'chatgpt.com' &&
      url.pathname === branchPath
    )
      return route.continue();
    return route.fallback();
  });

// A quote spanning several lines gets a Markdown `> ` prefix on each line of the draft.
export const draftHasQuote = (draft, quote) =>
  !!draft
    ?.replace(/^>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .includes(quote.replace(/\s+/g, ' '));

// The send guard and the branch allowance are routes of this CDP connection. Before it closes,
// clear and close the given tabs and every chatgpt.com (or still blank) tab opened since `existing`
// was taken, so no run left behind can click Send unguarded. A second pass catches a late tab.
export async function closeRunTabs(context, existing, tabs = []) {
  for (let pass = 0; pass < 2; pass++) {
    if (pass) await new Promise((resolve) => setTimeout(resolve, 2000));
    const opened = context
      .pages()
      .filter(
        (page) =>
          !existing.has(page) && /^(https:\/\/chatgpt\.com\/|about:blank)/.test(page.url()),
      );
    for (const page of new Set([...tabs.filter(Boolean), ...opened])) {
      if (page.isClosed()) continue;
      const editors = await page
        .locator('.ProseMirror[contenteditable="true"]:visible')
        .all()
        .catch(() => []);
      for (const editor of editors) await editor.fill('', { timeout: 1500 }).catch(() => {});
      await page.close().catch(() => {});
    }
  }
}

// End a live run: clear and close the run's tabs, disconnect from CDP, then write the report.
// Each step runs even when an earlier one throws, so a failed report write never leaves a tab open
// without the send guard. The error is rethrown after the last step (an AggregateError if several).
export async function finishRun({ context, existing, tabs, browser, write }) {
  const errors = [];
  for (const step of [() => closeRunTabs(context, existing, tabs), () => browser.close(), write])
    await Promise.resolve()
      .then(step)
      .catch((error) => errors.push(error));
  if (errors.length > 1) throw new AggregateError(errors, 'The live run did not finish cleanly');
  if (errors.length) throw errors[0];
}

export const replyHash = (text) =>
  text && createHash('sha256').update(text.replace(/\s+/g, ' ').trim()).digest('hex');

export const lastReplyText = (page) =>
  page.evaluate((selector) => {
    const reply = [...document.querySelectorAll(selector)]
      .filter((reply) => reply.getBoundingClientRect().width > 0)
      .at(-1);
    return window.__aibEvidence?.replyText(reply) ?? reply?.textContent;
  }, replySelector);

export const selectedReply = (page) =>
  page.evaluate((selector) => {
    const selection = getSelection();
    const replyOf = (node) =>
      (node?.nodeType === 1 ? node : node?.parentElement)?.closest(selector);
    const reply = replyOf(selection?.anchorNode);
    if (!reply || selection.isCollapsed || reply !== replyOf(selection.focusNode)) return null;
    const turn = reply.closest('[data-turn-key]');
    return {
      key: turn?.getAttribute('data-turn-key'),
      text: window.__aibEvidence?.replyText(reply) ?? reply.textContent,
      quote: selection.toString().trim(),
    };
  }, replySelector);

// Install at document start in the destination. Capture what was after the selected reply at the
// send click, before ChatGPT can insert an optimistic user turn or roll it back.
export function observeBranch(selector) {
  if (window.__aibEvidence?.document === document) return;
  const visible = (el) => el.getClientRects().length && el.getBoundingClientRect().width > 0;
  const replies = () => [...document.querySelectorAll(selector)].filter(visible);
  const key = (reply) => reply.closest('[data-turn-key]')?.getAttribute('data-turn-key');
  const replyText = (reply) => {
    if (!reply) return null;
    const copy = reply.cloneNode(true);
    // KaTeX can paint the same formula differently across tabs. Use the authored TeX once.
    for (const formula of copy.querySelectorAll('.katex')) {
      const tex = formula.querySelector('annotation[encoding="application/x-tex"]');
      if (tex) formula.replaceWith(document.createTextNode(tex.textContent));
    }
    for (const decoration of copy.querySelectorAll('button, svg, [data-testid="chatgpt-citation"]'))
      decoration.remove();
    return copy.textContent;
  };
  const evidence = (window.__aibEvidence = {
    replyText,
    document,
    pages: [],
    visibility: [],
    sends: [],
    menus: [],
    timing: [],
    nav: [],
    frames: [],
    initial: null,
  });
  document.addEventListener('butter-lab-branch', (event) => {
    evidence.timing.push(JSON.parse(event.detail));
  });
  window.navigation?.addEventListener('currententrychange', () => {
    evidence.nav.push({ at: Date.now(), path: location.pathname });
  });
  // A long application/render task can delay a poll without extending its configured timeout.
  if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {
    new PerformanceObserver((list) => {
      for (const frame of list.getEntries()) {
        if (frame.duration < 250) continue;
        evidence.frames.push({
          at: performance.timeOrigin + frame.startTime,
          durationMs: frame.duration,
          blockingMs: frame.blockingDuration,
          renderOffsetMs: frame.renderStart ? frame.renderStart - frame.startTime : null,
        });
      }
    }).observe({ type: 'long-animation-frame', buffered: true });
  }
  const visibility = () => evidence.visibility.push({ at: Date.now(), hidden: document.hidden });
  visibility();
  document.addEventListener('visibilitychange', visibility);
  document.addEventListener('butter-nav', (event) => {
    const msg = JSON.parse(event.detail);
    if (msg.type !== 'page' || msg.conv !== /\/c\/([^/]+)/.exec(location.pathname)?.[1]) return;
    evidence.pages.push({
      at: Date.now(),
      hidden: document.hidden,
      before: msg.before,
      hasPrev: msg.hasPrev,
      keys: msg.items.filter((item) => item.q != null).map((item) => item.id),
    });
  });
  new MutationObserver(() => {
    if (evidence.initial || !document.querySelector(selector)) return;
    const keys = replies().map(key).filter(Boolean);
    if (!keys.length) return;
    evidence.initial = { at: Date.now(), keys };
  }).observe(document, { childList: true, subtree: true });
  document.addEventListener(
    'pointerdown',
    (event) => {
      const button = event.target.closest?.('button');
      const turn = button?.closest('[data-turn-key]');
      if (
        !turn ||
        ![...button.querySelectorAll('use')].some((use) =>
          use.getAttribute('href')?.includes('ellipsis-horizontal'),
        )
      )
        return;
      const box = button.getBoundingClientRect();
      const composer = [
        ...document.querySelectorAll('[data-composer-placement], [data-chatgpt-composer]'),
      ]
        .filter(visible)
        .at(-1);
      const edge = composer?.getBoundingClientRect();
      evidence.menus.push({
        at: Date.now(),
        key: turn.getAttribute('data-turn-key'),
        turnHeight: Math.round(turn.getBoundingClientRect().height),
        composerTop: edge ? Math.round(edge.top) : null,
        buttonBottom: Math.round(box.bottom),
      });
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest?.(
        '[data-testid="send-button"], #composer-submit-button, button[aria-label="Send prompt"], button[aria-label="Send"], button[aria-label="Send message"], button[aria-label="发送"], button[aria-label="发送提示"], button[aria-label="发送消息"], form button[type="submit"]',
      );
      if (!button) return;
      const at = Date.now();
      const editors = (root) => [
        ...(root?.querySelectorAll('.ProseMirror[contenteditable="true"]') ?? []),
      ];
      const editor =
        editors(button.closest('form')).find(visible) ?? editors(document).find(visible);
      evidence.sends.push({
        at,
        path: location.pathname,
        reply: replyText(replies().at(-1)),
        draft: editor?.innerText,
      });
    },
    true,
  );
}

export async function waitForBranchState(page, host, timeout = 85000) {
  const until = Date.now() + timeout;
  do {
    const state = await page
      .evaluate((host) => {
        const root = document.querySelector(host)?.shadowRoot;
        if (root?.querySelector('.card.err')) return 'failed';
        if (root?.querySelector('.line.unsure')) return 'unsure';
        if (window.__aibEvidence?.sends.length && !root?.querySelector('.card')) return 'ready';
        return null;
      }, host)
      .catch((error) => {
        if (!error.message.includes('Execution context was destroyed')) throw error;
        return null;
      });
    if (state) return state;
    await new Promise((resolve) => setTimeout(resolve, 250));
  } while (Date.now() < until);
  return 'timeout';
}

export const verdict = (ok, check, details) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${check}${details ? `: ${details}` : ''}`);
  if (!ok) process.exitCode = 1;
};
