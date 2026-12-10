// Issue #247: the seek preview draws dark or light from ChatGPT's theme in the same order as every
// other Butter UI (shared/theme-main.js, the MAIN world's copy of shared/theme.js): data-theme,
// then data-appearance-mode, then the dark/light class, then the OS preference. ChatGPT's in-place
// theme switch changes data-theme and can leave <html>'s old class, so the class must not win.
// Unit seam: seek/preview-main.js's real bootstrap in a vm, its surface() and place() exposed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import pageReader from '../extension/page/reader-main.js';
import seekCore from '../extension/seek/core-main.js';

const read = (name) => fs.readFileSync(new URL(`../extension/${name}.js`, import.meta.url), 'utf8');

// A node with attributes, a style and a shadow root whose lookups return more such nodes.
function node() {
  const attrs = new Map();
  return {
    style: { setProperty() {} },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    hasAttribute: (k) => attrs.has(k),
    toggleAttribute: (k, on) => (on ? attrs.set(k, '') : attrs.delete(k)),
    attachShadow: () => ({ querySelector: () => node() }),
  };
}

// The preview placed over a chat whose <html> has `attrs` and `classes`, with an OS preference of
// `os`: the preview host.
function placedHost({ attrs = {}, classes = [], os = false }) {
  const root = {
    ...node(),
    classList: { contains: (c) => classes.includes(c) },
    append() {},
  };
  for (const [k, v] of Object.entries(attrs)) root.setAttribute(k, v);
  const sc = {
    clientLeft: 0,
    clientWidth: 768,
    clientHeight: 800,
    offsetWidth: 768,
    getBoundingClientRect: () => ({ left: 0, right: 768, top: 0, bottom: 800, height: 800 }),
    querySelector: () => null,
  };
  const ctx = vm.createContext({
    __butterPageReader: pageReader,
    __butterSeekCore: seekCore,
    document: {
      documentElement: root,
      body: {},
      createElement: node,
      addEventListener() {},
      querySelectorAll: () => [],
    },
    window: {},
    location: { pathname: '/c/00000000-0000-0000-0000-000000000000' },
    addEventListener() {},
    setInterval: () => 1,
    matchMedia: () => ({ matches: os }),
    getComputedStyle: (el) => ({
      direction: 'ltr',
      color: 'rgb(0, 0, 0)',
      backgroundColor: 'rgb(255, 255, 255)',
      // A stale computed scheme: the theme check must not read it.
      colorScheme: el === root ? 'dark' : 'normal',
    }),
  });
  for (const name of [
    'shared/theme-main',
    'shared/leave-gesture-main',
    'seek/preview-texts-main',
    'seek/landing-main',
    'seek/seek-diagnostics-main',
  ])
    vm.runInContext(read(name), ctx);
  vm.runInContext(
    read('seek/preview-main').replace(
      /\}\)\(\);\s*$/,
      'globalThis.placeForTest=(a)=>{surface();place(a);return host;};})();',
    ),
    ctx,
  );
  return ctx.placeForTest({ sc, prep: { colLeft: 0, colWidth: 768 } });
}

test('a stale dark class loses to data-theme="light" after an in-place theme switch', () => {
  const host = placedHost({ attrs: { 'data-theme': 'light' }, classes: ['dark'] });
  assert.equal(host.hasAttribute('data-dark'), false);
});

test('a stale light class loses to data-theme="dark"', () => {
  const host = placedHost({ attrs: { 'data-theme': 'dark' }, classes: ['light'] });
  assert.equal(host.hasAttribute('data-dark'), true);
});

test('with no theme attribute or class, the OS preference decides, not the computed scheme', () => {
  assert.equal(placedHost({ os: true }).hasAttribute('data-dark'), true);
  assert.equal(placedHost({ os: false }).hasAttribute('data-dark'), false);
});
