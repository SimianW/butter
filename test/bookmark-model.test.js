// The bookmark model (bookmarks/model.js): excerpts, what makes two bookmarks the same, the fields
// `clean` keeps, which bookmarks span several paragraphs, grouping under questions while earlier
// history is or is not loaded, and the size and place of the rail's dots. Unit seam, pure functions.
const test = require('node:test'),
  assert = require('node:assert/strict');
const B = require('../extension/bookmarks/model.js');

test('excerpt keeps the first three rendered lines', () => {
  // A paragraph the browser wrapped into four lines; each line keeps its trailing space.
  const text = 'line one, line two, line three and line four';
  assert.equal(B.excerpt(text, [10, 20, 31, text.length]), 'line one, line two, line three');
});

test('excerpt stops at 240 characters when three lines are longer', () => {
  const long = 'a'.repeat(200) + ' ' + 'b'.repeat(200);
  assert.equal(B.excerpt(long, [long.length]), 'a'.repeat(200) + ' ' + 'b'.repeat(39));
});

test('excerpt counts CJK characters and emoji as one character each', () => {
  const han = '书签'.repeat(150); // 300 Han characters on one line
  assert.equal(B.excerpt(han, [han.length]), '书签'.repeat(120));
  // 239 characters then an emoji (two UTF-16 units) that is the 240th character: kept whole.
  const emoji = 'x'.repeat(239) + '🧈' + 'y';
  assert.equal(B.excerpt(emoji, [emoji.length]), 'x'.repeat(239) + '🧈');
});

const h = (c) => c.repeat(64);
const mark = (o = {}) => ({
  account: h('a'),
  conv: h('c'),
  msg: h('1'),
  turn: 0,
  para: 0,
  start: 0,
  end: 40,
  excerpt: 'Postgres skips an index when it expects',
  time: 1000,
  ...o,
});

test('a bookmark on the same paragraph and range is the same bookmark', () => {
  assert.equal(B.key(mark()), B.key(mark({ time: 2000, excerpt: 'other text' })));
  assert.notEqual(B.key(mark()), B.key(mark({ para: 1 })));
  assert.notEqual(B.key(mark()), B.key(mark({ start: 5 })));
  assert.notEqual(B.key(mark()), B.key(mark({ end: 41 })));
  assert.notEqual(B.key(mark()), B.key(mark({ msg: h('2') })));
  assert.notEqual(B.key(mark()), B.key(mark({ account: h('b') })));
});

test('clean keeps only the stored fields and refuses anything else', () => {
  assert.deepEqual(B.clean({ ...mark(), url: 'https://chatgpt.com/c/x', html: '<p>' }), mark());
  for (const bad of [
    { account: 'not-a-hash' },
    { conv: 'A'.repeat(64) },
    { msg: undefined },
    { para: 1.5 },
    { para: -1 },
    { turn: -1 },
    { start: 10, end: 5 },
    { excerpt: '' },
    { excerpt: 'x'.repeat(241) },
    { excerpt: 42 },
    { time: Number.NaN },
  ])
    assert.equal(B.clean(mark(bad)), null, JSON.stringify(bad));
  // 240 Han characters are within the cap, though they are 720 UTF-8 bytes.
  assert.ok(B.clean(mark({ excerpt: '书'.repeat(240) })));
});

test("clean keeps the question's hashed id and the first line's length when present", () => {
  const full = mark({ ask: h('9'), line: 12 });
  assert.deepEqual(B.clean({ ...full, html: '<p>' }), full);
  for (const bad of [
    { ask: 'raw-question-id' },
    { ask: null },
    { line: 0 },
    { line: 241 },
    { line: 2.5 },
    { line: '12' },
  ])
    assert.equal(B.clean(mark(bad)), null, JSON.stringify(bad));
  // Records from before these fields keep working without them.
  assert.deepEqual(Object.keys(B.clean(mark())).includes('ask'), false);
  assert.deepEqual(Object.keys(B.clean(mark())).includes('line'), false);
});

test("clean keeps the question's time (`asked`, seconds) when present and refuses a bad one (#66)", () => {
  const timed = mark({ asked: 1731140000.123 });
  assert.deepEqual(B.clean({ ...timed, html: '<p>' }), timed);
  assert.equal(B.clean(mark({ asked: 0 })).asked, 0);
  for (const bad of [
    { asked: -1 },
    { asked: Number.NaN },
    { asked: '1731140000' },
    { asked: null },
  ])
    assert.equal(B.clean(mark(bad)), null, JSON.stringify(bad));
  assert.equal(Object.keys(B.clean(mark())).includes('asked'), false);
});

