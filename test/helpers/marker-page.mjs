// The page of test/bookmark-marker-chromium.test.mjs: a small ChatGPT chat in real Chromium, in
// either answer markup, with every isolated-world script and stylesheet the manifest loads, in its
// order, over stubbed chrome.* APIs (the bookmark store is a Map, filled before the page loads as an
// earlier visit would have left it). `readMarks` reads what the reader sees marked: which characters
// a custom highlight paints, which formulas are filled, and any other box that got a fill or a ring.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ext = (file) =>
  readFileSync(fileURLToPath(new URL(`../../extension/${file}`, import.meta.url)), 'utf8');
const manifest = JSON.parse(ext('manifest.json'));
const isolated = manifest.content_scripts.find((c) => c.world !== 'MAIN');
const SCRIPTS = isolated.js.map(ext).join('\n;\n');
const STYLES = isolated.css.map(ext).join('\n');

const sha = (s) => createHash('sha256').update(s).digest('hex');
const id = (prefix, i) => `${prefix}-0000-4000-8000-${String(i).padStart(12, '0')}`;
const CONV = id('4b1f7c2a', 0),
  ACCOUNT = sha('user-fixture');
export const question = (i) => id('7a10c3d2', i),
  answer = (i) => id('3e5b9f81', i);

// An answer's paragraphs: text with an element inside, text round a formula of two boxes, a code
// block in the markup's own shape, a table with a formula in it, a plain one, and a code block as
// ChatGPT's CodeMirror widget draws it, one box per line and no <code>. Coloured code can hold a line
// break and the next line's indentation in different elements, as on ChatGPT (2026-12-21).
const CODE = 'SELECT *<i>\n</i><b>  FROM</b> orders  \n\n  LIMIT 1;',
  CODE_TEXT = CODE.replace(/<[^>]*>/g, '');
const blocks = (live) => [
  '<p>The planner reads <b>table statistics</b> gathered by ANALYZE first.</p>',
  '<p>Here the cost is <span class="katex"><span class="katex-mathml"><math><mi>hidden</mi></math></span>' +
    '<span class="katex-html"><span class="base">c=</span><span class="base">a+b</span></span></span> per page.</p>',
  live
    ? `<div><div class="surface" data-code-block><div>sql<button>Copy</button></div><pre><code>${CODE}</code></pre></div></div>`
    : `<pre><div class="surface"><div>sql<button>Copy</button></div><code>${CODE}</code></div></pre>`,
  '<div class="viewport"><table><tbody><tr><td>pending</td><td>1204</td>' +
    '<td><span class="katex"><span class="katex-html"><span class="base">O(n)</span></span></span></td></tr></tbody></table></div>',
  '<p>Stale statistics mislead it.</p>',
  '<div><div class="surface" data-code-block><div>sql<button>Copy</button></div>' +
    '<div class="cm-content"><div class="cm-line">VACUUM</div><div class="cm-line">  orders;</div>' +
    '<div class="cm-line"><b>ANALYZE</b>;</div></div></div></div>',
];
// Each paragraph's text as a bookmark counts it (no button text, a formula's visible glyphs once).
export const TEXT = [
  'The planner reads table statistics gathered by ANALYZE first.',
  'Here the cost is c=a+b per page.',
  `sql${CODE_TEXT}`,
  'pending1204O(n)',
  'Stale statistics mislead it.',
  'sqlVACUUM  orders;ANALYZE;',
];
export const turnHtml = (i, live) =>
  `<article data-turn-key="${question(i)}"><div data-user-message-bubble>Question ${i}</div>` +
  `<div ${live ? 'data-chatgpt-selection-message-id' : 'data-message-author-role="assistant" data-message-id'}="${answer(i)}">` +
  `<div data-markdown-text-style="assistant-message">${blocks(live).join('')}</div></div></article>`;

const TURNS = 3;
// Butter's styles come before the page's own, as Chrome puts an extension's: on equal specificity the
// page wins.
const html = (
  live,
) => `<!doctype html><html data-theme="light"><head><style>${STYLES}</style><style>
  body { margin: 0; font: 16px/26px sans-serif; background: #fff; color: #000 }
  [data-theme='dark'] body { background: #212121; color: #fff }
  .thread-scroll-container { height: 100vh; overflow-y: scroll }
  article { width: 640px; margin: 60px auto }
  .surface { border-radius: 16px; background: #f4f4f4 }
  .katex-mathml { position: absolute; clip-path: inset(50%) }
  .base { display: inline-block }
  .viewport { overflow-x: auto }
</style></head><body><div class="thread-scroll-container"><div>${Array.from(
  { length: TURNS },
  (_, i) => turnHtml(i, live),
).join('')}</div></div></body></html>`;

// A stored bookmark on `text` in paragraph `para` of question `turn`'s answer.
export function bookmark(para, text = TEXT[para], turn = 0) {
  const start = TEXT[para].indexOf(text);
  return {
    account: ACCOUNT,
    conv: sha(CONV),
    msg: sha(answer(turn)),
    ask: sha(question(turn)),
    turn,
    para,
    start,
    end: start + text.length,
    excerpt: text.replace(/\s+/g, ' '),
    time: 1000 + para,
  };
}

