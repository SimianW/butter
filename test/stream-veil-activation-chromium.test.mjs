// The veil against activation in headless Chromium (seam 1b), with Butter's real
// stream/containment.css and stream/offscreen.js over the synthetic chat of
// test/helpers/veil-page.mjs: a find (window.find), a selection or a focus in a held, veiled block
// below the fold makes the browser render the block on the spot, without the scroll near the view
// that the other veil checks use. The state-change event that unveils the block is a task the
// browser posts then; when the frame runs first (an act in a frame's requestAnimationFrame, or on a
// busy page, as with the browser's find bar in the lab), that frame lays the block out and paints
// it. A witness ResizeObserver, created after the marker's, records the block in the frame it
// renders, after layout and the marker's observers and before paint: it must not be veiled then.
// Blocks take their content's height here (not the fixture's fixed 40px), as on chatgpt.com.
// Each act runs again after the held block left the page and came back where it was, still skipped
// (a Dil remount, a turn that leaves and comes back), and after its answer was hidden with
// `display: none` and shown again (a hidden chat): no state-change event comes for it then. A held
// block re-attached in view renders in the frame it comes back, before its state-change event.
// A veiled block not held yet (its answer streaming, its size waiting for the flush) that leaves
// and comes back must be watched too: re-attached in view, or back below the fold, held by the
// flush and found after the answer completes.
// The veil's gain is checked on the held blocks that never rendered: a held block that renders and
// is skipped again before the flush marks it (blocks shrinking from the placeholder to their
// content height move others through the view) is never veiled again, by design.
// What the frame looks like (blank text without the fix) was checked with screenshots of single
// frames: notes/runs/2026-11-24-veil-acceptance/final/find-frame/report.md.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openChat, scrollTo, stream, frames } from './helpers/veil-page.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, window, getComputedStyle, getSelection, requestAnimationFrame, performance,
   ResizeObserver -- runs in the page */

// A completed answer whose blocks below the fold are held and veiled, laid out by pre-layout; the
// block with the word `zq200zq` (and a link appended to it) is returned as window.target. With
// `back` 'remount', that block then leaves the page and comes back where it was, some frames apart;
// with 'hide', the answer's turn is at display: none for some frames.
async function heldChat({ back } = {}) {
  const page = await openChat(browser, `${root}extension/`, {
    turns: 2,
    blocks: 40,
    renderer: 'classic',
    sampler: false,
  });
  await page.addStyleTag({ content: '#answer p { height: auto }' });
  await page.evaluate(trackRendered);
  await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
  await page.evaluate(stream, { n: 240, perFrame: 6, math: 1 });
  await page.waitForTimeout(1300); // the flush holds the blocks below the fold
  await page.evaluate(() =>
    document
      .querySelector('#answer [data-talvt-turn-state]')
      .setAttribute('data-talvt-turn-state', 'complete'),
  );
  await page.waitForTimeout(2500); // pre-layout runs FLUSH_MS after completion
  const target = await page.evaluate(() => {
    const b = [...document.querySelectorAll('#answer p')].find((p) =>
      p.textContent.includes('zq200zq'),
    );
    b.insertAdjacentHTML('beforeend', ' <a href="#x">link</a>');
    window.target = b;
    window.word = 'zq200zq';
    return {
      held: b.hasAttribute('data-butter-unrendered'),
      veiled: getComputedStyle(b).opacity === '0',
      skipped: !b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
    };
  });
  assert.deepEqual(target, { held: true, veiled: true, skipped: true }, 'a held, veiled block');
  if (back) {
    await page.evaluate((how) => {
      window.next = window.target.nextSibling;
      if (how === 'hide') document.getElementById('answer').style.display = 'none';
      else window.target.remove();
    }, back);
    await page.evaluate(frames, 3);
    await page.evaluate((how) => {
      if (how === 'hide') document.getElementById('answer').style.display = '';
      else window.next.before(window.target);
    }, back);
    await page.evaluate(frames, 3);
    const returned = await page.evaluate(() => ({
      held: window.target.hasAttribute('data-butter-unrendered'),
      veiled: getComputedStyle(window.target).opacity === '0',
      skipped: !window.target.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
    }));
    assert.deepEqual(
      returned,
      { held: true, veiled: true, skipped: true },
      'back: held and veiled',
    );
  }
  const g = await page.evaluate(gain);
  assert.ok(g.skipped > 100, `few held, skipped blocks (${g.skipped})`);
  assert.equal(g.notVeiled, 0, 'every held block that is still skipped is veiled');
  return page;
}

