// dev/sources.js: the bug file's turns, read from planted page state (a fake DOM and the seek
// preview's state), through the real recorder and its privacy filter.
const test = require('node:test');
const assert = require('node:assert/strict');
const { createRecorder, serialize } = require('../extension/dev/recorder.js');
const { collect } = require('../extension/dev/sources.js');
const { el, getComputedStyle, reads } = require('./helpers/fake-dom.cjs');

const QUESTION = 'Why does the integral of x squared from zero to one equal one third?',
  ANSWER = 'Because the antiderivative is x cubed over three.',
  TEX = '\\int_0^1 x^2\\,dx = \\tfrac13',
  CONV = '6a1f0c2e-8b7d-4c3e-9f10-2d4b6a8c0e12',
  MESSAGE = 'b2c4d6e8-1a3c-4e5f-8a9b-0c1d2e3f4a5b',
  URL = `https://chatgpt.com/c/${CONV}`;
const KEYS = ['turn-key-alpha', 'turn-key-beta', 'turn-key-gamma'];

// Three turns: the first two mounted (the second holds math, one formula not yet typeset), the
// third only in the virtualizer.
function page({ fiber = true, mutate = () => {} } = {}) {
  const turn = (i, extra = []) =>
    el(
      'article',
      {
        attrs: { 'data-turn-key': KEYS[i], 'data-testid': `conversation-turn-${i + 1}` },
        rect: { top: 100 + i * 600, height: 560 },
      },
      [
        el('div', {
          attrs: { 'data-user-message-bubble': '' },
          text: QUESTION,
          rect: { top: 110 + i * 600, height: 40 },
        }),
        el(
          'div',
          {
            attrs: { 'data-markdown-text-style': 'assistant-message', 'data-message-id': MESSAGE },
            classes: ['markdown', 'prose', `w-[${CONV}]`],
          },
          [
            el('p', { text: ANSWER, rect: { top: 160 + i * 600, height: 52 } }),
            el('a', { attrs: { href: URL }, text: URL }),
            ...extra,
          ],
        ),
      ],
    );
  const katex = el('span', { classes: ['katex'] }, [
    el('span', { classes: ['katex-mathml'] }, [
      el('math', {}, [el('semantics', {}, [el('mrow')])]),
    ]),
    el('span', { classes: ['katex-html'], attrs: { 'aria-hidden': 'true' } }),
  ]);
  const typeset = el('div', { attrs: { 'data-math-source': TEX }, classes: ['katex-display'] }, [
    katex,
  ]);
  const raw = el('div', { attrs: { 'data-math-source': TEX }, text: TEX });
  const turns = [turn(0), turn(1, [typeset, raw])];
  const rows = turns.map((t, i) => el('div', { rect: { top: 90 + i * 600, height: 580 } }, [t]));
  const sc = el(
    'div',
    {
      classes: ['thread-scroll-container'],
      clientWidth: 900,
      props: { clientHeight: 800, scrollHeight: 2400 },
    },
    [el('div', {}, rows)],
  );
  if (fiber)
    turns[0]['__reactFiber$abc'] = {
      memoizedProps: {},
      return: {
        memoizedProps: { entries: KEYS.map((turnKey) => ({ turnKey })), RowComponent() {} },
        memoizedState: {
          memoizedState: { other: 1 },
          next: { memoizedState: { [KEYS[0]]: 580, [KEYS[1]]: 580, [KEYS[2]]: 640 }, next: null },
        },
      },
    };
  const shadow = el('div', {}, [
    el('div', { classes: ['est'], props: { hidden: true } }),
    el('div', { classes: ['it'], text: ANSWER, style: { top: '160px' }, rect: { height: 52 } }),
    el('div', {
      classes: ['it', 'math', 'display'],
      text: TEX,
      style: { top: '220px' },
      rect: { height: 60 },
    }),
  ]);
  const document = el('html', {}, [el('body', {}, [sc])]);
  const env = {
    document,
    getComputedStyle,
    seeking: () => true,
    lastSeek: { turn: 1, offset: 40, layout: true, known: true, textFallback: false },
    previewRoot: () => shadow,
  };
  mutate(env, { sc, turns, shadow });
  return env;
}
const snapshot = (sources) =>
  createRecorder().snapshot({
    now: 5_000,
    date: new Date(2026, 10, 8, 21, 14, 3),
    bug: 1,
    round: 1,
    version: '0.1.0-alpha.15+dev.1',
    trigger: 'shortcut',
    sources,
  });

