// Ask in branch live check for #125. Use the timing lock and a snap-readable extension copy.
// LAB_ID=1 LAB_OWNER=<owner> [FIXTURE=math12] [CASES=latest,mounted,unmounted,paged,hidden,tall,far]
//   BRANCH_PATH='^/backend-api/conversation/new_branch$' [WIDTH=1280] [OUT=<private JSON file>]
//   node lab/harness/branch-live.mjs
// For state, page-call and poll timings, add the probe with branch/trace-live.mjs to the lab copy.
// Only the native new_branch POST can pass the send guard. Omit BRANCH_PATH for the blocked control.
// PASS/FAIL lines contain no chat text or IDs. Curate results in notes/runs/2026-12-08-ask-in-branch-125/.
import * as L from '/home/simon/.local/share/chatgpt-lab/lib/lab.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { butterDriver } from './driver/butter.mjs';
import {
  allowNativeBranch,
  branchPath,
  lastReplyText,
  observeBranch,
  replyHash,
  replySelector,
  selectedReply,
  sendPath,
  verdict,
  waitForBranchState,
} from './branch/live-evidence.mjs';

const lab = L.getLab(process.env.LAB_ID || 1);
const owner = process.env.LAB_OWNER;
const lock = await fs.readFile(path.join(lab.lockPath, 'owner'), 'utf8').catch(() => '');
assert.equal(lock.split('\n')[0], owner, 'Take the lab lock first (LAB_OWNER = lock owner).');
const fixture = L.fixture(lab, process.env.FIXTURE || 'math12');
const requiredCases = 'latest,mounted,unmounted,paged,hidden';
const cases = (process.env.CASES || requiredCases).split(',');
assert.ok(
  cases.every((name) => [...requiredCases.split(','), 'tall', 'far'].includes(name)),
  'Unknown branch case.',
);
const width = Number(process.env.WIDTH || 1280);
const allowBranch = process.env.BRANCH_PATH;
assert.ok(
  !allowBranch || allowBranch === `^${branchPath}$`,
  'Only the native new_branch path may bypass the send guard.',
);
const question = 'Explain this passage briefly.';
const host = 'chatgpt-butter-branch';
const chatId = (url) => /\/c\/([^/]+)/.exec(new URL(url).pathname)?.[1];
for (let i = 0; i < 60 && !(await L.cdpVersion(lab)); i++)
  await new Promise((resolve) => setTimeout(resolve, 500));
// The default CDP connection emulates focus for every tab. Use native tab visibility here.
const { chromium } = await L.playwright();
const browser = await chromium.connectOverCDP(lab.cdpUrl, { noDefaults: true });
const [context] = browser.contexts();
const results = [];
let pagedKey;

function inventory(selector) {
  const evidence = window.__aibEvidence;
  const mounted = [...document.querySelectorAll(selector)]
    .filter((reply) => reply.getBoundingClientRect().width > 0)
    .map((reply) => ({
      key: reply.closest('[data-turn-key]')?.getAttribute('data-turn-key'),
      height: Math.round(reply.getBoundingClientRect().height),
    }))
    .filter((reply) => reply.key);
  return {
    mounted,
    known: evidence.pages.flatMap((page) => page.keys),
    hasPrev: evidence.pages.at(-1)?.hasPrev,
  };
}

async function drag(page, key) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const pick = await page.evaluate(
      ({ selector, key, attempt }) => {
        const replies = [...document.querySelectorAll(selector)].filter(
          (reply) =>
            reply.closest('[data-turn-key]')?.getAttribute('data-turn-key') === key &&
            reply.getBoundingClientRect().width > 0,
        );
        const nodes = [];
        for (const reply of replies.reverse()) {
          const walk = document.createTreeWalker(reply, NodeFilter.SHOW_TEXT);
          for (let node; (node = walk.nextNode()); ) {
            if (
              node.textContent.trim().length >= 24 &&
              !node.parentElement.closest('.katex, math, code, pre, button, svg, a')
            )
              nodes.push(node);
          }
        }
        for (const node of nodes) {
          const start = node.textContent.search(/\S/);
          const range = document.createRange();
          range.setStart(node, start);
          range.setEnd(node, Math.min(node.length, start + 30));
          for (const rect of range.getClientRects()) {
            if (
              rect.width < 24 ||
              rect.top < 60 ||
              rect.bottom > innerHeight - 100 ||
              rect.left < 0 ||
              rect.right > innerWidth
            )
              continue;
            const y = rect.top + rect.height / 2;
            const x1 = rect.left + 2,
              x2 = rect.right - 2;
            if (
              document.elementFromPoint(x1, y)?.closest(selector) !==
              node.parentElement.closest(selector)
            )
              continue;
            return { x1, x2, y };
          }
        }
        nodes[Math.min(attempt, nodes.length - 1)]?.parentElement.scrollIntoView({
          block: 'center',
          behavior: 'instant',
        });
        return null;
      },
      { selector: replySelector, key, attempt },
    );
    if (pick) {
      await butterDriver({ page }).dragAcross(pick);
      const selected = await selectedReply(page);
      if (selected?.key === key) return selected;
    }
    await page.waitForTimeout(250);
  }
  return null;
}

