// The real extension in Chromium over the lab's fixture chat (lab/harness/bookmarks), for the tests of
// the rail's frames (test/rail-frame-*-chromium.test.mjs). The page sends ChatGPT-like strict headers
// (frames only of its own origin) and has a composer that takes typed letters from anywhere in the page,
// as ChatGPT's does. It needs the full Chromium (`npx playwright install chromium`): the headless shell
// loads no extension. EXTENSION=<dir> runs the tests over another build.
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { launchBookmarks } from '../../lab/harness/bookmarks/harness.mjs';
import { mark } from '../../lab/harness/bookmarks/landing.mjs';
import { railFrame, railWait } from '../../lab/harness/driver/rail.mjs';

export const skip = existsSync(chromium.executablePath())
  ? false
  : 'needs the full Chromium: npx playwright install chromium';
export { mark };

const CSP =
  "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-src 'self'; connect-src 'self'";

/* global document, getSelection, location, MutationObserver, requestAnimationFrame -- run in the page */
const composer = () => {
  const el = document.createElement('div');
  el.id = 'composer';
  el.contentEditable = 'true';
  el.style.cssText =
    'position:fixed;left:340px;width:720px;bottom:20px;min-height:50px;border:1px solid;background:#fff;color:#000;white-space:pre-wrap';
  document.querySelector('chatgpt-butter-nav').before(el);
  globalThis.sent = 0;
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') (e.preventDefault(), globalThis.sent++);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && document.activeElement !== el) el.focus();
  });
};

// Opens a side chat of three questions beside the chat; runs in the page.
export const sideChat = () => {
  document.querySelector('.thread-scroll-container').style.width = '700px';
  const panel = document.createElement('div');
  panel.setAttribute('data-work-side-chat', 'true');
  panel.style.cssText = 'position:fixed;left:700px;right:0;top:0;bottom:0;background:#fff';
  panel.innerHTML = `<div class="thread-scroll-container" style="height:100vh">${[0, 1, 2]
    .map(
      (i) =>
        `<article data-turn-key="side${i}" style="height:500px"><div data-user-message-bubble>Side ${i}</div></article>`,
    )
    .join('')}</div>`;
  document.body.append(panel);
};

// Loads the page of `t` again without the frames: their address is taken away as they come, as a header that blocks
// them would, so that the page draws the rail.
export async function withoutFrames(t) {
  await t.page.addInitScript(() => {
    new MutationObserver(() => {
      const root = document.querySelector('chatgpt-butter-nav')?.shadowRoot;
      for (const f of root?.querySelectorAll('iframe') ?? [])
        if (f.src !== 'about:blank') f.src = 'about:blank';
    }).observe(document, { childList: true, subtree: true });
  });
  await t.page.reload();
  await t.wait(() =>
    document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelector('.tick .bar'),
  );
  await t.page.waitForFunction(
    () => !document.querySelector('chatgpt-butter-nav').shadowRoot.querySelector('iframe'),
  );
}
// The chat of `t` gets `count` questions, as ChatGPT's answer to its page would list them: the ones on the page
// after `before` older ones, newer ones after them.
export async function longChat(t, count, before = count - 12) {
  await t.page.evaluate(
    ([count, before]) => {
      const more = (n, name) =>
        Array.from({ length: n }, (_, i) => ({ id: `${name}${i}`, q: `${name} question ${i}` }));
      const own = [...document.querySelectorAll('[data-turn-key]')].map((el) => ({
        id: el.getAttribute('data-turn-key'),
        q: el.querySelector('[data-user-message-bubble]').textContent,
      }));
      const items = [...more(before, 'Older'), ...own];
      items.push(...more(count - items.length, 'Newer'));
      document.dispatchEvent(
        new CustomEvent('butter-nav', {
          detail: JSON.stringify({
            ...{ type: 'page', conv: location.pathname.split('/').pop(), before: null },
            ...{ hasPrev: false, items },
          }),
        }),
      );
    },
    [count, before],
  );
  await t.wait(
    (count) =>
      document.querySelector('chatgpt-butter-nav').shadowRoot.querySelectorAll('.tick').length ===
      count,
    count,
  );
  await pause(600);
}

