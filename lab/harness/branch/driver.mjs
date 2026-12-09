// The Ask in branch driver for the branch fixture: Butter's question box, working and failure cards
// and the unsure line (all in Butter's chatgpt-butter-branch layer), and what the fixture page
// recorded. Each helper takes the page it reads, since a scenario drives the original tab and the
// new one. The selection pill and text selection come from the shared driver (../driver/butter.mjs),
// bound to the fixture's "Ask ChatGPT" box.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { butterDriver } from '../driver/butter.mjs';
import { repo } from '../runner/chromium.mjs';

export const HOST = 'chatgpt-butter-branch';
// Presses `chord` as real X input (xtest-keys.py), as bookmarks/driver.mjs does. The X pointer
// stays on the tab strip (screen y 20, above the page): without a window manager, keys go where the
// pointer is, and over the page it would hover what a scenario reads.
export const xkeys = (chord) => execFileSync('python3', [path.join(repo, 'lab/harness/xtest-keys.py'), chord, '700', '20']);
// The fixture's "Ask ChatGPT" box while it shows.
const NATIVE = '.native:not([hidden]) > div';
// extension/branch/run.js TIMING: one menu step, and the verification window.
export const TIMING_STEP = 4_000,
  TIMING_VERIFY = 15_000;
export const butter = (page) => butterDriver({ page, native: NATIVE });
export const inShadow = (page, selector) => page.locator(`${HOST} ${selector}`);
// Ask in branch's cell in the selection pill (selection/pill.js, #77).
export const chipOf = (page) => butter(page).cell('branch');
// Select all of the element `selector` matches first (the quote by default).
export const select = (page, selector = '#quote') => butter(page).selectContents({ css: selector });
// `chip`: the pill's box while it shows Ask in branch (null when hidden), `cell`: that cell's box;
// `chipCss` and `nativeCss`: the pill's and ChatGPT's box's look (background, radius, shadow).
export const rects = async (page) => {
  const p = await butter(page).pill(),
    cell = p.cells.find((c) => c.id === 'branch');
  return {
    native: p.native,
    chip: cell ? p.box : null,
    cell: cell ?? null,
    cellBg: cell?.bg ?? null,
    nativeCss: p.nativeCss,
    chipCss: cell ? p.css : null,
    name: cell?.name ?? null,
    icon: !!cell?.icon,
  };
};
export const settle = (page) => page.waitForTimeout(150);
// The unsure line, ChatGPT's disclaimer text (null when the fixture has none) and the composer.
export const lineGeometry = (page) =>
  page.evaluate((host) => {
    const box = (el) => el?.getBoundingClientRect().toJSON() || null;
    return {
      line: box(document.querySelector(host)?.shadowRoot?.querySelector('.line')),
      disclaimer: box(document.querySelector('.disclaimer > div')),
      composer: box(document.querySelector('.composer')),
    };
  }, HOST);
// The line's box equals the disclaimer's, within 1 px.
export const assertCovers = (g, at) => {
  assert.ok(g.disclaimer && g.line, `${at}: line and disclaimer ${JSON.stringify(g)}`);
  for (const k of ['left', 'top', 'width', 'height'])
    assert.ok(Math.abs(g.line[k] - g.disclaimer[k]) <= 1, `${at}: line ${k} ${JSON.stringify(g)}`);
};
// What the line looks like over the disclaimer, and what a click at the disclaimer's centre hits.
export const lineLook = (page) =>
  page.evaluate((host) => {
    const line = document.querySelector(host)?.shadowRoot?.querySelector('.line');
    const disc = document.querySelector('.disclaimer > div');
    const r = disc.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const css = (el) => el && getComputedStyle(el);
    const parts = line && [line.querySelector('svg'), line.querySelector('.xs')].map((el) => el.getBoundingClientRect());
    return {
      hit: hit === document.querySelector(host) ? 'butter' : disc.contains(hit) || hit?.contains(disc) ? 'disclaimer' : hit?.className,
      line: line && {
        row: line.classList.contains('row'),
        background: css(line).backgroundColor,
        fontSize: css(line).fontSize,
        lineHeight: css(line).lineHeight,
        color: css(line).color,
        icon: css(line.querySelector('svg')).color,
        iconSize: parts[0].width,
        xSize: parts[1].width,
        gap: css(line).columnGap,
        text: line.querySelector('.t').textContent,
        title: line.title,
        oneRow: line.querySelector('.t').scrollHeight <= line.querySelector('.t').clientHeight + 1,
        truncated: line.querySelector('.t').scrollWidth > line.querySelector('.t').clientWidth,
        // The icon, text and × as one group: its centre against the line's.
        offCentre: (parts[0].left + parts[1].right) / 2 - (line.getBoundingClientRect().left + line.getBoundingClientRect().right) / 2,
        err: css(line).getPropertyValue('--err').trim(),
      },
      disclaimer: { fontSize: css(disc).fontSize, lineHeight: css(disc).lineHeight, color: css(disc).color },
      pageBackground: css(document.body).backgroundColor,
    };
  }, HOST);
