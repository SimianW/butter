// Ask in branch UI mount point: extension/branch/ui.js over a small fake DOM. The question box's
// host must sit inside <body>. macOS dictation apps such as Typeless find the focused field through
// the Accessibility API; with the host on <html>, dictation typed nothing into the box while
// typing worked, and moving the host into <body> in DevTools made dictation work.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(require.resolve(`../extension/${file}`), 'utf8');
const source = read('branch/ui.js');

// Enough of a node for ui.js: tree links, attributes, styles, listeners, and a querySelector that
// hands back one stand-in node per selector.
function node(tag) {
  const attrs = {},
    found = {};
  const n = {
    tagName: tag.toUpperCase(),
    parentNode: null,
    children: [],
    style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    innerHTML: '',
    textContent: '',
    appends: 0,
    append(...items) {
      for (const item of items) {
        if (typeof item !== 'object') continue;
        item.parentNode?.children.splice(item.parentNode.children.indexOf(item), 1);
        item.parentNode = n;
        n.children.push(item);
        n.appends++;
      }
    },
    remove() {
      if (!n.parentNode) return;
      n.parentNode.children.splice(n.parentNode.children.indexOf(n), 1);
      n.parentNode = null;
    },
    setAttribute: (name, value) => (attrs[name] = String(value)),
    getAttribute: (name) => attrs[name] ?? null,
    hasAttribute: (name) => name in attrs,
    removeAttribute: (name) => delete attrs[name],
    toggleAttribute(name, force) {
      if (force) attrs[name] = '';
      else delete attrs[name];
      return !!force;
    },
    addEventListener() {},
    attachShadow: () => node('#shadow-root'),
    querySelector: (selector) => (found[selector] ||= node('div')),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
    scrollHeight: 24,
  };
  return n;
}

function page({ body = true } = {}) {
  const html = node('html'),
    observers = [],
    watches = []; // [target, callback] per observe() call
  const document = {
    documentElement: html,
    body: null,
    createElement: node,
  };
  if (body) {
    document.body = node('body');
    html.append(document.body);
  }
  const ctx = {
    document,
    MutationObserver: class {
      constructor(callback) {
        observers.push(callback);
        this.callback = callback;
      }
      observe(target) {
        watches.push([target, this.callback]);
      }
    },
    getComputedStyle() {
      throw Error('a theme check must not force a style recalc');
    },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    innerHeight: 800,
    innerWidth: 1200,
    setTimeout,
  };
  vm.createContext(ctx);
  vm.runInContext(read('shared/theme.js'), ctx);
  vm.runInContext(source, ctx);
  const ui = ctx.ButterBranchUI.create();
  const open = () =>
    ui.question.open({
      quote: 'a quoted line',
      draft: '',
      onSubmit() {},
      onInput() {},
      onClose() {},
    });
  // Runs the observers watching `target`, as a mutation on it would.
  const mutate = (target) => watches.forEach(([t, fn]) => t === target && fn([]));
  return { ctx, document, ui, open, html, observers, mutate };
}

test('the question box opens in a host inside <body>', () => {
  const { document, ui, open } = page();
  open();
  assert.equal(ui.host.parentNode, document.body);
});

test('a host already in <body> is not moved again', () => {
  const { document, ui, open } = page();
  open();
  open();
  assert.equal(ui.host.parentNode, document.body);
  assert.equal(document.body.appends, 1);
});

test('the host follows a <body> that ChatGPT replaced', () => {
  const { document, ui, open } = page();
  open();
  const fresh = node('body');
  document.body.remove();
  document.documentElement.append(fresh);
  document.body = fresh;
  open();
  assert.equal(ui.host.parentNode, fresh);
});

test('before <body> exists the host goes on <html>, then moves into <body>', () => {
  const { document, ui, open } = page({ body: false });
  open();
  assert.equal(ui.host.parentNode, document.documentElement);
  document.body = node('body');
  document.documentElement.append(document.body);
  open();
  assert.equal(ui.host.parentNode, document.body);
});

// #225: ChatGPT's in-place theme switch changes data-theme while data-appearance-mode keeps its
// old value until a reload, so data-theme decides.
test('the host follows data-theme while data-appearance-mode keeps its old value', () => {
  const { ui, html, observers } = page();
  html.setAttribute('data-appearance-mode', 'light');
  assert.equal(ui.host.hasAttribute('data-dark'), false);
  html.setAttribute('data-theme', 'dark');
  observers.forEach((fn) => fn([]));
  assert.equal(ui.host.hasAttribute('data-dark'), true, 'dark after the switch to dark');
  html.setAttribute('data-theme', 'light');
  observers.forEach((fn) => fn([]));
  assert.equal(ui.host.hasAttribute('data-dark'), false, 'light after the switch back');
});

// #224: ChatGPT can replace <html>; the language, theme and reduced motion follow the new one.
test('after <html> is replaced, lang, theme and reduced motion follow the new root', () => {
  const { ctx, document, ui, mutate } = page();
  const fresh = node('html');
  fresh.setAttribute('data-butter-lang', 'zh');
  fresh.setAttribute('data-theme', 'dark');
  fresh.setAttribute('data-reduced-motion', 'true');
  fresh.append(document.body);
  document.documentElement = fresh;
  mutate(document); // the document's child list changed
  assert.equal(ctx.ButterBranchUI.strings().placeholder, '就这段内容提问…');
  assert.deepEqual(
    [ui.host.hasAttribute('data-dark'), ui.host.hasAttribute('data-still')],
    [true, true],
  );
  fresh.setAttribute('data-theme', 'light');
  fresh.removeAttribute('data-reduced-motion');
  mutate(fresh); // an attribute of the new <html> changed
  assert.deepEqual(
    [ui.host.hasAttribute('data-dark'), ui.host.hasAttribute('data-still')],
    [false, false],
  );
});
