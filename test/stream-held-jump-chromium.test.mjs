// Held blocks that render above the view keep it still (#218), in headless Chromium (seam 1b), with
// Butter's real stream/containment.css and stream/offscreen.js over the synthetic chat of
// test/helpers/veil-page.mjs. A completed answer of 400 blocks, 26 px each once rendered: the ones
// below the fold when it streamed are held (120 px placeholders, never rendered). A scrollTop write
// lands a held block in the middle at the view's top; frames later Chromium renders the blocks
// around the new view, and the held ones above it shrink to their real height. The chat's scroller
// has no scroll anchoring (containment.css), so with nothing done the content in view moves up by
// their summed change in one drawn frame (on ChatGPT: -724 px, 16 blocks past the target).
// The view must also stay for a held block that left the page and came back, and the point of a
// held block across the view's top must stay there. The other tests check where the marker must
// not write scrollTop, and each one fails with its own check taken out of the marker (cv off has
// two: the write's off() check and the observer's disconnect): blocks that render below the view's
// top, cv going off, an answer still streaming, a block that rendered before, a restored block
// (#183: its size was taken as real, never the placeholder), and a scroll under way, as the reader
// holding the scrollbar thumb or a script's smooth scroll, which a write would stop dead.
// What a frame draws is read once per frame by a ResizeObserver created after the marker's
// (`record`): it runs after layout and the marker's observers, before paint, and a 1 px element
// whose width changes every frame makes it report in every frame. A read at the start of a frame
// (requestAnimationFrame) would not do: it lays out the blocks Chromium has just decided to render,
// before any observer can answer for them, in a layout that is never drawn.
// A tall spacer below the chat keeps every scroll position in range, so that no clamp moves it,
// except in the test of a landing near the chat's end.
// The browser shows scrollbars (Playwright hides them by default) for the scrollbar drag.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openChat, scrollTo, stream, frames } from './helpers/veil-page.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

let browser;
before(async () => {
  browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
});
after(() => browser?.close());

/* global document, window, getComputedStyle, requestAnimationFrame, ResizeObserver, CustomEvent
   -- runs in the page */

// The answer: 400 one-line blocks under the view at the answer's start, held by the flush. With
// `complete` it then completes; pre-layout runs as on chatgpt.com (FLUSH_MS after completion).
async function heldAnswer({ complete = true, spacer = true } = {}) {
  const page = await openChat(browser, `${root}extension/`, {
    turns: 2,
    blocks: 40,
    renderer: 'classic',
    sampler: false,
  });
  await page.addStyleTag({ content: '#answer p { height: auto; line-height: 26px }' });
  if (spacer)
    await page.evaluate(() => {
      const spacer = document.createElement('div');
      spacer.style.height = '60000px';
      document.querySelector('.thread-scroll-container > div').append(spacer);
    });
  await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
  await page.evaluate(stream, { n: 400, perFrame: 10 });
  await page.waitForTimeout(1300); // the flush holds the blocks below the fold
  if (complete) {
    await page.evaluate(() =>
      document
        .querySelector('#answer [data-talvt-turn-state]')
        .setAttribute('data-talvt-turn-state', 'complete'),
    );
    await page.waitForTimeout(2500);
  }
  const held = await page.evaluate(
    () => document.querySelectorAll('#answer [data-butter-unrendered]').length,
  );
  assert.ok(held > 300, `few held blocks (${held})`);
  await page.evaluate(record);
  return page;
}

