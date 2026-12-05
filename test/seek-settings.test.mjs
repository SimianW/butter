// Seek's settings in the page: it follows the master switch and its own, apart from the rail and
// other options, and its off marker stops a thumb press from preparing a preview. Unit seam, the
// seek scripts and shared/settings.js in a vm.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import status from '../extension/shared/status.js';
import pageReader from '../extension/page/reader-main.js';
import statusCore from '../extension/seek/core-main.js';

// preview-main.js and the factories it calls, in manifest order, after the leave gesture.
const previewScripts = [
  'preview-texts-main',
  'landing-main',
  'seek-diagnostics-main',
  'preview-main',
];
const loadPreview = (ctx) => {
  vm.runInContext(
    fs.readFileSync(new URL('../extension/shared/leave-gesture-main.js', import.meta.url), 'utf8'),
    ctx,
  );
  for (const name of previewScripts)
    vm.runInContext(
      fs.readFileSync(new URL(`../extension/seek/${name}.js`, import.meta.url), 'utf8'),
      ctx,
    );
};

test('seek follows the master and seek switches independently of the rail and other feature options', async () => {
  const attrs = new Map();
  let changed;
  const root = {
    getAttribute: (name) => attrs.get(name) ?? null,
    setAttribute: (name, value) => attrs.set(name, value),
    hasAttribute: (name) => attrs.has(name),
    removeAttribute: (name) => attrs.delete(name),
    toggleAttribute(name, on) {
      if (on) attrs.set(name, '');
      else attrs.delete(name);
    },
  };
  const ctx = vm.createContext({
    ButterStatus: status,
    document: { documentElement: root, dispatchEvent() {}, querySelectorAll: () => [] },
    MutationObserver: class {
      observe() {}
    },
    CustomEvent: class {},
    chrome: {
      storage: {
        local: {
          get: async () => ({ butter: { opts: { rail: false, older: true, seek: true } } }),
        },
        onChanged: {
          addListener: (fn) => {
            changed = fn;
          },
        },
      },
      runtime: { onMessage: { addListener() {} } },
    },
  });
  vm.runInContext(
    fs.readFileSync(new URL('../extension/shared/settings.js', import.meta.url), 'utf8'),
    ctx,
  );
  await Promise.resolve();
  assert.equal(attrs.get('data-butter-off'), 'rail layout');
  assert.equal(attrs.has('data-butter-disabled'), false);
  changed({ butter: { newValue: { enabled: false } } }, 'local');
  assert.equal(attrs.has('data-butter-disabled'), true);
  changed(
    {
      butter: {
        newValue: { enabled: true, opts: Object.fromEntries(status.keys.map((k) => [k, false])) },
      },
    },
    'local',
  );
  assert.equal(attrs.has('data-butter-disabled'), false);
  assert.equal(attrs.get('data-butter-off'), status.keys.join(' '));
});

