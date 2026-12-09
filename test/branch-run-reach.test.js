// Branch run: reaching the selected reply's turn (the job's target) and the waiting rule against
// it, through the fake page adapter and virtual clock of test/helpers/branch-run-fake.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const { TIMING } = require('../extension/branch/run.js');
const { confirmedFailure } = require('../extension/branch/logic.js');
const {
  ORIGINAL,
  BRANCH,
  TARGET,
  ANSWER,
  job,
  MESSAGE,
  fakePage,
  run,
} = require('./helpers/branch-run-fake.cjs');

const OTHER = 'cccccccc-1111-4222-8333-444444444444'; // another version's answer id
const presses = (fake) => fake.calls.filter((c) => c === 'press').length;
// Nothing pressed, typed or sent.
const untouched = (fake) => {
  assert.equal(presses(fake), 0, 'pressed');
  assert.deepEqual(fake.s.filled, []);
  assert.deepEqual(fake.s.sent, []);
};

test('a target already mounted branches at once, without entering reaching', async () => {
  const fake = fakePage();
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.deepEqual(result.states, ['loading', 'branching', 'verifying', 'sending', 'ready']);
  assert.deepEqual(fake.s.reaches, [TARGET], 'reached the job’s target');
  assert.deepEqual(fake.s.sent, [{ id: BRANCH, text: MESSAGE }]);
});

test('a target that mounts later: reaching, then branches from it', async () => {
  const fake = fakePage({ reach: (t) => (t < 6000 ? 'pending' : 'mounted') });
  let pressedWhileReaching = null;
  const result = await run(fake, {
    onState: (state) => {
      if (state === 'branching') pressedWhileReaching = presses(fake);
    },
  });
  assert.equal(result.state, 'ready');
  assert.deepEqual(result.states, [
    'loading',
    'reaching',
    'branching',
    'verifying',
    'sending',
    'ready',
  ]);
  assert.equal(pressedWhileReaching, 0, 'nothing pressed while reaching');
  assert.ok(fake.at() >= 6000);
  assert.deepEqual(fake.s.sent, [{ id: BRANCH, text: MESSAGE }]);
});

test('a missing target fails as "reach" at once, with nothing pressed, typed or sent', async () => {
  const fake = fakePage({ reach: (t) => (t < 1000 ? 'pending' : 'missing') });
  const result = await run(fake);
  assert.equal(result.state, 'failed');
  assert.equal(result.cause, 'reach');
  assert.deepEqual(result.states, ['loading', 'reaching', 'verifying', 'failed']);
  assert.ok(fake.at() < 1000 + TIMING.recheck + 1000, 'waited past the re-check');
  untouched(fake);
});

test('no progress for TIMING.reach fails as "reach"; the limit is 20 s', async () => {
  assert.equal(TIMING.reach, 20_000);
  const fake = fakePage({ reach: () => 'pending' });
  const result = await run(fake);
  assert.equal(result.state, 'failed');
  assert.equal(result.cause, 'reach');
  const failedAt = fake.at() - TIMING.recheck;
  assert.ok(failedAt >= TIMING.reach, 'gave up before the limit');
  assert.ok(failedAt < TIMING.reach + 1000, 'kept reaching past the limit');
  untouched(fake);
});

test('time while the tab is hidden does not count toward the limit', async () => {
  const fake = fakePage({ reach: () => 'pending', visible: (t) => t < 5000 || t >= 65_000 });
  const result = await run(fake);
  assert.equal(result.cause, 'reach');
  const failedAt = fake.at() - TIMING.recheck;
  // 5 s visible, 60 s hidden, then the remaining 15 s visible.
  assert.ok(failedAt >= 80_000, 'counted hidden time');
  assert.ok(failedAt < 81_000);
  untouched(fake);
});

