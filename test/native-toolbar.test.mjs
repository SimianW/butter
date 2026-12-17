// ChatGPT's selection toolbar as the page reader (extension/page/reader.js) finds it, in real
// Chromium: nativeAsk()'s box is what the pill sits after and copies, so it must span the whole
// toolbar, every ChatGPT button in it, whichever shape ChatGPT draws it in. Each page below is a
// toolbar with no chat text, its shape copied from the live page on the date it names. The last
// test loads the pill (extension/selection/pill.js) too and checks it shows after that toolbar.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ext = (file) => fileURLToPath(new URL(`../extension/${file}`, import.meta.url));
const reader = ext('page/reader.js');

const CSS = `<style>
  body { margin: 0; font: 14px sans-serif; }
  .bar { position: fixed; left: 100px; top: 200px; }
  button { all: unset; height: 28px; padding: 0 10px; border: 1px solid transparent; }
  button:hover { background: rgba(255, 255, 255, 0.1); }
  .divider { width: 1px; align-self: stretch; background: rgba(255, 255, 255, 0.15); }
  .divider:last-child { display: none; }
</style>`;

// 2026-12-17: the background is a layer beside the button row, not an ancestor of the buttons, and
// the row can hold more buttons after "Ask ChatGPT" ("Ask in side chat", "Comment").
const layered = (buttons) => `${CSS}
<div class="bar"><div style="position: relative; isolation: isolate; width: fit-content">
  <div data-layer style="position: absolute; inset: 0; pointer-events: none; background: rgb(48, 48, 48);
    border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1)"></div>
  <div style="position: relative">
    <div role="presentation" style="display: flex; overflow: hidden; border-radius: 8px; border: 1px solid transparent">
      <div style="display: contents">
        ${buttons.map((b) => `${b}<div class="divider"></div>`).join('')}
      </div>
    </div>
  </div>
</div></div>`;

// 2026-11-07: "Ask ChatGPT" alone, inside the box that draws it.
const boxed = `${CSS}
<div class="bar"><div data-layer style="display: flex; border-radius: 7px; background: rgb(48, 48, 48);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.18)"><button>Ask ChatGPT</button></div></div>`;

const ASK = '<button>Ask ChatGPT</button>',
  SIDE_CHAT = '<button>Ask in side chat</button>',
  COMMENT = '<button>Comment</button>';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/* global document, getSelection -- read() and the pill test evaluate in the page */
// The reader's answer on `html`, after `act(page)`: the box's and the drawn layer's rects, the
// rightmost button edge in the toolbar and the copied background.
async function read(html, act) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  try {
    await page.setContent(html);
    await page.addScriptTag({ path: reader });
    await act?.(page);
    return await page.evaluate(() => {
      const R = globalThis.ButterPageReader,
        native = R.nativeAsk();
      if (!native) return null;
      const rect = (el) => {
        const r = el?.getBoundingClientRect();
        return r && { left: r.left, top: r.top, right: r.right, height: r.height };
      };
      return {
        box: rect(native.box),
        layer: rect(document.querySelector('[data-layer]')),
        isButton: native.box === native.button,
        lastButtonRight: Math.max(
          ...[...document.querySelectorAll('button')].map((b) => b.getBoundingClientRect().right),
        ),
        background: R.nativeStyle(native).backgroundColor,
      };
    });
  } finally {
    await page.close();
  }
}

test('the box spans the whole toolbar when "Comment" follows "Ask ChatGPT"', async () => {
  const r = await read(layered([ASK, COMMENT]));
  assert.deepEqual(r.box, r.layer, 'the drawn layer, not the "Ask ChatGPT" button');
  assert.ok(r.box.right >= r.lastButtonRight, 'the pill goes after every ChatGPT button');
  assert.equal(r.background, 'rgb(48, 48, 48)', 'the pill copies the toolbar’s background');
});

test('the box is the same toolbar when "Ask ChatGPT" is its only button', async () => {
  const r = await read(layered([ASK]));
  assert.deepEqual(r.box, r.layer);
  assert.equal(r.background, 'rgb(48, 48, 48)');
});

test('a hovered "Comment" tints only itself; that tint is not the box', async () => {
  const r = await read(layered([ASK, COMMENT]), (page) =>
    page.getByRole('button', { name: 'Comment', exact: true }).hover(),
  );
  assert.deepEqual(r.box, r.layer);
  assert.equal(r.background, 'rgb(48, 48, 48)');
});

test('the Chinese toolbar is found the same way: only "Ask ChatGPT" is read by name', async () => {
  const r = await read(
    layered(['<button>询问 ChatGPT</button>', '<button aria-label="x"></button>']),
  );
  assert.deepEqual(r.box, r.layer);
});

test('the box spans "Ask ChatGPT", "Ask in side chat" and "Comment"', async () => {
  const r = await read(layered([ASK, SIDE_CHAT, COMMENT]));
  assert.deepEqual(r.box, r.layer);
  assert.ok(r.box.right >= r.lastButtonRight);
});

test('the older toolbar, a box around "Ask ChatGPT", keeps its placement', async () => {
  const r = await read(boxed);
  assert.deepEqual(r.box, r.layer);
  assert.equal(r.background, 'rgb(48, 48, 48)');
});

test('with no toolbar-sized background around the button, the box is the button', async () => {
  const bare = `${CSS}<div class="bar">${ASK}</div>`;
  assert.equal((await read(bare)).isButton, true, 'nothing drawn');
  // A large panel with a background, four levels up, is not the toolbar.
  const panel = `${CSS}<div style="width: 600px; height: 400px; background: rgb(48, 48, 48)">
    <div><div><div>${ASK}</div></div></div></div>`;
  assert.equal((await read(panel)).isButton, true, 'a panel around it');
});

// Since 2026-12-17 ChatGPT's toolbar offers "Ask in side chat" in ordinary chats too. The pill
// shows its Bookmark cell after that whole toolbar, as it does after any other.
test('the pill shows its Bookmark cell after a toolbar that offers "Ask in side chat"', async () => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  try {
    await page.setContent(
      `<p id="answer">Answer text to select.</p>${layered([ASK, SIDE_CHAT, COMMENT])}`,
    );
    for (const file of ['shared/theme.js', 'page/reader.js', 'selection/pill.js'])
      await page.addScriptTag({ path: ext(file) });
    await page.evaluate(() => {
      globalThis.ButterPill.register({
        id: 'bookmark',
        feature: ['rail', 'bookmark'],
        icon: '<svg></svg>',
        label: () => 'Bookmark selection',
        keys: () => '',
        shortcut: () => '',
        wants: () => true,
        activate() {},
      });
      getSelection().selectAllChildren(document.getElementById('answer'));
    });
    const pill = await page.waitForFunction(() => {
      const pill = document.querySelector('chatgpt-butter-pill')?.shadowRoot.querySelector('.pill');
      if (!pill?.hasAttribute('data-on')) return null;
      return {
        cells: [...pill.children].map((b) => b.getAttribute('aria-label')),
        left: pill.getBoundingClientRect().left,
        toolbarRight: document.querySelector('[data-layer]').getBoundingClientRect().right,
      };
    });
    const r = await pill.jsonValue();
    assert.deepEqual(r.cells, ['Bookmark selection']);
    assert.equal(r.left, r.toolbarRight + 4, '4 px after the whole toolbar');
  } finally {
    await page.close();
  }
});
