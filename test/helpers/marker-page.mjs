// The page of test/bookmark-marker-chromium.test.mjs: a small ChatGPT chat in real Chromium, in
// either answer markup, with every isolated-world script and stylesheet the manifest loads, in its
// order, over stubbed chrome.* APIs (the bookmark store is a Map, filled before the page loads as an
// earlier visit would have left it). `readMarks` reads what the reader sees marked: which characters
// a custom highlight paints, which formulas are filled, and any other box that got a fill or a ring.
// `readDots` reads the margin dots from the pixels drawn beside each paragraph.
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
// break and the next line's indentation in different elements, as on ChatGPT (2026-12-21). Then a
// heading, a quote, and a list whose second item is loose (its text in a <p> with a margin).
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
  '<h3>Keep them fresh</h3>',
  '<blockquote><p>Measure first.</p></blockquote>',
  '<ul><li>Load the rows.</li><li><p>Run ANALYZE again.</p></li><li>Check the plan.</li></ul>',
];
// Each paragraph's text as a bookmark counts it (no button text, a formula's visible glyphs once).
export const TEXT = [
  'The planner reads table statistics gathered by ANALYZE first.',
  'Here the cost is c=a+b per page.',
  `sql${CODE_TEXT}`,
  'pending1204O(n)',
  'Stale statistics mislead it.',
  'sqlVACUUM  orders;ANALYZE;',
  'Keep them fresh',
  'Measure first.',
  'Load the rows.',
  'Run ANALYZE again.',
  'Check the plan.',
];
export const turnHtml = (i, live) =>
  `<article data-turn-key="${question(i)}"><div data-user-message-bubble>Question ${i}</div>` +
  `<div ${live ? 'data-chatgpt-selection-message-id' : 'data-message-author-role="assistant" data-message-id'}="${answer(i)}">` +
  `<div data-markdown-text-style="assistant-message">${blocks(live).join('')}</div></div></article>`;

