// The veil over a turn whose stored layout was restored (#183) in headless Chromium (seam 1b), with
// Butter's real stream/containment.css and stream/offscreen.js over the synthetic chat of
// test/helpers/veil-page.mjs. seek/layout-cache-main.js restore() gives a remounted or reopened
// turn, and each of its answer blocks, inline `content-visibility: auto` and
// `contain-intrinsic-size: auto <recorded height>px` before its first layout, and marks each
// element it sizes data-butter-restored. The blocks below the fold are skipped before they ever
// rendered, at their real height. Were the marker to veil and hold them (opacity 0), as it did
// before the mark, a find, a selection, a focus, a scrollIntoView or a scroll jump that renders one
// would not change its size: the marker's height watch (`sized`, #188) would get no report, and the
// frame that renders it, which runs before the state-change event's task, would draw it at opacity
// 0, blank. A before-paint sample (a ResizeObserver created after the marker's, on a sentinel resized
// in every frame's requestAnimationFrame) records the target block in each frame, after layout and
// the marker's observers and before paint: it must not be rendered at opacity 0 then.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openChat, scrollTo, frames } from './helpers/veil-page.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
// The page below does what restore() does: inline sizes and this mark on the turn and each block.
const MARK = 'data-butter-restored';
const cache = readFileSync(`${root}extension/seek/layout-cache-main.js`, 'utf8');
assert.ok(cache.includes(`RESTORED = '${MARK}'`) && cache.includes('el.setAttribute(RESTORED'));

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, window, getComputedStyle, getSelection, requestAnimationFrame, performance,
   ResizeObserver -- runs in the page */

// In the page: a completed turn of `n` math blocks (each with the word `zq<i>zq`), inserted before
// the in_progress answer, first as recorded (rendered, every block measured), then removed and
// inserted again as fresh elements with the inline sizes and the mark restore() gives them, set
// before their first layout, as restore() does (it runs in a mutation callback). With `off` (the
// control), the blocks' sizes are that many px off their recorded heights instead, from a
// stylesheet, and the blocks are not marked, so the marker veils and holds them. Returns the
// turn's height and its block count.
async function restoredTurn({ n, off = 0, mark }) {
  const nest = (k, d) =>
    d ? `<span class="katex">x${k}<span class="mord">${nest(k, d - 1)}</span></span>` : `y${k}`;
  const p = (i) =>
    `<p>Restored zq${i}zq ${Array.from({ length: 6 }, (_, k) => nest(k, 1)).join(' ')}</p>`;
  const html = `<article data-turn-key="qR" id="restored">
      <div data-talvt-turn-state="complete">
        <div data-message-author-role="user"><div data-user-message-bubble>Question R</div></div>
        <div data-message-author-role="assistant">
          <div class="MarkdownRoot-rZKhxa" data-markdown-text-style="assistant-message">${Array.from(
            { length: n },
            (_, i) => p(i),
          ).join('')}</div>
        </div>
      </div>
    </article>`;
  const make = () => {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    return tpl.content.firstElementChild;
  };
  const anchor = document.getElementById('answer');
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const first = make();
  anchor.before(first);
  await frame();
  await frame();
  const h = first.getBoundingClientRect().height;
  const blocks = [...first.querySelectorAll('p')].map((b) => b.getBoundingClientRect().height);
  first.remove();
  const t = make();
  t.style.contentVisibility = 'auto';
  t.style.containIntrinsicSize = `auto ${h}px`;
  t.setAttribute(mark, '');
  if (off) {
    const style = document.createElement('style');
    style.textContent = blocks
      .map(
        (bh, i) =>
          `#restored [data-markdown-text-style] > p:nth-child(${i + 1}) { content-visibility: auto; contain-intrinsic-size: auto ${bh + off}px }`,
      )
      .join('\n');
    document.head.append(style);
  } else
    [...t.querySelectorAll('p')].forEach((b, i) => {
      b.style.contentVisibility = 'auto';
      b.style.containIntrinsicSize = `auto ${blocks[i]}px`;
      b.setAttribute(mark, '');
    });
  anchor.before(t);
  return { h, blocks: blocks.length };
}