test('progress resets the limit, with no total limit', async () => {
  // A page of earlier history every 15 s for two minutes, then the target mounts.
  const fake = fakePage({
    reach: (t) => (t < 120_000 ? 'pending' : 'mounted'),
    progress: (t) => Math.floor(t / 15_000),
  });
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.ok(fake.at() >= 120_000);
  assert.deepEqual(fake.s.sent, [{ id: BRANCH, text: MESSAGE }]);
});

test('reach is not a confirmed failure for the popup’s status, like stream', () => {
  assert.equal(confirmedFailure('reach'), false);
  assert.equal(confirmedFailure('stream'), false);
  assert.equal(confirmedFailure('more'), true);
});

test('cancel while reaching makes no further page call and sends nothing', async () => {
  let r = null,
    entered = false,
    callsAtCancel = null;
  const fake = fakePage({
    reach: () => 'pending',
    tick: (t) => {
      if (entered && t >= 3000 && callsAtCancel === null) {
        assert.equal(r.cancel(), true);
        callsAtCancel = fake.calls.length;
      }
    },
  });
  const result = await run(fake, {
    onState: (state, _info, handle) => {
      r = handle;
      if (state === 'reaching') entered = true;
    },
  });
  assert.equal(result.state, 'cancelled');
  assert.ok(callsAtCancel !== null, 'never reached');
  assert.equal(fake.calls.length, callsAtCancel, 'a page call after cancel');
  untouched(fake);
});

test('the second menu attempt reaches again, and finds a turn unmounted in between', async () => {
  // The first attempt's More actions never shows; by the second, ChatGPT has unmounted the turn.
  let unmountedAt = null;
  const fake = fakePage({
    reach: (t, s) => (s.reaches.length > 1 && t < unmountedAt + 2000 ? 'pending' : 'mounted'),
    tick: (t, s) => {
      if (s.reaches.length === 1) unmountedAt = t;
    },
  });
  const menu = fake.page.targetMenu;
  fake.page.targetMenu = () => (fake.s.reaches.length > 1 ? menu() : null);
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.deepEqual(fake.s.reaches, [TARGET, TARGET], 'reached once per attempt');
  assert.deepEqual(result.states, [
    'loading',
    'branching',
    'reaching',
    'branching',
    'verifying',
    'sending',
    'ready',
  ]);
  assert.equal(fake.s.newChatPresses, 1);
});

test('a turn unmounted after reaching fails as "reach" at the menu step, not as "more"', async () => {
  // ChatGPT unmounts the target's turn after each reach has found it, before its More actions shows.
  let since = 0;
  const fake = fakePage({ reach: (t) => (t - since < 300 ? 'mounted' : 'pending') });
  const reach = fake.page.reach;
  fake.page.reach = (target) => {
    since = fake.at();
    return reach(target);
  };
  const result = await run(fake);
  assert.equal(result.state, 'failed');
  assert.equal(result.cause, 'reach', 'a lost turn is not a missing More actions button');
  assert.deepEqual(fake.s.reaches, [TARGET, TARGET], 'the second attempt reached again');
  untouched(fake);
});

test('the target turn showing another version of the selected answer fails as "reach", nothing pressed', async () => {
  // A regenerated answer: the new tab shows version B of the question whose version A was selected.
  const fake = fakePage({ shown: () => OTHER });
  const result = await run(fake);
  assert.equal(result.state, 'failed');
  assert.equal(result.cause, 'reach');
  untouched(fake);
  assert.ok(!fake.calls.includes('targetMenu'), 'never looked for More actions');
});

test('the selected answer as the visible reply branches; a job without an answer checks only the turn', async () => {
  // Other versions may be in the turn; the visible reply, whose menu opens, is the selected one.
  const shown = fakePage({ shown: () => ANSWER });
  assert.equal((await run(shown)).state, 'ready');
  const untargeted = { ...job };
  delete untargeted.answer;
  const other = fakePage({ shown: () => OTHER });
  const result = await run(other, { job: untargeted });
  assert.equal(result.state, 'ready');
  assert.deepEqual(other.s.sent, [{ id: BRANCH, text: MESSAGE }]);
});