// In the page: records every block that renders (window.rendered).
function trackRendered() {
  window.rendered = new WeakSet();
  document.addEventListener(
    'contentvisibilityautostatechange',
    (e) => e.skipped || window.rendered.add(e.target),
    true,
  );
}

// In the page: the veil's gain. Of the held blocks that never rendered and are still skipped
// (nobody looks at them), how many are not at opacity 0.
function gain() {
  const held = [...document.querySelectorAll('#answer [data-butter-unrendered]')].filter(
    (b) => !window.rendered.has(b),
  );
  const skipped = held.filter(
    (b) => !b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
  );
  return {
    skipped: skipped.length,
    notVeiled: skipped.filter((b) => getComputedStyle(b).opacity !== '0').length,
  };
}

// In the page: the witness. On each of its callbacks (the target's size changed: it rendered or
// was skipped), whether the target is rendered and whether it computes opacity 0. A target with no
// element child to ask is a one-line plain paragraph: rendered, it is one line tall (24px, the
// fixture's line-height).
function witness() {
  const b = window.target;
  window.seen = [];
  new ResizeObserver(([e]) =>
    window.seen.push({
      rendered: b.firstElementChild
        ? b.firstElementChild.checkVisibility({ contentVisibilityAuto: true })
        : e.contentRect.height === 24,
      opacity: getComputedStyle(b).opacity,
    }),
  ).observe(b);
}

// In the page: runs the act `name` on window.target in the next frame's requestAnimationFrame
// (when `busy` is false), or in this task, which then stays busy for 150 ms, so that the frame
// comes before the state-change event the act queues. A task over 100 ms gets the frame ahead of
// that event in Chromium's scheduler; in the lab the find bar's frames took about 90 ms on ChatGPT.
function act({ name, busy }) {
  const b = window.target;
  const find = () => window.find(window.word, false, false, true, false, false, false);
  const select = () => {
    const r = document.createRange();
    r.selectNodeContents(b.firstChild);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
  };
  const run = {
    find,
    'find, then scrollIntoView': () => (find(), b.scrollIntoView({ block: 'center' })),
    'a selection, then scrollIntoView': () => (select(), b.scrollIntoView({ block: 'center' })),
    'focus on a link': () => b.querySelector('a').focus(),
  }[name];
  if (!busy) return new Promise((resolve) => requestAnimationFrame(() => resolve(run())));
  run();
  const end = performance.now() + 150;
  while (performance.now() < end);
}
const ACTS = [
  'find',
  'find, then scrollIntoView',
  'a selection, then scrollIntoView',
  'focus on a link',
];

const BACK = {
  remount: ', the block back in the page',
  hide: ', the answer shown again after display: none',
};
const CASES = [undefined, 'remount', 'hide'].flatMap((back) =>
  [false, true].map((busy) => ({ back, busy })),
);

// The witness and the gain check after an act on window.target.
async function drawnUnveiled(page) {
  const seen = await page.evaluate(() => window.seen);
  assert.ok(
    seen.some((s) => s.rendered),
    `the act rendered the block: ${JSON.stringify(seen)}`,
  );
  assert.deepEqual(
    seen.filter((s) => s.rendered && s.opacity === '0'),
    [],
    'rendered at opacity 0 in a frame',
  );
  const g = await page.evaluate(gain);
  assert.ok(g.skipped > 100, `few held, skipped blocks after the act (${g.skipped})`);
  assert.equal(g.notVeiled, 0, 'held blocks that never rendered and are still skipped stay veiled');
}

for (const { back, busy } of CASES)
  for (const name of ACTS)
    test(`${name} ${busy ? 'on a busy page' : 'in a frame'}${BACK[back] ?? ''}: the frame that renders the held block draws it unveiled`, async () => {
      const page = await heldChat({ back });
      try {
        await page.evaluate(witness);
        await page.evaluate(frames, 2);
        await page.evaluate(() => (window.seen = []));
        await page.evaluate(act, { name, busy });
        await page.evaluate(frames, 6);
        await drawnUnveiled(page);
      } finally {
        await page.close();
      }
    });

// In the page: puts window.target back before the first block in the view (a Dil remount), in the
// next frame's requestAnimationFrame, or in this task, which then stays busy for 150 ms (see act).
function reattachInView({ busy }) {
  const run = () => {
    const sc = document.querySelector('.thread-scroll-container').getBoundingClientRect();
    [...document.querySelectorAll('#answer p')]
      .find((p) => p.getBoundingClientRect().top > sc.top + 100)
      .before(window.target);
  };
  if (!busy) return new Promise((resolve) => requestAnimationFrame(() => resolve(run())));
  run();
  const end = performance.now() + 150;
  while (performance.now() < end);
}

