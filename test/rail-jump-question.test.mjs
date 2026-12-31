// What a far jump has its trip show (extension/rail/jump.js): the clicked question, how many questions
// away and from which side, when none is drawn, and what that changes on arrival (no ring, no short
// scroll, not before the question has stopped). Over the chat in test/helpers/rail-jump-setup.mjs:
// question i's turn starts at 100 + 700 * i in a scroller 900 px tall, and lands 64 px down.
import assert from 'node:assert/strict';
import test from 'node:test';
import { setup } from './helpers/rail-jump-setup.mjs';

const far = (opts) => setup({ count: 30, gap: 700, ...opts });
const landing = (i) => 100 + 700 * i - 64;
const arrived = (nav) => nav.run(8000, () => nav.of('arrive').length > 0);
// The chat after a jump to question i: pinned there.
const at = async (i, opts) => {
  const nav = far(opts);
  nav.jump.go(i);
  await nav.run(8000, () => !nav.st.flying && !nav.trip.active);
  await nav.run(3000);
  nav.trips.length = nav.shows.length = nav.flashes.length = 0;
  return nav;
};

test('the question is drawn from its side, with the number of questions to it', async () => {
  for (const [to, m, n] of [
    [22, 1, 3],
    [15, 1, 10],
    [5, 1, 20],
    [28, -1, 3],
  ]) {
    const nav = await at(25);
    nav.jump.go(to);
    assert.equal(nav.of('depart')[0][3], m, `to ${to}: +1 from above, -1 from below`);
    const { n: away, question, lines } = nav.shows[0];
    assert.deepEqual([away, question.text, question.inset, !!lines], [n, `q${to}`, 64, false]);
    // Its own turn when that is mounted, else where the turn should be.
    if (question.el) assert.equal(question.el, nav.els.get(`q${to}`));
    else assert.equal(question.y, 100 + 700 * to);
  }
});

test('from a scrolled chat the questions are counted from the nearest one on screen', () => {
  const nav = far();
  nav.scroller.scrollTop = 100 + 700 * 10 - 10; // questions 10 and 11 are on screen
  nav.jump.go(20);
  assert.equal(nav.shows[0].n, 9);
  const back = far();
  back.scroller.scrollTop = 100 + 700 * 10 - 10;
  back.jump.go(4);
  assert.equal(back.shows[0].n, 6);
});

test('a new click mid-trip: its question comes from its own side of the last one', async () => {
  const nav = await at(25);
  nav.jump.go(5);
  await nav.step();
  nav.jump.go(15); // earlier than where the chat was, later than the question on screen
  nav.jump.go(8);
  assert.deepEqual(
    nav.of('redirect').map((t) => t[3]),
    [-1, 1],
  );
  assert.deepEqual(
    nav.shows.map((s) => [s.question.text, s.n]),
    [
      ['q5', 20],
      ['q15', 10],
      ['q8', 7],
    ],
  );
  await arrived(nav);
  assert.equal(nav.scroller.scrollTop, landing(8));
});

test('no question for one shown with more than its text, nor for a bookmark; lines for the dots', async () => {
  const nav = await at(25);
  nav.model.items = nav.model.items.map((x) => (x.id === 'q5' ? { ...x, extra: true } : x));
  nav.jump.go(5);
  const mark = { land: () => 300, landed() {} };
  nav.jump.bookmark(9, mark, { key: 'k' });
  assert.deepEqual(
    nav.shows.map((s) => [s.n, s.question, s.lines]),
    [
      [20, null, undefined],
      [4, null, undefined],
    ],
  );
  const dots = far({ hasPrev: true });
  dots.jump.earlier();
  assert.deepEqual([dots.shows[0].lines, dots.shows[0].question], [true, undefined]);
  assert.equal(dots.shows[0].max, 60_000);
});

test('a drawn question: the chat arrives at rest, with no ring', async () => {
  for (const reduced of [false, true]) {
    const nav = await at(25, { reduced });
    nav.trip.asked = true;
    nav.jump.go(5);
    await arrived(nav);
    assert.equal(nav.of('arrive')[0][3], 0, 'no lead');
    assert.equal(nav.scroller.scrollTop, landing(5));
    assert.deepEqual(nav.flashes, []);
  }
});

