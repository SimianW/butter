// How the rail's frames begin and end, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): frames that load afresh, never answer, answer late, or lose their
// process, and a page that is left and comes back. The rail goes on, and nothing of old frames stays.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { launchRail, mark, pause, skip } from './helpers/rail-frame-page.mjs';

/* global window, top, MutationObserver, dispatchEvent, document, chrome -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f), ['--remote-debugging-port=0']);
});
after(async () => {
  for (const f of deferred.reverse()) await f()?.catch?.(() => {});
});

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
  'a stall as the rail starts, of the page or of its frames, does not cost it the frames',
  { skip },
  async () => {
    // Blocks a document from its `chatgpt-butter-nav` on: `busy` ms at a time, `free` between, for `all`
    // ms: the page's, and with `frames` the rail frame's too, and with it the extension's process.
    const stall = ({ frames, busy, free = 0, all = 0 }) => {
      if (window !== top && !frames) return;
      const seen = new MutationObserver(() => {
        if (!document.querySelector('chatgpt-butter-nav')) return;
        seen.disconnect();
        const until = performance.now() + all;
        const work = () => {
          for (const from = performance.now(); performance.now() - from < busy; );
          if (performance.now() < until) setTimeout(work, free);
        };
        work();
      });
      seen.observe(document, { childList: true, subtree: true });
    };
    for (const how of [
      { frames: true, busy: 1500 },
      { frames: true, busy: 4200 },
      { busy: 4200 },
      { busy: 9000 },
      { busy: 300, free: 50, all: 6000 },
    ]) {
      const t = await rail.open();
      const { page } = t;
      await page.addInitScript(stall, how);
      await page.reload();
      await pause(how.busy * (how.frames ? 2 : 1) + (how.all ?? 0) + 1500);
      const drawn = await page.evaluate(() => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
        return [root.querySelectorAll('iframe').length, root.host.hasAttribute('data-unseen')];
      });
      assert.deepEqual(drawn, [3, true], `${JSON.stringify(how)}: drawn in the frame`);
      const { x, y } = (await t.rail()).ticks[8];
      await page.mouse.move(400, 200);
      await page.mouse.move(x, y);
      await pause(400);
      assert.equal((await t.tickCard()).text, t.QUESTION(8), JSON.stringify(how));
    }
  },
);

test(
  'the page draws the rail until its frames do; frames that never answer are given up after about 3 s',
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
    assert.ok(Date.now() - from < 2500, 'there at once');
    await page.waitForFunction(
      () => !document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('iframe'),
    );
    const took = Date.now() - from;
    assert.ok(took > 2900 && took < 6000, `${took} ms`);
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

test(
  'a download, or a leaving that is called off, does not touch the rail; after a real Back it works',
  { skip },
  async () => {
    const t = await rail.open();
    const { page } = t;
    const { x, y } = (await t.rail()).ticks[7];
    await page.mouse.click(x, y);
    await pause(1500);
    const frames = () =>
      page.evaluate(() => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
        return [...root.querySelectorAll('iframe')].map((f) => f.src.split('#')[1]).join();
      });
    const before = await frames();
    await page.evaluate(() => dispatchEvent(new Event('beforeunload')));
    await pause(300);
    assert.equal(await frames(), before);
    assert.equal((await t.focused())?.label, t.QUESTION(7), 'the focus stays on the tick');
    await pause(2500);
    assert.equal(await frames(), before);
    await page.route('https://fixture.invalid/**', (r) => r.fulfill({ body: 'away' }));
    await page.goto('https://fixture.invalid/away');
    await page.goBack();
    await t.wait(
      () =>
        document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelectorAll('.tick')
          .length === 12,
    );
    await pause(500);
    assert.equal((await frames()).split(',').length, 3);
    await page.mouse.move(400, 200);
    const again = (await t.rail()).ticks[8];
    await page.mouse.move(again.x, again.y);
    await pause(300);
    assert.equal((await t.tickCard()).text, t.QUESTION(8));
    await page.mouse.click(again.x, again.y);
    await pause(2500);
    assert.ok(Math.abs((await t.questionTop(8)) - 64) <= 3, 'a click jumps');
  },
);

test(
  'frames started again and again, then the view in the page: nothing of the old ones stays',
  { skip },
  async () => {
    const t = await rail.open();
    const { page } = t;
    const cdp = await page.context().newCDPSession(page);
    let own; // the content script's world
    cdp.on('Runtime.executionContextCreated', ({ context: c }) => {
      if (c.origin.startsWith('chrome-extension:') && c.auxData?.type === 'isolated') own = c.id;
    });
    await cdp.send('Runtime.enable');
    const run = async (expression) =>
      (await cdp.send('Runtime.evaluate', { expression, contextId: own, objectGroup: 'count' }))
        .result.objectId;
    const count = async () => {
      for (let k = 0; k < 2; k++) await cdp.send('HeapProfiler.collectGarbage');
      const { nodes } = await cdp.send('Memory.getDOMCounters');
      const { listeners } = await cdp.send('DOMDebugger.getEventListeners', {
        objectId: await run('window'),
      });
      const { objects } = await cdp.send('Runtime.queryObjects', {
        prototypeObjectId: await run('MessagePort.prototype'),
        objectGroup: 'count',
      });
      const ports = await cdp.send('Runtime.callFunctionOn', {
        objectId: objects.objectId,
        functionDeclaration: 'function () { return this.length }',
      });
      await cdp.send('Runtime.releaseObjectGroup', { objectGroup: 'count' });
      return { nodes, listeners: listeners.length, ports: ports.result.value };
    };
    const reload = async (name) => {
      await page.evaluate((name) => {
        const f = document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector(name);
        f.src = f.src.replace('#', '?again#');
      }, name);
      await pause(1700);
    };
    const first = await count(),
      seen = [];
    for (const name of ['.frame', '.over-rail', '.over-card']) {
      await reload(name);
      seen.push(await count());
    }
    for (const now of seen) {
      assert.ok(now.ports <= first.ports, `ports: ${JSON.stringify([first, ...seen])}`);
      assert.ok(now.listeners <= first.listeners, `listeners: ${JSON.stringify([first, ...seen])}`);
      assert.ok(now.nodes <= first.nodes + 2, `nodes: ${JSON.stringify([first, ...seen])}`);
    }
    await reload('.frame'); // the last start: the view is in the page now, with a port for each half
    const last = await count();
    assert.ok(last.ports <= 2, JSON.stringify(last));
    assert.equal((await t.rail()).ticks.length, 12);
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