for (const busy of [false, true])
  test(`a held block re-attached in view ${busy ? 'on a busy page' : 'in a frame'}: the frame that renders it draws it unveiled`, async () => {
    const page = await heldChat();
    try {
      await page.evaluate(witness);
      await page.evaluate(() => window.target.remove());
      await page.evaluate(frames, 3);
      await page.evaluate(() => (window.seen = []));
      await page.evaluate(reattachInView, { busy });
      await page.evaluate(frames, 6);
      await drawnUnveiled(page);
    } finally {
      await page.close();
    }
  });

// A Dil answer still streaming: the blocks of a first batch below the fold are held by the flush,
// and the last block but one of a second batch, veiled and not held yet (queued for the next
// flush), is window.target (its word window.word). It leaves the page and frames pass.
async function streamingChat() {
  const page = await openChat(browser, `${root}extension/`, {
    turns: 2,
    blocks: 40,
    renderer: 'dil',
    sampler: false,
  });
  await page.addStyleTag({ content: '#answer p { height: auto }' });
  await page.evaluate(trackRendered);
  await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
  await page.evaluate(stream, { n: 240, perFrame: 6, math: 1 });
  await page.waitForTimeout(1300); // the flush holds the first batch
  await page.evaluate(stream, { n: 60, perFrame: 6, math: 1 });
  const target = await page.evaluate(() => {
    const b = [...document.querySelectorAll('#answer p')].at(-2);
    window.target = b;
    window.word = b.textContent.match(/zq\d+zq/)[0];
    window.next = b.nextSibling;
    return {
      streaming: !!b.closest('[data-talvt-turn-state="in_progress"]'),
      held: b.hasAttribute('data-butter-unrendered'),
      veiled: getComputedStyle(b).opacity === '0',
      skipped: !b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
    };
  });
  assert.deepEqual(
    target,
    { streaming: true, held: false, veiled: true, skipped: true },
    'a veiled block, not held yet',
  );
  await page.evaluate(witness);
  await page.evaluate(() => window.target.remove());
  await page.evaluate(frames, 3);
  return page;
}

for (const busy of [false, true])
  test(`a veiled block not held yet, re-attached in view while streaming ${busy ? 'on a busy page' : 'in a frame'}: the frame that renders it draws it unveiled`, async () => {
    const page = await streamingChat();
    try {
      await page.evaluate(() => (window.seen = []));
      await page.evaluate(reattachInView, { busy });
      await page.evaluate(frames, 6);
      assert.ok(
        await page.evaluate(() => !window.target.hasAttribute('data-butter-unrendered')),
        'before the flush',
      );
      await drawnUnveiled(page);
    } finally {
      await page.close();
    }
  });

for (const busy of [false, true])
  test(`a veiled block not held yet, back below the fold, then held, completed and found ${busy ? 'on a busy page' : 'in a frame'}: the frame that renders it draws it unveiled`, async () => {
    const page = await streamingChat();
    try {
      await page.evaluate(() => window.next.before(window.target));
      await page.waitForTimeout(1300); // the flush holds it
      await page.evaluate(() =>
        document
          .querySelector('#answer [data-talvt-turn-state]')
          .setAttribute('data-talvt-turn-state', 'complete'),
      );
      await page.waitForTimeout(2500); // pre-layout
      const held = await page.evaluate(() => ({
        held: window.target.hasAttribute('data-butter-unrendered'),
        veiled: getComputedStyle(window.target).opacity === '0',
        skipped: !window.target.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
      }));
      assert.deepEqual(held, { held: true, veiled: true, skipped: true }, 'held and veiled');
      const g = await page.evaluate(gain);
      assert.equal(g.notVeiled, 0, 'every held block that is still skipped is veiled');
      await page.evaluate(() => (window.seen = []));
      await page.evaluate(act, { name: 'find', busy });
      await page.evaluate(frames, 6);
      await drawnUnveiled(page);
    } finally {
      await page.close();
    }
  });