test('turns carry the documented fields from planted page state', () => {
  const snap = snapshot(collect(page()));
  const { order, active, math } = snap.turns;
  assert.deepEqual(order, {
    count: 3,
    mounted: 2,
    fiberFound: true,
    idsFromFallback: false,
    idsReason: null,
  });

  assert.equal(active.turnIndex, 1);
  assert.equal(active.selection, 'active-preview-update');
  assert.deepEqual(
    { ...active.preview, renderedItems: active.preview.renderedItems.length },
    {
      active: true,
      updateTurnIndex: 1,
      offset: 40,
      layout: true,
      known: true,
      textFallback: false,
      estimateVisible: false,
      renderedItems: 2,
    },
  );
  assert.deepEqual(active.preview.renderedItems[1], {
    classes: ['it', 'math', 'display'],
    height: 60,
    top: 220,
    textLength: TEX.length,
    flags: { tallerThan300: false, zeroTextLength: false, textLengthUnavailable: false },
  });
  assert.equal(active.dom.mounted, true);
  assert.equal(active.dom.itemCount, 5); // bubble, p, a, typeset formula, raw formula
  const root = active.dom.turn[0];
  assert.deepEqual(root.dataAttributeNames, ['data-turn-key', 'data-testid']);
  assert.equal(root.tag, 'article');
  assert.equal(root.parent, null);
  assert.equal(root.height, 560);
  const column = active.dom.turn.find((n) =>
    n.dataAttributeNames?.includes('data-markdown-text-style'),
  );
  assert.deepEqual(column.classes, ['markdown', 'prose']);
  assert.equal(column.classCount, 3);
  // The KaTeX subtree is one node with a count, not dozens of spans.
  const formula = active.dom.turn.find((n) => n.classes.includes('katex'));
  assert.equal(formula.collapsed, 5);
  assert.equal(
    active.dom.turn.some((n) => n.tag === 'semantics'),
    false,
  );

  assert.deepEqual(math, [
    {
      index: 0,
      formulas: 0,
      withoutKatex: 0,
      katexError: 0,
      mathmlOnly: 0,
      partsNoRoot: 0,
      rawText: 0,
      empty: 0,
      other: 0,
      missingInsideCvBlock: 0,
      displayMissing: 0,
    },
    {
      index: 1,
      formulas: 2,
      withoutKatex: 1,
      katexError: 0,
      mathmlOnly: 0,
      partsNoRoot: 0,
      rawText: 1,
      empty: 0,
      other: 0,
      missingInsideCvBlock: 0,
      displayMissing: 1,
    },
  ]);

  assert.equal(snap.redacted, 0);
});

test('no question or answer text, TeX, IDs or URLs from the page reach the file', () => {
  const snap = snapshot(collect(page()));
  const text = serialize(snap);
  for (const planted of [QUESTION, ANSWER, TEX, CONV, MESSAGE, URL, 'chatgpt.com', ...KEYS])
    assert.ok(!text.includes(planted), `leaks ${planted}`);
});

test('collecting reads no layout or style; the snapshot reads them afterwards', () => {
  const env = page();
  reads.length = 0;
  const sources = collect(env);
  assert.equal(reads.length, 0, `read while collecting: ${JSON.stringify(reads)}`);
  snapshot(sources);
  assert.ok(reads.length > 0);
});

test('a failing part of turns becomes unavailable and the rest still saves', () => {
  const cases = {
    'active: the preview root throws': [
      (env) =>
        (env.previewRoot = () => {
          throw new Error();
        }),
      ['turns', 'active'],
    ],
    'math: a formula query throws': [
      (env, { turns }) => {
        for (const t of turns)
          t.querySelectorAll = (s) => {
            if (s === '[data-math-source]') throw new Error();
            return Object.getPrototypeOf(t).querySelectorAll.call(t, s);
          };
      },
      ['turns', 'math'],
    ],
  };
  for (const [name, [mutate, [group, part]]] of Object.entries(cases)) {
    const snap = snapshot(collect(page({ mutate: (env, refs) => mutate(env, refs) })));
    assert.deepEqual(snap[group][part], { unavailable: 'error' }, name);
    for (const other of ['order', 'active', 'math'])
      if (other !== part)
        assert.equal(snap.turns[other].unavailable, undefined, `${name}: turns.${other}`);
    assert.doesNotMatch(serialize(snap), /chatgpt|integral/, name);
  }
});

test('without the virtualizer, turn order is the mounted turns, flagged ids-from-dom', () => {
  const snap = snapshot(collect(page({ fiber: false })));
  assert.deepEqual(snap.turns.order, {
    count: 2,
    mounted: 2,
    fiberFound: false,
    idsFromFallback: true,
    idsReason: 'ids-from-dom',
  });
  assert.equal(snap.turns.active.turnIndex, 1);
});

test('no visible conversation scroller: turns parts say so', () => {
  const env = page();
  env.document = el('html', {}, [el('body')]);
  const snap = snapshot(collect(env));
  for (const part of ['order', 'active', 'math'])
    assert.deepEqual(snap.turns[part], { unavailable: 'no-scroller' }, part);
});

test('no seek yet: the active part says none and reads no turn', () => {
  const env = page();
  env.lastSeek = null;
  env.seeking = () => false;
  assert.deepEqual(snapshot(collect(env)).turns.active, { turnIndex: null, selection: 'none' });
  env.lastSeek = { turn: 0, offset: 0, layout: true, known: true, textFallback: false };
  const active = snapshot(collect(env)).turns.active;
  assert.equal(active.selection, 'last-seek-update');
  assert.equal(active.preview.active, false);
  assert.equal(active.dom.mounted, true);
});

test('a huge turn structure stops at the node cap and says it was truncated', () => {
  const env = page({
    mutate: (env, { turns }) => {
      const md = turns[1].children[1];
      for (let i = 0; i < 3_000; i++) md.append(el('p', { text: ANSWER }));
    },
  });
  const { dom } = snapshot(collect(env)).turns.active;
  assert.equal(dom.truncated, true);
  assert.equal(dom.turn.length, 1_000);
  assert.equal(dom.itemCount, 3_005);
});