// A chat with a restored turn whose top is in view; after the flush, the block with `zq200zq` is
// window.target (with a link appended for a focus).
async function restoredChat({ off = 0 } = {}) {
  const page = await openChat(browser, `${root}extension/`, {
    turns: 2,
    blocks: 40,
    renderer: 'classic',
    sampler: false,
    isolated: true,
  });
  await page.addStyleTag({ content: '#restored p { height: auto }' });
  const r = await page.evaluate(restoredTurn, { n: 240, off, mark: MARK });
  assert.equal(r.blocks, 240);
  await page.evaluate(scrollTo, { selector: '#restored', index: 0 });
  await page.waitForTimeout(1300); // the flush holds the restored blocks below the fold
  const state = await page.evaluate(() => {
    const ps = [...document.querySelectorAll('#restored p')];
    const b = ps.find((p) => p.textContent.includes('zq200zq'));
    b.insertAdjacentHTML('beforeend', ' <a href="#x">link</a>');
    window.target = b;
    window.word = 'zq200zq';
    return {
      target: {
        veil: b.hasAttribute('data-butter-veil'),
        held: b.hasAttribute('data-butter-unrendered'),
        seen: b.hasAttribute('data-butter-seen'),
        opacity: getComputedStyle(b).opacity,
        skipped: !b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
      },
      veiled: ps.filter((p) => p.hasAttribute('data-butter-veil')).length,
      held: ps.filter((p) => p.hasAttribute('data-butter-unrendered')).length,
      opacity0: ps.filter((p) => getComputedStyle(p).opacity === '0').length,
    };
  });
  return { page, state };
}

// In the page: the before-paint sample. A sentinel outside the chat is resized in every frame's
// requestAnimationFrame; a ResizeObserver on it, created after the marker's, records the target
// in that frame after layout and before paint.
function beforePaint() {
  const b = window.target;
  const s = document.createElement('div');
  s.style.cssText = 'position: fixed; left: 0; bottom: 0; width: 1px; height: 1px';
  document.body.append(s);
  window.seen = [];
  window.sampling = true;
  const tick = () => {
    if (!window.sampling) return;
    s.style.width = s.style.width === '1px' ? '2px' : '1px';
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  new ResizeObserver(() => {
    const v = document.querySelector('.thread-scroll-container').getBoundingClientRect();
    const r = b.getBoundingClientRect();
    window.seen.push({
      t: Math.round(performance.now()),
      inView: r.top < v.bottom && r.bottom > v.top,
      rendered: b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
      veil: b.hasAttribute('data-butter-veil'),
      opacity: getComputedStyle(b).opacity,
    });
  }).observe(s);
}

// In the page: runs the act `name` on window.target in the next frame's requestAnimationFrame
// (when `busy` is false), or in this task, which then stays busy for 150 ms, so that the frame
// comes before the state-change event the act queues (test/stream-veil-activation-chromium.test.mjs).
// A scroll jump (a rail jump, a seek landing, a scrollbar drag) puts the block 300 px below the
// view's top: the browser draws a frame with it still skipped, decides then that it is near the
// view, and renders it in the next frame, again before the state-change event.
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
    'find, then scrollIntoView': () => (find(), b.scrollIntoView({ block: 'center' })),
    'a selection, then scrollIntoView': () => (select(), b.scrollIntoView({ block: 'center' })),
    'focus on a link': () => b.querySelector('a').focus(),
    'a scroll jump': () => {
      const sc = document.querySelector('.thread-scroll-container');
      sc.scrollTop += b.getBoundingClientRect().top - sc.getBoundingClientRect().top - 300;
    },
  }[name];
  if (!busy) return new Promise((resolve) => requestAnimationFrame(() => resolve(run())));
  run();
  const end = performance.now() + 150;
  while (performance.now() < end);
}
const ACTS = [
  'find, then scrollIntoView',
  'a selection, then scrollIntoView',
  'focus on a link',
  'a scroll jump',
];

for (const busy of [false, true])
  for (const name of ACTS)
    test(`a restored turn: ${name} ${busy ? 'on a busy page' : 'in a frame'}, the frame that renders a restored block draws it unveiled, and none is veiled`, async () => {
      const { page, state } = await restoredChat();
      try {
        await page.evaluate(beforePaint);
        await page.evaluate(frames, 3);
        await page.evaluate(() => (window.seen = []));
        await page.evaluate(act, { name, busy });
        await page.evaluate(frames, 6);
        const seen = await page.evaluate(() => ((window.sampling = false), window.seen));
        assert.ok(
          seen.some((s) => s.rendered && s.inView),
          `the act rendered the block in view: ${JSON.stringify(seen)}`,
        );
        assert.deepEqual(
          seen.filter((s) => s.rendered && s.inView && s.opacity === '0'),
          [],
          `frames drawn with the restored block rendered at opacity 0 (state before: ${JSON.stringify(state)})`,
        );
        // No restored block is veiled, held or at opacity 0 (the #183 lab run had 811 at opacity
        // 0); the target is still skipped, and not marked seen, as it never rendered.
        assert.deepEqual(state, {
          target: { veil: false, held: false, seen: false, opacity: '1', skipped: true },
          veiled: 0,
          held: 0,
          opacity0: 0,
        });
      } finally {
        await page.close();
      }
    });

