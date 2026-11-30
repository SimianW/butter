// The real-send hunt's decisions (lab/harness/hunt-checks.mjs), with no lab or browser: a missing
// lock owner file is a setup error, not a crash (L2); a turn counts only when a new answer appeared
// (L3); a resumed run sees a marker already saved before it sends again (L4); and the SYNC barrier
// throws on its timeout and finds files a reused directory left for these turns (L5), the peer's
// too (L8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  readLockOwner,
  isNewAnswer,
  readConversation,
  markerSaved,
  barrier,
  staleBarrierFiles,
} from '../lab/harness/hunt-checks.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-checks-'));

// A saved conversation in the server's shape: user questions with the given texts, each followed by
// an answer.
function conversation(questions) {
  const mapping = {};
  questions.forEach((q, i) => {
    mapping[`u${i}`] = {
      message: {
        author: { role: 'user' },
        content: { content_type: 'text', parts: [q] },
        create_time: 2 * i,
      },
    };
    mapping[`a${i}`] = {
      message: {
        author: { role: 'assistant' },
        content: { content_type: 'text', parts: [`answer ${i}`] },
        create_time: 2 * i + 1,
        metadata: { model_slug: 'm' },
      },
    };
  });
  return { mapping, default_model_slug: 'd' };
}

test('L2: a lock with no owner file reads as no owner, not a throw', () => {
  const dir = tmp();
  assert.equal(readLockOwner(dir), null);
  assert.equal(readLockOwner(path.join(dir, 'absent')), null);
  fs.writeFileSync(path.join(dir, 'owner'), 'agent-7\nsince 12:00\n');
  assert.equal(readLockOwner(dir), 'agent-7');
});

test('L3: the turn has a new answer only when the last answer id changed', () => {
  assert.equal(isNewAnswer('prev', 'prev'), false, 'the previous answer is still the last one');
  assert.equal(isNewAnswer('prev', null), false, 'no answer id at all');
  assert.equal(isNewAnswer(null, null), false, 'a new chat with no answer');
  assert.equal(isNewAnswer('prev', 'next'), true);
  assert.equal(isNewAnswer(null, 'first'), true, 'the first answer in a new chat');
});

test('L4: a turn whose marker is already saved is not sent again', () => {
  const c = conversation(['[h0] first', '[h1] second']);
  assert.equal(markerSaved(c, '[h1] '), true, 'a crash after the send left [h1] saved');
  assert.equal(markerSaved(c, '[h2] '), false);
  assert.equal(markerSaved(conversation(['[h10] tenth']), '[h1] '), false, '[h10] is not [h1]');
  assert.equal(readConversation(c, null, '[h1] ').promptCopies, 1);
  assert.equal(readConversation(c, null, '[h1] ').text, 'answer 1', 'the newest answer');
});

test('L5: the barrier throws on its timeout instead of returning', async () => {
  const dir = tmp();
  await assert.rejects(
    barrier({ dir, lab: 1, turn: 3, peers: 2, timeoutMs: 60, pollMs: 10 }),
    /turn 3/,
  );
  fs.writeFileSync(path.join(dir, 'lab2-4'), '');
  await barrier({ dir, lab: 1, turn: 4, peers: 2, timeoutMs: 1000, pollMs: 10 });
});

test('L5: files a reused SYNC dir holds for these turns are found', () => {
  const dir = tmp();
  assert.deepEqual(staleBarrierFiles(path.join(dir, 'absent'), 0, 9), []);
  for (const f of ['lab1-2', 'lab1-12', 'lab2-3', 'lab1-x', 'notes-4'])
    fs.writeFileSync(path.join(dir, f), '');
  assert.deepEqual(staleBarrierFiles(dir, 0, 9), ['lab1-2', 'lab2-3']);
  assert.deepEqual(staleBarrierFiles(dir, 10, 17), ['lab1-12']);
  assert.deepEqual(staleBarrierFiles(dir, 18, 30), []);
});

test("L8: a reused SYNC dir holding only the peer's file for a turn in range is found", () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'lab2-13'), ''); // lab2 timed out on turn 13 and left its file
  assert.deepEqual(staleBarrierFiles(dir, 10, 17), ['lab2-13']);
});
