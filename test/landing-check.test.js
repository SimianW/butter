// The seek landing's geometry (seek/landing-check-main.js): the semantic retarget and whether a
// text box is a visible preview anchor. Unit seam, pure functions.
const test = require('node:test'),
  assert = require('node:assert/strict');
const c = require('../extension/seek/landing-check-main.js');
test('semantic landing corrects the visible anchor rather than the obsolete row offset', () => {
  assert.deepEqual(
    c.semanticTarget({ scrollTop: 60000, realY: 3700, previewY: 102, maxScroll: 200000 }),
    { to: 63598, delta: 3598, clamped: false },
  );
  assert.equal(
    c.semanticTarget({ scrollTop: 60000, realY: 103, previewY: 102, maxScroll: 200000 }),
    null,
  );
  assert.equal(
    c.semanticTarget({ scrollTop: 60000, realY: NaN, previewY: 102, maxScroll: 200000 }),
    null,
  );
});
test('semantic landing clamps document boundaries and tolerates sub-pixel remeasurement', () => {
  assert.deepEqual(
    c.semanticTarget({ scrollTop: 990, realY: 300, previewY: 100, maxScroll: 1000 }),
    { to: 1000, delta: 200, clamped: true },
  );
  assert.equal(
    c.semanticTarget({ scrollTop: 500, realY: 100.4, previewY: 100, maxScroll: 1000 }),
    null,
  );
});
test('a text run in clipped overflow is not a visible preview anchor', () => {
  const box = { top: 52, bottom: 84, left: 400, right: 1168 },
    view = { top: 52, bottom: 828, left: 341, right: 1599 };
  assert.equal(
    c.visibleRect(
      { top: 858, bottom: 878, left: 400, right: 600, width: 200, height: 20 },
      box,
      view,
    ),
    false,
  );
  assert.equal(
    c.visibleRect(
      { top: 55, bottom: 75, left: 400, right: 600, width: 200, height: 20 },
      box,
      view,
    ),
    true,
  );
  assert.equal(
    c.visibleRect(
      { top: 75, bottom: 95, left: 400, right: 600, width: 200, height: 20 },
      box,
      view,
    ),
    false,
  );
});
