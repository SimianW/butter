// Shared popup checks for popup-qa.mjs: the fixed height, the store contents behind the saved line,
// the fresh-install check and the scrolling of a state taller than the popup.
import assert from 'node:assert/strict';

// The popup's one height (#158), popup.css's --popup-height: the normal popup (364 px) plus the dev
// build's 46 px card. Every store state is exactly this tall and nothing in it overflows, so the
// footer never moves.
export const POPUP_HEIGHT = 410;
// Asserts that no card in the shown state cuts off its own rows: the popup's flex column must not
// shrink a card to make a taller state fit.
async function checkNothingClipped(page, state) {
  const clipped = await page.evaluate(() =>
    [...document.querySelectorAll('#popup .card')]
      .filter((card) => card.scrollHeight > card.clientHeight + 0.5)
      .map((card) => `${card.className}: ${card.clientHeight}px shows ${card.scrollHeight}px`));
  assert.deepEqual(clipped, [], `${state} cuts off a card's rows`);
}
// Asserts the shown state's height and that its content fits; returns the height.
export async function checkFixedHeight(page, state) {
  await checkNothingClipped(page, state);
  const m = await page.evaluate(() => ({
    height: document.getElementById('popup').offsetHeight,
    footer: document.querySelector('.ft').getBoundingClientRect().bottom,
    // The body's scrollable overflow: the viewport is taller than the popup, so the root's
    // scrollHeight would read the viewport.
    scroll: document.body.scrollHeight,
  }));
  assert.equal(m.height, POPUP_HEIGHT, `${state} is ${m.height}px, not the fixed ${POPUP_HEIGHT}px`);
  assert.ok(m.footer <= POPUP_HEIGHT && m.scroll <= POPUP_HEIGHT, `${state} overflows ${POPUP_HEIGHT}px: footer bottom ${m.footer}, scrollHeight ${m.scroll}`);
  return m.height;
}

// Synthetic store contents (test data, never a real record): `bookmarks` bookmarks over two fixture
// accounts, as popup-bookmarks-shots.mjs seeds them.
export const seedStores = (worker, bookmarks) =>
  worker.evaluate(async (bookmarks) => {
    const h = (c, i = 0) => (c + i.toString(16)).padEnd(64, c).slice(0, 64);
    const db = await database();
    const tx = db.transaction(['bookmarks'], 'readwrite');
    const marks = tx.objectStore('bookmarks');
    marks.clear();
    for (let i = 0; i < bookmarks; i++) {
      const b = ButterBookmarks.clean({ account: h(i < 8 ? 'a' : 'b'), conv: h('c', i % 3), msg: h('d', i), turn: i, para: 1, start: 0, end: 48, excerpt: `Fixture paragraph ${i + 1}, a synthetic bookmark.`, time: Date.now() });
      marks.put({ ...b, key: ButterBookmarks.key(b) });
    }
    await new Promise((ok, no) => ((tx.oncomplete = ok), (tx.onerror = () => no(tx.error))));
    bookmarkTotal = null; // the worker's kept usage: these rows did not come through it
  }, bookmarks);

// A fresh profile is a real install: the worker writes the settings marker (defaults version 6),
// the rail and Bookmarks read on, and a ChatGPT page (a local fixture; every other request is
// refused) has them on and shows no consent card. Returns what it saw.
export async function checkFreshInstall(browser, worker) {
  const stored = async () => (await worker.evaluate(() => chrome.storage.local.get('butter'))).butter;
  for (let i = 0; i < 50 && !(await stored())?.defaultsVersion; i++) await new Promise((r) => setTimeout(r, 100));
  const butter = await stored();
  assert.equal(butter?.defaultsVersion, 6, `the install event wrote no version 6 marker: ${JSON.stringify(butter)}`);
  const opts = await worker.evaluate((b) => ButterStatus.normalize(b).opts, butter);
  assert.deepEqual([opts.rail, opts.bookmark], [true, true], 'a new install: the rail and Bookmarks on');
  const tab = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await tab.route('**/*', (route) => new URL(route.request().url()).hostname === 'chatgpt.com'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><main><article data-turn-key="t1"><div data-user-message-bubble>[t1] question</div><p>Answer.</p></article></main>' })
    : route.abort());
  await tab.goto('https://chatgpt.com/c/00000000-0000-4000-8000-000000000158');
  // The removed consent card showed 1 s after load; wait past that.
  await tab.waitForTimeout(2500);
  const page = await tab.evaluate(() => ({
    off: document.documentElement.getAttribute('data-butter-off')?.split(' ') ?? [],
    hosts: [...document.querySelectorAll('*')].map((e) => e.localName).filter((t) => t.startsWith('chatgpt-butter-')),
  }));
  await tab.close();
  assert.deepEqual(['rail', 'bookmark'].filter((k) => page.off.includes(k)), [], `the rail or Bookmarks are off on the page: ${page.off}`);
  assert.ok(!page.hosts.some((t) => /consent/.test(t)), `a consent card host is on the page: ${page.hosts}`);
  return { butter, page };
}

// A state taller than the popup scrolls inside it (the dev build with one fault): in a viewport the popup's height, the box stays the fixed height, the document scrolls,
// and scrolled to the end the footer shows whole. Returns the content's height.
export async function checkScrollsInside(page, state) {
  await checkNothingClipped(page, state);
  const viewport = page.viewportSize();
  await page.setViewportSize({ width: viewport.width, height: POPUP_HEIGHT });
  try {
    const m = await page.evaluate(() => {
      const root = document.scrollingElement, box = document.getElementById('popup');
      root.scrollTop = root.scrollHeight;
      const footer = document.querySelector('.ft').getBoundingClientRect();
      const out = { box: box.offsetHeight, scroll: root.scrollHeight, client: root.clientHeight, scrolled: root.scrollTop, footerBottom: footer.bottom, footerTop: footer.top };
      root.scrollTop = 0;
      return out;
    });
    assert.equal(m.box, POPUP_HEIGHT, `${state}: the popup is ${m.box}px, not the fixed ${POPUP_HEIGHT}px`);
    assert.ok(m.scroll > m.client && m.scrolled > 0, `${state} does not scroll: ${JSON.stringify(m)}`);
    assert.ok(m.footerTop >= 0 && m.footerBottom <= m.client + 0.5, `${state}: scrolled to the end, the footer is not whole: ${JSON.stringify(m)}`);
    return m.scroll;
  } finally {
    await page.setViewportSize(viewport);
  }
}
