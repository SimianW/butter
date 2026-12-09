// The guarded Ask in branch live harness (lab/harness/branch/live-evidence.mjs), with a fake browser
// context: no browser. Before the harness disconnects from CDP, closeRunTabs clears and closes the
// run's tabs in two passes 2 s apart, so a failed run leaves no tab that can click Send unguarded.
// finishRun does that cleanup, then disconnects, then writes the report, even when a step throws.
// draftHasQuote matches a quote that spans several Markdown `> ` lines of the draft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeRunTabs, draftHasQuote, finishRun } from '../lab/harness/branch/live-evidence.mjs';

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

// Run finishRun with mocked timers, as closeWithClock does; resolve to its error, or null.
async function finishWithClock(t, run) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const done = finishRun(run).then(
    () => null,
    (error) => error,
  );
  await flush();
  t.mock.timers.tick(2000);
  return done;
}

test('a failed report write still clears and closes the tabs and disconnects, first', async (t) => {
  const { log, page, context } = fakeContext();
  const existing = new Set([page('original', 'https://chatgpt.com/c/original')]);
  const dest = page('branch', 'https://chatgpt.com/c/branch');
  const browser = { close: async () => log.push('disconnect') };
  const write = async () => {
    log.push('write');
    throw Error('EACCES: permission denied');
  };
  const error = await finishWithClock(t, { context, existing, tabs: [dest], browser, write });
  assert.deepEqual(log, ['fill branch ""', 'close branch', 'disconnect', 'write']);
  assert.equal(error?.message, 'EACCES: permission denied', 'the write error still surfaces');
});

test('a cleanup that throws still disconnects and writes the report', async (t) => {
  const { log, context } = fakeContext();
  context.pages = () => {
    throw Error('Browser has been closed');
  };
  const browser = { close: async () => log.push('disconnect') };
  const write = async () => log.push('write');
  const error = await finishWithClock(t, { context, existing: new Set(), browser, write });
  assert.deepEqual(log, ['disconnect', 'write']);
  assert.equal(error?.message, 'Browser has been closed');
});

test('when cleanup and the write both fail, both errors surface', async (t) => {
  const { context } = fakeContext();
  context.pages = () => {
    throw Error('Browser has been closed');
  };
  const browser = { close: async () => {} };
  const write = () => Promise.reject(Error('ENOSPC: no space left on device'));
  const error = await finishWithClock(t, { context, existing: new Set(), browser, write });
  assert.ok(error instanceof AggregateError);
  assert.deepEqual(
    error.errors.map((e) => e.message),
    ['Browser has been closed', 'ENOSPC: no space left on device'],
  );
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