// In the page: what each frame draws (see the header): window.target's top below the scroller's
// top edge and the scroller's scrollTop.
function record() {
  const sc = document.querySelector('.thread-scroll-container');
  const tick = document.createElement('div');
  tick.style.cssText = 'position: fixed; top: 0; left: 0; height: 1px; width: 1px';
  document.body.append(tick);
  window.drawn = [];
  new ResizeObserver(() => {
    const edge = sc.getBoundingClientRect().top + sc.clientTop;
    window.drawn.push({
      top: window.target ? window.target.getBoundingClientRect().top - edge : null,
      scrollTop: sc.scrollTop,
    });
  }).observe(tick);
  let n = 0;
  const loop = () => {
    tick.style.width = `${1 + (++n % 2)}px`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// In the page: starts the record over, and remembers which blocks are held now.
function restart() {
  window.drawn = [];
  window.held = [...document.querySelectorAll('#answer [data-butter-unrendered]')];
}

// In the page: in the next frame's requestAnimationFrame, writes scrollTop so that the answer's
// block `index` (window.target) has its top `offset` px below the view's top edge, and starts the
// record over. With `cvOff`, Butter's cv switch goes off in the same task, as shared/settings.js
// does it. With `smooth`, the write is a smooth scroll instead, and its destination is returned.
function land({ index, offset = 0, cvOff = false, smooth = false }) {
  return new Promise((resolve) =>
    requestAnimationFrame(() => {
      const sc = document.querySelector('.thread-scroll-container');
      const b = document.querySelectorAll('#answer p')[index];
      window.target = b;
      const edge = sc.getBoundingClientRect().top + sc.clientTop;
      const top = sc.scrollTop + b.getBoundingClientRect().top - edge - offset;
      window.held = [...document.querySelectorAll('#answer [data-butter-unrendered]')];
      if (smooth) {
        sc.scrollTo({ top, behavior: 'smooth' });
        window.drawn = [];
        return resolve({ top });
      }
      sc.scrollTop = top;
      if (cvOff) {
        document.documentElement.setAttribute('data-butter-off', 'cv');
        document.dispatchEvent(new CustomEvent('butter-settings'));
      }
      window.drawn = [];
      resolve({
        scrollTop: sc.scrollTop,
        held: b.hasAttribute('data-butter-unrendered'),
        veiled: getComputedStyle(b).opacity === '0',
      });
    }),
  );
}

// The frames drawn since the landing, after `ms`: how far window.target moved from where it landed
// (`offset`), and how many held blocks rendered meanwhile.
async function since(page, ms, offset = 0) {
  await page.waitForTimeout(ms);
  const { drawn, rendered } = await page.evaluate(() => ({
    drawn: window.drawn,
    rendered: window.held.filter((b) =>
      b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
    ).length,
  }));
  assert.ok(drawn.length > 20, `few frames drawn (${drawn.length})`);
  const moves = drawn.map((d) => d.top - offset);
  return {
    drawn,
    moved: Math.max(...moves.map(Math.abs)),
    last: moves.at(-1),
    rendered,
    scrollTops: [...new Set(drawn.map((d) => d.scrollTop))],
  };
}

test('a scrollTop write lands a held block at the view top: every drawn frame keeps it there', async () => {
  const page = await heldAnswer();
  try {
    const landed = await page.evaluate(land, { index: 250 });
    assert.deepEqual(
      { held: landed.held, veiled: landed.veiled },
      { held: true, veiled: true },
      'the target is held',
    );
    const r = await since(page, 1000);
    assert.ok(r.rendered > 10, `the blocks around the view rendered (${r.rendered})`);
    assert.ok(
      r.moved < 4,
      `the target moved ${r.moved.toFixed(1)} px in a drawn frame (ends at ${r.last.toFixed(1)} px): ` +
        JSON.stringify(r.drawn.slice(0, 12).map((d) => Math.round(d.top))),
    );
  } finally {
    await page.close();
  }
});

test('a held block that left the page and came back (a Dil remount): it keeps the view still too', async () => {
  const page = await heldAnswer();
  try {
    await page.evaluate(() => {
      const b = document.querySelectorAll('#answer p')[245];
      window.next = b.nextSibling;
      window.back = b;
      b.remove();
    });
    await page.evaluate(frames, 3);
    await page.evaluate(() => window.next.before(window.back));
    await page.evaluate(frames, 3);
    const held = await page.evaluate(() => window.back.hasAttribute('data-butter-unrendered'));
    assert.ok(held, 'the block back in the page is held');
    const landed = await page.evaluate(land, { index: 250 });
    assert.equal(landed.held, true, 'the target is held');
    const r = await since(page, 1000);
    const rendered = await page.evaluate(() =>
      window.back.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
    );
    assert.ok(rendered, 'the block back in the page rendered');
    assert.ok(r.moved < 4, `the target moved ${r.moved.toFixed(1)} px in a drawn frame`);
  } finally {
    await page.close();
  }
});

test("a held block near the answer's end, no room below to scroll into: the view stays", async () => {
  // No spacer: the scroll range ends with the chat, so when the blocks above shrink the browser
  // clamps scrollTop to the new end itself, and that part of their change is already taken up. The
  // target stays in view (below the top as far as the clamp leaves it), never shown off screen.
  const page = await heldAnswer({ spacer: false });
  try {
    const landed = await page.evaluate(land, { index: 380 });
    assert.equal(landed.held, true, 'the target is held');
    const r = await since(page, 1000);
    const end = await page.evaluate(() => {
      const sc = document.querySelector('.thread-scroll-container');
      return sc.scrollHeight - sc.clientHeight - sc.scrollTop;
    });
    assert.ok(end < 1, `the view ends at the chat's end (${end} px short)`);
    assert.ok(
      r.drawn.every((d) => d.top > -4 && d.top < 700),
      `the target left the view: ${JSON.stringify(r.drawn.slice(0, 8).map((d) => Math.round(d.top)))}`,
    );
  } finally {
    await page.close();
  }
});

test('a held block across the view top as the write lands: the point of it at the top stays there', async () => {
  const page = await heldAnswer();
  try {
    // Block 250's top 60 px above the view's top: half of its 120 px placeholder is above. It renders
    // at its own height, of which half stays above.
    const landed = await page.evaluate(land, { index: 250, offset: -60 });
    assert.equal(landed.held, true, 'the target is held');
    const r = await since(page, 1000, -60);
    const h = await page.evaluate(() => window.target.getBoundingClientRect().height);
    assert.ok(h < 60, `the target rendered (${h} px)`);
    const want = -h / 2 + 60; // where it ends, from where it landed (-60 px)
    assert.ok(
      Math.abs(r.last - want) < 2,
      `the target's top ends ${(r.last - 60).toFixed(1)} px from the view top, not ${(-h / 2).toFixed(1)}`,
    );
  } finally {
    await page.close();
  }
});

// A script's smooth scroll right after a reader's input that is not part of it (a rail jump from
// an Enter on a rail tick, or just after a wheel) is still the script's.
const BEFORE = {
  '': async () => {},
  ', just after a wheel': async (page) => {
    await page.mouse.move(300, 300);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(100);
  },
  ', just after an Enter': (page) => page.keyboard.press('Enter'),
  // The chat at its top: the wheel scrolls nothing, so no scroll or scrollend follows it.
  ', just after a wheel up at the chat top': async (page) => {
    await page.evaluate(() => (document.querySelector('.thread-scroll-container').scrollTop = 0));
    await page.evaluate(frames, 3);
    await page.mouse.move(300, 300);
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(100);
  },
};
for (const [after, input] of Object.entries(BEFORE))
  test(`a smooth scroll into held blocks${after}: it is not stopped short`, async () => {
    const page = await heldAnswer();
    try {
      await input(page);
      const { top } = await page.evaluate(land, { index: 250, smooth: true });
      const r = await since(page, 1500);
      const reached = Math.max(...r.scrollTops);
      assert.ok(reached >= top - 1, `the smooth scroll stopped at ${reached}, short of ${top}`);
    } finally {
      await page.close();
    }
  });

test('held blocks that render only below the view top: no scroll write, the view stays', async () => {
  const page = await heldAnswer();
  try {
    // The last block rendered while the answer streamed, at the view's top: the held ones that
    // follow it render below.
    const index = await page.evaluate(
      () =>
        [...document.querySelectorAll('#answer p')].findIndex((p) =>
          p.hasAttribute('data-butter-unrendered'),
        ) - 1,
    );
    const landed = await page.evaluate(land, { index });
    assert.equal(landed.held, false, 'the block at the top rendered before');
    const r = await since(page, 1000);
    assert.ok(r.rendered > 10, `the held blocks below rendered (${r.rendered})`);
    assert.deepEqual(r.scrollTops, [landed.scrollTop], 'scrollTop is never written');
    assert.ok(r.moved < 1, `the top block moved ${r.moved.toFixed(1)} px`);
  } finally {
    await page.close();
  }
});

test('cv switched off as the write lands: every block renders, no scroll write', async () => {
  const page = await heldAnswer();
  try {
    const landed = await page.evaluate(land, { index: 250, cvOff: true });
    const r = await since(page, 1000);
    assert.ok(r.rendered > 300, `the held blocks rendered (${r.rendered})`);
    assert.ok(r.last < -1000, `the blocks above shrank (the target is at ${r.last.toFixed(1)} px)`);
    assert.deepEqual(r.scrollTops, [landed.scrollTop], 'scrollTop is never written');
  } finally {
    await page.close();
  }
});

test('held blocks above the view rendering while their answer streams: no scroll write', async () => {
  const page = await heldAnswer({ complete: false });
  try {
    const landed = await page.evaluate(land, { index: 250 });
    assert.equal(landed.held, true, 'the target is held');
    const r = await since(page, 1000);
    assert.ok(r.rendered > 10, `the blocks around the view rendered (${r.rendered})`);
    assert.ok(r.last < -100, `the blocks above shrank (the target is at ${r.last.toFixed(1)} px)`);
    assert.deepEqual(r.scrollTops, [landed.scrollTop], 'scrollTop is never written');
  } finally {
    await page.close();
  }
});

test('a block that rendered before (seen), remounted and grown while skipped, rendering above the view: no scroll write', async () => {
  const page = await heldAnswer();
  try {
    // Every block around block 250 renders and is marked seen; then the view goes back to the
    // answer's start, block 245 leaves the page and comes back (a Dil remount) three lines longer,
    // still skipped, and the view comes back.
    await page.evaluate(land, { index: 250 });
    await page.waitForTimeout(1500); // the flush marks them seen
    const seen = await page.evaluate(() => {
      const ps = [...document.querySelectorAll('#answer p')];
      return ps.slice(240, 262).every((p) => p.hasAttribute('data-butter-seen'));
    });
    assert.ok(seen, 'the blocks around block 250 are seen');
    await page.evaluate(scrollTo, { selector: '#answer', index: 0 });
    await page.evaluate(frames, 10);
    const grown = await page.evaluate(() => {
      const b = document.querySelectorAll('#answer p')[245];
      const h = b.getBoundingClientRect().height;
      const next = b.nextSibling;
      b.remove();
      b.insertAdjacentHTML('beforeend', '<br>one<br>two<br>three');
      next.before(b);
      return { h };
    });
    await page.evaluate(frames, 5);
    const skipped = await page.evaluate(
      () =>
        !document
          .querySelectorAll('#answer p')[245]
          .firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
    );
    assert.ok(skipped, 'block 245 is skipped after it comes back');
    const landed = await page.evaluate(land, { index: 250 });
    const r = await since(page, 1000);
    const h = await page.evaluate(
      () => document.querySelectorAll('#answer p')[245].getBoundingClientRect().height,
    );
    assert.ok(h > grown.h + 50, `block 245 rendered at its new height (${grown.h} -> ${h})`);
    assert.deepEqual(r.scrollTops, [landed.scrollTop], 'scrollTop is never written');
  } finally {
    await page.close();
  }
});

test('restored blocks (#183) that render above the view at another size than their record: no scroll write', async () => {
  const page = await heldAnswer();
  try {
    // Blocks 150 to the end, below the fold, are replaced by fresh elements as seek/layout-cache-main.js
    // restore() gives them: inline `content-visibility: auto`, a recorded height of 120 px (their
    // real one is 26 px: a stale record) and data-butter-restored. They are skipped from their first
    // layout, never held: their size was taken as real, as a seen block's is. No held block is near
    // enough to the view to render, also once the restored ones shrink and the content moves.
    await page.evaluate(() => {
      for (const old of [...document.querySelectorAll('#answer p')].slice(150)) {
        const b = document.createElement('p');
        b.innerHTML = old.innerHTML;
        b.style.contentVisibility = 'auto';
        b.style.containIntrinsicSize = 'auto 120px';
        b.setAttribute('data-butter-restored', '');
        old.replaceWith(b);
      }
    });
    await page.waitForTimeout(1300); // the flush
    const restored = await page.evaluate(() => {
      const bs = [...document.querySelectorAll('#answer p')].slice(150);
      return {
        held: bs.filter((b) => b.hasAttribute('data-butter-unrendered')).length,
        skipped: bs.filter(
          (b) => !b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
        ).length,
      };
    });
    assert.deepEqual(restored, { held: 0, skipped: 250 }, 'restored, skipped and not held');
    const landed = await page.evaluate(land, { index: 250 });
    const r = await since(page, 1000);
    const above = await page.evaluate(() => {
      const sc = document.querySelector('.thread-scroll-container');
      const edge = sc.getBoundingClientRect().top + sc.clientTop;
      return [...document.querySelectorAll('#answer p[data-butter-restored]')].filter(
        (b) =>
          b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }) &&
          b.getBoundingClientRect().bottom <= edge,
      ).length;
    });
    assert.ok(above > 3, `restored blocks above the view rendered (${above})`);
    assert.deepEqual(r.scrollTops, [landed.scrollTop], 'scrollTop is never written');
  } finally {
    await page.close();
  }
});

