// The placeholder simulator's arithmetic (lab/harness/placeholder-sim.mjs, issue #131): where each
// answer block starts, which blocks render while streaming, which are held and which are never held
// (hr, no content height), each block's padding (surveyed pv or assumed by tag, PAD_TAGS), the
// height a rule predicts for a finished answer (a held block measures placeholder + padding), the
// collisions on content heights, and the statistics over answers. Pure functions, no page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  adaptivePlaceholder,
  bestFixed,
  blockPad,
  blockTops,
  collisionTable,
  commonHeights,
  fixedCandidates,
  parsePadTags,
  predict,
  quantile,
  ratioStats,
  report,
  simulate,
  splitRendered,
} from '../lab/harness/placeholder-sim.mjs';

const b = (h, mt = 0, mb = 0, extra = {}) => ({ h, mt, mb, tag: 'p', ...extra });

test('a block starts after the one before it and the larger of the two margins between them', () => {
  // 10 tall with mb 16, then mt 8: the gap is 16, not 24.
  assert.deepEqual(blockTops([b(10, 0, 16), b(20, 8, 4), b(5, 12, 0)]), [0, 26, 58]);
});

test("the first block's top margin counts from the answer's start", () => {
  assert.deepEqual(blockTops([b(10, 6, 0), b(10, 0, 0)]), [6, 16]);
});

test('negative margins collapse as in CSS: the largest positive plus the most negative', () => {
  assert.deepEqual(blockTops([b(10, 0, 20), b(10, -5, 0), b(10, -4, 0)]), [0, 25, 31]);
});

test("a block's padding is its surveyed pv (vertical padding plus border) when it has one", () => {
  assert.equal(blockPad(b(80, 0, 0, { tag: 'span', pv: 20.5 })), 20.5);
  assert.equal(blockPad(b(30, 0, 0, { pv: 0 })), 0); // a surveyed 0 wins over any tag default
  assert.equal(blockPad(b(30, 0, 0, { tag: 'span', pv: 0 })), 0);
});

