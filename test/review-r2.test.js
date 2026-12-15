// Regressions from review round 2: F5, the first account discovery in history/conversation-main.js
// keeps conversation publications in flight. Unit seam, the scripts in a vm.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const repo = require('node:path').resolve(__dirname, '..');
const conv = '00000000-0000-0000-0000-000000000000';
const crypto = require('node:crypto').webcrypto;
test('F5 initial account discovery preserves in-flight conversation publications', async () => {
  const emitted = [];
  let resolveConversation;
  const response = (j) => ({ ok: true, clone: () => ({ json: async () => j }) });
  const win = {
    addEventListener() {},
    fetch(input) {
      if (input === '/api/auth/session')
        return Promise.resolve(response({ user: { id: 'first-account' } }));
      return new Promise((resolve) => {
        resolveConversation = resolve;
      });
    },
  };
  vm.runInNewContext(fs.readFileSync(repo + '/extension/history/conversation-main.js', 'utf8'), {
    window: win,
    URL,
    Request,
    Symbol,
    crypto,
    TextEncoder,
    location: {
      href: 'https://chatgpt.com/c/' + conv,
      origin: 'https://chatgpt.com',
      pathname: '/c/' + conv,
    },
    document: {
      documentElement: { getAttribute: () => '' },
      addEventListener() {},
      dispatchEvent: (e) => emitted.push(e),
    },
    CustomEvent: class {
      constructor(type, o = {}) {
        this.type = type;
        this.detail = o.detail;
      }
    },
  });
  const pending = win.fetch('/backend-api/conversations/' + conv);
  await win.fetch('/api/auth/session');
  for (let i = 0; i < 1000 && !emitted.some((e) => e.type === 'butter-account'); i++)
    await new Promise(setImmediate);
  assert.ok(emitted.some((e) => e.type === 'butter-account'));
  resolveConversation(
    response({ messages: [{ id: 'q', author: { role: 'user' }, content: { parts: ['hello'] } }] }),
  );
  await pending;
  await new Promise(setImmediate);
  const count = emitted.filter((e) => e.type === 'butter-seek-data').length;
  console.log('Initial same-account conversation publications:', count, '(expected 1)');
  assert.equal(count, 1);
  assert.equal(emitted.filter((e) => e.type === 'butter-nav').length, 1);
});
