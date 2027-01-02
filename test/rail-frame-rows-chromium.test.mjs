// The card with bookmark rows is the page's own, as in a rail without frames, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): the same gestures with no jump, during one and across its end, by mouse and
// by key. What each leaves is what the build before the frames left (MAIN, main at 457912b, at the card's present size); EXTENSION=<dir>
// runs them on another build, RECORD=1 prints the table.
import assert from 'node:assert/strict';
import { after, describe, test } from 'node:test';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';
import { MAIN } from './helpers/rail-rows-main.mjs';

const deferred = [];
after(async () => {
  for (const f of deferred.reverse()) await f();
});

const STORE = [0, 2, 3, 4, 5, 6, 7].map((i) => mark(6, i));

/* global chrome, document, getComputedStyle -- run in the page, or the extension's worker */
// The card in the page, and what a click at `at` would hit: rows by their paragraph's number.
const read = (at) => {
  const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
    card = root.querySelector('.card.show.qb');
  if (!card) return 'no card';
  const no = (el) => el?.querySelector('.tx').textContent.match(/paragraph (\d)/)[1] ?? '-',
    its = [...root.querySelectorAll('.it')],
    r = card.getBoundingClientRect(),
    el = root.elementFromPoint(at.x, at.y),
    held = root.activeElement;
  return [
    `rows ${its.map(no).join('')} from ${Math.round(root.querySelector('.rows').scrollTop)}`,
    `over ${no(its.find((it) => it.matches(':hover')))}`,
    `x of ${
      its
        .filter((it) => getComputedStyle(it.querySelector('.x')).opacity === '1')
        .map(no)
        .join('') || '-'
    }`,
    `focus ${held ? (held.closest('.it') ? `row ${no(held.closest('.it'))}` : held.className) : '-'}`,
    `at ${Math.round(r.top)}+${Math.round(r.height)}`,
    `hits ${el?.closest('.x') ? 'x' : el?.closest('.go') ? 'go' : '-'} ${no(el?.closest('.it'))}`,
  ].join(', ');
};

const GESTURES = {
  hover: async (g) => g.tick(6),
  'across the gap': async (g) => {
    await g.tick(6);
    await g.to(g.rows[2], 6);
  },
  scroll: async (g) => {
    await g.tick(6);
    await g.to(g.rows[1]);
    await g.wheel(30);
  },
  '×': async (g) => {
    await g.tick(6);
    await g.to({ x: g.x, y: g.rows[1].y });
    await g.click();
  },
  'scroll, then ×': async (g) => {
    await g.tick(6);
    await g.to(g.rows[1]);
    await g.wheel(30);
    await pause(250);
    await g.to({ x: g.x, y: g.rows[1].y });
    await g.click();
  },
  'Delete at the end of the list': async (g) => {
    await g.focus(6);
    await g.keys('ArrowLeft', ...Array(6).fill('ArrowDown'), 'Delete');
  },
  'opened by key under a resting pointer': async (g) => {
    await g.to({ x: g.x, y: g.rows[1].y });
    await g.focus(6);
    await g.keys('ArrowLeft');
  },
  'the window lower': async (g) => {
    await g.tick(6);
    await g.to(g.rows[1]);
    await g.size(864);
  },
  'removed and brought back': async (g) => {
    await g.tick(6);
    await g.to({ x: g.x, y: g.rows[1].y });
    await g.click();
    await g.undo();
    await g.tick(6);
  },
};

// Side by side, each in a browser of its own, as Chrome keeps the size for the site.
const at = (zoom) =>
  test(`the gestures leave main’s card, at ${100 * zoom} % size`, { skip }, async () => {
    const rail = await launchRail((f) => deferred.push(f)),
      wrong = [];
    for (const [name, gesture] of Object.entries(GESTURES))
      for (const [when, wait] of [['no jump'], ['in a jump', 60], ['across its end', 700]]) {
        const t = await rail.open({ store: STORE, dots: 1 }),
          { page } = t,
          { mouse, keyboard } = page;
        if (zoom !== 1) {
          await t.worker.evaluate(async (zoom) => {
            const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
            await chrome.tabs.setZoom(tab.id, zoom);
          }, zoom);
          await pause(500);
        }
        const { ticks } = await t.rail();
        await mouse.move(ticks[6].x, ticks[6].y);
        await pause(300);
        const { rows } = await t.tickCard();
        await mouse.move(rows[1].x, rows[1].y);
        await pause(60);
        const x = (await t.tickCard()).rows[1].xAt.x;
        await mouse.move(700, 300);
        await pause(350);
        let spot = { x: 700, y: 300 };
        const to = async (p, steps = 1) => {
          await mouse.move(p.x, p.y, { steps });
          spot = p;
          await pause(50);
        };
        if (wait) {
          await mouse.move(ticks[0].x, ticks[0].y);
          await mouse.down();
          await mouse.up();
          await to({ x: 700, y: 300 });
          await pause(wait);
        }
        await gesture({
          ...{ rows, x, to },
          tick: (i) => to(ticks[i]),
          click: async () => {
            await mouse.down();
            await mouse.up();
          },
          wheel: (dy) => mouse.wheel(0, dy),
          focus: (i) =>
            page.evaluate(
              (i) =>
                document
                  .querySelector('chatgpt-butter-nav')
                  .shadowRoot.querySelectorAll('.tick')
                  [i].focus(),
              i,
            ),
          keys: async (...keys) => {
            for (const key of keys) {
              await keyboard.press(key);
              await pause(30);
            }
          },
          size: (height) => page.setViewportSize({ width: 1400, height }),
          undo: async () => {
            await pause(300);
            const { x, y } = await page.evaluate(() => {
              const button = document
                  .querySelector('chatgpt-butter-bookmark-notice')
                  .shadowRoot.querySelector('[data-notice="undo"]'),
                r = button.getBoundingClientRect();
              return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            });
            await to({ x, y });
            await mouse.down();
            await mouse.up();
          },
        });
        await pause(wait ? 1300 : 600);
        const left = (await t.stored()).map((b) => STORE.findIndex((s) => s.time === b.time) + 1),
          got = `${await page.evaluate(read, spot)}; stored ${left.sort().join('')}`,
          key = `${zoom} ${name}, ${when}`;
        if (process.env.RECORD) console.log(JSON.stringify([key, got]));
        else if (got !== MAIN[key]) wrong.push([key, got, MAIN[key]]);
        await page.close();
      }
    assert.deepEqual(wrong, []);
  });
describe('one card', { concurrency: 2 }, () => [1, 1.25].forEach(at));
