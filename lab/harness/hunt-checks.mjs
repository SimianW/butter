// Decisions of the real-send hunt (hunt-live.mjs) that need no lab or browser, kept pure so
// test/hunt-checks.test.mjs can check them: who holds the lab lock, whether a turn got a new answer,
// what the server's copy of the conversation says about a turn's marker, and the SYNC barrier that
// pairs two labs turn by turn.
import fs from 'node:fs';
import path from 'node:path';

// The lock owner's name (the owner file's first line), or null when the file is missing, unreadable
// or empty: the caller treats that as a setup error.
export function readLockOwner(lockPath) {
  try {
    return fs.readFileSync(path.join(lockPath, 'owner'), 'utf8').split('\n')[0] || null;
  } catch {
    return null;
  }
}

// A turn is scored only when the last answer on the page is a new one: present, and not the answer
// that was last before the send (else the checks would score the previous turn's answer).
export function isNewAnswer(beforeId, msgId) {
  return !!msgId && msgId !== beforeId;
}

const userTexts = (c) =>
  Object.values(c.mapping)
    .map((n) => n.message)
    .filter((m) => m && m.author.role === 'user' && m.content?.content_type === 'text');
const copiesOf = (users, marker) =>
  users.filter((m) => m.content.parts?.some((p) => typeof p === 'string' && p.startsWith(marker)))
    .length;

// The server's copy of a conversation (backend-api/conversation/<id>) reduced to what the audit
// needs: text questions on all branches, saved copies of the turn's marker, and an answer with its
// model and text. With `msgId` the answer is that text answer only, and `answerFound` is false while
// the server has not saved it yet: the newest saved answer may be another turn's or another
// branch's, so the caller leaves coverage unmeasured. Without `msgId` it is the newest text answer.
export function readConversation(c, msgId, marker) {
  const msgs = Object.values(c.mapping).map((n) => n.message).filter(Boolean);
  const users = userTexts(c);
  const answers = msgs.filter((x) => x.author.role === 'assistant' && x.content?.content_type === 'text');
  const m = msgId
    ? answers.find((x) => x === c.mapping[msgId]?.message)
    : answers.sort((a, b) => a.create_time - b.create_time).at(-1);
  const text = (m?.content?.parts || []).filter((p) => typeof p === 'string').join('\n');
  return { users: users.length, promptCopies: copiesOf(users, marker), answerFound: !!m, model: m?.metadata?.model_slug || c.default_model_slug, len: text.length, text };
}

// Whether a turn's marker (`[h<i>] `) already has a saved copy: a resumed run must not send it again.
export function markerSaved(c, marker) {
  return copiesOf(userTexts(c), marker) > 0;
}

// The turn of a barrier file named `lab<N>-<turn>`, or null for any other entry: the startup check
// and the barrier both read names through this, so an unrelated entry never counts as a lab.
const barrierTurn = (name) => {
  const m = /^lab\d+-(\d+)$/.exec(name);
  return m ? +m[1] : null;
};

// Barrier files (`lab<N>-<turn>`) any lab already left in `dir` for a turn in from..to. The barrier
// counts every lab's file for its turn, so a leftover one, even only the peer's, would let this lab
// through at once and send that turn with no live peer.
export function staleBarrierFiles(dir, from, to) {
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return [];
  }
  return names.filter((f) => { const n = barrierTurn(f); return n != null && n >= from && n <= to; }).sort();
}

// Marks this lab ready for `turn` and waits until `peers` labs are; throws on the timeout, so the
// caller never sends unpaired.
export async function barrier({ dir, lab, turn, peers = 2, timeoutMs = 15 * 60000, pollMs = 500, stamp = '' }) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `lab${lab}-${turn}`), stamp);
  const t0 = Date.now();
  for (;;) {
    const ready = fs.readdirSync(dir).filter((f) => barrierTurn(f) === turn).length;
    if (ready >= peers) return;
    if (Date.now() - t0 >= timeoutMs) throw Error(`SYNC barrier for turn ${turn}: ${ready} of ${peers} labs ready after ${Math.round(timeoutMs / 1000)}s`);
    await new Promise((r) => setTimeout(r, pollMs));
  }
}

// Whether a reloaded chat opened at its end (`geo().fromEnd` under `limit` px), or null when that
// was not measured: geo() found no scroll container, or no finite distance. Null is not a pass.
export function opensAtEnd(geo, limit = 200) {
  const d = geo?.fromEnd;
  return typeof d === 'number' && Number.isFinite(d) ? d < limit : null;
}
