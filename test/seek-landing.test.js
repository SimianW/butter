// The seek preview's render and landing (seek/preview-main.js, landing-check-main.js): the render
// before rail state, ink checks, excerpts, and valid scroll destinations. Unit seam, the MAIN-world
// scripts in a vm.
const test = require('node:test'),
  assert = require('node:assert/strict'),
  status = require('../extension/shared/status.js');
const vm = require('node:vm'),
  fs = require('node:fs'),
  crypto = require('node:crypto').webcrypto;
const seek = require(
    process.env.REVIEW_SOURCE
      ? process.env.REVIEW_SOURCE + '/seek/core-main.js'
      : '../extension/seek/core-main.js',
  ),
  landingCheck = require(
    process.env.REVIEW_SOURCE
      ? process.env.REVIEW_SOURCE + '/seek/landing-check-main.js'
      : '../extension/seek/landing-check-main.js',
  );
const conv = '00000000-0000-0000-0000-000000000000';
const record = {
  conv,
  ready: true,
  removed: true,
  h: 500,
  rowH: 520,
  w: 768,
  vw: 1600,
  sw: 1258,
  msg: 'm',
  blocks: [26],
  items: [{ top: 20, h: 26, left: 200, w: 768, user: false, css: '', text: 'answer' }],
};
function fixture() {
  const events = {},
    resizeObservers = [];
  class Element {
    get clientWidth() {
      return 1258;
    }
  }
  const sc = Object.assign(new Element(), {
    clientHeight: 900,
    scrollHeight: 5200,
    scrollTop: 0,
    getBoundingClientRect: () => ({ top: 0 }),
    querySelector: () => turn,
    querySelectorAll: () => [turn],
  });
  const block = { style: {}, setAttribute() {}, removeAttribute() {} };
  const turn = {
    ...block,
    nodeType: 1,
    isConnected: true,
    hasAttribute: (n) => n === 'data-turn-key',
    dataset: { turnKey: 't' },
    style: {},
    parentElement: { getBoundingClientRect: () => ({ top: 0, bottom: 520, height: 520 }) },
    matches: (s) => s.includes('complete'),
    closest: () => sc,
    querySelector: (s) =>
      s.includes('in_progress') ? null : s.includes('complete') ? {} : { getAttribute: () => 'm' },
    querySelectorAll: (s) => (s === '[data-math-source]' ? [] : [block]),
    __reactFiber$test: {
      memoizedProps: { entries: [{ turnKey: 't' }], RowComponent() {} },
      memoizedState: { memoizedState: { t: 520 } },
    },
  };
  const on = (name, fn) => (events[name] ||= []).push(fn);
  const document = {
    fonts: { addEventListener: on },
    scripts: [],
    documentElement: { className: 'light', hasAttribute: () => false },
    addEventListener: on,
    querySelectorAll: (s) => (s === '[data-turn-key]' ? [] : [sc]),
  };
  const ctx = {
    document,
    location: { pathname: '/c/' + conv },
    innerWidth: 1600,
    devicePixelRatio: 1,
    Element,
    performance: { now: () => 1 },
    __butterLandingCheck: landingCheck,
    __butterSeekCore: seek,
    TextEncoder,
    crypto,
    queueMicrotask,
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval() {},
    requestAnimationFrame: () => 1,
    addEventListener: on,
    ResizeObserver: class {
      constructor(fn) {
        resizeObservers.push(fn);
      }
      observe() {}
      unobserve() {}
    },
    MutationObserver: function () {
      this.observe = () => {};
    },
    getComputedStyle: () => ({ font: '16px system-ui' }),
  };
  ctx.document.dispatchEvent = () => {};
  const own = require('node:path').join(__dirname, '../extension');
  vm.createContext(Object.assign(ctx, { window: ctx }));
  // REVIEW_SOURCE may point at an older tree; load the scripts it lacks from this repo's extension/.
  const sourceOf = (name) => {
    const file = `${process.env.REVIEW_SOURCE || own}/${name}.js`;
    return !fs.existsSync(file) ? `${own}/${name}.js` : file;
  };
  const load = (name) => vm.runInContext(fs.readFileSync(sourceOf(name), 'utf8'), ctx);
  const main = 'preview-texts landing seek-diagnostics';
  const shared = ['shared/theme-main', 'shared/leave-gesture-main', 'page/reader-main']; // manifest order
  [...shared, ...main.split(' ').map((n) => `seek/${n}-main`)].forEach(load);
  return {
    ctx,
    sc,
    turn,
    block,
    load,
    resizeObservers,
    event: (name, detail) => {
      for (const fn of events[name] || []) fn({ detail });
    },
  };
}
test('the product render completes before publishing rail state for a known preview', () => {
  const f = fixture();
  f.ctx.NodeFilter = { SHOW_TEXT: 4 };
  f.ctx.document.createTreeWalker = () => {
    let first = true;
    return {
      nextNode() {
        if (!first) return null;
        first = false;
        return { data: 'visible answer' };
      },
    };
  };
  f.ctx.testLayer = { style: {} };
  f.ctx.testEst = { hidden: true };
  f.ctx.testFade = {};
  f.ctx.testNotice = { hidden: true };
  f.ctx.document.createRange = () => ({
    selectNodeContents() {},
    getClientRects: () => [{ width: 100, height: 20, top: 60, bottom: 80, left: 20, right: 120 }],
  });
  const source = fs.readFileSync(
    require('node:path').join(__dirname, '../extension/seek/preview-main.js'),
    'utf8',
  );
  vm.runInContext(
    source.replace(
      /\}\)\(\);\s*$/,
      'layer=testLayer;est=testEst;fade=testFade;notice=testNotice;globalThis.renderForTest=render;})();',
    ),
    f.ctx,
  );
  const item = {
    textContent: 'visible answer',
    getBoundingClientRect: () => ({ top: 52, bottom: 200 }),
    remove() {},
  };
  const model = [{ id: 't', index: 0, top: 0, h: 500, layout: true, items: [{ top: 52, h: 148 }] }];
  const decision = { sequence: 1 };
  assert.doesNotThrow(() =>
    f.ctx.renderForTest(
      {
        prep: {
          decision,
          model,
          flat: [{ turn: 0, index: 0, abs: 52, h: 148, it: model[0].items[0] }],
        },
        insetTop: 52,
        hostRect: { x: 0, y: 52, width: 500, height: 300 },
        rendered: new Map([[0, item]]),
      },
      0,
    ),
  );
  assert.equal(decision.render.prepareSequence, 1);
  assert.equal(decision.render.turnIndex, 0);
  assert.equal(decision.render.layout, true);
  assert.equal(decision.render.unseen, false);
  assert.equal(decision.render.modelLength, 1);
});
test('a nested math or answer box is not proof of ink when its text is clipped away', () => {
  const f = fixture(),
    textNode = { data: 'capped text' };
  f.ctx.NodeFilter = { SHOW_TEXT: 4 };
  f.ctx.testLayer = { style: {} };
  f.ctx.testEst = { hidden: true, style: {}, replaceChildren() {}, append() {} };
  f.ctx.testFade = {};
  f.ctx.testNotice = { hidden: true };
  f.ctx.document.createTreeWalker = () => {
    let first = true;
    return {
      nextNode() {
        if (!first) return null;
        first = false;
        return textNode;
      },
    };
  };
  f.ctx.document.createRange = () => ({
    selectNodeContents(n) {
      this.node = n;
    },
    getClientRects() {
      return this.node === textNode
        ? [{ width: 100, height: 20, top: -8000, bottom: -7980, left: 20, right: 120 }]
        : [{ width: 100, height: 10000, top: -8000, bottom: 2000, left: 20, right: 120 }];
    },
  });
  f.ctx.document.createElement = () => ({ append() {}, style: {} });
  f.ctx.document.createTextNode = (text) => ({ textContent: text });
  const source = fs.readFileSync(
    process.env.RENDER_SOURCE ||
      require('node:path').join(__dirname, '../extension/seek/preview-main.js'),
    'utf8',
  );
  vm.runInContext(
    source.replace(
      /\}\)\(\);\s*$/,
      'layer=testLayer;est=testEst;fade=testFade;notice=testNotice;globalThis.renderForTest=render;})();',
    ),
    f.ctx,
  );
  const item = {
    textContent: 'capped text',
    getBoundingClientRect: () => ({ top: -8000, bottom: 2000 }),
    remove() {},
  };
  const model = [
    {
      id: 't',
      index: 0,
      top: 0,
      h: 10000,
      layout: true,
      q: 'question',
      answer: 'source excerpt',
      items: [{ top: 0, h: 10000 }],
    },
  ];
  const a = {
    prep: {
      decision: { sequence: 1 },
      model,
      flat: [{ turn: 0, index: 0, abs: 0, h: 10000, it: model[0].items[0] }],
    },
    insetTop: 52,
    hostRect: { x: 0, y: 52, width: 500, height: 300 },
    rendered: new Map([[0, item]]),
  };
  f.ctx.renderForTest(a, 8000);
  assert.equal(
    a.textFallback,
    true,
    'Intersecting child element boxes must not hide the absence of visible text',
  );
});
test('S3 fallback excerpts begin with visible text after leading blank lines', () => {
  const result = seek.previewExcerpt(
    { h: 1000, q: '', answer: '\n'.repeat(100) + 'visible text' },
    0,
  );
  assert.equal(result.text, 'visible text');
  assert.equal(
    seek.previewExcerpt(
      { h: 1000, q: '', answer: 'early text' + '\n'.repeat(10000) + 'tail text' },
      500,
    ).text,
    'tail text',
    'The whitespace-only selected slice must also trim its tail fallback',
  );
  assert.ok(seek.previewExcerpt({ h: 1000, q: '  ', answer: '\n'.repeat(3000) }, 0).text.trim());
});