// In the page: where the scroller's scrollbar thumb is, and how many scroll pixels one pixel of
// thumb travel moves.
function thumb() {
  const sc = document.querySelector('.thread-scroll-container');
  const r = sc.getBoundingClientRect();
  const bar = sc.offsetWidth - sc.clientWidth; // also the arrow buttons' height
  const track = sc.clientHeight - 2 * bar;
  const len = Math.max((track * sc.clientHeight) / sc.scrollHeight, 18);
  const range = sc.scrollHeight - sc.clientHeight;
  return {
    bar,
    x: r.right - bar / 2,
    y: r.top + bar + ((track - len) * sc.scrollTop) / range + len / 2,
    perPx: range / (track - len),
  };
}

test('held blocks above the view rendering while the reader holds the scrollbar thumb: no scroll write', async () => {
  const page = await heldAnswer();
  try {
    const t = await page.evaluate(thumb);
    assert.ok(t.bar > 0, 'the scroller shows a scrollbar');
    // The thumb goes down by about 25000 px of scroll, into the held blocks, and stays held there.
    await page.mouse.move(t.x, t.y);
    await page.mouse.down();
    await page.mouse.move(t.x, t.y + 25000 / t.perPx, { steps: 4 });
    await page.evaluate(restart);
    const r = await since(page, 1000);
    const above = await page.evaluate(() => {
      const sc = document.querySelector('.thread-scroll-container');
      const edge = sc.getBoundingClientRect().top + sc.clientTop;
      return window.held.filter(
        (b) =>
          b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }) &&
          b.getBoundingClientRect().bottom <= edge,
      ).length;
    });
    await page.mouse.up();
    assert.ok(above > 3, `held blocks above the view rendered (${above} of ${r.rendered})`);
    assert.equal(r.scrollTops.length, 1, `scrollTop is never written: ${r.scrollTops}`);
  } finally {
    await page.close();
  }
});