// A Dil answer still streaming, its first batch below the fold held by the flush: a block appended
// below the fold is skipped and veiled, and in the task of that state-change event, before the
// height watch's first report on it (the next frame), it leaves the page (`how` 'remount') or is
// set to display: none ('hide'). It is window.target. Frames pass. With
// `plain`, the block is plain text, with no element child (a paragraph without markup).
async function veiledInFirstFrame(how, plain) {
  const page = await openChat(browser, `${root}extension/`, {
    turns: 2,
    blocks: 40,
    renderer: 'dil',
    sampler: false,
  });
  await page.addStyleTag({ content: '#answer p { height: auto }' });
  await page.evaluate(trackRendered); // the gain check (gain) skips blocks that rendered
  await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
  await page.evaluate(stream, { n: 240, perFrame: 6, math: 1 });
  await page.waitForTimeout(1300); // the flush holds the first batch
  const caught = await page.evaluate(
    ({ how, plain }) =>
      new Promise((resolve) => {
        const column = document.querySelector('#answer [class*="DilResponseRoot"]');
        const b = document.createElement('p');
        b.innerHTML = plain
          ? 'Streamed zq999zq, plain prose.'
          : 'Streamed zq999zq <span class="katex">x<span class="mord">y</span></span>';
        window.target = b;
        // Registered after the marker's listener on the same target and phase: runs after it.
        document.addEventListener(
          'contentvisibilityautostatechange',
          (e) => {
            if (e.target !== b || !e.skipped) return;
            const veiled = b.hasAttribute('data-butter-veil');
            if (how === 'hide') b.style.display = 'none';
            else b.remove();
            resolve({ veiled });
          },
          true,
        );
        column.append(b);
      }),
    { how, plain },
  );
  assert.deepEqual(caught, { veiled: true }, 'veiled by its first state-change event');
  await page.evaluate(frames, 3);
  await page.evaluate(witness);
  const target = await page.evaluate(() => ({
    streaming: !!document.querySelector('#answer [data-talvt-turn-state="in_progress"]'),
    veiled: window.target.hasAttribute('data-butter-veil'),
    held: window.target.hasAttribute('data-butter-unrendered'),
  }));
  assert.deepEqual(
    target,
    { streaming: true, veiled: true, held: false },
    'still veiled, not held, its answer streaming',
  );
  return page;
}

for (const plain of [false, true]) {
  const shape = plain ? ' (plain text)' : '';
  test(`a veiled block that leaves the page before its first height report, re-attached in view while streaming${shape}: the frame that renders it draws it unveiled`, async () => {
    const page = await veiledInFirstFrame('remount', plain);
    try {
      await page.evaluate(() => (window.seen = []));
      await page.evaluate(reattachInView, { busy: false });
      await page.evaluate(frames, 6);
      await drawnUnveiled(page);
    } finally {
      await page.close();
    }
  });

  test(`a veiled block at display: none before its first height report, shown in view while streaming${shape}: the frame that renders it draws it unveiled`, async () => {
    const page = await veiledInFirstFrame('hide', plain);
    try {
      // The view moves to the answer's end, where the hidden block shows.
      await page.evaluate(scrollTo, { selector: '#answer p', index: -2, offset: 100 });
      await page.evaluate(frames, 3);
      await page.evaluate(() => (window.seen = []));
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => resolve((window.target.style.display = ''))),
          ),
      );
      await page.evaluate(frames, 6);
      const inView = await page.evaluate(() => {
        const v = document.querySelector('.thread-scroll-container').getBoundingClientRect();
        const r = window.target.getBoundingClientRect();
        return r.top < v.bottom && r.bottom > v.top;
      });
      assert.ok(inView, 'shown in view');
      await drawnUnveiled(page);
    } finally {
      await page.close();
    }
  });
}

// A plain block (text only) is unveiled when its height is not its placeholder. Chromium lays out
// in 1/64 px steps, so a skipped block whose placeholder is off that grid (34.1px, as
// lab/variants/placeholder/adaptive.patch gives) reports a height a little off it (34.09375).
test('a veiled plain-text block with a fractional placeholder, still skipped after its height reports: stays veiled', async () => {
  const page = await openChat(browser, `${root}extension/`, {
    turns: 2,
    blocks: 40,
    renderer: 'dil',
    sampler: false,
  });
  try {
    await page.addStyleTag({
      content:
        '#answer p { height: auto } #answer p.fractional { contain-intrinsic-size: auto 34.1px }',
    });
    await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
    await page.evaluate(stream, { n: 240, perFrame: 6, math: 1 });
    await page.evaluate(() => {
      const b = document.createElement('p');
      b.className = 'fractional';
      b.textContent = 'Streamed zq999zq, plain prose.';
      window.target = b;
      document.querySelector('#answer [class*="DilResponseRoot"]').append(b);
    });
    await page.evaluate(frames, 6);
    const target = await page.evaluate(() => ({
      streaming: !!document.querySelector('#answer [data-talvt-turn-state="in_progress"]'),
      // Rendered, it would be one line tall (24px, the fixture's line-height).
      skipped: Math.abs(window.target.getBoundingClientRect().height - 34.1) < 0.5,
      opacity: getComputedStyle(window.target).opacity,
    }));
    assert.deepEqual(target, { streaming: true, skipped: true, opacity: '0' });
  } finally {
    await page.close();
  }
});
