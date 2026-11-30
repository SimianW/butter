// The popup's throttle probe (shared/settings.js) over a fake page: when a streaming turn counts as
// a failure of Smoother streaming. ChatGPT's smoother schedules its callback only while answer text
// arrives, so a turn that is in progress with no text yet (a model that thinks first) says nothing
// about the throttle; answer text that keeps growing with no callback matched does.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../extension/shared/settings.js', import.meta.url), 'utf8');
const status = (await import('../extension/shared/status.js')).default;

// A chat page with one turn. `page.answer` is the streaming answer's text, or null when no turn is
// in progress; `page.matched` is what stream/throttle-main.js answers. `poll(at)` is one popup poll
// at `at` ms; it resolves to the throttle's state and the failures recorded so far.
function chat() {
  const page = { answer: null, matched: false, now: 0 };
  const listeners = new Map();
  let receive,
    failures = {};
  const box = { width: 600, height: 400 };
  const visible = { getClientRects: () => [box], getBoundingClientRect: () => box };
  const turn = {
    ...visible,
    querySelectorAll: (sel) =>
      sel.includes('assistant-message') ? [{ textContent: page.answer }] : [],
  };
  const root = {
    toggleAttribute() {},
    getAttribute: () => null,
    hasAttribute: () => false,
    removeAttribute() {},
    setAttribute() {},
  };
  const ctx = {
    ButterStatus: status,
    location: { pathname: '/c/00000000-0000-0000-0000-000000000000' },
    performance: { now: () => page.now },
    getComputedStyle: () => ({}),
    MutationObserver: class {
      observe() {}
    },
    CustomEvent: class {
      constructor(type, o = {}) {
        this.type = type;
        this.detail = o.detail;
      }
    },
    document: {
      documentElement: root,
      querySelectorAll: (sel) => (sel.includes('data-turn-key') ? [turn] : []),
      querySelector: (sel) =>
        sel === '[data-talvt-turn-state="in_progress"]' && page.answer !== null ? turn : null,
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: (name) => listeners.delete(name),
      dispatchEvent: (e) => {
        if (e.type !== 'butter-status-request') return;
        const throttle = {
          configured: true,
          available: true,
          matched: page.matched,
          engaged: page.matched,
        };
        listeners.get('butter-status-response')?.({ detail: JSON.stringify({ throttle }) });
      },
    },
    chrome: {
      storage: { local: { get: async () => ({}) }, onChanged: { addListener() {} } },
      runtime: {
        onMessage: { addListener: (fn) => (receive = fn) },
        sendMessage: async (m) => (failures = status.updateFailures(failures, m.states)),
      },
    },
  };
  vm.runInNewContext(source, ctx);
  const poll = async (at) => {
    page.now = at;
    const { states } = await new Promise((resolve) =>
      receive({ type: 'butter-status' }, {}, resolve),
    );
    return { throttle: states.throttle, failed: !!failures.streaming?.throttle };
  };
  return { page, poll };
}

test('a turn in progress with no answer text yet is not a throttle failure, however long it lasts', async () => {
  const { page, poll } = chat();
  assert.deepEqual(await poll(1000), { throttle: 'idle', failed: false });
  page.answer = ''; // the answer has started: the model is thinking
  for (const at of [2000, 3000, 4100, 5100, 25000])
    assert.deepEqual(await poll(at), { throttle: 'idle', failed: false }, `at ${at} ms`);
  // The first text comes, through the smoother.
  page.answer = 'One';
  page.matched = true;
  assert.deepEqual(await poll(26000), { throttle: 'ok', failed: false });
});

test('answer text that stops growing is not a throttle failure either', async () => {
  const { page, poll } = chat();
  page.answer = 'A note before the tools run.';
  for (const at of [1000, 2000, 3100, 4100, 20000])
    assert.deepEqual(await poll(at), { throttle: 'idle', failed: false }, `at ${at} ms`);
});

test('answer text that grows for a second and then stops is not a throttle failure at the next poll', async () => {
  const { page, poll } = chat();
  page.answer = '';
  await poll(1000);
  page.answer = 'One';
  await poll(2000);
  page.answer = 'One two';
  await poll(3000);
  // The model stops to run a tool. The poll at 4100 ms finds no new text: it comes over 2 s after
  // the first poll that found some, but the text was only seen growing for 1 s.
  for (const at of [4100, 5100, 6100, 20000])
    assert.deepEqual(await poll(at), { throttle: 'idle', failed: false }, `at ${at} ms`);
});

test('answer text that grows for over 2 s with no smoother callback matched is a throttle failure', async () => {
  const { page, poll } = chat();
  page.answer = '';
  assert.equal((await poll(1000)).throttle, 'idle');
  page.answer = 'One';
  assert.equal((await poll(2000)).throttle, 'idle');
  page.answer = 'One two';
  assert.equal((await poll(3000)).throttle, 'idle');
  page.answer = 'One two three';
  assert.equal((await poll(4000)).throttle, 'idle');
  page.answer = 'One two three four';
  assert.deepEqual(await poll(4100), { throttle: 'fail', failed: true });
  // The stream ends: the failure stays recorded until the throttle is seen working.
  page.answer = null;
  assert.deepEqual(await poll(6000), { throttle: 'idle', failed: true });
  page.answer = 'Next';
  page.matched = true;
  assert.deepEqual(await poll(7000), { throttle: 'ok', failed: false });
});

test('a pause of over 1.5 s in the text starts the 2 s again', async () => {
  const { page, poll } = chat();
  page.answer = 'One';
  await poll(1000);
  page.answer = 'One two';
  await poll(2000);
  await poll(3000);
  await poll(4000); // nothing new for 2 s
  page.answer = 'One two three';
  assert.equal((await poll(5000)).throttle, 'idle');
  page.answer = 'One two three four';
  assert.equal((await poll(6000)).throttle, 'idle');
  page.answer = 'One two three four five';
  assert.equal((await poll(7100)).throttle, 'fail');
});

test('polls that stop and start again (the popup closed and reopened) start the 2 s again', async () => {
  const { page, poll } = chat();
  page.answer = '';
  await poll(1000);
  page.answer = 'One';
  assert.equal((await poll(2000)).throttle, 'idle');
  // The popup closes: nothing polls for 10 s. The text is longer when it reopens, which says
  // neither when it grew nor for how long.
  page.answer = 'One two';
  assert.deepEqual(await poll(12000), { throttle: 'idle', failed: false });
  // Text that then grows for over 2 s with no callback matched is still the fault.
  page.answer = 'One two three';
  assert.equal((await poll(13000)).throttle, 'idle');
  page.answer = 'One two three four';
  assert.equal((await poll(14000)).throttle, 'idle');
  page.answer = 'One two three four five';
  assert.deepEqual(await poll(15100), { throttle: 'fail', failed: true });
});

test('a second poll right after each one, with no new text between them, does not hide the failure', async () => {
  // Text that comes in steps, or two popups asking the same tab: some polls find nothing new.
  const { page, poll } = chat();
  page.answer = 'One';
  await poll(1000);
  let state;
  for (const at of [2000, 3000, 4000, 5000]) {
    page.answer += ' more';
    await poll(at);
    state = (await poll(at + 200)).throttle;
  }
  assert.equal(state, 'fail');
});