async function pick(page, name, start) {
  const keys = [...new Set(start.mounted.map((reply) => reply.key))];
  if (name === 'latest') return drag(page, keys.at(-1));
  if (name === 'tall') {
    const tall = start.mounted.slice(0, -1).sort((a, b) => b.height - a.height)[0];
    return tall?.height > 800 ? drag(page, tall.key) : null;
  }
  if (name === 'mounted') {
    for (const key of keys.slice(0, -1).reverse()) {
      const selected = await drag(page, key);
      if (selected) return selected;
    }
    return null;
  }
  // Walk back in the original only. Source keys are classified against the first destination
  // page again after the run, since a second tab can mount a different window of the chat.
  const seen = new Set(keys);
  const scroller = page.locator('.thread-scroll-container:visible').first();
  const originalKnown = new Set(start.known);
  const box = await scroller.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, -box.height);
    await page.waitForTimeout(350);
  }
  for (let step = 0; step < 65; step++) {
    await scroller.evaluate((box) => {
      box.scrollTop = Math.max(0, box.scrollTop - box.clientHeight * 5);
    });
    await page.waitForTimeout(350);
    const current = await page.evaluate(inventory, replySelector);
    const candidates = current.mounted.slice();
    if (name !== 'far') candidates.reverse();
    if (name === 'far' && current.hasPrev) continue;
    for (const { key } of candidates) {
      if (name === 'hidden' && pagedKey && key !== pagedKey) continue;
      if (seen.has(key)) continue;
      seen.add(key);
      if (originalKnown.has(key) !== (name === 'unmounted')) continue;
      const selected = await drag(page, key);
      if (selected) return selected;
    }
    const top = await scroller.evaluate((box) => box.scrollTop <= 2);
    if (top && !current.hasPrev && step > 5) break;
    if (top) await page.waitForTimeout(500);
  }
  return null;
}

const snapshot = (page) =>
  page.evaluate(() => ({
    path: location.pathname,
    sends: window.__aibEvidence.sends.length,
    scroll: Math.round(
      [...document.querySelectorAll('.thread-scroll-container')].find((el) => el.offsetWidth)
        ?.scrollTop ?? 0,
    ),
    draft: [...document.querySelectorAll('.ProseMirror[contenteditable="true"]')].find(
      (el) => el.offsetWidth,
    )?.innerText,
  }));