test('clean keeps `spans` when the selection ran over several paragraphs and refuses any other value', () => {
  const across = mark({ spans: true });
  assert.deepEqual(B.clean({ ...across, html: '<p>' }), across);
  for (const bad of [{ spans: false }, { spans: null }, { spans: 1 }, { spans: 'true' }])
    assert.equal(B.clean(mark(bad)), null, JSON.stringify(bad));
  assert.equal('spans' in B.clean(mark()), false);
  assert.equal(B.key(across), B.key(mark()), 'the same place is the same bookmark');
});

// A bookmark saved before `spans` existed, on a selection from `from` to `to` in `paras`; `ends` are
// where its rendered lines end.
const older = (paras, from, to, ends) => {
  const { para, start, end, text } = B.anchor(paras, from, to);
  return mark({ para, start, end, excerpt: B.excerpt(text, ends) });
};

test('a bookmark that says it spans does, whatever its excerpt holds', () => {
  assert.equal(B.spans(mark({ spans: true, excerpt: 'One.', end: 4 }), 'One.'), true);
});

test('an older bookmark spans when its excerpt goes on past its own paragraph', () => {
  const cases = {
    text: ['The planner reads statistics first.', 'Stale ones mislead it.'],
    'text after trailing spaces': ['The planner reads statistics first.  \n', 'Stale ones do not.'],
    Chinese: ['先量，再改。', '每次只改一处。'],
    // KaTeX puts thin and no-break spaces between a formula's glyphs.
    formula: ['The cost is C\u2009=\u2009s\u00a0·\u00a0N', 'It grows with N.'],
    code: ['sqlSELECT *\n  FROM orders\n\n  LIMIT 1;\n', 'It reads one row.'],
  };
  for (const [name, paras] of Object.entries(cases))
    for (const offset of [0, 4])
      assert.equal(
        B.spans(older(paras, { para: 0, offset }, { para: 1, offset: 5 }), paras[0]),
        true,
        `${name} from ${offset}`,
      );
});

test('an older bookmark inside one paragraph does not span', () => {
  const code = 'sqlSELECT *\n  FROM orders\n\n  LIMIT 1;\n',
    long = 'The planner reads statistics first. '.repeat(20);
  for (const [text, from, to, ends] of [
    ['The planner reads statistics first.', 4, 17],
    ['The planner reads statistics first.', 0, 35],
    ['The cost is C\u2009=\u2009s\u00a0·\u00a0N', 4, 21],
    [code, 0, code.length],
    [long, 0, long.length], // the excerpt keeps its first 240 characters
    [long, 10, long.length, [50, 100, 150]], // or its first three lines
  ])
    assert.equal(
      B.spans(older([text], { para: 0, offset: from }, { para: 0, offset: to }, ends), text),
      false,
      text.slice(from, to),
    );
});

test('an older bookmark whose own paragraph fills the excerpt cannot be told to span', () => {
  const paras = ['line one, line two, line three', 'The next paragraph.'];
  const b = older(paras, { para: 0, offset: 0 }, { para: 1, offset: 8 }, [10, 20, 31]);
  assert.equal(b.excerpt, paras[0]);
  assert.equal(B.spans(b, paras[0]), false);
});

test('an older bookmark whose paragraph now ends inside one of its words is not taken to span', () => {
  const b = older(
    ['Stale statistics mislead it.'],
    { para: 0, offset: 0 },
    { para: 0, offset: 28 },
  );
  assert.equal(B.spans(b, 'Stale stat'), false);
  assert.equal(B.spans(b, ''), false);
});

// ChatGPT's widget for long code holds only the lines near the view, so its text moves under a stored
// range. A bookmark that spans ends where its paragraph did when it was saved.
test('a bookmark whose range now covers other text of its paragraph is not taken to span', () => {
  const code = 'sqlSELECT *  FROM orders;',
    b = older([code], { para: 0, offset: 3 }, { para: 0, offset: 11 });
  assert.equal(b.excerpt, 'SELECT *');
  assert.equal(B.spans(b, `sql  ${code.slice(3)}`), false, 'a line above it is mounted');
});

test('group puts each bookmark under its question, in answer order', () => {
  // Conversation order, oldest first: questions and the answers that follow them.
  const items = [
    { msg: h('0'), q: true },
    { msg: h('1'), q: false },
    { msg: h('2'), q: true },
    { msg: h('3'), q: false }, // first message of the second answer
    { msg: h('4'), q: false }, // a second message in the same answer
    { msg: h('5'), q: true },
    { msg: h('6'), q: false },
  ];
  const later = mark({ msg: h('4'), para: 0, excerpt: 'later message' });
  const p3 = mark({ msg: h('3'), para: 3, excerpt: 'para three' });
  const p1b = mark({ msg: h('3'), para: 1, start: 10, end: 20, excerpt: 'para one, later range' });
  const p1a = mark({ msg: h('3'), para: 1, start: 0, end: 9, excerpt: 'para one' });
  const third = mark({ msg: h('6'), para: 0, excerpt: 'third answer' });
  const groups = B.group([later, third, p3, p1b, p1a], items);
  assert.deepEqual(
    groups.map((g) => [g.question, g.bookmarks.map((b) => b.excerpt)]),
    [
      [1, ['para one', 'para one, later range', 'para three', 'later message']],
      [2, ['third answer']],
    ],
  );
});

