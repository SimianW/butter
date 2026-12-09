// The Ask in branch run's fake page adapter and virtual clock (extension/branch/run.js), shared by
// test/branch-run.test.js and test/branch-run-reach.test.js. Each option models one way the real
// page behaves; by default the target's turn is mounted at once and no reply is being written.
const assert = require('node:assert/strict');
const { start } = require('../../extension/branch/run.js');

const ORIGINAL = '6ae40607-3240-83ea-8f5b-c8c6b15f1e78';
const BRANCH = 'local-chatgpt:0f9e2c4a-1b2c-4d3e-8f4a-5b6c7d8e9f00';
const TARGET = 'aaaaaaaa-1111-4222-8333-444444444444';
const ANSWER = 'bbbbbbbb-1111-4222-8333-444444444444'; // the selected answer's message id
const job = {
  original: ORIGINAL,
  quote: 'line one\nline two',
  question: 'Why?',
  target: TARGET,
  answer: ANSWER,
};
const MESSAGE = '> line one\n> line two\n\nWhy?';

// Reach options: `reach(t, s)` is what a reach step reports at virtual time t ('mounted',
// 'pending' or 'missing'; 'mounted' by default), `progress(t, s)` the reach's progress count (0),
// `visible(t)` whether the tab is visible (true). While a stream shows, the target has no More
// actions, as when it is the reply being written; `earlier: true` makes it an earlier, finished
// reply, whose More actions shows meanwhile.
function fakePage(o = {}) {
  let t = 0;
  const calls = [];
  const s = {
    id: o.startId ?? ORIGINAL,
    landAt: null, // virtual time the route changes after "Branch in new chat"
    composer: o.composer ?? '',
    sent: [],
    filled: [],
    menu: 0, // 0 closed, 1 top menu, 2 submenu
    streamingUntil: o.streamingUntil ?? 0,
    reaches: [], // the target of each reach started
  };
  const clock = {
    now: () => t,
    sleep: async (ms) => {
      t += ms;
      if (s.landAt !== null && t >= s.landAt) {
        s.id = o.landId === undefined ? BRANCH : o.landId;
        s.landAt = null;
      }
      o.tick?.(t, s);
      await Promise.resolve();
    },
  };
  const handle = (name) => ({ name });
  const record =
    (name, fn) =>
    (...args) => {
      calls.push(name);
      return fn(...args);
    };
  const reached = () => (o.reach ? o.reach(t, s) : 'mounted');
  const visibleIds = () => [].concat((o.shown ? o.shown(t, s) : ANSWER) ?? []);
  const page = {
    identity: record('identity', () => s.id),
    isLoaded: record('isLoaded', () => t >= (o.loadedAt ?? 0)),
    isStreaming: record('isStreaming', () => t < s.streamingUntil),
    isVisible: record('isVisible', () => (o.visible ? o.visible(t) : true)),
    isRendered: record('isRendered', (id) => (o.rendered ?? true) && id === s.id),
    reach: record('reach', (target) => void s.reaches.push(target)),
    reachTarget: record('reachTarget', reached),
    reachProgress: record('reachProgress', () => (o.progress ? o.progress(t, s) : 0)),
    // The answer ids of the target turn's visible replies (`shown(t, s)`: a list, one id, or null
    // when none can be read; the selected one by default), or null while the turn is not mounted.
    shownAnswers: record('shownAnswers', () => (reached() !== 'mounted' ? null : visibleIds())),
    // More actions of the target turn's last visible reply; with `answer`, only when it is among
    // the turn's visible answers.
    targetMenu: record('targetMenu', (answer) =>
      o.noMore ||
      reached() !== 'mounted' ||
      (!o.earlier && page.isStreaming()) ||
      (answer !== undefined && !visibleIds().includes(answer))
        ? null
        : handle('more'),
    ),
    branchItem: record('branchItem', () =>
      s.menu === 1 && !o.noBranchItem ? handle('branch') : null,
    ),
    newChatItem: record('newChatItem', () =>
      s.menu === 2 && !o.noNewChat && t >= (o.newChatFrom ?? 0) ? handle('newchat') : null,
    ),
    press: record('press', (h) => {
      if (h.name === 'more') s.menu = 1;
      if (h.name === 'branch') s.menu = 2;
      if (h.name === 'newchat') {
        s.newChatPresses = (s.newChatPresses || 0) + 1;
        s.menu = 0;
        s.landAt = t + (o.landAfter ?? 500);
        if (o.newChatThrows) throw new Error('detached');
      }
    }),
    dismissMenus: record('dismissMenus', () => (s.menu = 0)),
    composerText: record('composerText', () =>
      o.noComposer ? null : o.readback ? o.readback(s.composer) : s.composer,
    ),
    fill: record('fill', (text) => {
      // The rule under test everywhere: nothing is ever typed into the original conversation.
      assert.notEqual(s.id, ORIGINAL, 'typed into the original conversation');
      s.filled.push({ id: s.id, text });
      s.composer = text;
      return true;
    }),
    sendButton: record('sendButton', () =>
      o.noSend || t < (o.sendFrom ?? 0) ? null : handle('send'),
    ),
    send: record('send', () => {
      assert.notEqual(s.id, ORIGINAL, 'sent in the original conversation');
      s.sent.push({ id: s.id, text: s.composer });
      return true;
    }),
  };
  return { page, clock, s, calls, at: () => t };
}

// Runs the job (or `extra.job`) on `fake`; `extra.onState(state, info, run)` sees each state.
const run = (fake, extra = {}) => {
  const states = [];
  const r = start({
    job: extra.job ?? job,
    page: fake.page,
    clock: fake.clock,
    onState: (state, info) => {
      states.push(state);
      extra.onState?.(state, info, r);
    },
  });
  return r.done.then((result) => ({ ...result, states }));
};

module.exports = { ORIGINAL, BRANCH, TARGET, ANSWER, job, MESSAGE, fakePage, run };
