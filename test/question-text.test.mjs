// A question's shown text (#130): the part of a stored user message ChatGPT shows in its bubble,
// which the rail's card, the bookmark card and the tick names read through history/
// conversation-main.js. Unit seam: the pure rule in history/question-text.js, and the MAIN-world
// script in a vm for the wiring, and for the cut of a long question, whose card and tick name
// (rail/model.js, bookmarks/model.js) stay those of the full text. Synthetic text only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { rail, conv } from './helpers/rail-model.mjs';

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
// Returns its window, whose `fetch` answers with `response`, and the `butter-nav` events it sends.
function mainWorld(response) {
  const events = [];
  const win = {
    addEventListener() {},
    fetch: () => Promise.resolve(response),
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
  return { win, events };
}
// A send's `item` carries `q`, the text the rail's card shows.
function sent(message) {
  const { win, events } = mainWorld({ ok: false });
  win.fetch('https://chatgpt.com/backend-api/conversation', {
    method: 'POST',
    body: JSON.stringify({ conversation_id: null, messages: [message] }),
  });
  return events.find((e) => e.type === 'send').item.q;
}
// The same for a message of a conversation page ChatGPT loads.
async function loaded(message) {
  const { win, events } = mainWorld({
    ok: true,
    clone: () => ({ json: async () => ({ messages: [message] }) }),
  });
  await win.fetch('https://chatgpt.com/backend-api/conversation/' + conv);
  await new Promise(setImmediate);
  return events.find((e) => e.type === 'page').items[0].q;
}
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

// What the rail shows of a question whose text is `q`: its card, its card with a bookmark, its
// tick's name.
const B = require('../extension/bookmarks/model.js');
function drawn(q) {
  const r = rail({ count: 1 });
  r.m.page({ conv, before: null, hasPrev: false, items: [{ id: 'a', q }] });
  r.render();
  return {
    card: r.m.hover(0).text,
    bookmarkCard: B.questionCard(q, [{ excerpt: 'B' }], { n: 1, total: 1 }).text,
    name: r.decorate().labels[0],
  };
}

test('a long question reaches the rail as 401 characters, on load and on send', async () => {
  const long = 'x'.repeat(20_000);
  assert.equal((await loaded(user([long]))).length, 401, 'loaded');
  assert.equal(sent(user([long])).length, 401, 'sent');
});

test('the cut changes nothing the rail shows', async () => {
  const text = (n) => 'word '.repeat(n).slice(0, n - 1) + 'z';
  const typed = `typed ${text(600)}`;
  // Each case: the message, and the full text its bubble shows.
  const cases = {
    'exactly 400': [user([text(400)]), text(400)],
    'exactly 401': [user([text(401)]), text(401)],
    'exactly 402': [user([text(402)]), text(402)],
    'spaces around': [user([`  ${text(400)}  `]), text(400)],
    'a space at the cut': [user([`${'x'.repeat(400)} tail`]), `${'x'.repeat(400)} tail`],
    'an emoji across the card’s cut': [
      user([`${'x'.repeat(399)}😀 tail`]),
      `${'x'.repeat(399)}😀 tail`,
    ],
    'an emoji across the event’s cut': [
      user([`${'x'.repeat(400)}😀 tail`]),
      `${'x'.repeat(400)}😀 tail`,
    ],
    'a short request after a long block': [user([selected('typed')]), 'typed'],
    'a long request after a long block': [user([selected(typed)]), typed],
    'an authored length after a long block': [
      user([block + typed], { codex_excel_authored_prompt_length: typed.length }),
      typed,
    ],
    'an image alone': [user([{ asset: 'image' }]), '[image]'],
  };
  for (const [name, [message, full]] of Object.entries(cases)) {
    assert.deepEqual(drawn(await loaded(message)), drawn(full), `${name}, loaded`);
    assert.deepEqual(drawn(sent(message)), drawn(full), `${name}, sent`);
  }
});