test('a bookmark whose message is not in the conversation stays under the question it was made on', () => {
  const items = [
    { msg: h('0'), q: true },
    { msg: h('1'), q: false },
    { msg: h('2'), q: true },
    { msg: h('3'), q: false },
  ];
  const gone = mark({ msg: h('9'), turn: 1, excerpt: 'regenerated away' });
  const here = mark({ msg: h('3'), para: 2, excerpt: 'still here' });
  const past = mark({ msg: h('8'), turn: 7, excerpt: 'question index past the end' });
  assert.deepEqual(
    B.group([gone, here, past], items).map((g) => [g.question, g.bookmarks.map((b) => b.excerpt)]),
    [[1, ['still here', 'regenerated away', 'question index past the end']]],
  );
});

test("the rail's dot is 4 px while ticks are 6 px apart or more, else the pitch minus 2, never under 2", () => {
  assert.equal(B.dotSize(14), 4);
  assert.equal(B.dotSize(6), 4);
  assert.equal(B.dotSize(5), 3);
  assert.equal(B.dotSize(4.5), 2.5);
  assert.equal(B.dotSize(4), 2);
  assert.equal(B.dotSize(3), 2);
  // Dots on neighbouring rows never touch while there is room for the 2 px floor.
  for (let pitch = 4; pitch <= 14; pitch += 0.5)
    assert.ok(B.dotSize(pitch) < pitch, `pitch ${pitch}`);
});

test("the dot's right edge stays 4 px left of its tick at 12, 21 and 31 px", () => {
  // `dotRight(scale)`: px from the tick's right end to the dot's right edge. A tick is 12 px at
  // scale 1 (rest), 21 px at 1.75 (the question being read), 31.2 px at 2.6 (under the pointer).
  for (const [scale, tick] of [
    [1, 12],
    [1.75, 21],
    [2.6, 31.2],
  ])
    assert.ok(Math.abs(B.dotRight(scale) - (tick + 4)) < 1e-9, `scale ${scale}`);
});

test("earlier history's dot sits 4 px left of the three dots, however long they are (#72)", () => {
  // `dotBeside(width)`: px from a mark's right end to the dot's right edge, for a mark `width` px
  // long. The three dots span 17 px from the ticks' right end: their 2 px padding, three 3 px dots
  // and two 3 px gaps.
  assert.equal(B.dotBeside(17), 21);
  assert.equal(B.dotBeside(12), B.dotRight(1));
});

test('excerpt collapses runs of whitespace as the page renders them', () => {
  const text = '  first item\n\n  second\titem  ';
  assert.equal(B.excerpt(text, [text.length]), 'first item second item');
});

// Earlier history (#51 addendum): after a reload a long chat lists only its latest questions.
test('while earlier history is not loaded, a bookmark whose message is not listed sits on the earlier dots', () => {
  // The latest two of five questions are loaded: listed question 0 is the chat's fourth.
  const items = [
    { msg: h('6'), q: true },
    { msg: h('7'), q: false },
    { msg: h('8'), q: true },
    { msg: h('9'), q: false },
  ];
  // Made on the first and second questions when all five were loaded, stored out of order.
  const second = mark({ msg: h('2'), turn: 1, excerpt: 'second question' });
  const firstLater = mark({ msg: h('1'), turn: 0, para: 3, excerpt: 'first question, para 3' });
  const firstEarly = mark({ msg: h('1'), turn: 0, para: 1, excerpt: 'first question, para 1' });
  const loaded = mark({ msg: h('9'), turn: 4, excerpt: 'latest question' });
  const groups = B.group([second, loaded, firstLater, firstEarly], items, { complete: false });
  assert.deepEqual(
    groups.map((g) => [g.question, g.bookmarks.map((b) => b.excerpt)]),
    [
      // Not under listed question 0 or 1 (where the stored turn would clamp them): on the dots,
      // index -1, oldest first.
      [-1, ['first question, para 1', 'first question, para 3', 'second question']],
      [1, ['latest question']],
    ],
  );
});

// #66: `turn` counts from whichever question the loaded window started at when the bookmark was
// made; `asked`, its question's time, doesn't depend on the window.
// Question k of a chat was asked at 1000 + 10k seconds, its answer 5 s later.
const at = (k, answer = false) => 1000 + 10 * k + (answer ? 5 : 0);
const qOf = (k) => String(k).padStart(64, 'e'),
  aOf = (k) => String(k).padStart(64, 'f');
