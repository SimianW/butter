// The rail's frames beside ChatGPT's page, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): Tab walks through them, a press reaches the page's listeners, they are
// transparent in every theme, page scripts can neither read nor drive them, and the rail goes on when
// the frames can't.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { launchButter } from '../lab/harness/runner/chromium.mjs';
import { launchRail, mark, pause, sideChat, skip } from './helpers/rail-frame-page.mjs';

/* global MutationObserver, dispatchEvent, document, window, getComputedStyle, MessageChannel, chrome -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f), ['--remote-debugging-port=0']);
});
after(async () => {
  for (const f of deferred.reverse()) await f().catch(() => {});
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
  'page scripts can’t read the bookmarks, give the frames a port, or get one',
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

test(
  'a frame that loads afresh, or is lost, does not leave a rail that takes no clicks',
  { skip },
  async () => {
    const frames = () =>
      document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('iframe').length;
    const spoil = {
      'the rail’s sheet reloaded': (root) => {
        const f = root.querySelector('.sheet');
        f.src = f.src.replace('#', '?again#');
      },
      'the rail frame reloaded': (root) => {
        const f = root.querySelector('.frame');
        f.src = f.src.replace('#', '?again#');
      },
      'the host moved in the page': (root) => document.body.prepend(root.host),
      'the card’s sheet reloaded': (root) => {
        const f = root.querySelector('.over-card');
        f.src = f.src.replace('#', '?again#');
      },
      'the sheet sent elsewhere': (root) => {
        root.querySelector('.sheet').src = 'about:blank';
      },
      'the sheet taken out': (root) => root.querySelector('.sheet').remove(),
    };
    for (const [what, how] of Object.entries(spoil)) {
      const t = await rail.open();
      await t.page.evaluate(`(${how})(document.querySelector('chatgpt-butter-nav').shadowRoot)`);
      await pause(1500);
      const expected = /reloaded|moved/.test(what) ? 3 : 0; // started again, or drawn in the page
      assert.equal(await t.page.evaluate(frames), expected, what);
      const r = await t.rail();
      assert.equal(r.ticks.length, 12, what);
      await t.page.mouse.click(r.ticks[8].x, r.ticks[8].y);
      await pause(2300);
      assert.ok(Math.abs((await t.questionTop(8)) - 64) <= 3, `${what}: a click jumps`);
    }
  },
);

test(
  'frames that never answer: the rail draws in the page after about 3.5 s',
  { skip },
  async () => {
    const t = await rail.open();
    const { page } = t;
    // The page takes the frames' address away as they come, as a header that blocks them would.
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const root = document.querySelector('chatgpt-butter-nav')?.shadowRoot;
        for (const f of root?.querySelectorAll('iframe') ?? [])
          if (f.src !== 'about:blank') f.src = 'about:blank';
      }).observe(document, { childList: true, subtree: true });
    });
    const from = Date.now();
    await page.reload();
    await page.waitForFunction(
      () =>
        document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelectorAll('.tick')
          .length === 12,
    );
    const took = Date.now() - from;
    assert.ok(took > 3000 && took < 6000, `${took} ms`);
    const { x, y } = (await t.rail()).ticks[8];
    await page.mouse.move(x, y);
    await pause(300);
    const c = await t.tickCard();
    assert.deepEqual([c.shown, c.text], [true, t.QUESTION(8)]);
    await page.mouse.click(x, y);
    await pause(2500);
    assert.ok(Math.abs((await t.questionTop(8)) - 64) <= 3, 'a click jumps');
  },
);

// Last: these end the extension. Read over raw DevTools, as Playwright calls a dead frame a crash.
test('the extension’s process gone: the rail draws in the page, and works', { skip }, async () => {
  const t = await rail.open({ store: [mark(6, 0)], dots: 1 });
  const port = readFileSync(path.join(rail.profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const at = new WebSocket(
    list.find((x) => x.type === 'page' && x.url.includes('chatgpt.com/c/')).webSocketDebuggerUrl,
  );
  await new Promise((r) => (at.onopen = r));
  let n = 0;
  const waiting = new Map();
  at.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    waiting.get(m.id)?.(m.result);
  };
  const send = (method, params) =>
    new Promise((r) => {
      waiting.set(++n, r);
      at.send(JSON.stringify({ id: n, method, params }));
    });
  const run = async (f) =>
    (await send('Runtime.evaluate', { expression: `(${f})()`, returnByValue: true })).result.value;
  const pids = execFileSync('ps', ['-eo', 'pid,args'], { encoding: 'utf8' })
    .split('\n')
    .filter((l) => l.includes(rail.profile) && l.includes('--extension-process'))
    .map((l) => parseInt(l, 10));
  assert.ok(pids.length, 'the extension has a process of its own');
  for (const pid of pids) process.kill(pid, 'SIGKILL');
  await pause(1200);
  const read = () => {
    const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
    return {
      frames: root.querySelectorAll('iframe').length,
      ticks: root.querySelectorAll('.tick').length,
      dots: root.querySelectorAll('.bdot').length,
      card: root.querySelector('.card.show > .text')?.textContent ?? null,
      box: (({ left, top, height }) => ({ left, top, height }))(
        root.querySelector('.rail').getBoundingClientRect(),
      ),
      scroll: document.querySelector('.thread-scroll-container').scrollTop,
    };
  };
  let s = await run(read);
  assert.deepEqual([s.frames, s.ticks, s.dots], [0, 12, 1]);
  const [x, y] = [s.box.left + 40, s.box.top + 10 + 8.5 * 14];
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await pause(300);
  s = await run(read);
  assert.equal(s.card, t.QUESTION(8));
  for (const type of ['mousePressed', 'mouseReleased'])
    await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  await pause(2500);
  assert.ok((await run(read)).scroll > 1000, 'a click jumps');
  at.close();
});

test(
  'Back brings the page back as it was left, draft and all, and the rail to its frames',
  { skip },
  async () => {
    const own = [];
    const browser = await launchRail(
      (f) => own.push(f),
      [],
      (o) =>
        launchButter({ ...o, options: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } }),
    );
    try {
      const t = await browser.open();
      const { page } = t;
      const frames = () =>
        page.evaluate(
          () =>
            document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('iframe')
              .length,
        );
      await page.route('https://fixture.invalid/**', (r) => r.fulfill({ body: 'away' }));
      await page.click('#composer');
      await page.keyboard.type('unsaved');
      for (const round of [1, 2]) {
        await page.goto('https://fixture.invalid/away');
        await page.goBack({ waitUntil: 'commit' });
        await pause(300);
        assert.equal((await t.state()).typed, 'unsaved', `round ${round}`);
        assert.equal((await t.rail()).ticks.length, 12, 'the rail is there at once');
        await pause(2700);
        assert.equal(await frames(), 3, 'and in its frames again');
        const { x, y } = (await t.rail()).ticks[7];
        await page.mouse.move(400, 200);
        await page.mouse.move(x, y);
        await pause(300);
        assert.equal((await t.tickCard()).text, t.QUESTION(7));
      }
      // A download asks to leave as well, and the page stays: one rail all the while, then its frames.
      await page.evaluate(() => dispatchEvent(new Event('beforeunload')));
      await pause(100);
      assert.deepEqual([await frames(), (await t.rail()).ticks.length], [0, 12]);
      await pause(2700);
      assert.deepEqual([await frames(), (await t.rail()).ticks.length], [3, 12]);
      const left = await page.evaluate(
        () =>
          document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.rail').length,
      );
      assert.equal(left, 0, 'the one in the page is gone');
    } finally {
      for (const f of own.reverse()) await f();
    }
  },
);

test(
  'the extension switched off under an open chat: its frames go on, as main’s script did',
  { skip },
  async () => {
    const own = [];
    const browser = await launchRail((f) => own.push(f));
    try {
      const t = await browser.open({ store: [mark(6, 0)], dots: 1 });
      const id = new URL(t.worker.url()).host;
      const settings = await t.context.newPage();
      await settings.goto('chrome://extensions');
      await settings.evaluate((id) => chrome.management.setEnabled(id, false), id);
      await t.page.bringToFront();
      await pause(700);
      assert.equal(
        await t.view.evaluate(() => !!globalThis.chrome?.runtime?.id),
        false,
        'orphaned',
      );
      assert.equal((await t.rail()).ticks.length, 12);
      const { x, y } = (await t.rail()).ticks[9];
      await t.page.mouse.move(x, y);
      await pause(300);
      assert.equal((await t.tickCard()).text, t.QUESTION(9));
      await t.page.mouse.click(x, y);
      await pause(2500);
      assert.ok(Math.abs((await t.questionTop(9)) - 64) <= 3, 'a click jumps');
      assert.equal(
        await t.page.evaluate(
          () =>
            document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('iframe')
              .length,
        ),
        3,
      );
      // No connection tells of a lost frame any more: a look every 5 s does.
      await t.page.evaluate(() =>
        document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('.sheet').remove(),
      );
      await pause(6500);
      const r = await t.rail();
      await t.page.mouse.click(r.ticks[3].x, r.ticks[3].y);
      await pause(2500);
      assert.ok(Math.abs((await t.questionTop(3)) - 64) <= 3, 'a click jumps again');
    } finally {
      for (const f of own.reverse()) await f();
    }
  },
);
