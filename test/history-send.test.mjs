// The send guard in history/conversation-main.js: a conversation page whose GET started before a
// conversation POST (a send or a regeneration) is not published to the rail when it lands; one
// that started after it is. Unit seam, the MAIN-world script in a vm.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('a page requested before a send is dropped; one requested after it is published', async () => {
  const pages = [];
  let complete;
  const conv = '00000000-0000-0000-0000-000000000000';
  class CustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init.detail;
    }
  }
  const win = {
    addEventListener() {},
    fetch(input, init) {
      if (!init?.method) return new Promise((r) => (complete = r));
      return Promise.resolve({ ok: false });
    },
  };
  vm.runInNewContext(
    fs.readFileSync(new URL('../extension/history/conversation-main.js', import.meta.url), 'utf8'),
    {
      window: win,
      URL,
      Request,
      Symbol,
      CustomEvent,
      location: { pathname: '/c/' + conv },
      document: {
        documentElement: { getAttribute: () => '' },
        addEventListener() {},
        dispatchEvent: (e) => {
          const m = e.type === 'butter-nav' && JSON.parse(e.detail);
          if (m?.type === 'page') pages.push(m);
        },
      },
    },
  );
  const page = { ok: true, clone: () => ({ json: async () => ({ messages: [] }) }) };
  const old = win.fetch('https://chatgpt.com/backend-api/conversations/' + conv);
  await win.fetch('/backend-api/f/conversation', {
    method: 'POST',
    body: JSON.stringify({ conversation_id: conv, action: 'variant' }),
  });
  complete(page);
  await old;
  await new Promise(setImmediate);
  assert.equal(pages.length, 0, 'the page that predates the send is dropped');
  const fresh = win.fetch('https://chatgpt.com/backend-api/conversations/' + conv);
  complete(page);
  await fresh;
  await new Promise(setImmediate);
  assert.equal(pages.length, 1, 'the page requested after the send is published');
  assert.equal(pages[0].conv, conv);
});
