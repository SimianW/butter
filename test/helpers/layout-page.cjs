// The page's layout cache (seek/layout-persistence-main.js, layout-lean-main.js and
// layout-cache-main.js) in a vm over the worker fixture, for test/layout-store*.test.js: `fixture`
// builds a page (optionally with seek/preview-texts-main.js and its conversation data cache), with
// the chat `conv`, its `texts` and a layout `record` as the tests use them.
const vm = require('node:vm'),
  fs = require('node:fs'),
  native = require('node:crypto').webcrypto;
const core = require('../../extension/seek/layout-check-main.js');
function fixture({ known = true, columns, worker, previewTexts = false } = {}) {
  const events = {},
    control = { hold: false, release: null };

  const sc = {
    clientWidth: 1258,
    clientHeight: 900,
    querySelector: () => (columns ? columns[0] : {}),
    querySelectorAll: () => columns || [],
  };
  const resize = [];
  const document = {
    scripts: [],
    documentElement: { className: 'light' },
    addEventListener: (name, fn) => (events[name] ||= []).push(fn),
    querySelectorAll: (s) => (s === '[data-turn-key]' ? [] : [sc]),
  };
  const ctx = {
    MutationObserver: class {
      observe() {}
    },
    ResizeObserver: class {
      constructor(fn) {
        resize.push(fn);
      }
      observe() {}
      unobserve() {}
    },
    document,
    location: { pathname: '/c/00000000-0000-0000-0000-000000000000' },
    innerWidth: 1599,
    devicePixelRatio: 1,
    __butterPageReader: require('../../extension/page/reader-main.js'),
    __butterSeekCore: require('../../extension/seek/core-main.js'),
    Element: class {},
    requestAnimationFrame: () => 1,
    performance: { now: () => 1 },
    __butterLayoutCheck: core,
    __seek: { active: false },
    TextEncoder,
    Map,
    Set,
    Date,
    JSON,
    Number,
    Array,
    Object,
    Promise,
    queueMicrotask,
    getComputedStyle: () => ({ font: '16px system-ui' }),
    setTimeout: () => 1,
    clearTimeout() {},
    crypto: {
      subtle: {
        digest(...args) {
          if (control.hold) {
            control.hold = false;
            return new Promise(
              (resolve) => (control.release = () => native.subtle.digest(...args).then(resolve)),
            );
          }
          return native.subtle.digest(...args);
        },
      },
    },
  };
  const storage = require('./layout-fixture.cjs').attachStorage(ctx, events, worker);
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const file of ['layout-persistence-main.js', 'layout-lean-main.js', 'layout-cache-main.js'])
    vm.runInContext(
      fs.readFileSync(require('node:path').join(__dirname, '../../extension/seek', file), 'utf8'),
      ctx,
    );
  // The preview-texts module, with the conversation data cache the layout store asks for texts again.
  if (previewTexts) {
    vm.runInContext(
      fs.readFileSync(
        require('node:path').join(__dirname, '../../extension/seek/preview-texts-main.js'),
        'utf8',
      ),
      ctx,
    );
    ctx.__butterPreviewTexts({
      conv: () => ctx.location.pathname.match(/\/c\/([0-9a-f-]{36})/)?.[1] || null,
      event() {},
      finish() {},
      seekOutcome() {},
      active: () => null,
      pendingCommit: () => null,
    });
  }
  if (known) storage.account();
  return {
    ctx,
    storage,
    api: ctx.__butterLayoutCache,
    sc,
    disk: storage.worker.disk,
    control,
    resize,
    events,
    event: (name, detail) => {
      for (const fn of events[name] || []) fn({ detail });
    },
  };
}
const conv = '00000000-0000-0000-0000-000000000000';
const texts = { t: { q: 'question', answer: 'answer', ids: ['m'], msg: 'm' } };
const record = {
  h: 500,
  rowH: 520,
  w: 768,
  vw: 1599,
  sw: 1258,
  msg: 'm',
  blocks: [26],
  items: [
    { top: 20, h: 26, left: 200, w: 768, user: false, css: 'font:16px system-ui', text: 'answer' },
  ],
};
module.exports = { fixture, conv, texts, record };