const TURNS = 3;
// Butter's styles come before the page's own, as Chrome puts an extension's: on equal specificity the
// page wins. The lists' padding and the code label's row are ChatGPT's (2026-12-21).
const html = (
  live,
) => `<!doctype html><html data-theme="light"><head><style>${STYLES}</style><style>
  body { margin: 0; font: 16px/26px sans-serif; background: #fff; color: #000 }
  [data-theme='dark'] body { background: #212121; color: #fff }
  .thread-scroll-container { height: 100vh; overflow-y: scroll }
  .thread-scroll-container > div { position: relative }
  article { width: 640px; margin: 60px auto }
  .surface { border-radius: 16px; background: #f4f4f4 }
  .surface > div:first-child:not([class]) { padding: 12px 22px; line-height: 24px }
  .katex-mathml { position: absolute; clip-path: inset(50%) }
  .base { display: inline-block }
  .viewport { overflow-x: auto }
  h3 { font-size: 24px; line-height: 39px }
  ul { padding-inline-start: 1.625em }
  li { padding-inline-start: 6px }
  li p { margin: 20px 0 }
  blockquote { margin: 0; padding: 0 16px }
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

// One whose selection ran on from `text` in paragraph `para` into the next one. `older`: as saved
// before bookmarks said that they span.
export function spanning(para, text = TEXT[para], { turn = 0, older = false } = {}) {
  const start = TEXT[para].indexOf(text),
    whole = `${TEXT[para].slice(start)}\n${TEXT[para + 1]}`;
  return {
    ...bookmark(para, text, turn),
    end: TEXT[para].length,
    excerpt: whole.replace(/\s+/g, ' '),
    ...(older ? {} : { spans: true }),
  };
}

/* global document, window, CSS, NodeFilter, getComputedStyle, ButterBookmarks -- the functions below run in the page */

// The live `Range`s over what Chrome paints of a highlight's static ones, to read them with: none for
// one that ends past its node's text or whose node left the page.
function stubRanges() {
  window.fxRanges = (highlight) =>
    [...(highlight ?? [])].flatMap((s) => {
      if (!s.startContainer.isConnected || s.endOffset > s.endContainer.length) return [];
      const r = document.createRange();
      r.setStart(s.startContainer, s.startOffset);
      r.setEnd(s.endContainer, s.endOffset);
      return [r];
    });
}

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
  await page.addInitScript(
    `(${stubRanges})();\n(${stubChrome})(${JSON.stringify(rows)});\n${SCRIPTS}`,
  );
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

// An answer's paragraphs, as bookmarks count them: each item of a top-level list on its own.
const ANSWER = '[data-markdown-text-style]',
  PARAS = `${ANSWER} > :not(ul, ol), ${ANSWER} > :is(ul, ol) > li`;

// What is marked now, for each paragraph that has any: `{ para, text, colour }` for painted text
// (with its turn when it is not the first), `{ para, formula, colour }` for a formula's filled boxes
// and `{ para, box }` for any other element with a fill or a shadow that the page didn't give it. Text
// counts once however many ranges cover it.
export const readMarks = (page) =>
  page.evaluate((PARAS) => {
    const clear = 'rgba(0, 0, 0, 0)',
      out = [];
    document.querySelectorAll('article').forEach((turn, t) =>
      turn.querySelectorAll(PARAS).forEach((p, para) => {
        const at = t ? { turn: t, para } : { para };
        for (const [name, highlight] of CSS.highlights) {
          const colour = getComputedStyle(p, `::highlight(${name})`).backgroundColor;
          if (colour === clear) continue;
          const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT),
            ranges = window.fxRanges(highlight);
          let text = '';
          for (let n = walk.nextNode(); n; n = walk.nextNode())
            for (let i = 0; i < n.data.length; i++)
              if (ranges.some((r) => r.comparePoint(n, i) === 0 && r.comparePoint(n, i + 1) === 0))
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
  }, PARAS);

// Draws `shot` on a canvas in the page and calls `read(g, arg)` there with its 2D context.
const inShot = (page, shot, read, arg) =>
  page.evaluate(
    `(async () => {
      const image = new Image();
      image.src = 'data:image/png;base64,${shot.toString('base64')}';
      await image.decode();
      const g = Object.assign(document.createElement('canvas'), {
        width: image.width,
        height: image.height,
      }).getContext('2d');
      g.drawImage(image, 0, 0);
      return (${read})(g, ${JSON.stringify(arg)});
    })()`,
  );

// The colour drawn at a point, `[r, g, b]`.
export async function pixel(page, { x, y }) {
  const shot = await page.screenshot({
    clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 },
  });
  return inShot(page, shot, (g) => [...g.getImageData(0, 0, 1, 1).data].slice(0, 3));
}

// The margin dots drawn in the view now: whatever is painted in colour (the page itself is grey) from
// 40 px outside the answer up to 4 px from a paragraph's own text (a letter can lean out of its line,
// with coloured edges), on the side its lines start. For each
// paragraph that has any, `{ para, colour, width, height, gap, off, out }`: the colour at its middle,
// its size, the px between it and the paragraph's content, how far its middle is below the middle of
// the paragraph's first line, and how far it reaches outside the answer.
export const readDots = async (page) =>
  inShot(
    page,
    await page.screenshot(),
    (g, PARAS) => {
      const out = [];
      document.querySelectorAll('article').forEach((turn, t) =>
        turn.querySelectorAll(PARAS).forEach((p, para) => {
          const box = p.getBoundingClientRect(),
            answer = p.closest('[data-markdown-text-style]').getBoundingClientRect(),
            style = getComputedStyle(p),
            rtl = style.direction === 'rtl',
            content = rtl
              ? box.right - parseFloat(style.paddingRight)
              : box.left + parseFloat(style.paddingLeft);
          const [from, to] = (
            rtl ? [content + 4, answer.right + 40] : [answer.left - 40, content - 4]
          ).map((x) => Math.max(0, Math.round(x)));
          const top = Math.max(0, Math.round(box.top)),
            height = Math.min(window.innerHeight, Math.round(box.bottom)) - top;
          if (height <= 0) return;
          const { data } = g.getImageData(from, top, to - from, height),
            xs = [],
            ys = [];
          for (let i = 0; i < data.length; i += 4) {
            const rgb = data.slice(i, i + 3);
            if (Math.max(...rgb) - Math.min(...rgb) < 40) continue;
            xs.push(from + ((i / 4) % (to - from)));
            ys.push(top + Math.floor(i / 4 / (to - from)));
          }
          if (!xs.length) return;
          const left = Math.min(...xs),
            right = Math.max(...xs) + 1,
            upper = Math.min(...ys),
            lower = Math.max(...ys) + 1;
          const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT),
            r = document.createRange();
          r.setStart(walk.nextNode(), 0);
          r.setEnd(walk.currentNode, 1);
          const line = r.getClientRects()[0];
          out.push({
            ...(t ? { turn: t, para } : { para }),
            colour: [...g.getImageData((left + right) >> 1, (upper + lower) >> 1, 1, 1).data]
              .slice(0, 3)
              .join(' '),
            width: right - left,
            height: lower - upper,
            gap: rtl ? left - content : content - right,
            off: (upper + lower) / 2 - (line.top + line.bottom) / 2,
            out: rtl ? right - answer.right : answer.left - left,
          });
        }),
      );
      return out;
    },
    PARAS,
  );