// The question box's foot, which shows only with a reason (why the last Enter didn't go through):
// `box` whether the box is open, `shown` whether it has a foot; then the reason's text, role and
// colour against the box's --err, the Esc hint's text, which side each sits on, and whether the
// reason shows whole.
export const foot = (page) =>
  page.evaluate((host) => {
    const box = document.querySelector(host)?.shadowRoot?.querySelector('.qpop');
    const el = box?.querySelector('.foot');
    if (!el) return { box: !!box, shown: false };
    const [reason, esc] = el.children;
    const r = (n) => n.getBoundingClientRect();
    const mid = (r(el).left + r(el).right) / 2;
    const probe = document.createElement('i');
    probe.style.color = getComputedStyle(box).getPropertyValue('--err');
    document.body.append(probe);
    const err = getComputedStyle(probe).color;
    probe.remove();
    return {
      box: true,
      shown: true,
      reason: reason.textContent,
      role: reason.getAttribute('role'),
      color: getComputedStyle(reason).color,
      err,
      esc: esc.textContent,
      reasonLeft: Math.abs(r(reason).left - r(el).left) < 1 && r(reason).left < mid,
      escRight: Math.abs(r(esc).right - r(el).right) < 1 && r(esc).left > mid,
      whole: reason.scrollWidth <= reason.clientWidth && reason.scrollHeight <= reason.clientHeight + 1,
    };
  }, HOST);
// Resolves once the new tab's run has ended in `ready`: Butter's send has reached the fixture and
// the working card has gone. A ready run draws nothing of its own, so this is its only sign.
export const sentInBranch = (dest, { timeout = 30_000 } = {}) =>
  dest.waitForFunction(
    (host) => fixture.sent.length > 0 && !document.querySelector(host)?.shadowRoot?.querySelector('.card'),
    HOST,
    { timeout },
  );
// A blocked pop-up, simulated where Butter calls window.open. Chrome's pop-up blocker doesn't stop
// window.open from an extension's content script, even without a user gesture (checked with this
// harness), so block(true) makes window.open return null in Butter's isolated world, as when
// blocked; block(false) puts it back, and block.detach() ends the CDP session.
export const blocker = async (context, page) => {
  const cdp = await context.newCDPSession(page);
  const worlds = [];
  cdp.on('Runtime.executionContextCreated', ({ context: c }) => worlds.push(c));
  await cdp.send('Runtime.enable');
  const butterWorld = worlds.find((c) => c.auxData?.type === 'isolated' && c.origin.startsWith('chrome-extension://'));
  assert.ok(butterWorld, "Butter's isolated world");
  const block = (on) =>
    cdp.send('Runtime.evaluate', {
      contextId: butterWorld.id,
      expression: on ? 'window.__open = window.open; window.open = () => null;' : 'window.open = window.__open;',
    });
  block.detach = () => cdp.detach();
  return block;
};
// Resolves once the original tab's question box has closed.
export const boxClosed = (page) =>
  page.waitForFunction((host) => !document.querySelector(host)?.shadowRoot?.querySelector('.qpop'), HOST);
// What the fixture recorded in a tab: its route, sends, branches and menu presses, the composer's
// text, and whether "Branch in new chat" is open.
export const destState = (dest) =>
  dest.evaluate(() => ({
    path: decodeURIComponent(location.pathname),
    sent: fixture.sent.length,
    branched: fixture.branchedFrom.length,
    presses: fixture.morePresses,
    composer: document.querySelector('.ProseMirror').innerText.trim(),
    newChatItem: [...document.querySelectorAll('[role=menuitem]')].some((el) => el.textContent === 'Branch in new chat'),
  }));
// The failure card's cause sentence per fixture failure type.
export const CAUSES = {
  more: 'Couldn’t find the selected reply’s “More actions” button. Nothing was sent.',
  reach: 'Couldn’t find the reply you selected in this chat. Nothing was sent.',
  branch: 'Couldn’t find ChatGPT’s “Branch conversation” menu. Nothing was sent.',
  newchat: 'Couldn’t find ChatGPT’s “Branch in new chat” menu. Nothing was sent.',
  identity: 'The tab didn’t move to a new chat. Nothing was sent.',
  load: 'This chat didn’t finish loading. Nothing was sent.',
};
export const heading = (dest) => inShadow(dest, '.card h3').innerText();
// The working card per the mockup (state 3): 400 px wide, centred, 250 px from the top at
// 800 px height; the scrim covers the whole page, header included (user decision).
export const cardGeometry = (dest) =>
  dest.evaluate((host) => {
    const root = document.querySelector(host).shadowRoot;
    return {
      card: root.querySelector('.card').getBoundingClientRect().toJSON(),
      scrim: root.querySelector('.scrim').getBoundingClientRect().toJSON(),
      width: innerWidth,
    };
  }, HOST);
