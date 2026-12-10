// Issue #223: dev/sources.js reads the active turn's preview items through the MAIN page reader
// (page/reader-main.js previewItemsIn), as seek does, so a bug file's item count and inferred item
// kinds follow ChatGPT's Dil renderer, whose blocks sit in a DilResponseRoot nested inside wrapper
// layers of the markdown root, as well as standard answers. Unit seam: the real sources, page
// reader and recorder over the fake DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../extension/seek/core-main.js');
const { createRecorder } = require('../extension/dev/recorder.js');
const { collect } = require('../extension/dev/sources.js');
const { el, getComputedStyle } = require('./helpers/fake-dom.cjs');

const KEY = 'turn-key-dil',
  MD = { 'data-markdown-text-style': 'assistant-message' };
// The answer's blocks, each with the kind sources.js infers from its tag.
const BLOCKS = [
  ['p', 'paragraph'],
  ['h2', 'heading'],
  ['pre', 'code'],
  ['table', 'table'],
  ['ul', 'list'],
  ['ol', 'list'],
];

// A chat whose one turn holds `answer` (the markdown root's content) under the question bubble,
// with a record of the question and one item per block, the last preview the seek drew.
function active(answer) {
  const turn = el('article', { attrs: { 'data-turn-key': KEY } }, [
    el('div', { attrs: { 'data-user-message-bubble': '' } }),
    el('div', { attrs: MD }, answer),
  ]);
  const sc = el(
    'div',
    { classes: ['thread-scroll-container'], props: { clientHeight: 800, scrollHeight: 800 } },
    [turn],
  );
  const item = (top, extra) => ({ top, h: 20, left: 0, w: 768, text: 'x', math: [], ...extra });
  const record = {
    ready: true,
    h: 400,
    items: [item(0, { user: true }), ...BLOCKS.map((_, i) => item(40 + i * 30))],
  };
  const env = {
    document: el('html', {}, [el('body', {}, [sc])]),
    getComputedStyle,
    now: 5_000,
    core,
    seeking: () => false,
    lastSeek: { turn: 0, offset: 0, layout: true, known: true, textFallback: false },
    cache: { get: (key) => (key === KEY ? record : null), dump: () => ({}) },
    heightCache: () => ({ stats: {} }),
  };
  const snap = createRecorder().snapshot({
    now: 5_000,
    date: new Date(2026, 11, 9),
    bug: 1,
    round: 1,
    version: '0.1.0-alpha.23+dev.1',
    trigger: 'shortcut',
    sources: collect(env),
  });
  return snap.turns.active;
}
const blocks = () => BLOCKS.map(([tag]) => el(tag, { text: 'x' }));
const KINDS = ['user', ...BLOCKS.map(([, kind]) => kind)];

test('a Dil-rendered answer counts and names its blocks, not its wrapper', () => {
  // As test/fixtures/page/dil.html: wrapper layers, one with an empty sibling, then the root.
  const dil = el('div', { classes: ['my-4'], attrs: { 'data-dil-source-message-id': 'm' } }, [
    el('div', {}, [
      el('div'),
      el('div', { classes: ['relative', 'Renderer-ojZscX'] }, [
        el('div', { classes: ['DilRenderer-tB76Jj', 'DilResponseRoot-HfQrEh'] }, blocks()),
      ]),
    ]),
  ]);
  const a = active([dil]);
  assert.equal(a.dom.itemCount, 1 + BLOCKS.length);
  assert.deepEqual(
    a.memory.items.map((it) => it.kind),
    KINDS,
  );
});

test('a standard answer keeps the question bubble and every markdown child as its items', () => {
  const a = active(blocks());
  assert.equal(a.dom.itemCount, 1 + BLOCKS.length);
  assert.deepEqual(
    a.memory.items.map((it) => it.kind),
    KINDS,
  );
});