test('a turn of two visible answers with the selection in the first branches, sent once', async () => {
  // A turn can hold more than one assistant message (test/fixtures/page/rules.html turn 5); its
  // More actions, on the last, belongs to the turn.
  const fake = fakePage({ shown: () => [ANSWER, OTHER] });
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.deepEqual(fake.s.sent, [{ id: BRANCH, text: MESSAGE }]);
  assert.equal(fake.s.newChatPresses, 1);
});

// More actions returned by targetMenu, in order.
const buttons = (fake) => {
  const out = [];
  const menu = fake.page.targetMenu;
  fake.page.targetMenu = (answer) => {
    const h = menu(answer);
    if (h) out.push(h);
    return h;
  };
  return out;
};

test('a known answer id with no ids readable in the turn fails as "reach", nothing pressed', async () => {
  const fake = fakePage({ shown: () => null });
  const given = buttons(fake);
  const result = await run(fake);
  assert.equal(result.state, 'failed');
  assert.equal(result.cause, 'reach', 'not the selected answer as far as the page shows');
  assert.deepEqual(given, [], 'never a More actions button');
  untouched(fake);
});

test('answer ids that show up late as another version fail as "reach", never with a button', async () => {
  // No id readable when the run first checks, after reaching; another version by the menu step.
  const fake = fakePage({ shown: (t) => (t < 1500 ? null : OTHER) });
  const given = buttons(fake);
  const result = await run(fake);
  assert.equal(result.state, 'failed');
  assert.equal(result.cause, 'reach');
  assert.deepEqual(given, [], 'never a More actions button');
  untouched(fake);
});

// The waiting rule: any reply on the page still being written holds the branch, the target's or a
// newer one. When the menu first gave More actions of the target, or null:
const menuTime = (fake) => {
  const out = { at: null };
  const menu = fake.page.targetMenu;
  fake.page.targetMenu = () => {
    const h = menu();
    if (h && out.at === null) out.at = fake.at();
    return h;
  };
  return out;
};

test('a target still being written is waited for', async () => {
  const fake = fakePage({ streamingUntil: 8000 });
  const menu = menuTime(fake);
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.ok(result.states.includes('waiting-for-reply'));
  assert.ok(menu.at >= 8000 + TIMING.settle, 'branched before the reply finished');
});

test('an earlier, finished target waits too while a newer reply streams', async () => {
  const fake = fakePage({ streamingUntil: 8000, earlier: true });
  const menu = menuTime(fake);
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.ok(result.states.includes('waiting-for-reply'));
  assert.ok(menu.at >= 8000 + TIMING.settle, 'branched while a reply streamed');
  assert.deepEqual(fake.s.sent, [{ id: BRANCH, text: MESSAGE }]);
});

test('the tab landing on a branch while a reach is polled ends ready, never a second branch', async () => {
  // Reach returns 'missing' once another conversation is open (rail/reach.js), so a branch landing
  // during the second attempt's reach (ChatGPT acting late on the first attempt's menu) ends the
  // reach, and the run's re-check finds the branch, instead of pressing menus in the branch.
  const fake = fakePage({
    noNewChat: true,
    reach: (t, s) => {
      if (s.id !== ORIGINAL) return 'missing';
      return s.reaches.length > 1 ? 'pending' : 'mounted';
    },
    tick: (t, s) => {
      if (s.reaches.length > 1 && s.id === ORIGINAL && t >= s.secondAt + 1000) s.id = BRANCH;
      if (s.reaches.length > 1) s.secondAt ??= t;
    },
  });
  const result = await run(fake);
  assert.equal(result.state, 'ready');
  assert.deepEqual(fake.s.reaches, [TARGET, TARGET]);
  assert.equal(fake.s.newChatPresses, undefined, '"Branch in new chat" never pressed by Butter');
  assert.equal(presses(fake), 2, 'More actions and Branch conversation of the first attempt only');
  assert.deepEqual(fake.s.sent, [{ id: BRANCH, text: MESSAGE }]);
});
