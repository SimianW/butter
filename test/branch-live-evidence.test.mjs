// The guarded Ask in branch live harness (lab/harness/branch/live-evidence.mjs), with a fake browser
// context: no browser. Before the harness disconnects from CDP, closeRunTabs clears and closes the
// run's tabs in two passes 2 s apart, so a failed run leaves no tab that can click Send unguarded.
// draftHasQuote matches a quote that spans several Markdown `> ` lines of the draft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeRunTabs, draftHasQuote } from '../lab/harness/branch/live-evidence.mjs';

const editorSelector = '.ProseMirror[contenteditable="true"]:visible';

// A fake context whose pages log each editor fill and page close to `log`.
function fakeContext() {
  const log = [];
  const open = [];
  const page = (name, url) => {
    let closed = false;
    const p = {
      name,
      url: () => url,
      isClosed: () => closed,
      close: async () => {
        log.push(`close ${name}`);
        closed = true;
        open.splice(open.indexOf(p), 1);
      },
      locator: (selector) => ({
        all: async () =>
          selector === editorSelector
            ? [{ fill: async (text) => log.push(`fill ${name} ${JSON.stringify(text)}`) }]
            : [],
      }),
      moveTo: (next) => (url = next),
    };
    open.push(p);
    return p;
  };
  return { log, page, context: { pages: () => [...open] } };
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

// Run closeRunTabs with mocked timers: let the first pass finish, then step the clock to the second
// pass.
async function closeWithClock(t, context, existing, tabs) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const done = closeRunTabs(context, existing, tabs);
  await flush();
  t.mock.timers.tick(2000);
  await done;
}

test('a new chatgpt.com tab and a new blank tab are cleared, then closed', async (t) => {
  const { log, page, context } = fakeContext();
  const existing = new Set([page('original', 'https://chatgpt.com/c/original')]);
  page('branch', 'https://chatgpt.com/c/branch');
  page('blank', 'about:blank');
  await closeWithClock(t, context, existing, []);
  assert.deepEqual(log, ['fill branch ""', 'close branch', 'fill blank ""', 'close blank']);
  assert.deepEqual(
    context.pages().map((p) => p.name),
    ['original'],
  );
});

test('a listed tab that has moved off chatgpt.com is still closed', async (t) => {
  const { log, page, context } = fakeContext();
  const branch = page('branch', 'https://chatgpt.com/c/branch');
  const existing = new Set([branch]);
  branch.moveTo('https://auth.openai.com/log-in');
  await closeWithClock(t, context, existing, [branch, null]);
  assert.deepEqual(log, ['fill branch ""', 'close branch']);
});

test('tabs open before the run, and new tabs off chatgpt.com, are left open', async (t) => {
  const { log, page, context } = fakeContext();
  const existing = new Set([
    page('original', 'https://chatgpt.com/c/original'),
    page('blank before', 'about:blank'),
  ]);
  page('extension', 'chrome-extension://abcdefghijklmnop/popup.html');
  page('docs', 'https://example.com/');
  await closeWithClock(t, context, existing, []);
  assert.deepEqual(log, []);
  assert.deepEqual(
    context.pages().map((p) => p.name),
    ['original', 'blank before', 'extension', 'docs'],
  );
});

test('a tab that opens between the passes is closed by the second pass, 2 s later', async (t) => {
  const { log, page, context } = fakeContext();
  const existing = new Set([page('original', 'https://chatgpt.com/c/original')]);
  page('branch', 'https://chatgpt.com/c/branch');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const done = closeRunTabs(context, existing, []);
  await flush();
  assert.deepEqual(log, ['fill branch ""', 'close branch']);
  page('late', 'https://chatgpt.com/c/late');
  t.mock.timers.tick(1999);
  await flush();
  assert.deepEqual(log, ['fill branch ""', 'close branch'], 'the second pass waits 2 s');
  t.mock.timers.tick(1);
  await done;
  assert.deepEqual(log, ['fill branch ""', 'close branch', 'fill late ""', 'close late']);
});

test('a page that cannot be read or closed does not stop the cleanup', async (t) => {
  const { log, page, context } = fakeContext();
  const broken = page('broken', 'https://chatgpt.com/c/broken');
  broken.locator = () => ({ all: () => Promise.reject(Error('Target closed')) });
  broken.close = () => Promise.reject(Error('Target closed'));
  page('branch', 'https://chatgpt.com/c/branch');
  await closeWithClock(t, context, new Set(), []);
  assert.deepEqual(log, ['fill branch ""', 'close branch']);
});

test('draftHasQuote matches a quote across Markdown `> ` lines', () => {
  const quote = 'First line of the reply.\nSecond line of the reply.';
  const draft = '> First line of the reply.\n> Second line of the reply.\n\nWhy is that?';
  assert.equal(draftHasQuote(draft, quote), true);
  assert.equal(
    draftHasQuote('>First line of the reply.\n>Second line   of the reply.', quote),
    true,
  );
  assert.equal(draftHasQuote(draft, 'A line the reply never had.'), false);
  assert.equal(draftHasQuote(null, quote), false);
  assert.equal(draftHasQuote(undefined, quote), false);
  assert.equal(draftHasQuote('', quote), false);
});
