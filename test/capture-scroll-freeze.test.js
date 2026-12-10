// The scroll-freeze Console snippet (docs/diagnostics/capture-scroll-freeze.js), run as the
// Console runs it over a fake page: the Console's copy() is gone after the first await, the page's
// address and Butter's layout-cache dump must not be read, and a jump after a pause is recorded.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync(
  require.resolve('../docs/diagnostics/capture-scroll-freeze.js'),
  'utf8',
);

// A fake page the snippet runs in. Each setTimeout call is one capture's end; `logs` holds the
// Console's lines in order.
function fakePage() {
  let now = 0,
    copied,
    frames,
    mutations;
  const reads = [],
    page = {},
    scroller = {},
    ends = [],
    logs = [];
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
        return { stats: { restored: 1 } };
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
    setTimeout: (fn) => ends.push(fn),
    console: { log: (text) => logs.push(String(text)), table() {} },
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
  return {
    context,
    reads,
    logs,
    ends,
    page,
    scroller,
    sc,
    setNow: (t) => (now = t),
    frames: (list) => frames(list),
    mutations: (list) => mutations(list),
    copied: () => copied,
    run() {
      const done = vm.runInContext(code, context);
      delete context.copy; // the Console's copy() leaves scope at the snippet's first await
      return done;
    },
  };
}

// The JSON line printed after the label line `Butter capture <N>: JSON on the next line.`
function printedJson(logs, n) {
  const at = logs.indexOf(`Butter capture ${n}: JSON on the next line.`);
  assert.ok(at >= 0, `capture ${n} printed its label line`);
  return logs[at + 1];
}

test('the scroll-freeze capture prints and copies its JSON, reads no address or dump, and records a jump after a pause', async () => {
  const fp = fakePage();
  const { reads, logs, page, scroller, sc } = fp;
  const done = fp.run();

  fp.setNow(1000);
  page.wheel({ timeStamp: 1000 });
  fp.mutations([{ addedNodes: [{ nodeType: 1, hasAttribute: () => true }] }]);
  fp.frames({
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
  fp.setNow(6000);
  sc.scrollTop = 7000;
  scroller.scroll();
  fp.ends[0]();
  const out = await done;
  const copied = fp.copied();
  const printed = printedJson(logs, 1);

  assert.equal(typeof copied, 'string', 'the JSON was copied');
  assert.deepEqual(JSON.parse(copied), JSON.parse(JSON.stringify(out)));
  assert.deepEqual(JSON.parse(printed), JSON.parse(JSON.stringify(out)));
  assert.equal(out.capture, 1);
  assert.equal(out.schema, 1);
  assert.ok(logs[0].startsWith('Butter capture 1: recording'), 'messages carry the number');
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
    assert.ok(!copied.includes(privateValue) && !printed.includes(privateValue), privateValue);
});

test('two overlapping scroll-freeze captures each print their own numbered JSON line', async () => {
  const fp = fakePage();
  const { logs } = fp;
  const a = fp.run();
  const b = fp.run(); // started before A ends: the same page, so the count carries on
  assert.equal(fp.ends.length, 2);
  fp.setNow(1000);
  fp.page.wheel({ timeStamp: 1000 });
  fp.ends[0]();
  const outA = await a;
  fp.ends[1]();
  const outB = await b;

  assert.equal(outA.capture, 1);
  assert.equal(outB.capture, 2);
  const lineA = printedJson(logs, 1);
  const lineB = printedJson(logs, 2);
  assert.deepEqual(JSON.parse(lineA), JSON.parse(JSON.stringify(outA)));
  assert.deepEqual(JSON.parse(lineB), JSON.parse(JSON.stringify(outB)));
  assert.equal(JSON.parse(lineA).capture, 1);
  assert.equal(JSON.parse(lineB).capture, 2);
  assert.deepEqual(fp.reads, [], 'neither the page address nor the layout-cache dump was read');
  for (const line of [lineA, lineB])
    for (const privateValue of ['http', 'oaistatic', '00000000', 'a'.repeat(32)])
      assert.ok(!line.includes(privateValue), privateValue);
});