// The control: skipped sizes 7 px off the blocks' real heights (from a stylesheet). A block that
// renders then changes size in that frame, the height watch reports it and unveils it before paint,
// and the before-paint sample sees it drawn unveiled: the sample tells the two apart.
for (const busy of [false, true])
  test(`control, skipped sizes 7 px off: find, then scrollIntoView ${busy ? 'on a busy page' : 'in a frame'}, the height watch unveils the block before paint`, async () => {
    const { page, state } = await restoredChat({ off: 7 });
    try {
      assert.deepEqual(state.target, {
        veil: true,
        held: true,
        seen: false,
        opacity: '0',
        skipped: true,
      });
      await page.evaluate(beforePaint);
      await page.evaluate(frames, 3);
      await page.evaluate(() => (window.seen = []));
      await page.evaluate(act, { name: 'find, then scrollIntoView', busy });
      await page.evaluate(frames, 6);
      const seen = await page.evaluate(() => ((window.sampling = false), window.seen));
      assert.ok(
        seen.some((s) => s.rendered && s.inView),
        JSON.stringify(seen),
      );
      assert.deepEqual(
        seen.filter((s) => s.rendered && s.inView && s.opacity === '0'),
        [],
      );
    } finally {
      await page.close();
    }
  });

// Its turn unrestored (seek/layout-cache-main.js unrestore(): the turn regenerates into its old
// elements, or cv goes off), a restored block that never rendered loses its inline size and mark.
// Had the marker marked it seen, containment.css would keep it skipped at the 120px placeholder,
// which the layout cache would then record as its size; unmarked, it renders at its real height.
test('a restored turn unrestored: its blocks that never rendered lay out at their real height, not the placeholder', async () => {
  const { page } = await restoredChat();
  try {
    const target = await page.evaluate((mark) => {
      for (const el of [
        document.getElementById('restored'),
        ...document.querySelectorAll('#restored p'),
      ]) {
        el.style.contentVisibility = '';
        el.style.containIntrinsicSize = '';
        el.removeAttribute(mark);
      }
      return new Promise((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const b = window.target;
            resolve({
              seen: b.hasAttribute('data-butter-seen'),
              cv: getComputedStyle(b).contentVisibility,
              placeholder: b.getBoundingClientRect().height === 120,
            });
          }),
        ),
      );
    }, MARK);
    assert.deepEqual(target, { seen: false, cv: 'visible', placeholder: false });
  } finally {
    await page.close();
  }
});

// In the page: the target block's marks and whether it is skipped.
function targetState() {
  const b = window.target;
  return {
    seen: b.hasAttribute('data-butter-seen'),
    held: b.hasAttribute('data-butter-unrendered'),
    skipped: !b.firstElementChild.checkVisibility({ contentVisibilityAuto: true }),
  };
}

// A restored block that never rendered by the flush is marked seen once it renders, as any block
// is: unrestored later, it then skips at its real size instead of laying out (review L7).
test('a restored block that renders after the flush is marked seen', async () => {
  const { page } = await restoredChat();
  try {
    assert.deepEqual(await page.evaluate(targetState), { seen: false, held: false, skipped: true });
    await page.evaluate(scrollTo, { selector: '#restored p', index: 200, offset: 100 });
    await page.evaluate(frames, 3);
    await page.waitForTimeout(1300); // the flush after its rendered size is reported
    assert.deepEqual(await page.evaluate(targetState), { seen: true, held: false, skipped: false });
  } finally {
    await page.close();
  }
});

// The turn streams again into its old elements (Regenerate with the block elements reused,
// notes/runs/2026-11-24-veil-state-paths/read-through.md, case 2b): seek/layout-cache-main.js
// parks the turn and unrestores it (inline sizes and mark gone), and the streaming rule keeps a
// restored block that never rendered skipped, now at the 120px placeholder, with no state-change
// event. At completion it must stay skipped (held), not be laid out with the rest (review L7).
test('a restored turn that streams again into its old elements: a block that never rendered stays skipped at completion', async () => {
  const { page } = await restoredChat();
  try {
    await page.evaluate((mark) => {
      document
        .querySelector('#restored [data-talvt-turn-state]')
        .setAttribute('data-talvt-turn-state', 'in_progress');
      for (const el of [
        document.getElementById('restored'),
        ...document.querySelectorAll('#restored p'),
      ]) {
        el.style.contentVisibility = '';
        el.style.containIntrinsicSize = '';
        el.removeAttribute(mark);
      }
    }, MARK);
    await page.evaluate(frames, 3);
    assert.equal((await page.evaluate(targetState)).skipped, true, 'skipped by the streaming rule');
    await page.waitForTimeout(1300); // a flush
    await page.evaluate(() =>
      document
        .querySelector('#restored [data-talvt-turn-state]')
        .setAttribute('data-talvt-turn-state', 'complete'),
    );
    await page.evaluate(frames, 3);
    assert.deepEqual(await page.evaluate(targetState), { seen: false, held: true, skipped: true });
  } finally {
    await page.close();
  }
});