async function runCase(page, name, record) {
  await page.bringToFront();
  await page.goto(fixture, { waitUntil: 'domcontentloaded' });
  await page
    .locator(replySelector)
    .first()
    .waitFor({ state: 'attached', timeout: 25000 })
    .catch((error) => {
      if (chatId(page.url()) !== chatId(fixture)) throw new Error('fixture redirected');
      throw error;
    });
  assert.ok(chatId(page.url()) === chatId(fixture), 'fixture redirected');
  await page.waitForTimeout(2000);
  const start = await page.evaluate(inventory, replySelector);
  record.source = {
    mounted: start.mounted.length,
    known: start.known.length,
    hasPrev: start.hasPrev,
  };
  const selected = await pick(page, name, start);
  if (!selected) throw new Error('no selectable reply for this position');
  if (name === 'paged') pagedKey = selected.key;
  const cell = butterDriver({ page }).cell('branch');
  await cell.waitFor({ timeout: 5000 });
  const before = await snapshot(page);
  await cell.click();
  const editor = page.locator(`${host} textarea`);
  await editor.fill(question);
  const opened = context
    .waitForEvent('page', { timeout: 15000 })
    .then((dest) => ({ dest, openedAt: Date.now() }));
  await editor.press('Enter');
  const { dest, openedAt } = await opened;
  const network = [],
    history = [],
    routes = [];
  let branchAt = null;
  let nativeBranchStartAt = null;
  const starts = new WeakMap();
  dest.on('request', (request) => {
    starts.set(request, Date.now() - openedAt);
    const url = new URL(request.url());
    if (
      request.method() === 'POST' &&
      url.hostname === 'chatgpt.com' &&
      url.pathname === branchPath
    )
      nativeBranchStartAt ??= Date.now();
  });
  dest.on('framenavigated', (frame) => {
    if (frame !== dest.mainFrame()) return;
    const next = new URL(frame.url()).pathname;
    const same = next === before.path;
    const kind = next.includes('local-chatgpt')
      ? 'local'
      : next.includes('/c/')
        ? 'saved'
        : 'other';
    routes.push({ ms: Date.now() - openedAt, kind, same });
    if (!same && kind !== 'other' && nativeBranchStartAt !== null) branchAt ??= Date.now();
  });
  const log = (request, blocked) => {
    const url = new URL(request.url());
    if (url.hostname !== 'chatgpt.com' || request.method() !== 'POST') return;
    if (url.pathname !== branchPath && !sendPath.test(url.pathname)) return;
    network.push({
      branch: url.pathname === branchPath,
      blocked,
      startedMs: starts.get(request),
      ms: Date.now() - openedAt,
    });
  };
  dest.on('response', (response) => {
    const url = new URL(response.url());
    if (
      url.hostname === 'chatgpt.com' &&
      response.request().method() === 'GET' &&
      /^\/backend-api\/conversations?\/[0-9a-f-]{36}(\/messages)?$/.test(url.pathname)
    ) {
      history.push({
        older: url.pathname.endsWith('/messages'),
        status: response.status(),
        ms: Date.now() - openedAt,
      });
    }
  });
  dest.on('requestfinished', (request) => log(request, false));
  dest.on('requestfailed', (request) => log(request, true));
  try {
    const hidden = name === 'hidden';
    await (hidden ? page : dest).bringToFront();
    await dest.waitForURL((url) => chatId(url) === chatId(fixture), {
      waitUntil: 'commit',
      timeout: 20000,
    });
    // Chrome can reuse the popup's initial window for the navigation. Attach to the live document
    // even if the context init script saw only about:blank.
    await dest.evaluate(observeBranch, replySelector);
    if (hidden) {
      await page.bringToFront();
      const began = Date.now();
      record.hiddenAtStart = await dest.evaluate(() => document.hidden);
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, began + 15000 - Date.now())));
      record.hiddenAtEnd = await dest.evaluate(() => document.hidden);
      await dest.bringToFront();
      record.hiddenMs = Date.now() - began;
    }
    record.state = await waitForBranchState(dest, host, 160000);
    const seen = await dest.evaluate((host) => {
      const { visibility, pages, initial, menus, sends, timing, nav, frames } =
        window.__aibEvidence;
      const card = document.querySelector(host)?.shadowRoot?.querySelector('.card.err');
      return {
        visibility,
        pages,
        initial,
        menus,
        sends,
        timing,
        nav,
        frames,
        failure: card?.querySelector('p')?.textContent,
        unsure: !!document.querySelector(host)?.shadowRoot?.querySelector('.line.unsure'),
        working: !!document.querySelector(host)?.shadowRoot?.querySelector('.card:not(.err)'),
      };
    }, host);
    if (seen.failure) record.state = 'failed';
    else if (seen.unsure) record.state = 'unsure';
    else if (seen.sends.length && !seen.working) record.state = 'ready';
    const first = seen.pages.find((page) => !page.before);
    const elapsed = (at) => at - openedAt;
    // Use the in-document route event's clock when available, to match the click and adapter
    // timestamps. CDP's initial event still provides a fallback for a full document navigation.
    const branchNav = seen.nav.find(
      ({ at, path }) =>
        nativeBranchStartAt !== null &&
        at >= nativeBranchStartAt &&
        path !== before.path &&
        path.includes('/c/'),
    );
    branchAt = branchNav?.at ?? branchAt;
    const relative = ({ at, ...entry }) => ({ ms: elapsed(at), ...entry });
    const older = seen.pages.filter((page) => page.before && (!branchAt || page.at <= branchAt));
    record.trace = {
      initialMountMs: seen.initial ? elapsed(seen.initial.at) : null,
      initialPageMs: first ? elapsed(first.at) : null,
      targetInitiallyMounted: seen.initial?.keys.includes(selected.key) ?? null,
      targetInitiallyFetched: first?.keys.includes(selected.key) ?? null,
      older: older.map((page) => ({
        ms: elapsed(page.at),
        hidden: page.hidden,
        containsTarget: page.keys.includes(selected.key),
        hasPrev: page.hasPrev,
      })),
      visibility: seen.visibility.map(({ at, hidden }) => ({ ms: elapsed(at), hidden })),
      menus: seen.menus.map(({ at, key, ...geometry }) => ({
        ms: elapsed(at),
        target: key === selected.key,
        ...geometry,
      })),
      failure: seen.failure,
      working: seen.working,
      network,
      history,
      routes,
      timing: seen.timing.map(relative),
      frames: seen.frames.map(relative),
      branchClock: branchNav ? 'page' : branchAt ? 'CDP' : null,
    };
    const [send] = seen.sends;
    record.branchMs = branchAt == null ? null : elapsed(branchAt);
    record.totalMs = elapsed(Date.now());
    record.pages = older.length;
    const last = await lastReplyText(dest);
    record.match = branchAt != null && replyHash(last) === replyHash(selected.text);
    record.replyChars = {
      selected: selected.text?.length,
      last: last?.length,
      atSend: send?.reply?.length,
    };
    record.sendMs = send ? elapsed(send.at) : null;
    record.branchToSendMs = send && branchAt != null ? send.at - branchAt : null;
    record.selectedBeforeSend = !!send && replyHash(send.reply) === replyHash(selected.text);
    record.sendChecks = {
      count: seen.sends.length,
      distinctChat: !!send?.path.includes('/c/') && send.path !== before.path,
      questionInDraft: !!send?.draft?.includes(question),
      quoteInDraft: !!send?.draft
        ?.replace(/\s+/g, ' ')
        .includes(selected.quote.replace(/\s+/g, ' ')),
    };
    // A quote spanning several lines gets a Markdown prefix on each line.
    record.sendChecks.quoteWithoutMarkdownPrefixes = !!send?.draft
      ?.replace(/^>\s?/gm, '')
      .replace(/\s+/g, ' ')
      .includes(selected.quote.replace(/\s+/g, ' '));
    const { count, distinctChat, questionInDraft, quoteInDraft } = record.sendChecks;
    record.sendAfter = count === 1 && distinctChat && questionInDraft && quoteInDraft;
    await dest.waitForTimeout(1500);
    record.nativeBranch = network.some((request) => request.branch && !request.blocked);
    record.guarded =
      network.some(
        (request) => !request.branch && request.blocked && request.startedMs >= record.sendMs,
      ) && network.filter((request) => !request.branch).every((request) => request.blocked);
    const after = await snapshot(page);
    record.originalUnchanged = JSON.stringify(before) === JSON.stringify(after);
    record.originalScroll = [before.scroll, after.scroll];
    const { targetInitiallyMounted: mounted, targetInitiallyFetched: fetched } = record.trace;
    record.position = ['latest', 'mounted', 'tall'].includes(name)
      ? mounted === true
      : mounted === false &&
        (name === 'unmounted' ? fetched === true : fetched === false && older.length > 0);
    if (name === 'hidden')
      record.position &&=
        record.hiddenAtStart && record.hiddenAtEnd && seen.visibility.some((entry) => entry.hidden);
    if (name === 'tall')
      record.position &&= record.trace.menus.some(
        (menu) =>
          menu.target &&
          menu.turnHeight > 800 &&
          menu.composerTop !== null &&
          menu.buttonBottom <= menu.composerTop,
      );
    if (!allowBranch)
      return (
        record.state === 'failed' &&
        !send &&
        network.some((request) => request.branch && request.blocked) &&
        record.originalUnchanged
      );
    return (
      record.position &&
      record.nativeBranch &&
      record.match &&
      record.selectedBeforeSend &&
      record.sendAfter &&
      record.guarded &&
      record.originalUnchanged &&
      record.state === 'ready'
    );
  } finally {
    if (!dest.isClosed()) {
      for (const editor of await dest.locator('.ProseMirror[contenteditable="true"]:visible').all())
        await editor.fill('', { timeout: 1500 }).catch(() => {});
      await dest.close();
    }
  }
}

