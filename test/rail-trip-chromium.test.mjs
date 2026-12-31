// The drawn question of a trip (extension/rail/trip.js) in real Chromium, over a page with ChatGPT's
// nesting around a question (test/fixtures/page/live-snapshot.html). The question asked for is drawn
// from another one's look while its own turn counts as unmounted; then the chat is put where the jump
// puts it and the two are compared: their boxes, and their pixels with the chat hidden and without the
// trip.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LONG, QUESTIONS, NAMES, open } from './helpers/rail-trip-page.mjs';

/* global document, getComputedStyle, OffscreenCanvas, Image -- run in the page */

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

test('not drawn: nothing on the page to copy, no text, or no room; the chat fades, and rows stand in where a column is known', async (t) => {
  const picture = 'an <img alt="">';
  for (const [why, page$, go, rows, context] of [
    ['no bubble', { css: '' }, { strip: true }, 0],
    ['no text', {}, { text: '' }, 1],
    ['a target that holds more than text', {}, { mounted: true, inject: picture }, 1],
    ['a very short window', {}, {}, 1, { height: 210 }],
  ]) {
    const page = await open(t, page$, context);
    const got = await page.evaluate(({ strip, inject, ...go }) => {
      const { fx } = globalThis;
      if (strip)
        for (const b of document.querySelectorAll('.bubble'))
          b.removeAttribute('data-user-message-bubble');
      if (inject) fx.turn(9).querySelector('.text').innerHTML = inject;
      fx.go({ text: 'A question', ...go });
      return [fx.trip.asked, !!fx.drawn(), fx.rows().length, fx.lines(), fx.fades(fx.content)];
    }, go);
    assert.deepEqual(got, [false, false, rows, 'hidden', [[[1, 0], 0, 140]]], why);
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

test('rows stand in for the answer from 300 ms on, under the question or where the target lands, and go as it arrives', async (t) => {
  for (const [page$, go, context] of [
    [{}, {}],
    [{ dir: 'rtl' }, {}],
    [{}, { bare: true }],
    [{}, {}, { reducedMotion: 'reduce' }],
  ]) {
    const page = await open(t, page$, context),
      why = JSON.stringify([page$, go, context]);
    const got = await page.evaluate(async (go) => {
      const { fx } = globalThis;
      fx.go(go);
      const [rows] = fx.rows(),
        light = rows.firstElementChild.getAnimations().length,
        come = fx.fades(rows);
      await fx.trip.rest();
      const at = fx.box(rows),
        under = go.bare ? 64 - 60 : fx.boxes()[0][3];
      await new Promise((r) => setTimeout(r, 600));
      const seen = getComputedStyle(rows).opacity,
        mirrored = getComputedStyle(rows).transform !== 'none';
      fx.land();
      const done = fx.trip.arrive(0, () => fx.top(9) - 64, fx.turn(9)),
        leave = fx.fades(rows).at(-1);
      await done;
      const answer = fx.box(fx.turn(9).querySelector('.turn'));
      return [
        ...[come, light, seen, mirrored, leave, fx.rows().length],
        ...[at[1] - under, at[0] - answer[0], at[2] - answer[2]],
      ];
    }, go);
    assert.deepEqual(
      got,
      [
        ...[[[[0, 1], 300, 200]], context ? 0 : 1, '1', page$.dir === 'rtl', [[1, 0], 0, 140], 0],
        ...[60, 0, 0],
      ],
      why,
    );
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
        fx.trip.redirect(m, i, { n: 3, question, inset: 64, max: 12_000 });
        return [fx.drawn().textContent, fx.drawn().parentNode.childElementCount, fx.rows().length];
      };
    await fx.go({});
    const out = [show(2, 1), show(7, -1)];
    out.push(fx.fades(fx.content));
    fx.trip.end();
    out.push(!!fx.drawn(), getComputedStyle(fx.content).opacity, fx.trip.active);
    return out;
  });
  assert.deepEqual(got, [
    ['Question 2', 2, 1],
    ['Question 7', 2, 1],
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

test('a picture above the text of the question its look comes from does not move it', async (t) => {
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
      copied = await go((turn) => key(turn) !== 't4'); // t5 and t6 have one
    fx.turn(4).firstElementChild.remove();
    const right = await go((turn) => key(turn) === 't4');
    row.append(real);
    fx.sc.scrollTop = fx.top(9) - 64;
    return [none ?? null, copied === right, Math.abs(right - fx.boxes()[1][1]) <= 0.5];
  });
  assert.deepEqual(got, [null, true, true]);
});

test('a date above the question, or above the one its look comes from, moves neither', async (t) => {
  for (const date of [[9], [2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]) {
    const page = await open(t, { date });
    const [drawn, real] = await page.evaluate(async () => {
      const { fx } = globalThis;
      // As on the real page, the target's turn isn't there to read yet.
      fx.go({ plain: (turn) => turn !== fx.turn(9) });
      await fx.trip.rest();
      fx.land();
      return fx.boxes();
    });
    assert.equal(drawn[1], 64, `dates above ${date}`);
    assert.deepEqual(drawn, real, `dates above ${date}`);
  }
});

test('drawn at the wrong place (a chat’s end not measured yet), it moves over the real one before the chat shows', async (t) => {
  for (const context of [{}, { reducedMotion: 'reduce' }]) {
    const page = await open(
      t,
      { css: '[data-turn-key=t11] .answer { height:60px; overflow:hidden }' },
      context,
    );
    const got = await page.evaluate(async () => {
      const { fx } = globalThis;
      fx.go({ i: 11, off: -3000 }); // believed to have a long answer under it
      await fx.trip.rest();
      const [believed] = fx.boxes(11),
        rows = fx.box(fx.rows()[0]);
      fx.sc.scrollTop = fx.sc.scrollHeight;
      fx.trip.meet(fx.turn(11));
      await fx.frames(3);
      const [halfway] = fx.boxes(11);
      await fx.trip.rest();
      const [drawn, real] = fx.boxes(11),
        moved = fx.box(fx.rows()[0]);
      const el = fx.drawn(),
        done = fx.trip.arrive(0, () => fx.sc.scrollTop, fx.turn(11)),
        fade = fx.fades(el).at(-1);
      await done;
      return { believed, halfway, drawn, real, rows: moved[1] - rows[1], fade };
    });
    assert.equal(got.believed[1], 64);
    assert.ok(got.real[1] > 200, 'control: it lands elsewhere');
    assert.deepEqual(got.drawn, got.real);
    assert.ok(Math.abs(got.rows - (got.real[1] - 64)) < 0.1, 'the rows go with it');
    if (context.reducedMotion) assert.deepEqual(got.halfway, got.real, 'at once');
    else assert.ok(got.halfway[1] < got.real[1], 'it moves there');
    assert.deepEqual(got.fade, [[1, 0], 500, 1], 'the same question: no second one fades');
  }
});