test('F6 first-question and semantic landings validate the achievable scroll destination', () => {
  for (const semantic of [false, true]) {
    const f = fixture();
    const repo = require('node:path').resolve(__dirname, '..');
    const frames = [];
    let now = 0;
    let facts = {};
    Object.assign(f.ctx, {
      Event: class {},
      CSS: { escape: (x) => x },
      clearInterval() {},
      matchMedia: () => ({ matches: true }),
      requestAnimationFrame: (fn) => frames.push(fn),
      __butterAnchorVisibleSwap: () => ({ items: 0 }),
      CustomEvent: class {
        constructor(type, o = {}) {
          this.type = type;
          this.detail = o.detail;
        }
      },
    });
    f.ctx.performance.now = () => now;
    f.ctx.document.dispatchEvent = (e) => {
      if (e.type === 'butter-status-response') Object.assign(facts, JSON.parse(e.detail));
    };
    f.sc.isConnected = true;
    f.sc.dispatchEvent = () => {};
    f.sc.scrollTop = 0;
    f.turn.parentElement.getBoundingClientRect = () => ({ top: 0, bottom: 520 });
    f.turn.querySelector = () => ({ getBoundingClientRect: () => ({ top: 0 }) });
    const model = [{ id: 't', index: 0, top: 0, h: 1000, known: true, layout: false, items: [] }];
    f.ctx.testActive = {
      sc: f.sc,
      conv,
      prep: { model, previewModel: model, flat: [], maxTop: 4300 },
      startTop: 100,
      lastTop: 0,
      insetTop: 52,
      hostRect: { x: 0, y: 52, width: 768, height: 500 },
      rendered: new Map(),
      ...(semantic ? { semantic: { done: true, matched: true, lastError: -52 } } : {}),
    };
    f.ctx.testEst = { hidden: true };
    const bootstrap = fs.readFileSync(repo + '/extension/seek/preview-main.js', 'utf8');
    vm.runInContext(
      bootstrap.replace(
        /\}\)\(\);\s*$/,
        'active=testActive;revealOwner=active;est=testEst;globalThis.finishForTest=finish;})();',
      ),
      f.ctx,
    );
    f.ctx.finishForTest('pointerup');
    for (let i = 0; frames.length && i < 20; i++) {
      now += 16;
      frames.shift()();
    }
    f.event('butter-status-request');
    const state = status.classify(facts, { opts: { seek: true } }).seek;
    console.log(
      'Clamped top:',
      f.sc.scrollTop,
      'destination top:',
      f.ctx.testActive.destination.top,
      'reported error:',
      f.ctx.testActive.landingErrorPx,
      'state:',
      state,
    );
    assert.equal(f.sc.scrollTop, 0);
    assert.equal(f.ctx.testActive.destination.top, 0);
    assert.equal(state, 'ok');
    assert.equal(f.ctx.testActive.landingErrorPx, 0);
  }
});

