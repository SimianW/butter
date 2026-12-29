// The rail's frames beside ChatGPT's page, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): Tab walks through them, a press reaches the page's listeners, they are
// transparent in every theme, and page scripts can neither read nor drive them.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launchRail, mark, pause, sideChat, skip } from './helpers/rail-frame-page.mjs';

/* global document, window, MutationObserver, getComputedStyle, MessageChannel, chrome -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f()?.catch?.(() => {});
});

test('Tab walks into the rail, through its ticks, and out to the page', { skip }, async () => {
  const t = await rail.open();
  const { page } = t;
  await page.evaluate(() => {
    const b = Object.assign(document.createElement('button'), { id: 'next' });
    document.body.append(b);
  });
  await page.click('#composer');
  const seen = [];
  for (let k = 0; k < 14 && seen.at(-1) !== 'next'; k++) {
    await page.keyboard.press('Tab');
    await pause(60);
    seen.push((await t.focused())?.label ?? (await t.state()).active);
  }
  const ticks = Array.from({ length: 12 }, (_, i) => t.QUESTION(i));
  assert.deepEqual(seen, [...ticks, 'next']);
  await page.keyboard.press('Shift+Tab');
  await pause(60);
  assert.equal((await t.focused())?.label, ticks[11]);
});

test(
  'a press on the rail reaches the page’s own listeners, as an open menu needs',
  { skip },
  async () => {
    const t = await rail.open();
    await t.page.evaluate(() => {
      globalThis.heard = [];
      for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
        document.addEventListener(type, (e) =>
          globalThis.heard.push(
            `${e.type} ${e.target.localName} ${Math.round(e.clientX)} ${Math.round(e.clientY)}`,
          ),
        );
    });
    const { x, y } = (await t.rail()).ticks[3];
    await t.page.mouse.click(Math.round(x), Math.round(y));
    await pause(150);
    const at = `chatgpt-butter-nav ${Math.round(x)} ${Math.round(y)}`;
    assert.deepEqual(
      await t.page.evaluate(() => globalThis.heard),
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].map((type) => `${type} ${at}`),
    );
    // The other buttons, which main's page heard of too.
    await t.page.evaluate(() => {
      globalThis.heard = [];
      for (const type of ['auxclick', 'contextmenu'])
        document.addEventListener(type, (e) => globalThis.heard.push(`${e.type} ${e.button}`));
    });
    for (const button of ['middle', 'right'])
      await t.page.mouse.click(Math.round(x), Math.round(y), { button });
    await pause(200);
    assert.deepEqual(
      (await t.page.evaluate(() => globalThis.heard)).filter((x) => /^(aux|con)/.test(x)).sort(),
      ['auxclick 1', 'auxclick 2', 'contextmenu 2'],
    );
  },
);

test(
  'the frames are transparent in light, dark and after a switch in place, on any OS theme',
  { skip },
  async () => {
    const t = await rail.open();
    const { page } = t;
    const pixel = async (x, y) =>
      (await page.screenshot({ clip: { x, y, width: 1, height: 1 } })).toString('base64');
    for (const colorScheme of ['light', 'dark'])
      for (const theme of ['light', 'dark', 'light']) {
        await page.emulateMedia({ colorScheme });
        await page.evaluate((theme) => {
          const html = document.documentElement;
          html.className = theme;
          html.dataset.theme = theme;
          html.style.colorScheme = theme;
        }, theme);
        await pause(120);
        const { x } = (await t.rail()).ticks[0];
        const [beside, inFrame, inSheet] = [
          await pixel(200, 880),
          await pixel(1100, 880),
          await pixel(x - 25, (await t.railBox()).y + 3),
        ];
        assert.deepEqual([inFrame, inSheet], [beside, beside], `${colorScheme} OS, ${theme} page`);
        const dark = await t.view.evaluate(() =>
          document.querySelector('chatgpt-butter-nav').hasAttribute('data-dark'),
        );
        assert.equal(dark, theme === 'dark', 'the rail follows the page');
      }
  },
);

test(
  // The ticks' names, which hold the excerpts, are in the page for screen readers, as without frames.
  'page scripts can’t give the frames a port or get one, nor read or drive what is in them',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0)], dots: 1 });
    await t.hoverTick(6);
    const excerpt = (await t.tickCard()).rows[0].text;
    const seen = await t.page.evaluate(
      async (excerpt) => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
          frames = [...root.querySelectorAll('iframe')],
          got = [];
        // The frames' own address, in a frame of the page's making.
        const own = document.createElement('iframe');
        own.src = frames[0].src;
        window.addEventListener('message', (e) => got.push(e.data));
        document.body.append(own);
        for (const f of [...frames, own]) {
          const { port1, port2 } = new MessageChannel();
          port1.onmessage = (e) => got.push(e.data);
          f.contentWindow.postMessage({ token: '' }, '*', [port2]);
          f.contentWindow.postMessage({ type: 'state', on: false }, '*');
        }
        await new Promise((r) => setTimeout(r, 800));
        let inside;
        try {
          inside = frames[0].contentWindow.document;
        } catch {
          inside = 'blocked';
        }
        return { got, inside, text: root.textContent.includes(excerpt), listed: window.length };
      },
      excerpt.slice(0, 30),
    );
    assert.deepEqual(seen, { got: [], inside: 'blocked', text: false, listed: 1 });
    assert.equal((await t.rail()).ticks.length, 12, 'the rail goes on');
    assert.equal((await t.tickCard()).shown, true);
  },
);

test(
  'the rail stands there at once in a chat that opens, and fades in only when it comes back',
  { skip },
  async () => {
    const t = await rail.open();
    const { page } = t;
    // Counts the fades of the rail in the page and in the frame, from their first script on. The page has
    // the questions a while before it shows their chat, as ChatGPT does: the frames are ready by then.
    await page.addInitScript(() => {
      globalThis.fades = 0;
      const hide = Object.assign(document.createElement('style'), {
        id: 'hide',
        textContent: '.thread-scroll-container { display: none }',
      });
      new MutationObserver((_, o) => {
        if (!document.head) return;
        o.disconnect();
        document.head.append(hide);
      }).observe(document, { childList: true, subtree: true });
      const seen = new WeakSet();
      new MutationObserver(() => {
        const root = document.querySelector('chatgpt-butter-nav')?.shadowRoot;
        if (!root || seen.has(root)) return;
        seen.add(root);
        root.addEventListener('transitionrun', (e) => {
          if (e.target.className.split(' ')[0] === 'rail') globalThis.fades++;
        });
      }).observe(document, { childList: true, subtree: true });
    });
    await page.reload();
    await pause(700);
    await page.evaluate(() => document.querySelector('#hide').remove());
    const { railFrame } = await import('../lab/harness/driver/rail.mjs');
    await t.wait(
      () =>
        document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelectorAll('.tick')
          .length === 12,
    );
    await pause(500);
    const view = await railFrame(page);
    const fades = async () => [
      await page.evaluate(() => globalThis.fades),
      await view.evaluate(() => globalThis.fades),
    ];
    assert.deepEqual(await fades(), [0, 0], 'the first time');
    // No fade is even possible until the rail goes: a frame that draws late, on a busy machine, would
    // else fade in after it has taken over from the page.
    if (t.framed)
      assert.equal(
        await view.evaluate(() => {
          const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
          return getComputedStyle(root.querySelector('.rail')).transitionDuration;
        }),
        '0s',
      );
    const width = (px) =>
      page.evaluate((px) => {
        document.querySelector('.thread-scroll-container').style.width = px;
      }, px);
    await width('500px');
    await pause(500);
    await width('');
    await pause(500);
    assert.equal((await fades())[1], 2, 'out and in again, as the chat gets narrow and wide');
  },
);

test(
  'a side chat has a rail of its own, in frames of its own; a chat under 560 px has none',
  { skip },
  async () => {
    const t = await rail.open({ store: [mark(6, 0)], dots: 1 });
    const { page } = t;
    await page.evaluate(sideChat);
    await pause(1500);
    const { railEval } = await import('../lab/harness/driver/rail.mjs');
    const read = () => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
      return {
        ticks: [...root.querySelectorAll('.tick')].map((x) =>
          x.getAttribute('aria-label').slice(0, 18),
        ),
        dots: root.querySelectorAll('.bdot').length,
        right: root.querySelector('.rail').getBoundingClientRect().right,
      };
    };
    const main = await railEval(page, read),
      side = await railEval(page, read, null, { side: true });
    assert.deepEqual([main.ticks.length, main.dots], [12, 1]);
    assert.deepEqual([side.ticks, side.dots], [['Side 0', 'Side 1', 'Side 2'], 0]);
    assert.ok(main.right < 700 && main.right > 670, `the chat's rail at ${main.right}`);
    assert.ok(side.right > 1370, `the side chat's at ${side.right}`);
    // Each takes the pointer where it is.
    await page.mouse.move(main.right - 20, 400);
    await pause(300);
    assert.equal((await t.tickCard()).shown, true);
    await page.evaluate(
      () => (document.querySelector('.thread-scroll-container').style.width = '559px'),
    );
    await pause(300);
    assert.deepEqual(
      await page.evaluate(() =>
        [...document.querySelectorAll('chatgpt-butter-nav')].map((h) => h.hasAttribute('data-on')),
      ),
      [false, true],
    );
  },
);

test(
  'the settings reach the frame: language, the rail off and on, Butter paused; the popup says it works',
  { skip },
  async () => {
    const t = await rail.open();
    const label = () =>
      t.view.evaluate(() =>
        document
          .querySelector('chatgpt-butter-nav')
          .shadowRoot.querySelector('nav')
          .getAttribute('aria-label'),
      );
    const shown = () =>
      t.page.evaluate(() => {
        const h = document.querySelector('chatgpt-butter-nav');
        return [getComputedStyle(h).display, h.hasAttribute('data-on')];
      });
    assert.equal(await label(), 'Questions in this chat');
    await t.settings({ lang: 'zh' });
    await pause(200);
    assert.equal(await label(), '对话中的问题');
    for (const off of [{ opts: { rail: false } }, { enabled: false }]) {
      await t.settings(off);
      await pause(200);
      assert.deepEqual(await shown(), ['none', false]);
      await t.settings({});
      await pause(300);
      assert.deepEqual(await shown(), ['block', true]);
      assert.equal((await t.rail()).ticks.length, 12);
    }
    const { states } = await t.worker.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      return chrome.tabs.sendMessage(tab.id, { type: 'butter-status' });
    });
    assert.equal(states.rail, 'ok');
  },
);