test('without pv, the padding is assumed by tag: 32 for span, 0 for every other tag', () => {
  assert.equal(blockPad(b(90, 0, 0, { tag: 'span' })), 32);
  for (const tag of ['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'blockquote', 'hr', 'div'])
    assert.equal(blockPad(b(30, 0, 0, { tag })), 0, tag);
  assert.equal(blockPad(b(90, 0, 0, { tag: 'blockquote' }), { blockquote: 16 }), 16); // a given table
  assert.equal(blockPad(b(90, 0, 0, { tag: 'span' }), { blockquote: 16 }), 0); // which replaces the default
});

test('PAD_TAGS parses as tag:px pairs; unset gives the default table; a bad pair is null', () => {
  assert.deepEqual(parsePadTags('span:32,blockquote:0'), { span: 32, blockquote: 0 });
  assert.deepEqual(parsePadTags(' SPAN:20.5 , hr:1 '), { span: 20.5, hr: 1 });
  assert.deepEqual(parsePadTags(undefined), { span: 32 });
  assert.deepEqual(parsePadTags(''), {}); // set but empty: no tag is padded
  for (const bad of ['span', 'span:', 'span:x', 'span:-1', ':4', 'span:4,,p:0'])
    assert.equal(parsePadTags(bad), null, bad);
});

test('blocks whose top is within RENDERED_PX render; every later answer block is held', () => {
  const blocks = [b(100), b(100), b(100), b(100)]; // tops 0, 100, 200, 300
  assert.deepEqual(splitRendered(blocks, 250), {
    rendered: [0, 1, 2],
    held: [3],
    unheld: [],
    sample: [0, 1, 2],
  });
  assert.deepEqual(splitRendered(blocks, 200), {
    rendered: [0, 1],
    held: [2, 3],
    unheld: [],
    sample: [0, 1],
  });
});

test('an hr, or a block with no content height, is never held: neither rendered nor held', () => {
  // tops 0, 100, 101, 201, 233, 333; RENDERED_PX 150: the first hr rendered, the rest are later.
  const blocks = [
    b(100),
    b(1, 0, 0, { tag: 'hr' }),
    b(100),
    b(32, 0, 0, { tag: 'span' }), // 32 tall, 32 of it padding: content 0
    b(100, 0, 0, { tag: 'p', pv: 0 }),
    b(1, 0, 0, { tag: 'hr' }),
  ];
  assert.deepEqual(splitRendered(blocks, 150), {
    rendered: [0, 2],
    held: [4],
    unheld: [1, 3, 5],
    sample: [0, 1, 2], // the adaptive sample: rendered blocks and the rendered never-held hr
  });
  // Its own padding decides: with no span padding, the 32 px span has content and is held.
  assert.deepEqual(splitRendered(blocks, 150, {}).held, [3, 4]);
});

test('a wide block is never held and never counts as a rendered sample', () => {
  const blocks = [b(100), b(100, 0, 0, { wide: true }), b(100), b(100, 0, 0, { wide: true })];
  assert.deepEqual(splitRendered(blocks, 150), {
    rendered: [0],
    held: [2],
    unheld: [],
    sample: [0],
  });
});

test('adaptive: the mean of the rendered blocks, to one decimal, off any integer, clamped', () => {
  const eight = (h) => Array(8).fill(h);
  assert.equal(adaptivePlaceholder([...eight(40), 41, 41]), 40.2); // mean 40.2
  assert.equal(adaptivePlaceholder(eight(50)), 50.5); // an integer mean moves off it by 0.5
  assert.equal(adaptivePlaceholder([30, 30, 30, 30, 31, 31, 31, 31]), 30.5); // 30.5 stays
  assert.equal(adaptivePlaceholder(eight(10)), 24); // clamped to 24..240
  assert.equal(adaptivePlaceholder(eight(400)), 240);
});

test('adaptive falls back to its fixed value when fewer than MIN_SAMPLE blocks rendered', () => {
  assert.equal(adaptivePlaceholder([40, 40, 40], { fallback: 60.5 }), 60.5);
  assert.equal(adaptivePlaceholder([40, 40, 40]), 120);
  assert.equal(adaptivePlaceholder([40, 40, 40], { minSample: 3 }), 40.5);
});

// Ten 30 px blocks with 10 px gaps (tops 0, 40, ..., 360) in a 400 px answer root (30 px padding
// below the last block's border box). With RENDERED_PX 100 blocks 0-2 render and 3-9 are held.
const answer = { height: 400, blocks: Array.from({ length: 10 }, () => b(30, 0, 10)) };

test('a fixed rule swaps each held block for the placeholder; margins and the rest stay', () => {
  const p = predict(answer, { kind: 'fixed', px: 120 }, 100);
  assert.equal(p.rendered, 3);
  assert.equal(p.held, 7);
  assert.equal(p.placeholder, 120);
  assert.equal(p.predicted, 400 + 7 * (120 - 30)); // 1030
  assert.equal(p.ratio, 1030 / 400);
  assert.equal(p.blockError, 90); // mean |30 - 120| over held blocks
});

test("adaptive takes its sample from the rendered blocks; oracle is the held blocks' mean", () => {
  const mixed = {
    height: 1000,
    blocks: [...Array(8).fill(b(30)), b(100), b(60)], // tops 0..210, then 240, 340
  };
  const a = predict(mixed, { kind: 'adaptive', fallback: 120, minSample: 8 }, 230);
  assert.equal(a.placeholder, 30.5);
  assert.equal(a.predicted, 1000 - 160 + 2 * 30.5);
  const o = predict(mixed, { kind: 'oracle' }, 230);
  assert.equal(o.placeholder, 80);
  assert.equal(o.predicted, 1000);
  assert.equal(o.blockError, 20);
  assert.equal(predict(mixed, { kind: 'adaptive', fallback: 60.5 }, 100).placeholder, 60.5);
});

// The live check (#131, the replayed answer) in small: a placeholder sizes the content box, so a
// held block's border box is the placeholder plus its padding (display math, span: 32 px, here
// assumed by tag or surveyed as pv), and an hr is never held. Four 50 px paragraphs render
// (tops 0..150, RENDERED_PX 200); then p 60, span 100 (pad 32 by tag), hr 1, h2 40, span 90
// (pv 30). Held border boxes 60 + 100 + 40 + 90 = 290; the hr keeps its 1 px.
const live = {
  height: 2000,
  blocks: [
    ...Array(4).fill(b(50)),
    b(60, 16, 16),
    b(100, 0, 0, { tag: 'span' }),
    b(1, 24, 24, { tag: 'hr' }),
    b(40, 20, 8, { tag: 'h2' }),
    b(90, 0, 0, { tag: 'span', pv: 30 }),
  ],
};

test('the live check: a held block measures placeholder + padding; an hr keeps its height', () => {
  const at = (px) => predict(live, { kind: 'fixed', px }, 200);
  // 120: 120 + (120 + 32) + 120 + (120 + 30) = 542 in place of 290.
  assert.equal(at(120).held, 4);
  assert.equal(at(120).predicted, 2000 - 290 + 542);
  // 42.5: 42.5 + 74.5 + 42.5 + 72.5 = 232.
  const p = at(42.5);
  assert.equal(p.predicted, 2000 - 290 + 232);
  assert.equal(p.blockError, (17.5 + 25.5 + 2.5 + 17.5) / 4); // |h - (placeholder + pad)|
  // oracle: the mean content height (60, 68, 40, 60) = 57, which makes the answer exact.
  const o = predict(live, { kind: 'oracle' }, 200);
  assert.equal(o.placeholder, 57);
  assert.equal(o.predicted, 2000);
  assert.equal(o.blockError, (3 + 11 + 17 + 3) / 4);
});

test('adaptive: the mean border box of the blocks that rendered, a rendered hr included', () => {
  // Six 40 px paragraphs, a 104 px span and a 1 px hr render (tops 0..344, RENDERED_PX 345):
  // 345 / 8 = 43.125 -> 43.1, the content-box placeholder. Then p 60 and span 100 are held.
  const blocks = [
    ...Array(6).fill(b(40)),
    b(104, 0, 0, { tag: 'span' }),
    b(1, 0, 0, { tag: 'hr' }),
    b(60),
    b(100, 0, 0, { tag: 'span' }),
  ];
  const a = predict(
    { height: 1000, blocks },
    { kind: 'adaptive', fallback: 120, minSample: 8 },
    345,
  );
  assert.equal(a.rendered, 7); // the hr is in the sample, not among the rendered blocks
  assert.equal(a.placeholder, 43.1);
  assert.ok(Math.abs(a.predicted - (1000 - 160 + 43.1 + (43.1 + 32))) < 1e-9);
  // Without the hr's 1 px in the sample, 7 blocks are too few: the fallback.
  const seven = predict(
    { height: 1000, blocks: blocks.filter((x) => x.tag !== 'hr') },
    { kind: 'adaptive', fallback: 120, minSample: 8 },
    344,
  );
  assert.equal(seven.placeholder, 120);
});

test('an answer with no held block has no prediction', () => {
  assert.equal(predict(answer, { kind: 'fixed', px: 120 }, 5000), null);
});

test('quantiles interpolate linearly between the sorted values', () => {
  const xs = [5, 1, 4, 2, 3];
  assert.equal(quantile(xs, 0.5), 3);
  assert.equal(quantile(xs, 0), 1);
  assert.equal(quantile(xs, 1), 5);
  assert.equal(quantile(xs, 0.1), 1.4);
  assert.equal(quantile([1, 2], 0.5), 1.5);
});

test('ratio statistics: median, p10, p90, min, max and the shares within 15% and 30%', () => {
  const st = ratioStats([1, 1.1, 1.2, 1.4, 2]);
  assert.equal(st.n, 5);
  assert.equal(st.median, 1.2);
  assert.equal(st.min, 1);
  assert.equal(st.max, 2);
  assert.ok(Math.abs(st.p10 - 1.04) < 1e-12);
  assert.ok(Math.abs(st.p90 - 1.76) < 1e-12);
  assert.equal(st.within15, 2 / 5); // 1 and 1.1
  assert.equal(st.within30, 3 / 5); // and 1.2
  assert.equal(ratioStats([0.86, 0.7]).within15, 1 / 2); // below works the same way
});

test('the fixed candidates are 120 and every integer and half-integer from 24 to 120', () => {
  const c = fixedCandidates();
  assert.equal(c.length, (120 - 24) * 2 + 1);
  assert.deepEqual(c.slice(0, 3), [24, 24.5, 25]);
  assert.equal(c.at(-1), 120);
  assert.ok(c.includes(60.5));
});

test('the best fixed value is the one with the smallest median |log ratio|', () => {
  // Held blocks are 40 px in every answer: 40 makes every prediction exact.
  const answers = [3, 5, 9].map((n) => ({
    fixture: 'f',
    height: 2000,
    blocks: Array.from({ length: n + 2 }, () => b(40, 0, 10)),
  }));
  const best = bestFixed(answers, [24, 39.5, 40, 60.5, 120], 60); // tops 0, 50: 2 render
  assert.equal(best.px, 40);
  assert.equal(best.medianAbsLog, 0);
});

test('collisions: the share of blocks whose real height is a candidate within 0.02 px', () => {
  const hs = [24, 24.015, 24.5, 60, 60.03, 33.3];
  assert.deepEqual(collisionTable(hs, [24, 24.5, 60, 60.5]), [
    { px: 24, share: 2 / 6 },
    { px: 24.5, share: 1 / 6 },
    { px: 60, share: 1 / 6 }, // 60.03 is 0.03 away
    { px: 60.5, share: 0 },
  ]);
});

test('the most common real heights, to 0.01 px, with their share', () => {
  const top = commonHeights([24, 24.001, 48, 48, 48, 33.333, 33.334], 2);
  assert.deepEqual(top, [
    { h: 48, count: 3, share: 3 / 7 },
    { h: 24, count: 2, share: 2 / 7 },
  ]);
});

// A survey as block-heights-live.mjs writes it: per fixture, turns by ordinal, answer roots.
const turn = (ordinal, height, heights) => ({
  ordinal,
  roots: [{ width: 700, height, wide: 0, blocks: heights.map((h) => b(h, 0, 0)) }],
});
const survey = {
  kind: 'block-heights',
  width: null,
  fixtures: {
    one: { listed: 2, collected: 2, missing: [], turns: [turn(1, 1000, Array(10).fill(100))] },
    two: {
      listed: 4,
      collected: 4,
      missing: [],
      turns: [turn(1, 50, [50]), turn(3, 400, Array(10).fill(40))],
    },
  },
};

test('simulate: per answer and rule, the predicted height against the real one', () => {
  const r = simulate([survey], { renderedPx: 200 });
  // one#1: tops 0..900, 2 render, 8 held of 100. two#1: no held block, not counted.
  // two#3: tops 0..360, 5 render, 5 held of 40.
  assert.deepEqual(
    r.answers.map((a) => [a.fixture, a.ordinal, a.blocks, a.rendered, a.held]),
    [
      ['one', 1, 10, 2, 8],
      ['two', 3, 10, 5, 5],
    ],
  );
  const f120 = r.rules['fixed 120'];
  assert.deepEqual(f120.ratios, [(1000 + 8 * 20) / 1000, (400 + 5 * 80) / 400]);
  assert.equal(f120.stats.max, 2);
  // Pooled over the 13 held blocks: (8 * 20 + 5 * 80) / 13.
  assert.equal(f120.blockError, (8 * 20 + 5 * 80) / 13);
  // adaptive: two#3 has 5 rendered blocks (< 8), so it falls back to 120.
  assert.deepEqual(r.rules.adaptive.ratios, [(1000 + 8 * 20) / 1000, 2]);
  assert.deepEqual(r.rules.oracle.ratios, [1, 1]);
  assert.deepEqual(Object.keys(r.byFixture), ['one', 'two']);
  assert.equal(r.byFixture.two.rules['fixed 40'].median, 1);
  assert.equal(r.byFixture.two.bestFixed.px, 40);
  assert.equal(r.byFixture.one.bestFixed.px, 100);
  assert.equal(r.collisions.find((c) => c.px === 40).share, 10 / 21);
});

test('simulate: a second survey at another width is its own group', () => {
  const r = simulate([survey, { ...survey, width: 600 }], { renderedPx: 200 });
  assert.deepEqual(Object.keys(r.byFixture), ['one', 'two', 'one@600', 'two@600']);
});

// One answer with display math: two 100 px paragraphs render (RENDERED_PX 150), then a 104 px span
// (pad 32 by tag), a 72 px span surveyed with pv 0, a 1 px hr and a 72 px paragraph. Every held
// block's content height is 72.
const mathSurvey = {
  kind: 'block-heights',
  width: null,
  fixtures: {
    m: {
      listed: 2,
      collected: 2,
      missing: [],
      turns: [
        {
          ordinal: 1,
          roots: [
            {
              width: 700,
              height: 1000,
              wide: 0,
              blocks: [
                b(100),
                b(100),
                b(104, 0, 0, { tag: 'span' }),
                b(72, 0, 0, { tag: 'span', pv: 0 }),
                b(1, 0, 0, { tag: 'hr' }),
                b(72),
              ],
            },
          ],
        },
      ],
    },
  },
};

test('simulate: padding from pv or by tag, never-held blocks counted, held at placeholder + pad', () => {
  const r = simulate([mathSurvey], { renderedPx: 150 });
  assert.deepEqual([r.answers[0].rendered, r.answers[0].held], [2, 3]);
  assert.deepEqual(r.padding, { surveyed: 1, assumed: 5, assumedPadded: 1, tags: { span: 32 } });
  assert.deepEqual(r.unheld, { blocks: 1, hr: 1, empty: 0 });
  // fixed 72: 1000 - (104 + 72 + 72) + ((72 + 32) + 72 + 72) = 1000.
  assert.deepEqual(r.rules['fixed 72'].ratios, [1]);
  assert.equal(r.bestFixed.px, 72);
  assert.equal(r.rules.oracle.ratios[0], 1);
  // With no span padding assumed, the 104 px span is held as 72 + 0.
  const flat = simulate([mathSurvey], { renderedPx: 150, padTags: {} });
  assert.deepEqual(flat.rules['fixed 72'].ratios, [(1000 - 32) / 1000]);
  assert.deepEqual(flat.padding.tags, {});
});

test('collisions and common heights are content heights (h - pad), as the height watch sees them', () => {
  const r = simulate([mathSurvey], { renderedPx: 150 });
  // Content heights 100, 100, 72, 72, 1, 72: the 104 px span collides with 72, not 104.
  assert.equal(r.collisions.find((c) => c.px === 72).share, 3 / 6);
  assert.equal(r.collisions.find((c) => c.px === 104).share, 0);
  assert.deepEqual(r.commonHeights[0], { h: 72, count: 3, share: 3 / 6 });
});

test('report: where the padding came from, the never-held blocks, and the rules it shows', () => {
  const lines = [];
  report(simulate([mathSurvey], { renderedPx: 150 }), (l) => lines.push(l));
  const line = (head) => lines.filter((l) => l.startsWith(head));
  assert.deepEqual(line('REPORT padding'), [
    'REPORT padding pv surveyed for 1 of 6 blocks; assumed by tag (span:32, any other 0) for 5, of which 1 padded',
  ]);
  assert.deepEqual(line('REPORT never-held'), [
    'REPORT never-held 1 of 6 blocks (hr 1, no content height 0)',
  ]);
  const rules = line('REPORT rule ').map((l) => l.slice(12, l.indexOf(':')));
  assert.deepEqual(rules, [
    'fixed 120',
    'fixed 72',
    'fixed 60.5',
    'fixed 42.5',
    'fixed 34',
    'adaptive',
    'adaptive fb 72',
    'oracle',
  ]);
  assert.match(
    line('REPORT common-heights')[0],
    /^REPORT common-heights \(content height\) 72=3\(50\.0%\)/,
  );
  assert.deepEqual(line('REPORT collision 72'), ['REPORT collision 72: 50.0%']);
});