// `launch`: the browser's launcher (lab/harness/runner/chromium.mjs).
export async function launchRail(defer, args = [], launch = undefined) {
  const thrown = [];
  // First, so that it runs last, the browser closed. An error thrown in a page, or in a frame, fails the file, whatever its tests looked at.
  defer(() => {
    if (thrown.length) throw new Error(`errors in the page: ${thrown.join('; ')}`);
  });
  const lab = await launchBookmarks({
    markup: 'live',
    shots: '/tmp/butter-rail-frame',
    defer,
    args,
    launch,
  });
  // A chat opened as a scenario of the lab declares it (`scene`, `settings`, `store`). `rows`: how
  // many bookmark dots to wait for.
  const open = async ({ theme = 'light', dots = 0, ...scenario } = {}) => {
    const t = await lab.start(scenario, () => {});
    t.page.on('pageerror', (e) => thrown.push(e.message));
    await t.page.route('https://chatgpt.com/c/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        headers: { 'content-security-policy': CSP },
        body: t.served(),
      }),
    );
    await t.page.setViewportSize({ width: 1400, height: 900 });
    await t.open(theme);
    await t.page.evaluate(composer);
    if (dots) await t.dotCount(dots);
    const view = await railFrame(t.page);
    // The view's own measure of a stretch of time: every frame it drew, with the first moving bar and
    // the card's text; `between` cuts it to [from, to] on the machine's clock.
    await view.evaluate(() => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
        log = (globalThis.drawn = []);
      const step = () => {
        log.push({
          at: performance.timeOrigin + performance.now(),
          bars: [...root.querySelectorAll('.bar')].map((b) => b.style.transform).join(),
          card: root.querySelector('.card.show > .text')?.textContent ?? null,
          busy: [...root.querySelectorAll('.tick')].findIndex((x) => x.classList.contains('busy')),
        });
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const between = (from, to) =>
      view.evaluate(([a, b]) => globalThis.drawn.filter((x) => x.at > a && x.at < b), [from, to]);
    // Blocks the page's main thread for `ms`; resolves to when it did, on the machine's clock.
    const freeze = (ms) =>
      t.page.evaluate((ms) => {
        const now = () => performance.timeOrigin + performance.now(),
          from = now();
        while (now() - from < ms);
        return [from, now()];
      }, ms);
    const input = await t.page.context().newCDPSession(t.page);
    // Mouse input that does not wait for the page.
    const mouse = (type, x, y, more = {}) =>
      void input.send('Input.dispatchMouseEvent', { type, x, y, ...more }).catch(() => {});
    const state = () =>
      t.page.evaluate(() => ({
        active: document.activeElement?.id || document.activeElement?.localName,
        typed: document.querySelector('#composer').textContent,
        selected: getSelection().toString(),
        sent: globalThis.sent,
      }));
    // Who has the pointer over the rail: the pointer sheets, or the page (rail/owner.js).
    const owner = () =>
      t.page.evaluate(() =>
        document
          .querySelector('chatgpt-butter-nav')
          .shadowRoot.querySelector('.sheet')
          ?.classList.contains('up')
          ? 'sheets'
          : 'page',
      );
    // Waits until the page has it again, however slow the machine is; who has it then.
    const handedBack = async () => {
      for (let k = 0; k < 100 && (await owner()) !== 'page'; k++) await pause(50);
      return owner();
    };
    // Starts a jump by a click on tick `i`: from now on, for a moment after its landing too, the sheets have
    // the pointer. `back`: the pointer leaves the rail and comes to tick `back`, so that cards show again.
    const jumping = async (i, back = null) => {
      const { ticks } = await t.rail();
      await t.page.mouse.click(ticks[i].x, ticks[i].y);
      if (view.parentFrame())
        for (let k = 0; k < 40 && (await owner()) === 'page'; k++) await pause(10);
      if (back === null) return;
      await t.page.mouse.move(700, 300);
      await pause(40);
      await t.page.mouse.move(ticks[back].x, ticks[back].y);
      await pause(40);
    };
    return {
      ...t,
      view,
      owner,
      handedBack,
      jumping,
      framed: !!view.parentFrame(), // drawn in a frame
      between,
      freeze,
      mouse,
      state,
      wait: (fn, arg) => railWait(t.page, fn, arg),
    };
  };
  return { open, profile: lab.profile };
}

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));
