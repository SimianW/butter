// A question's shown text (#130): the part of a stored user message ChatGPT shows in its bubble,
// which the rail's card, the bookmark card and the tick names read through history/
// conversation-main.js. Unit seam: the pure rule in history/question-text.js, and the MAIN-world
// script in a vm for the wiring. Synthetic text only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// Required per call so each case reports on its own before the module exists.
const shown = (...args) => require('../extension/history/question-text.js').shown(...args);

const block = 'lorem ipsum '.repeat(70).trim(); // a long selection, like the 850 characters live
const selected = (typed, heading = '## My request:') =>
  `# Selected text:\n\n## Selection 1\n${block}\n\n${heading}\n${typed}`;

test('a selected block then the typed request shows only the typed request', () => {
  assert.equal(
    shown(selected('What does the second paragraph mean?')),
    'What does the second paragraph mean?',
  );
});

test('the Codex request heading is a boundary too', () => {
  assert.equal(shown(selected('Fix the loop', '## My request for Codex:')), 'Fix the loop');
});

test('with several request headings, the text after the last one shows', () => {
  const text = `## My request:\nfirst\n\n## My request for Codex:\nsecond\n\n## My request:\n  third  `;
  assert.equal(shown(text), 'third');
});

test('text with no request heading shows unchanged', () => {
  for (const text of ['Just a question', '  spaced  ', '## My requests:\nnot a heading'])
    assert.equal(shown(text), text);
});

test('codex_excel_authored_prompt_length shows the last N characters', () => {
  const text = `pasted context ## My request:\nnot this\ntyped tail`;
  assert.equal(shown(text, { codex_excel_authored_prompt_length: 10 }), 'typed tail');
  assert.equal(shown(text, { codex_excel_authored_prompt_length: 0 }), '');
  assert.equal(shown(text, { codex_excel_authored_prompt_length: text.length }), text);
});

test('an authored length that does not fit or is not a count falls back to the headings', () => {
  const text = selected('typed');
  for (const n of [text.length + 1, '5', -1, 2.5, NaN, null, undefined])
    assert.equal(shown(text, { codex_excel_authored_prompt_length: n }), 'typed', String(n));
});

// history/conversation-main.js in a vm, with question-text.js loaded first as the manifest does.
// A send's `item` carries `q`, the text the rail's card shows.
function sentItem(message) {
  const events = [];
  const win = {
    addEventListener() {},
    fetch: () => Promise.resolve({ ok: false }),
  };
  const context = {
    window: win,
    globalThis: win,
    URL,
    Request,
    Symbol,
    CustomEvent: class {
      constructor(type, init) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    location: { href: 'https://chatgpt.com/', pathname: '/' },
    document: {
      documentElement: { getAttribute: () => '' },
      addEventListener() {},
      dispatchEvent(e) {
        if (e.type === 'butter-nav') events.push(JSON.parse(e.detail));
      },
    },
  };
  vm.createContext(context);
  for (const file of ['question-text.js', 'conversation-main.js']) {
    const url = new URL(`../extension/history/${file}`, import.meta.url);
    if (fs.existsSync(url)) vm.runInContext(fs.readFileSync(url, 'utf8'), context);
  }
  win.fetch('https://chatgpt.com/backend-api/conversation', {
    method: 'POST',
    body: JSON.stringify({ conversation_id: null, messages: [message] }),
  });
  return events.find((e) => e.type === 'send').item;
}
const sent = (message) => sentItem(message).q;
const user = (parts, metadata = {}) => ({
  id: 'm1',
  author: { role: 'user' },
  content: { content_type: 'text', parts },
  metadata,
});

test('a sent question with a selected block carries the typed request as its card text', () => {
  assert.equal(sent(user([selected('Why is this slow?')])), 'Why is this slow?');
  assert.equal(
    sent(user(['context then typed'], { codex_excel_authored_prompt_length: 5 })),
    'typed',
  );
});

test('a multi-part question still joins its text parts with a newline and trims', () => {
  assert.equal(sent(user(['  first', { asset: 'image' }, 'second  '])), 'first\nsecond');
  assert.equal(sent(user([{ asset: 'image' }])), '[image]');
});

test('`extra` marks a question the page shows with more than its text', () => {
  const extra = (...args) => sentItem(user(...args)).extra;
  assert.equal(extra(['  plain text ']), undefined);
  assert.equal(extra(['one', 'two']), undefined);
  assert.equal(extra(['look', { asset: 'image' }]), true);
  assert.equal(extra([{ asset: 'image' }]), true);
  assert.equal(extra(['read this'], { attachments: [{ name: 'a.pdf' }] }), true);
  assert.equal(extra(['read this'], { attachments: [] }), undefined);
  assert.equal(extra([selected('Why is this slow?')]), true);
  // Nothing typed: the bubble has no text, though the rail names the question by the block.
  assert.equal(extra([selected('')]), true);
  assert.equal(extra(['pasted'], { codex_excel_authored_prompt_length: 0 }), true);
});
