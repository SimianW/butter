// The flash on a question's bubble after a jump (`flash` in extension/rail/jump.js, drawn by
// extension/stream/containment.css), in real Chromium over the chat of test/helpers/marker-page.mjs.
// Each test clicks the second question's tick, holds the flash and reads the bubble.
import assert from 'node:assert/strict';
import { pixel } from './helpers/marker-page.mjs';
import { marker } from './helpers/marker-tests.mjs';

/* global document, window, getComputedStyle, getSelection -- run in the page */

// The bubble as ChatGPT styles it (test/fixtures/page/live-snapshot.html): `relative`,
// `overflow-hidden`, `rounded-2xl`.
const BUBBLE = `[data-user-message-bubble] { position: relative; overflow: hidden; border-radius: 16px;
  padding: 10px 16px; width: 300px; background: rgb(244, 244, 244) }`;
const RING = [186, 186, 186]; // half of rgb(127 127 127) over the bubble

// The flash's animations now: the pseudo-element each is on ('' for the bubble itself) and the
// properties it changes. `at`: holds them that many ms in.
const flashing = (page, at) =>
  page.evaluate((at) => {
    const b = document.querySelectorAll('[data-user-message-bubble]')[1];
    return b.getAnimations({ subtree: true }).map((a) => {
      if (at != null) {
        a.pause();
        a.currentTime = at;
      }
      const skip = ['offset', 'computedOffset', 'easing', 'composite'];
      const props = a.effect.getKeyframes().flatMap((k) => Object.keys(k));
      return {
        on: a.effect.pseudoElement ?? '',
        props: [...new Set(props)].filter((p) => !skip.includes(p)),
      };
    });
  }, at);
async function jump(page) {
  await page.locator('chatgpt-butter-nav').locator('.tick').nth(1).click();
  await page.waitForFunction(() => document.querySelector('[data-butter-flash]'));
}
// Once the chat rests: the bubble's box, what it scrolls, its text as a copy has it and what a
// click on its edge hits.
const readBubble = (page) =>
  page.evaluate(() => {
    const b = document.querySelectorAll('[data-user-message-bubble]')[1],
      r = b.getBoundingClientRect(),
      hit = document.elementFromPoint(r.left + 1, r.top + r.height / 2);
    getSelection().selectAllChildren(b);
    const text = getSelection().toString();
    getSelection().removeAllRanges();
    return {
      box: [r.width, r.height, b.scrollWidth, b.scrollHeight],
      left: r.left,
      middle: r.top + r.height / 2,
      text,
      hit: hit === b,
    };
  });
const still = (page) =>
  page.waitForFunction(
    () => {
      const top = document.querySelector('.thread-scroll-container').scrollTop,
        same = top > 0 && top === window.fxTop;
      window.fxTop = top;
      return same;
    },
    null,
    { polling: 150 },
  );

marker('a jump rings the bubble by fading alone, and leaves nothing behind', [], async (page) => {
  await page.addStyleTag({ content: BUBBLE });
  const before = await readBubble(page);
  await jump(page);
  assert.deepEqual(await flashing(page, 0), [{ on: '::after', props: ['opacity'] }]);
  await still(page);
  const during = await readBubble(page);
  assert.deepEqual(
    [during.box, during.text, during.hit],
    [before.box, before.text, true],
    'the ring takes no room, no click and no part in a copy',
  );
  const { left, middle: y } = during;
  assert.deepEqual(await pixel(page, { x: left + 1, y }), RING, 'on the edge');
  assert.deepEqual(await pixel(page, { x: left + 4, y }), [244, 244, 244], '2 px wide');
  assert.deepEqual(await pixel(page, { x: left - 1, y }), [255, 255, 255], 'inside the bubble');
  await page.waitForFunction(() => !document.querySelector('[data-butter-flash]'));
  assert.deepEqual(await flashing(page), []);
  assert.deepEqual(await pixel(page, { x: left + 1, y }), [244, 244, 244], 'then no ring');
});

for (const [what, css] of [
  ['whose ::after ChatGPT draws', `[data-user-message-bubble]::after { content: 'x' }`],
  ['that is not positioned', `[data-user-message-bubble] { position: static }`],
])
  marker(`a bubble ${what} gets the ring as its own shadow`, [], async (page) => {
    await page.addStyleTag({ content: `${BUBBLE}\n${css}` });
    const own = () =>
      page.evaluate(() => {
        const b = document.querySelectorAll('[data-user-message-bubble]')[1],
          { content, position, opacity } = getComputedStyle(b, '::after');
        return [content, position, opacity, getComputedStyle(b).position];
      });
    const before = await own();
    await jump(page);
    assert.deepEqual(await flashing(page, 0), [{ on: '', props: ['boxShadow'] }]);
    assert.deepEqual(await own(), before);
    await still(page);
    const { left, middle: y } = await readBubble(page);
    assert.deepEqual(await pixel(page, { x: left + 1, y }), RING);
  });
