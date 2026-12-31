// The trip (extension/rail/trip.js, rail/rows.js) over a page with ChatGPT's nesting around a question, in real
// Chromium: `open(t, page, context)` for test/rail-trip-chromium.test.mjs.
import fs from 'node:fs';
import { after, before } from 'node:test';
import { chromium } from 'playwright';

/* global document, getComputedStyle, requestAnimationFrame -- run in the page */

const source = ['rows', 'look', 'trip']
  .map((name) =>
    fs.readFileSync(new URL(`../../extension/rail/${name}.js`, import.meta.url), 'utf8'),
  )
  .join('\n');
export const LONG =
  'Why does the planner pick a sequential scan over an index when the predicate matches a large ' +
  'share of the rows, and what would have to change in the statistics for it to change its mind?';
export const QUESTIONS = {
  short: 'Hi',
  long: LONG,
  paragraphs: `First line,  two spaces\tand a tab\n\n${LONG}\n  - indented`,
  word: `https://example.com/${'a-very-long-path/'.repeat(12)}`,
  chinese: '新手第一次做面包,买高筋面粉还是中筋面粉?酵母要先用温水泡开吗?'.repeat(3),
  japanese: '直前の返信を編集するにはどうすればいいですか。骨、刃、海',
  arabic: 'ما الفرق بين الفهرس والمسح التسلسلي في PostgreSQL؟ '.repeat(3),
  hebrew: 'שאלה קצרה (abc) 123',
  emoji: 'fi ffl AV To 👩‍👩‍👧 ¿Qué? <b>&amp;',
};
export const NAMES = Object.keys(QUESTIONS);

const bubble = (q) =>
  `<div class="unit"><div class="message"><div data-user-message-bubble="true" class="bubble"><div class="col"><div class="rel"><div><div><div class="text" dir="auto">${q}</div></div></div></div></div></div></div></div>`;
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// `asked`: the question under test, in turn 9 of 12; the others hold `others`. `css`: over the page's.
// `date`: the turns with a date above their question (true: turn 5).
const html = ({ asked, others = 'Some other question', date = false, css = '', dir = 'ltr' }) => {
  const turn = (i) =>
    `<div class="wrapper"><div data-turn-key="t${i}"><div>${(date === true ? [5] : date || []).includes(i) ? '<div class="date">Today 1:56 PM</div>' : ''}<div class="turn">${bubble(escape(i === 9 ? asked : others))}<div class="answer">An answer. ${'More of it. '.repeat(300)}</div></div></div></div></div>`;
  return `<!doctype html><html lang="en" dir="${dir}"><style>
    :root { --bg:#fff; --fg:#0d0d0d; --bubble:#f4f4f4 } :root[data-theme=dark] { --bg:#212121; --fg:#ececec; --bubble:#323232d9; color-scheme:dark }
    * { box-sizing:border-box } body { margin:0; background:var(--bg); color:var(--fg); font:16px/24px system-ui, sans-serif }
    .app { display:flex } aside { width:260px; flex:none }
    .thread-scroll-container { flex:1; min-width:0; height:100vh; overflow-y:auto; overflow-anchor:none; padding-top:52px }
    .column { max-width:768px; margin:0 auto; padding:0 16px 200px } .window { display:flex; flex-direction:column; gap:12px }
    .turn { display:flex; flex-direction:column; gap:6px } .message { display:flex; flex-direction:column; align-items:flex-end; width:100% }
    .date { text-align:center; padding:16px }
    .bubble { min-width:0; max-width:70%; overflow:hidden; overflow-wrap:break-word; padding:10px 16px; border-radius:18px; position:relative; text-align:start; background:var(--bubble) }
    .col { display:flex; flex-direction:column; align-items:flex-end } .rel { position:relative; width:100%; min-width:0; line-height:1.625 } .text { white-space:pre-wrap; letter-spacing:-.1px }
    ${css}</style><div class="app"><aside></aside><div class="thread-scroll-container"><div class="column"><div class="content"><div class="window">${Array.from({ length: 12 }, (_, i) => turn(i)).join('')}</div></div></div></div></div>`;
};

// In the page: the trip over it, and what the tests ask of it.
const install = () => {
  const host = document.createElement('div');
  host.toggleAttribute('data-on', true);
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>:host { all: initial; position: fixed; top: 0; right: 0; width: 0; height: 0; z-index: 20; display: block } ${globalThis.ButterRailTrip.CSS}</style><div class="warp"><div class="streak"></div></div><div class="asked" aria-hidden="true"></div>`;
  const $ = (s) => root.querySelector(s),
    sc = document.querySelector('.thread-scroll-container');
  // As rail/model.js places it: between ChatGPT's header (52 px) and its composer.
  host.style.setProperty('--wt', '52px');
  host.style.setProperty('--wh', `${sc.clientHeight - 52 - 120}px`);
  const trip = globalThis.ButterRailTrip({
    warp: $('.warp'),
    streak: $('.streak'),
    asked: $('.asked'),
    scroller: () => sc,
  });
  const turn = (i) => document.querySelector(`[data-turn-key="t${i}"]`),
    top = (i) =>
      turn(i).getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop,
    box = (el) => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      return [left, top, right, bottom].map((v) => Math.round(v * 100) / 100);
    };
  const drawn = () => $('.asked > :not(.standin)');
  globalThis.fx = {
    trip,
    turn,
    top,
    sc,
    drawn,
    rows: () => root.querySelectorAll('.standin'),
    box,
    lines: () => getComputedStyle($('.warp')).visibility,
    // A trip to turn `i` from the chat at turn 5; `el` given: it is mounted.
    // `off`: how far from its turn's place the jump believes it to be.
    go({ i = 9, m = -1, n = 4, text, mounted = false, plain = () => true, bare = false, off = 0 }) {
      text ??= turn(i).querySelector('.text').textContent.trim();
      const question = { text, el: mounted ? turn(i) : null, y: top(i) + off, inset: 64, plain };
      return trip.depart(turn(5), m, 1, {
        n,
        question: bare ? null : question,
        inset: 64,
        max: 12_000,
      });
    },
    land(i = 9) {
      sc.scrollTop += turn(i).querySelector('.bubble').getBoundingClientRect().top - 64;
    },
    boxes: (i = 9) => [
      drawn() && box(drawn().firstElementChild),
      box(turn(i).querySelector('.bubble')),
    ],
    motion() {
      const a = drawn()?.getAnimations()[0];
      return a && { frames: a.effect.getKeyframes(), ...a.effect.getTiming() };
    },
    fades: (el) =>
      el.getAnimations().map((a) => {
        const { delay, duration } = a.effect.getTiming();
        return [a.effect.getKeyframes().map((k) => +k.opacity), delay, duration];
      }),
    content: document.querySelector('.content'),
    frames: (n = 2) =>
      new Promise((r) => {
        const step = () => (n-- ? requestAnimationFrame(step) : r());
        step();
      }),
  };
  sc.scrollTop = top(5) - 64;
};

let browser;
// Without coloured smoothing of text: whether Chrome uses it depends on how it splits a page into layers.
before(async () => (browser = await chromium.launch({ args: ['--disable-lcd-text'] })));
after(() => browser?.close());

export async function open(
  t,
  page$ = {},
  { theme = 'light', width = 1300, height = 800, ...context } = {},
) {
  const page = await browser.newPage({ viewport: { width, height }, ...context });
  t.after(() => page.close());
  await page.setContent(html({ asked: QUESTIONS.short, ...page$ }));
  await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
  await page.evaluate(source);
  await page.evaluate(install);
  return page;
}