// preview-main.js's render() over stand-in preview nodes; `lang` sets data-butter-lang.
function renderFixture(lang = 'en') {
  const f = fixture();
  const element = () => ({
    children: [],
    style: {},
    hidden: true,
    append(...nodes) {
      this.children.push(...nodes);
    },
    remove() {},
    replaceChildren(...nodes) {
      this.children = nodes;
    },
    get textContent() {
      return this.children.map((n) => n.textContent).join('');
    },
    getBoundingClientRect: () => ({ top: 52, bottom: 352 }),
  });
  f.ctx.testLayer = element();
  f.ctx.testEst = element();
  f.ctx.testFade = {};
  const title = {},
    detail = {};
  f.ctx.testNotice = {
    hidden: true,
    querySelector: (selector) => (selector === 'b' ? title : detail),
  };
  f.ctx.document.documentElement.getAttribute = () => lang;
  f.ctx.document.createElement = element;
  f.ctx.document.createTextNode = (textContent) => ({ textContent });
  f.ctx.NodeFilter = { SHOW_TEXT: 4 };
  f.ctx.document.createTreeWalker = (el) => {
    let first = true;
    return {
      nextNode() {
        if (!first) return null;
        first = false;
        return { data: el.textContent };
      },
    };
  };
  f.ctx.document.createRange = () => ({
    selectNodeContents() {},
    getClientRects: () => [{ width: 100, height: 26, top: 52, bottom: 78, left: 0, right: 100 }],
  });
  const source = fs.readFileSync(
    process.env.RENDER_SOURCE ||
      require('node:path').join(__dirname, '../extension/seek/preview-main.js'),
    'utf8',
  );
  vm.runInContext(
    source.replace(
      /\}\)\(\);\s*$/,
      'layer=testLayer;est=testEst;fade=testFade;notice=testNotice;globalThis.renderForTest=render;})();',
    ),
    f.ctx,
  );
  return { f, title, detail };
}
test('unseen previews explain their fixed answer-start excerpt and hide the notice for measured questions', () => {
  for (const lang of ['en', 'zh']) {
    for (const measured of [{ first: 500, unseen: 10000 }, { first: 500 }]) {
      const { f, title, detail } = renderFixture(lang);
      const answer = 'early answer '.repeat(600) + '\n\n' + 'late answer '.repeat(600);
      const records = { first: { ...record, rowH: 500 } };
      const model = seek.buildModel({
        ids: ['first', 'unseen'],
        measured,
        records,
        texts: { unseen: { q: 'unmeasured question', answer } },
        scrollHeight: 10512,
        gap: 12,
      });
      const a = {
        prep: {
          decision: { sequence: 1 },
          model,
          previewModel: seek.buildPreviewModel(model, records, 12),
          flat: seek.flatten(model),
        },
        insetTop: 52,
        hostRect: { x: 0, y: 52, width: 768, height: 300 },
        rendered: new Map(),
      };
      const row = model[1];
      assert.equal(row.layout, false);
      assert.ok(row.h > 6000, 'A nonzero row height must not hide the rendering bug');
      let early;
      for (const progress of [0, 0.25, 0.75, 0.95]) {
        const top = row.top + row.h * progress - 52;
        f.ctx.renderForTest(a, top);
        assert.equal(a.prep.decision.render.turnIndex, 1);
        assert.equal(a.prep.decision.render.unseen, true);
        assert.equal(a.prep.decision.render.modelLength, 2);
        early ??= f.ctx.testEst.textContent;
        assert.match(early, /unmeasured question/);
        assert.match(early, /early answer/);
        assert.equal(f.ctx.testEst.textContent, early, 'The excerpt stays at the answer start');
        assert.equal(f.ctx.testEst.style.top, '0px');
        assert.equal(f.ctx.testEst.hidden, false);
        assert.equal(f.ctx.testNotice.hidden, false, 'Unseen answers explain the fixed preview');
        assert.equal(
          title.textContent,
          lang === 'zh'
            ? '只能预览这个回答的开头'
            : 'Only the start of this answer can be previewed',
        );
        assert.equal(
          detail.textContent,
          lang === 'zh'
            ? '其余部分还没有缓存，打开这个问题即可查看。'
            : "The rest isn't cached yet. Open the question to see it.",
        );
        assert.equal(f.ctx.testFade.hidden, false);
        assert.equal(f.ctx.testFade.className, 'fade unseen');
        assert.equal(
          seek.landing(seek.previewQuestion(model, top, 52), 52, 20000).top,
          row.top - 52,
          'Release keeps question-start landing',
        );
      }
      // Move out of the unseen question into an opened question, then back again.
      assert.equal(model[0].layout, true);
      a.prep.previewModel = seek.buildPreviewModel(model, records, 12);
      a.prep.flat = seek.flatten(a.prep.previewModel);
      f.ctx.renderForTest(a, 0);
      assert.equal(f.ctx.testNotice.hidden, true, 'Measured questions have no notice');
      assert.equal(f.ctx.testFade.className, 'fade');
      f.ctx.renderForTest(a, row.top - 52);
      assert.equal(f.ctx.testNotice.hidden, false);
      assert.equal(f.ctx.testEst.textContent, early);
    }
  }
});
test('a dev listener hears one preview event per question or mode change, and each miss', () => {
  const { f } = renderFixture();
  const heard = [];
  // Fields come from the vm realm: compare them as JSON.
  f.ctx.window.__seekDump.tap = (type, fields) =>
    heard.push([type, JSON.parse(JSON.stringify(fields))]);
  const answer = 'early answer '.repeat(600);
  const records = { first: { ...record, rowH: 500 } };
  const model = seek.buildModel({
    ids: ['first', 'unseen'],
    measured: { first: 500 },
    records,
    texts: { unseen: { q: 'unmeasured question', answer } },
    scrollHeight: 10512,
    gap: 12,
  });
  const a = {
    prep: {
      decision: { sequence: 1, turns: [{ layoutReason: null }, { layoutReason: 'no-record' }] },
      model,
      previewModel: seek.buildPreviewModel(model, records, 12),
      flat: seek.flatten(seek.buildPreviewModel(model, records, 12)),
    },
    insetTop: 52,
    hostRect: { x: 0, y: 52, width: 768, height: 300 },
    rendered: new Map(),
  };
  const unseenTop = model[1].top + 500;
  f.ctx.renderForTest(a, unseenTop);
  f.ctx.renderForTest(a, unseenTop + 400); // same question, same mode: nothing new
  f.ctx.renderForTest(a, 0);
  assert.deepEqual(heard, [
    [
      'preview',
      {
        turn: 1,
        mode: 'unseen',
        layout: false,
        unseen: true,
        items: 0,
        estimate: true,
        textFallback: false,
      },
    ],
    ['preview-miss', { turn: 1, reason: 'unseen', layoutReason: 'no-record' }],
    [
      'preview',
      {
        turn: 0,
        mode: 'layout',
        layout: true,
        unseen: false,
        items: heard[2]?.[1].items,
        estimate: false,
        textFallback: false,
      },
    ],
  ]);
  assert.ok(heard[2][1].items > 0);
  // Without a listener, render builds nothing for it.
  f.ctx.window.__seekDump.tap = null;
  heard.length = 0;
  f.ctx.renderForTest(a, unseenTop);
  assert.deepEqual(heard, []);
});
