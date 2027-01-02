// Where a jump to a bookmark lands: jumping from its row (the one place that knows how a tick's card,
// or the earlier-history card, opens), and what the page shows until it has stopped. `mark` makes the
// landing scenarios' store rows; PARA, SEL, RUN and STALE are the bookmarks they start from.
import { answer, row } from './fixture.mjs';
import { cardEval, railEval } from '../driver/rail.mjs';

// A bookmark on block `para` of question `turn`'s answer (blocks: p, h3, p, p, p, p, li, li), from
// `start` to `end` (the whole block by default) of `text` (that block's text by default).
export const mark = (turn, para, start = 0, end = null, text = undefined) =>
  row(turn, para, { start, end: end ?? undefined, text, time: Date.now() + para });
export const T = 4,
  PARA = mark(T, 2), // a whole paragraph, four lines
  SEL = mark(T, 4, 200, 330), // a selection that starts two lines into another one
  RUN = { ...mark(T, 3), spans: true }, // one that runs on past the paragraph after that
  STALE = mark(8, 2); // question 9's third paragraph, which the landing scenario's scene edits

export function landingDriver({ open, page, dotCount, rail, PARAS }) {
  const sc = '.thread-scroll-container';
  const openChat = async (theme, marks = 2) => {
    await open(theme);
    await dotCount(marks);
  };
  // Opens question `turn`'s card from its tick (#70: the tick's card holds its bookmarks), crosses
  // the gap onto the row that holds `b`'s excerpt and clicks it. The pointer stays on the tick's
  // row (its dot, #71, takes no pointer).
  const rowJump = async (turn, b) => {
    await page.mouse.move(5, 300);
    await page.waitForTimeout(150);
    const t = (await rail()).ticks[turn];
    await page.mouse.move(t.x, t.y, { steps: 4 });
    await page.waitForTimeout(350);
    const at = await cardEval(page, (text) => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
        e = [...root.querySelectorAll('.card.qb.show .bmc .go')].find((x) => x.textContent.includes(text)),
        q = e?.getBoundingClientRect();
      return q && { x: q.left + Math.min(q.width / 2, 60), y: q.top + q.height / 2 };
    }, b.excerpt.slice(0, 40));
    await page.mouse.move(at.x, at.y, { steps: 12 });
    await page.waitForTimeout(300);
    await page.mouse.click(at.x, at.y);
    await page.mouse.move(5, 300);
  };
  // Opens the earlier-history card from its dots and clicks the row that holds `b`'s excerpt.
  const earlierRowJump = async (b) => {
    await page.mouse.move(700, 300);
    await page.waitForTimeout(200);
    const at = await railEval(page, () => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
        q = root.querySelector('.more').getBoundingClientRect();
      return { x: q.right - 4, y: q.top + q.height / 2 };
    });
    await page.mouse.move(at.x, at.y, { steps: 4 });
    await page.waitForTimeout(350);
    const row = await cardEval(page, (text) => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
        e = [...root.querySelectorAll('.card.show .bmc .go')].find((x) => x.textContent.includes(text)),
        q = e?.getBoundingClientRect();
      return q && { x: q.left + Math.min(q.width / 2, 60), y: q.top + q.height / 2 };
    }, b.excerpt.slice(0, 40));
    await page.mouse.move(row.x, row.y, { steps: 10 });
    await page.waitForTimeout(200);
    await page.mouse.click(row.x, row.y);
  };
  // Runs `go`, waits until the chat has stood still for 600 ms, and returns where it ended:
  // `line`, how far below the scroller's top the first line of `b`'s text is (null when it isn't in
  // the page); `question`, the same for its question's bubble; `moved`, how far the chat travelled;
  // whether the question's bubble flashed on the way, and how often a margin dot did (`dots`).
  const land = async (b, go) => {
    await page.evaluate((sc) => {
      const flashes = () => document.getAnimations().filter((a) => a.effect.target.matches('[data-butter-margin-dot]')),
        old = new Set(flashes()); // the last jump's can still be fading
      const R = (window.__land = { flash: false, dots: new Set(), from: document.querySelector(sc).scrollTop, top: null, since: performance.now(), stop: false });
      const loop = (t) => {
        const top = document.querySelector(sc).scrollTop;
        if (top !== R.top) [R.top, R.since] = [top, t];
        R.still = t - R.since;
        R.flash ||= !!document.querySelector('[data-butter-flash]');
        for (const a of flashes()) if (!old.has(a)) R.dots.add(a);
        if (!R.stop) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }, sc);
    await go();
    await page.waitForTimeout(700);
    await page.waitForFunction(() => window.__land.still > 600, null, { timeout: 15000 });
    return page.evaluate(([sc, id, b, PARAS]) => {
      window.__land.stop = true;
      const top = document.querySelector(sc).getBoundingClientRect().top,
        el = document.querySelector(`[data-fx-answer="${id}"] [data-markdown-text-style]`)?.querySelectorAll(PARAS)[b.para],
        turn = el?.closest('[data-turn-key]');
      let line = null;
      if (el) {
        const r = document.createRange(),
          w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(), at = 0; n; at += n.data.length, n = w.nextNode())
          if (b.start >= at && b.start < at + n.data.length) {
            r.setStart(n, b.start - at);
            r.setEnd(n, b.start - at + 1);
          }
        line = Math.round(r.getClientRects()[0].top - top);
      }
      return { line, question: turn && Math.round(turn.querySelector('[data-user-message-bubble]').getBoundingClientRect().top - top), moved: Math.round(window.__land.top - window.__land.from), flash: window.__land.flash, dots: window.__land.dots.size };
    }, [sc, answer(b.turn), b, PARAS]);
  };
  const toStart = async () => {
    await page.evaluate((sc) => (document.querySelector(sc).scrollTop = 0), sc);
    await page.waitForTimeout(300);
  };
  return { openChat, rowJump, earlierRowJump, land, toStart };
}