test('seek off marker prevents a trusted thumb press from preparing preview', () => {
  const events = {},
    attrs = new Map([['data-butter-off', 'seek']]);
  let preparations = 0;
  class Element {}
  const sc = new Element();
  Object.assign(sc, {
    isConnected: true,
    scrollHeight: 3000,
    clientHeight: 500,
    scrollTop: 100,
    clientWidth: 700,
    offsetWidth: 715,
    getBoundingClientRect: () => ({ left: 0, right: 715, top: 0, bottom: 500 }),
    closest: () => sc,
  });
  const ctx = vm.createContext({
    __butterPageReader: pageReader,
    __butterSeekCore: { createActivation: () => ({ cancel() {} }) },
    __butterLayoutCheck: {},
    document: {
      documentElement: { hasAttribute: () => false, getAttribute: (key) => attrs.get(key) },
      addEventListener: (key, fn) => (events[key] ||= []).push(fn),
      querySelectorAll: () => [sc],
    },
    addEventListener: (key, fn) => (events[key] ||= []).push(fn),
    location: { pathname: '/c/00000000-0000-0000-0000-000000000000' },
    window: {},
    Element,
    performance: { now: () => 0 },
    MutationObserver: class {
      observe() {}
    },
    ResizeObserver: class {
      observe() {}
    },
    setTimeout: () => 1,
    setInterval: () => 1,
    clearTimeout() {},
    requestAnimationFrame: () => 1,
    getComputedStyle: () => ({ direction: 'ltr' }),
    __butterLayoutCache: {
      dump: () => ({}),
      prepare: () => {
        preparations++;
      },
    },
  });
  // Evaluate the actual bootstrap and deliver its registered press listeners.
  loadPreview(ctx);
  for (const fn of events.pointerdown || [])
    fn({
      isTrusted: true,
      button: 0,
      clientX: 710,
      clientY: 100,
      target: sc,
      composedPath: () => [sc],
    });
  assert.equal(preparations, 0);
  assert.equal(ctx.__butterSeeking(), false);
  assert.equal(ctx.window.__seekDump().presses.length, 0);
  attrs.delete('data-butter-off');
  for (const fn of events.pointerdown || [])
    fn({
      type: 'pointerdown',
      timeStamp: 100,
      isTrusted: true,
      button: 0,
      clientX: 710,
      clientY: 100,
      target: {},
    });
  assert.equal(ctx.window.__seekDump().presses.length, 1);
  attrs.set('data-butter-off', 'seek');
  for (const fn of events.pointerdown || [])
    fn({ type: 'pointerdown', timeStamp: 200, isTrusted: true, button: 0, target: {} });
  assert.equal(ctx.window.__seekDump().presses.length, 1);
});

test('a held thumb drag without a preview model fails, while clicks and rejected gestures stay neutral', () => {
  const events = {},
    emitted = [];
  const on = (name, fn) => (events[name] ||= []).push(fn);
  const sc = {
    clientHeight: 500,
    offsetHeight: 500,
    clientWidth: 700,
    offsetWidth: 700,
    scrollHeight: 3000,
    scrollTop: 100,
    clientLeft: 0,
    matches: () => true,
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 700, height: 500 }),
  };
  const ctx = {
    __butterPageReader: pageReader,
    __butterSeekCore: statusCore,
    document: {
      documentElement: {
        hasAttribute: () => false,
        getAttribute: () => '',
        classList: { contains: () => false },
      },
      addEventListener: on,
      querySelectorAll: () => [sc],
      dispatchEvent: (e) => emitted.push(e),
    },
    addEventListener: on,
    window: {},
    location: { pathname: '/c/00000000-0000-0000-0000-000000000000' },
    performance: { now: () => 100 },
    getSelection: () => null,
    getComputedStyle: () => ({ direction: 'ltr' }),
    setInterval: () => 1,
    CustomEvent: class {
      constructor(type, o = {}) {
        this.type = type;
        this.detail = o.detail;
      }
    },
  };
  loadPreview(vm.createContext(ctx));
  const fire = (name, extra = {}) =>
    (events[name] || []).forEach((fn) => fn({ type: name, timeStamp: 100, target: sc, ...extra }));
  const probe = () => {
    fire('butter-status-request');
    return status.classify(JSON.parse(emitted.at(-1)?.detail || '{}'), { opts: { seek: true } })
      .seek;
  };
  const press = () =>
    fire('pointerdown', {
      isTrusted: true,
      button: 0,
      pointerType: 'mouse',
      clientX: 698,
      clientY: 100,
    });
  assert.equal(probe(), 'idle');
  press();
  assert.equal(ctx.window.__seekDump.pressDecision.modelLength, 0);
  assert.equal(ctx.window.__seekDump.pressDecision.render, null);
  fire('pointerup');
  assert.equal(probe(), 'idle');
  press();
  fire('wheel');
  sc.scrollTop += 100;
  fire('scroll');
  assert.equal(probe(), 'idle');
  press();
  sc.scrollTop += 100;
  fire('scroll');
  fire('pointerup');
  assert.equal(probe(), 'fail');
});
