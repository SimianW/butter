// ChatGPT's selection toolbar as the page reader (extension/page/reader.js) finds it, in real
// Chromium: nativeAsk()'s box is what the pill sits after and copies, so it must span the whole
// toolbar, every ChatGPT button in it, whichever shape ChatGPT draws it in. Each page below is a
// toolbar with no chat text, its shape copied from the live page on the date it names.
// Needs Playwright's Chromium: `npx playwright install chromium` (see docs/development.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const reader = fileURLToPath(new URL('../extension/page/reader.js', import.meta.url));

const CSS = `<style>
  body { margin: 0; font: 14px sans-serif; }
  .bar { position: fixed; left: 100px; top: 200px; }
  button { all: unset; height: 28px; padding: 0 10px; border: 1px solid transparent; }
  button:hover { background: rgba(255, 255, 255, 0.1); }
  .divider { width: 1px; align-self: stretch; background: rgba(255, 255, 255, 0.15); }
  .divider:last-child { display: none; }
</style>`;

// 2026-12-17: the background is a layer beside the button row, not an ancestor of the buttons, and
// the row can hold more buttons after "Ask ChatGPT" ("Comment"; "Ask in side chat" in Work mode).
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
  COMMENT = '<button>Comment</button>';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

// The reader's answer on `html`, after `act(page)`: the box's and the drawn layer's rects, the
// rightmost button edge in the toolbar, the copied background and Work mode.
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
        sideChat: native.sideChat,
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

test('a hovered button’s own tint is never the box', async () => {
  for (const name of ['Ask ChatGPT', 'Comment']) {
    const r = await read(layered([ASK, COMMENT]), (page) =>
      page.getByRole('button', { name, exact: true }).hover(),
    );
    assert.deepEqual(r.box, r.layer, `${name} hovered`);
    assert.equal(r.background, 'rgb(48, 48, 48)', `${name} hovered`);
  }
});

test('the Chinese toolbar is found the same way: only "Ask ChatGPT" is read by name', async () => {
  const r = await read(
    layered(['<button>询问 ChatGPT</button>', '<button aria-label="x"></button>']),
  );
  assert.deepEqual(r.box, r.layer);
});

test('Work mode is still read from the toolbar’s row', async () => {
  const r = await read(layered([ASK, '<button>Ask in side chat</button>', COMMENT]));
  assert.equal(r.sideChat, true);
  assert.deepEqual(r.box, r.layer);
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
