// The drawn question of a trip (extension/rail/trip.js) in real Chromium, over a page with ChatGPT's
// nesting around a question (test/fixtures/page/live-snapshot.html). The question asked for is drawn
// from another one's look while its own turn counts as unmounted; then the chat is put where the jump
// puts it and the two are compared: their boxes, and their pixels with the chat hidden and without the
// trip.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { after, before } from 'node:test';
import { chromium } from 'playwright';

/* global document, getComputedStyle, requestAnimationFrame, OffscreenCanvas, Image -- run in the page */

const source = fs.readFileSync(new URL('../extension/rail/trip.js', import.meta.url), 'utf8');
const LONG =
  'Why does the planner pick a sequential scan over an index when the predicate matches a large ' +
  'share of the rows, and what would have to change in the statistics for it to change its mind?';
const QUESTIONS = {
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
const NAMES = Object.keys(QUESTIONS);

const bubble = (q) =>
  `<div class="unit"><div class="message"><div data-user-message-bubble="true" class="bubble"><div class="col"><div class="rel"><div><div><div class="text" dir="auto">${q}</div></div></div></div></div></div></div></div>`;
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// `asked`: the question under test, in turn 9 of 12; the others hold `others`. `css`: over the page's.
const html = ({ asked, others = 'Some other question', date = false, css = '', dir = 'ltr' }) => {
  const turn = (i) =>
    `<div class="wrapper"><div data-turn-key="t${i}"><div>${date && i === 5 ? '<div class="date">Today 1:56 PM</div>' : ''}<div class="turn">${bubble(escape(i === 9 ? asked : others))}<div class="answer">An answer. ${'More of it. '.repeat(300)}</div></div></div></div></div>`;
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
  const drawn = () => $('.asked').firstElementChild;
  globalThis.fx = {
    trip,
    turn,
    top,
    sc,
    drawn,
    lines: () => getComputedStyle($('.warp')).visibility,
    // A trip to turn `i` from the chat at turn 5; `el` given: it is mounted.
    go({ i = 9, m = -1, n = 4, text, mounted = false, plain = () => true }) {
      text ??= turn(i).querySelector('.text').textContent.trim();
      const question = { text, el: mounted ? turn(i) : null, y: top(i), inset: 64, plain };
      return trip.depart(turn(5), m, 1, { n, question, max: 12_000 });
    },
    land(i = 9) {
      sc.scrollTop = top(i) - 64;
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

async function open(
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
// The most any channel of any pixel differs between two screenshots, of 255, and how many do.
const difference = (page, a, b) =>
  page.evaluate(
    async (sources) => {
      const [p, q] = await Promise.all(
        sources.map(async (src) => {
          const image = Object.assign(new Image(), { src: `data:image/png;base64,${src}` });
          await image.decode();
          const g = new OffscreenCanvas(image.width, image.height).getContext('2d');
          g.drawImage(image, 0, 0);
          return g.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let max = 0,
        count = 0;
      for (let k = 0; k < p.length; k++) {
        const d = Math.abs(p[k] - q[k]);
        max = Math.max(max, d);
        count += d > 0;
      }
      return { max, count };
    },
    [a, b].map((x) => x.toString('base64')),
  );

// `limit`: how much a channel may differ.
// Draws the question, lands the chat on it and compares: the drawn one over the hidden chat, then the
// real one alone.
async function same(page, name, limit = 8) {
  await page.evaluate(() => globalThis.fx.go({}));
  await page.evaluate(async () => {
    await globalThis.fx.trip.rest();
    globalThis.fx.land();
    await globalThis.fx.frames();
  });
  const [drawn, real] = await page.evaluate(() => globalThis.fx.boxes());
  assert.ok(drawn, `${name}: drawn`);
  for (const k of [0, 1, 2, 3])
    assert.ok(Math.abs(drawn[k] - real[k]) <= 0.1, `${name}: ${drawn} is not ${real}`);
  const [x, y, right, bottom] = real;
  const clip = { x: x - 4, y: y - 4, width: right - x + 8, height: Math.min(bottom, 600) - y + 8 };
  const one = await page.screenshot({ clip });
  await page.evaluate(() => (globalThis.fx.trip.end(), globalThis.fx.frames()));
  const other = await page.screenshot({ clip });
  const { max, count } = await difference(page, one, other);
  assert.ok(max <= limit, `${name}: ${count} channels differ, by up to ${max}`);
}

for (const [where, page$, context, limit] of [
  ['light', {}, {}],
  ['dark, a translucent bubble', {}, { theme: 'dark' }],
  ['a narrow window at 1.25', {}, { width: 700, deviceScaleFactor: 1.25 }],
  ['a page zoomed to 2', {}, { deviceScaleFactor: 2, width: 900, height: 600 }],
  ['a right-to-left page', { dir: 'rtl' }, {}],
  [
    'a border, shadow and fixed width',
    {
      css: '.bubble { max-width:400px; border:2px solid #0a07; box-shadow:0 1px 2px #0003; border-radius:18px 18px 4px 18px }',
    },
    {},
    32, // its translucent border's corners are smoothed over the colour, not over what is behind it
  ],
])
  test(`the drawn question is ChatGPT's, to the pixel: ${where}`, async (t) => {
    await Promise.all(
      NAMES.map(async (name) =>
        same(await open(t, { asked: QUESTIONS[name], ...page$ }, context), name, limit),
      ),
    );
  });

test('the look comes from a question of another length, and from one below a date', async (t) => {
  await same(await open(t, { others: LONG }), 'from a long one');
  await same(await open(t, { others: 'x', asked: LONG, date: true }), 'from below a date');
});

test('it comes in from its own side, farther and longer with the questions between', async (t) => {
  const page = await open(t);
  const motion = (o) =>
    page.evaluate((o) => (globalThis.fx.go(o), globalThis.fx.motion()), { i: 9, ...o });
  for (const [n, ms, px] of [
    [1, 200, 40],
    [3, 229, 84],
    [10, 261, 132],
    [20, 280, 160],
    [80, 280, 160],
  ])
    for (const m of [1, -1]) {
      const { frames, duration, easing, fill } = await motion({ m, n });
      assert.equal(Math.round(duration), ms);
      assert.deepEqual([easing, fill], ['cubic-bezier(0.16, 1, 0.3, 1)', 'backwards']);
      const y = parseFloat(frames[0].transform.slice('translateY('.length));
      assert.equal(Math.round(y), -m * px, 'from above for an earlier question');
      assert.deepEqual(
        frames.map((f) => [f.computedOffset, +f.opacity]),
        [
          [0, 0],
          [0.45, 1],
          [1, 1],
        ],
      );
    }
  const low = await open(t, {}, { height: 500 });
  const from = await low.evaluate(
    () => (globalThis.fx.go({ n: 20 }), globalThis.fx.motion().frames[0].transform),
  );
  assert.equal(from, 'translateY(100px)', 'at most a fifth of the chat');
});

test('reduced motion: the question fades in at its place', async (t) => {
  const page = await open(t, {}, { reducedMotion: 'reduce' });
  const { frames, top } = await page.evaluate(() => {
    const top = globalThis.fx.sc.scrollTop;
    globalThis.fx.go({ n: 20 });
    return { ...globalThis.fx.motion(), top: globalThis.fx.sc.scrollTop - top };
  });
  assert.deepEqual(
    frames.map((f) => f.transform ?? 'none'),
    ['none', 'none', 'none'],
  );
  assert.equal(top, 0);
});

test('not drawn: nothing on the page to copy, no text, or no room; only the chat fades', async (t) => {
  const picture = 'an <img alt="">';
  for (const [why, page$, go, context] of [
    ['no bubble', { css: '' }, { bare: true }],
    ['no text', {}, { text: '' }],
    ['a target that holds more than text', {}, { mounted: true, inject: picture }],
    ['a very short window', {}, {}, { height: 210 }],
  ]) {
    const page = await open(t, page$, context);
    const got = await page.evaluate(({ bare, inject, ...go }) => {
      const { fx } = globalThis;
      if (bare)
        for (const b of document.querySelectorAll('.bubble'))
          b.removeAttribute('data-user-message-bubble');
      if (inject) fx.turn(9).querySelector('.text').innerHTML = inject;
      fx.go({ text: 'A question', ...go });
      return [fx.trip.asked, !!fx.drawn(), fx.lines(), fx.fades(fx.content)];
    }, go);
    assert.deepEqual(got, [false, false, 'hidden', [[[1, 0], 0, 140]]], why);
  }
});

test('the first question stops where the chat’s top leaves it, the last where its end does', async (t) => {
  const page = await open(t, {
    css: '[data-turn-key=t11] .answer { height:60px; overflow:hidden }',
  });
  for (const i of [0, 11]) {
    const [drawn, real] = await page.evaluate(async (i) => {
      const { fx } = globalThis;
      fx.sc.scrollTop = fx.top(5) - 64;
      fx.go({ i });
      await fx.trip.rest();
      fx.land(i);
      const boxes = fx.boxes(i);
      fx.trip.end();
      return boxes;
    }, i);
    assert.deepEqual(drawn, real, `question ${i}`);
    assert.notEqual(Math.round(real[1]), 64, 'control: not at the usual spot');
  }
});

test('arriving: the same question stays until the chat is there, another one fades out', async (t) => {
  const page = await open(t);
  for (const [other, fades] of [
    [null, [[1, 0], 500, 1]],
    ['Edited since', [[1, 0], 0, 200]],
  ]) {
    const got = await page.evaluate(async (other) => {
      const { fx } = globalThis;
      if (other) fx.turn(9).querySelector('.text').textContent = other;
      fx.sc.scrollTop = fx.top(5) - 64;
      await fx.go({ text: 'Hi' });
      await fx.trip.rest();
      fx.land();
      fx.sc.scrollTop += 2; // as close as the jump puts it
      const el = fx.drawn();
      const done = fx.trip.arrive(0, () => fx.top(9) - 64, fx.turn(9));
      const got = [fx.fades(el).at(-1), fx.fades(fx.content)];
      await done;
      return [...got, !!fx.drawn(), fx.trip.active, getComputedStyle(fx.content).opacity];
    }, other);
    assert.deepEqual(got, [fades, [[[0, 1], 0, 200]], false, false, '1'], String(other));
  }
});

test('a new click replaces the question at once; ending leaves nothing', async (t) => {
  const page = await open(t);
  const got = await page.evaluate(async () => {
    const { fx } = globalThis,
      show = (i, m) => {
        const question = {
          text: `Question ${i}`,
          el: null,
          y: fx.top(i),
          inset: 64,
          plain: () => true,
        };
        fx.trip.redirect(m, i, { n: 3, question, max: 12_000 });
        return [fx.drawn().textContent, fx.drawn().parentNode.childElementCount];
      };
    await fx.go({});
    const out = [show(2, 1), show(7, -1)];
    out.push(fx.fades(fx.content));
    fx.trip.end();
    out.push(!!fx.drawn(), getComputedStyle(fx.content).opacity, fx.trip.active);
    return out;
  });
  assert.deepEqual(got, [
    ['Question 2', 1],
    ['Question 7', 1],
    [[[1, 0], 0, 140]],
    false,
    '1',
    false,
  ]);
});

test('hidden from screen readers and the pointer, and not shown while the rail is off', async (t) => {
  const page = await open(t);
  const got = await page.evaluate(async () => {
    const { fx } = globalThis;
    await fx.go({});
    await fx.trip.rest();
    const [x, y] = fx.boxes()[0],
      layer = fx.drawn().parentNode;
    const hit = document.elementFromPoint(x + 5, y + 5);
    layer.getRootNode().host.removeAttribute('data-on');
    return [layer.getAttribute('aria-hidden'), fx.sc.contains(hit), fx.drawn().offsetWidth];
  });
  assert.deepEqual(got, ['true', true, 0]);
});

// Goes to question 9 and waits until it stands, the chat hidden; with `arrive`, the chat has begun to
// fade in under it. Then `change()` in the page. What is drawn before it, two frames after it, and at
// the end; and the chat's opacity then.
const after9 = (page, { arrive = false, change }) =>
  page.evaluate(
    async ([arrive, change]) => {
      const { fx } = globalThis;
      await fx.go({});
      await fx.trip.rest();
      fx.land();
      const arriving = () => fx.trip.arrive(0, () => fx.top(9) - 64, fx.turn(9));
      const done = arrive ? arriving() : null;
      await fx.frames();
      const out = [!!fx.drawn()];
      new Function(change)();
      await fx.frames();
      out.push(!!fx.drawn());
      await (done ?? arriving());
      const chat = getComputedStyle(document.querySelector('.content'));
      return [...out, !!fx.drawn(), chat.opacity, fx.trip.active];
    },
    [arrive, change],
  );
const GOES = [true, false, false, '1', false],
  STAYS = [true, true, false, '1', false];

test('the chat moves or narrows while the question waits (a side chat, the sidebar): it goes', async (t) => {
  for (const [change, want] of [
    [`fx.sc.style.flex = 'none'; fx.sc.style.width = '500px'`, GOES],
    [`document.querySelector('aside').style.width = '0'`, GOES],
    [`fx.content.replaceWith(fx.content.cloneNode(true))`, GOES],
    [`document.title = 'nothing of it'`, STAYS],
  ])
    assert.deepEqual(await after9(await open(t), { change }), want, change);
});

test('the question it lies over changes while the chat arrives: it goes', async (t) => {
  const above = `const row = document.createElement('div'); row.style.height = '60px'; fx.turn(9).prepend(row);`,
    again = `const b = fx.turn(9).querySelector('.bubble'); b.replaceWith(b.cloneNode(true));`;
  for (const [change, want] of [
    [`document.querySelector('aside').style.width = '0'`, GOES],
    [above + again, GOES],
    [`document.documentElement.dataset.theme = 'dark'`, GOES],
    [`fx.turn(9).querySelector('.text').textContent = 'Edited'`, GOES],
    [again, STAYS], // the same one in the same place
  ])
    assert.deepEqual(await after9(await open(t), { arrive: true, change }), want, change);
});

test('a page that refuses to be read: no question, but the jump goes on and nothing stays', async (t) => {
  const refuse = `const real = getComputedStyle;
    globalThis.getComputedStyle = (el) => {
      if (el.matches('.bubble')) throw new DOMException('refused', 'SecurityError');
      return real(el);
    };`;
  const page = await open(t);
  const got = await page.evaluate(async (refuse) => {
    const { fx } = globalThis;
    new Function(refuse)();
    await fx.go({});
    const out = [fx.trip.active, fx.trip.asked, fx.drawn()];
    fx.land();
    await fx.trip.arrive(-24, () => fx.top(9) - 64, fx.turn(9));
    await new Promise((r) => setTimeout(r, 600));
    return [...out, fx.trip.active, fx.content.getAnimations().length];
  }, refuse);
  assert.deepEqual(got, [true, false, null, false, 0], 'from the start');
  assert.deepEqual(await after9(await open(t), { change: refuse }), [
    true,
    true, // while waiting only the chat's place is read
    false,
    '1',
    false,
  ]);
  assert.deepEqual(await after9(await open(t), { arrive: true, change: refuse }), GOES);
});

test('no canvas is read: a translucent bubble is drawn where Chrome refuses that', async (t) => {
  const page = await open(t, {}, { theme: 'dark' });
  const drawn = await page.evaluate(() => {
    globalThis.CanvasRenderingContext2D.prototype.getImageData = () => {
      throw new DOMException('refused', 'SecurityError');
    };
    globalThis.fx.go({});
    return globalThis.fx.trip.asked;
  });
  assert.equal(drawn, true);
});

test('where the question will be is not taken from turns with a picture above the text', async (t) => {
  const page = await open(t);
  const got = await page.evaluate(async () => {
    const { fx } = globalThis,
      key = (turn) => turn.dataset.turnKey,
      drop = (i) => (fx.turn(i).parentNode.style.height = `${fx.turn(i).offsetHeight}px`);
    for (const i of [4, 5, 6]) {
      const picture = document.createElement('div');
      picture.style.height = '160px';
      fx.turn(i).prepend(picture);
    }
    for (const i of [0, 1, 2, 3, 7, 8, 10, 11]) (drop(i), fx.turn(i).remove());
    const real = fx.turn(9);
    drop(9);
    const y = fx.top(9),
      row = real.parentNode;
    real.remove();
    const go = async (plain) => {
      const question = { text: 'Hi', el: null, y, inset: 64, plain };
      await fx.trip.depart(fx.turn(5), -1, 1, { n: 4, question, max: 12_000 });
      await fx.trip.rest();
      const drawn = fx.drawn()?.firstElementChild.getBoundingClientRect().top;
      fx.trip.end();
      return drawn;
    };
    const none = await go(() => false),
      copied = await go((turn) => key(turn) !== 't4'); // t4's too, had it been left in: 160 px lower
    fx.turn(4).firstElementChild.remove();
    const right = await go((turn) => key(turn) === 't4');
    row.append(real);
    fx.sc.scrollTop = fx.top(9) - 64;
    return [none ?? null, copied > right + 100, Math.abs(right - fx.boxes()[1][1]) <= 0.5];
  });
  assert.deepEqual(got, [null, true, true]);
});