const chat = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => [
    { msg: qOf(from + i), q: true, at: at(from + i) },
    { msg: aOf(from + i), q: false, at: at(from + i, true) },
  ]).flat();

test('the earlier dots list bookmarks by their question time, whatever window they were made in (#66)', () => {
  // Made with questions 6–12 loaded: question 6 was listed question 0.
  const six = mark({ msg: aOf(6), ask: qOf(6), turn: 0, asked: at(6), excerpt: 'question 6' });
  // Made after loading down to question 4: question 5 was listed question 1.
  const five = mark({ msg: aOf(5), ask: qOf(5), turn: 1, asked: at(5), excerpt: 'question 5' });
  // Reopened with questions 8–12 loaded.
  const groups = B.group([six, five], chat(8, 12), { complete: false });
  assert.deepEqual(
    groups.map((g) => [g.question, g.bookmarks.map((b) => b.excerpt)]),
    [[-1, ['question 5', 'question 6']]],
  );
});

test('on the earlier dots, records without a question time come first by turn, then timed ones by time', () => {
  const legacyLate = mark({ msg: aOf(4), turn: 3, excerpt: 'legacy, turn 3' });
  const legacyEarly = mark({ msg: aOf(2), turn: 1, excerpt: 'legacy, turn 1' });
  const timedLate = mark({ msg: aOf(6), turn: 0, asked: at(6), excerpt: 'timed, question 6' });
  const timedEarly = mark({ msg: aOf(3), turn: 2, asked: at(3), excerpt: 'timed, question 3' });
  const all = [timedLate, legacyLate, timedEarly, legacyEarly];
  const order = (list) =>
    B.group(list, chat(8, 12), { complete: false }).map((g) => g.bookmarks.map((b) => b.excerpt));
  const want = [['legacy, turn 1', 'legacy, turn 3', 'timed, question 3', 'timed, question 6']];
  assert.deepEqual(order(all), want);
  assert.deepEqual(order([...all].reverse()), want, 'the same order whatever the stored order');
});

test('a bookmark on an answer rendered now stays under a question, even while history is incomplete', () => {
  const items = [
    { msg: h('6'), q: true },
    { msg: h('7'), q: false },
  ];
  // Another version of the listed answer is on screen (the version arrows): not earlier history.
  const shown = mark({ msg: h('5'), turn: 3, excerpt: 'shown version' });
  assert.deepEqual(
    B.group([shown], items, { complete: false, shown: (msg) => msg === h('5') }).map(
      (g) => g.question,
    ),
    [0],
  );
});

test('once the conversation is complete, an unlisted bookmark is back under its stored question', () => {
  const items = [
    { msg: h('0'), q: true },
    { msg: h('1'), q: false },
    { msg: h('2'), q: true },
  ];
  const gone = mark({ msg: h('9'), turn: 1, excerpt: 'regenerated away' });
  assert.deepEqual(
    B.group([gone], items, { complete: true }).map((g) => g.question),
    [1],
  );
});

test('an earlier bookmark is never stale while its history is unloaded', () => {
  const items = [
    { msg: h('6'), q: true },
    { msg: h('7'), q: false },
  ];
  const earlier = mark({
    msg: h('1'),
    turn: 0,
    excerpt: 'Postgres skips an index when it expects',
  });
  earlier.key = B.key(earlier);
  // Seen stale earlier in this tab (its message had left a complete list): unloaded now, it is live.
  const last = new Map([[earlier.key, true]]);
  const view = { complete: false, paragraphs: () => undefined, mounted: () => true };
  const [g] = B.resolve([earlier], items, view, last);
  assert.equal(g.question, -1);
  assert.equal(g.bookmarks[0].stale, false);
  assert.equal(g.stale, false);
});

test("firstLine is the length of the excerpt's first rendered line, in characters", () => {
  const text = 'line one, line two, line three and line four';
  // The excerpt is "line one, line two, line three": its first line, "line one,", ends at offset 10.
  assert.equal(B.firstLine(text, [10, 20, 31, text.length]), 9);
  // One line (or nothing measured): the whole excerpt.
  assert.equal(B.firstLine('  first item  ', []), 'first item'.length);
  // Never longer than the excerpt, which stops at 240 characters.
  const long = 'a'.repeat(300);
  assert.equal(B.firstLine(long, [long.length]), 240);
  // Code points: an emoji counts once, and whitespace runs collapse as in the excerpt.
  assert.equal(B.firstLine('🧈 is  butter\nnext line', [13]), '🧈 is butter'.length - 1);
});