try {
  await L.sendGuard(context, lab);
  if (allowBranch) await allowNativeBranch(context);
  await context.addInitScript(observeBranch, replySelector);
  for (const name of cases) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height: 800 });
    const record = { name, state: 'not started' };
    results.push(record);
    try {
      const ok = await runCase(page, name, record);
      verdict(
        ok,
        name,
        `state=${record.state} position=${record.position} reply=${record.match} replyAtSend=${record.selectedBeforeSend} draft=${record.sendAfter} sends=${record.sendChecks.count} distinctChat=${record.sendChecks.distinctChat} questionInDraft=${record.sendChecks.questionInDraft} quoteInDraft=${record.sendChecks.quoteInDraft} quoteWithoutMarkdownPrefixes=${record.sendChecks.quoteWithoutMarkdownPrefixes} guarded=${record.guarded} original=${record.originalUnchanged} branchMs=${record.branchMs} sendMs=${record.sendMs} branchToSendMs=${record.branchToSendMs} pages=${record.pages}`,
      );
    } catch (error) {
      record.error = error.message;
      verdict(false, name, `state=${record.state} ${error.message.split('\n')[0]}`);
    } finally {
      await page.close();
      if (process.env.OUT)
        await fs.writeFile(process.env.OUT, JSON.stringify(results, null, 2) + '\n');
    }
  }
} finally {
  await browser.close();
}
