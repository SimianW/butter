// The scroll-freeze Console snippet (notes/diagnostics/capture-scroll-freeze.js), run as the
// Console runs it over a fake page: the Console's copy() is gone after the first await, the page's
// address and Butter's layout-cache dump must not be read, and a jump after a pause is recorded.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync(
  require.resolve('../notes/diagnostics/capture-scroll-freeze.js'),
  'utf8',
);

test('the scroll-freeze capture copies its JSON, reads no address or dump, and records a jump after a pause', async () => {
  let now = 0,
    copied,
    frames,
    mutations,
    end;
  const reads = [],
    page = {},
    scroller = {};
  const sc = {
    clientHeight: 800,
    scrollTop: 5000,
    scrollHeight: 90000,
    addEventListener: (type, fn) => (scroller[type] = fn),
    removeEventListener() {},
  };
  const context = {
    window: {
      __heightCacheDump() {
        reads.push('dump');
        return { stats: { restored: 1, hooks: 2 } };
      },
    },
    innerWidth: 1200,
    innerHeight: 900,
    devicePixelRatio: 2,
    performance: { now: () => now },
    document: {
      documentElement: { getAttribute: () => 'older seek', hasAttribute: () => false },
      querySelectorAll: (selector) =>
        selector === '.thread-scroll-container' ? [sc] : [{}, {}, {}],
    },
    PerformanceObserver: class {
      static supportedEntryTypes = ['long-animation-frame'];
      constructor(fn) {
        frames = fn;
      }
      observe() {}
      disconnect() {}
    },
    MutationObserver: class {
      constructor(fn) {
        mutations = fn;
      }
      observe() {}
      disconnect() {}
    },
    addEventListener: (type, fn) => (page[type] = fn),
    removeEventListener() {},
    setTimeout: (fn) => (end = fn),
    console: { log() {}, table() {} },
    URL,
    copy: (text) => (copied = text),
  };
  Object.defineProperty(context, 'location', {
    get() {
      reads.push('location');
      return { href: 'https://chatgpt.com/c/00000000-0000-0000-0000-000000000000' };
    },
  });
  vm.createContext(context);
  const done = vm.runInContext(code, context);
  delete context.copy; // the Console's copy() leaves scope at the snippet's first await

  now = 1000;
  page.wheel({ timeStamp: 1000 });
  mutations([{ addedNodes: [{ nodeType: 1, hasAttribute: () => true }] }]);
  frames({
    getEntries: () => [
      {
        startTime: 1000,
        duration: 180,
        blockingDuration: 130,
        styleAndLayoutStart: 1150,
        scripts: [
          {
            sourceURL: 'https://cdn.oaistatic.com/assets/abc.js',
            duration: 120,
            forcedStyleAndLayoutDuration: 90,
          },
          {
            sourceURL: `chrome-extension://${'a'.repeat(32)}/stream/offscreen.js`,
            duration: 10,
          },
        ],
      },
    ],
  });
  // Five seconds with no scroll event, then the chat moves 2000 px by itself.
  now = 6000;
  sc.scrollTop = 7000;
  scroller.scroll();
  end();
  const out = await done;

  assert.equal(typeof copied, 'string', 'the JSON was copied');
  assert.deepEqual(JSON.parse(copied), JSON.parse(JSON.stringify(out)));
  assert.deepEqual(reads, [], 'neither the page address nor the layout-cache dump was read');
  assert.equal(out.jumps.length, 1);
  assert.equal(out.jumps[0].px, 2000);
  assert.equal(out.jumps[0].sinceMs, 6000);
  assert.equal(out.frames.length, 1);
  assert.equal(out.frames[0].scrollStart, true);
  assert.equal(out.frames[0].turnMount, true);
  assert.deepEqual(
    { ...out.frames[0].scripts },
    {
      chatgpt: 120,
      'extension:stream/offscreen.js': 10,
    },
  );
  for (const privateValue of ['http', 'oaistatic', '00000000', 'a'.repeat(32)])
    assert.ok(!copied.includes(privateValue), privateValue);
});