/* global document, window, CSS, NodeFilter, getComputedStyle, ButterBookmarks -- the functions below run in the page */

function stubChrome(rows) {
  const store = (window.fxStore = new Map()),
    changed = [],
    messages = [];
  const put = (b) => {
    const row = { ...b, key: ButterBookmarks.key(b) };
    if (!store.has(row.key)) store.set(row.key, row);
    return row;
  };
  const replies = {
    'butter-bookmark-list'(m) {
      if (rows) rows = rows.forEach(put);
      return { bookmarks: [...store.values()].filter((b) => b.conv === m.conv) };
    },
    'butter-bookmark-create': (m) => ({
      created: true,
      bookmark: put(ButterBookmarks.clean(m.bookmark)),
    }),
    'butter-bookmark-delete': (m) => ({ deleted: store.delete(m.key) }),
  };
  window.chrome = {
    runtime: {
      getURL: (path) => path,
      sendMessage: async (m) => replies[m.type]?.(m) ?? {},
      onMessage: { addListener: (fn) => messages.push(fn) },
    },
    storage: {
      local: { get: async () => ({ butter: { bookmarkNotice: 'acknowledged' } }) },
      onChanged: { addListener: (fn) => changed.push(fn) },
    },
  };
  // What the popup does: writes Butter's settings, or empties the store and writes its token.
  window.fxSettings = (butter) =>
    changed.forEach((fn) => fn({ butter: { newValue: butter } }, 'local'));
  window.fxClear = () => {
    store.clear();
    changed.forEach((fn) => fn({ butterBookmarksCleared: { newValue: 'token' } }, 'local'));
  };
  window.fxCommand = (command) =>
    messages.forEach((fn) => fn({ version: 1, type: 'butter-command', command }));
}

// Opens the chat with the stored bookmarks `rows`, signed in and with its questions on the rail.
export async function openChat(browser, { live, rows = [] }) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack));
  await page.route('**/*', (route) =>
    route.fulfill({ contentType: 'text/html', body: html(live) }),
  );
  await page.addInitScript(`(${stubChrome})(${JSON.stringify(rows)});\n${SCRIPTS}`);
  await page.goto(`https://butter.invalid/c/${CONV}`);
  await page.evaluate(
    ([conv, account, items]) => {
      const send = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));
      send('butter-account', account);
      send('butter-nav', JSON.stringify({ type: 'page', conv, hasPrev: false, items }));
    },
    [
      CONV,
      ACCOUNT,
      Array.from({ length: TURNS }, (_, i) => [
        { id: question(i), q: `Question ${i}` },
        { id: answer(i), q: null },
      ]).flat(),
    ],
  );
  await page.waitForFunction(
    (n) =>
      document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelectorAll('.tick').length ===
      n,
    TURNS,
  );
  return { page, errors };
}

// What is marked now, for each paragraph that has any: `{ para, text, colour }` for painted text
// (with its turn when it is not the first), `{ para, formula, colour }` for a formula's filled boxes
// and `{ para, box }` for any other element with a fill or a shadow that the page didn't give it. Text
// counts once however many ranges cover it.
export const readMarks = (page) =>
  page.evaluate(() => {
    const clear = 'rgba(0, 0, 0, 0)',
      out = [];
    document.querySelectorAll('article').forEach((turn, t) =>
      turn.querySelectorAll('[data-markdown-text-style] > *').forEach((p, para) => {
        const at = t ? { turn: t, para } : { para };
        for (const [name, highlight] of CSS.highlights) {
          const colour = getComputedStyle(p, `::highlight(${name})`).backgroundColor;
          if (colour === clear) continue;
          const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          let text = '';
          for (let n = walk.nextNode(); n; n = walk.nextNode())
            for (let i = 0; i < n.data.length; i++)
              if (
                [...highlight].some(
                  (r) => r.comparePoint(n, i) === 0 && r.comparePoint(n, i + 1) === 0,
                )
              )
                text += n.data[i];
          if (text) out.push({ ...at, text, colour });
        }
        for (const f of p.querySelectorAll('.katex')) {
          const filled = [...f.querySelectorAll('.base')].filter(
            (b) => getComputedStyle(b).backgroundColor !== clear,
          );
          if (filled.length)
            out.push({
              ...at,
              formula: filled.map((b) => b.textContent).join(''),
              colour: getComputedStyle(filled[0]).backgroundColor,
            });
        }
        for (const el of [p, ...p.querySelectorAll('*:not(.base, button)')]) {
          const s = getComputedStyle(el),
            own = el.matches('.surface') ? 'rgb(244, 244, 244)' : clear;
          if (s.backgroundImage !== 'none' || s.boxShadow !== 'none' || s.backgroundColor !== own)
            out.push({ ...at, box: el.className || el.localName });
        }
      }),
    );
    return out;
  });

// The colour drawn at a point, `[r, g, b]`.
export async function pixel(page, { x, y }) {
  const shot = await page.screenshot({
    clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 },
  });
  return page.evaluate(
    async (src) => {
      const image = new window.Image();
      image.src = src;
      await image.decode();
      const g = document.createElement('canvas').getContext('2d');
      g.drawImage(image, 0, 0);
      return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3);
    },
    `data:image/png;base64,${shot.toString('base64')}`,
  );
}
