// A closed chat or side chat leaves nothing behind, in real Chromium: the rail's scripts run over a
// page whose chat is taken out of it, and after a forced garbage collection the page holds as many
// DOM nodes as before the chat opened (whatever still pointed into it would keep all of it).
// test/rail-release.test.mjs covers what the rail does then, over a fake DOM.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { chromium } from 'playwright';
import { RAIL_SCRIPTS } from '../lab/harness/rail-scripts.mjs';

/* global document, history, CustomEvent -- run in the page */

const read = (f) => fs.readFileSync(new URL(`../extension/${f}`, import.meta.url), 'utf8');
const id = (c) => `${c}0000000-0000-4000-8000-000000000000`;
const NODES = 5000; // in the chat that opens and closes

// Opens chat `name` (its conversation's first letter), beside the page's own or in its place.
const open = ({ name, side, conv, nodes }) => {
  const root = document.createElement('aside');
  root.id = name;
  if (side) root.dataset.workSideChat = 'true';
  else history.pushState(null, '', `/c/${conv}`);
  const keys = [0, 1, 2, 3, 4].map((i) => `${name}${i}`);
  root.innerHTML = `<div class="thread-scroll-container" style="position:fixed;top:0;right:0;width:600px;height:700px;overflow-y:scroll">${keys
    .map(
      (key) =>
        `<article data-turn-key="${key}" style="display:block;height:600px"><div data-user-message-bubble>Question</div>${'<i></i>'.repeat(nodes / 5)}</article>`,
    )
    .join('')}</div>`;
  document.body.append(root);
  const items = keys.map((key) => ({ id: key, q: `Question ${key}` }));
  const detail = JSON.stringify({ type: 'page', conv, before: null, hasPrev: false, items });
  document.dispatchEvent(new CustomEvent('butter-nav', { detail }));
};

test('a closed chat leaves no nodes behind', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  // `how`: a side chat; the chat, taken out while it shows; or hidden first, then taken out.
  const closes = async (how) => {
    const page = await browser.newPage({ viewport: { width: 1300, height: 700 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
    );
    await page.goto('https://chat.test/');
    for (const f of RAIL_SCRIPTS) await page.addScriptTag({ content: read(f) });
    const cdp = await page.context().newCDPSession(page);
    const nodes = async () => {
      for (let i = 0; i < 2; i++) await cdp.send('HeapProfiler.collectGarbage');
      return (await cdp.send('Memory.getDOMCounters')).nodes;
    };
    const rail = (selector, on) =>
      page.waitForSelector(`chatgpt-butter-nav${selector}${on ? '[data-on]' : ':not([data-on])'}`, {
        state: 'attached',
      });
    const side = how === 'side';
    if (side) {
      await page.evaluate(open, { name: 'm', conv: id('a'), nodes: 5 });
      await rail(':not([data-side-chat])', true);
    }
    const selector = side ? '[data-side-chat]' : '';
    // The first chat to open builds the rail; the second one shows what a chat leaves behind.
    const left = [];
    for (const name of ['b', 'c']) {
      await page.evaluate(open, { name, side, conv: id(name), nodes: NODES });
      await rail(selector, true);
      if (how === 'hidden') {
        await page.evaluate((name) => (document.getElementById(name).hidden = true), name);
        await rail(selector, false);
      }
      await page.evaluate(
        ([name, side]) => {
          document.getElementById(name).remove();
          if (!side) history.pushState(null, '', '/');
        },
        [name, side],
      );
      await rail(selector, false);
      await page.waitForTimeout(800); // the rail's 700 ms poll
      left.push(await nodes());
    }
    assert.deepEqual(errors, []);
    await page.close();
    return left;
  };
  const ways = ['side', 'shown', 'hidden'];
  const left = await Promise.all(ways.map(closes));
  ways.forEach((how, i) => {
    for (const n of left[i]) assert.ok(n < NODES / 5, `${how}: ${left[i]} nodes left`);
  });
});