test('none drawn: the chat arrives over 24 px in the direction of the jump, with the ring', async () => {
  for (const [to, lead] of [
    [5, 24],
    [28, -24],
  ]) {
    const nav = await at(to === 5 ? 25 : 3);
    nav.jump.go(to);
    await arrived(nav);
    assert.equal(nav.of('arrive')[0][3], lead);
    assert.equal(nav.flashes[0], `q${to}`);
  }
});

test('the chat waits for the drawn question to stop, and no longer than for the page', async () => {
  const took = async (restMs) => {
    const nav = await at(25);
    nav.trip.asked = true;
    nav.trip.restMs = restMs;
    nav.jump.go(5);
    const from = nav.now();
    await arrived(nav);
    return nav.of('arrive')[0][2] - from;
  };
  const page = await took(0);
  assert.ok(page < 500, `${page} ms`);
  assert.equal(await took(20), page);
  assert.ok((await took(900)) >= 140 + 900);
});

test('a click on a near question while a trip arrives ends that trip before it glides', async () => {
  const nav = await at(25);
  nav.jump.go(5);
  await arrived(nav);
  nav.trips.length = 0;
  nav.jump.go(6);
  assert.deepEqual(
    nav.trips.map((t) => t.slice(0, 2)),
    [
      ['take', 3],
      ['end', undefined],
    ],
  );
});

test('a tick and a bookmark under it are two destinations; the very same one is a repeat', async () => {
  const nav = await at(25);
  const mark = { land: () => 300, landed() {} },
    shown = () => nav.shows.map((s) => s.question?.text ?? null);
  nav.jump.go(5);
  nav.jump.bookmark(5, mark, { key: 'a' });
  nav.jump.bookmark(5, mark, { key: 'a' });
  assert.deepEqual(shown(), ['q5', null], 'the question goes; the second click changes nothing');
  nav.jump.bookmark(5, mark, { key: 'b' });
  nav.jump.go(5);
  nav.jump.go(5);
  assert.deepEqual(shown(), ['q5', null, null, 'q5']);
  await arrived(nav);
  assert.equal(nav.scroller.scrollTop, landing(5));
});

test('the side comes from the question numbers, also while a turn beyond the target is mounted', () => {
  const nav = far();
  nav.els.get('q12').getBoundingClientRect = () => ({ top: 500 }); // ChatGPT kept it mounted
  const measure = nav.turns.measure;
  nav.turns.measure = (seen) => [measure(seen)[0], 12];
  nav.jump.go(8); // from question 0: later
  assert.equal(nav.of('depart')[0][3], -1);
});

test('questions shown with more than text are no pattern for another', () => {
  const nav = far();
  nav.model.items = nav.model.items.map((x) => (x.id === 'q0' ? { ...x, extra: true } : x));
  nav.jump.go(20);
  const { plain } = nav.shows[0].question;
  const turn = (id) => ({ getAttribute: () => id });
  assert.deepEqual(
    [plain(turn('q0')), plain(turn('q1')), plain(turn('unknown'))],
    [false, true, true],
  );
});

test('a date above the question: its bubble lands where any other does; a picture stays in view', async () => {
  for (const [to, extra] of [
    [5, false],
    [22, false],
    [5, true],
  ]) {
    const nav = await at(25);
    nav.els.get(`q${to}`).above = 52;
    nav.model.items = nav.model.items.map((x) => (x.id === `q${to}` ? { ...x, extra } : x));
    nav.jump.go(to);
    await nav.run(8000, () => !nav.st.flying);
    await nav.run(3000);
    assert.equal(nav.scroller.scrollTop, landing(to) + (extra ? 0 : 52), `${to} ${extra}`);
  }
});

test('a date that comes after the landing does not move the question', async () => {
  const nav = await at(5);
  nav.els.get('q5').above = 52;
  nav.resize(nav.els.get('q5'));
  assert.equal(nav.scroller.scrollTop, landing(5) + 52);
});

test('the drawn question is told where the real one is, before the chat shows', async () => {
  const nav = await at(25);
  nav.trip.asked = true;
  nav.trip.met.length = 0;
  nav.els.get('q5').above = 52;
  nav.jump.go(5);
  await arrived(nav);
  assert.ok(nav.trip.met.length > 0);
  assert.ok(nav.trip.met.every((y) => y === 64));
});
