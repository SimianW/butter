// The marker (extension/bookmarks/marker.js): bookmarked text keeps a light butter fill. In question
// 6's answer (fixture.mjs `codeAndTable`, with a formula after them): a selection saved with the pill
// is filled at once, exactly its text, and can be selected again; from an earlier session, a formula
// partly bookmarked is filled whole, a code block has its code filled but not its label, button or
// box, and a table its cells' text only; a reload shows them all again, in the dark theme with its
// own colour; × clears one bookmark's fill and leaves the others. A selection over two paragraphs,
// saved with the pill, and one over two list items from an earlier session have no fill but a margin
// dot, on the page's pixels, through the same reload, theme and ×; a jump to the first lands on it.
// Shots: marker-light.png and marker-dark.png, from the code block to the list.
import { BLOCK_CSS, BLOCK_TURN, PARAGRAPH, answer, row, codeAndTable } from '../fixture.mjs';

const T = BLOCK_TURN,
  TEXT = 2, // blocks: p, code block, p, table, p, p with a formula
  ACROSS = 4,
  FORMULA = 5,
  ITEM = 6,
  [START, END] = [20, 149],
  FROM = 159, // on the second line of ACROSS or later
  SAVED = PARAGRAPH(T, 1).slice(START, END),
  CODE_TEXT = "EXPLAIN ANALYZESELECT * FROM orders WHERE status = 'pending';", // its two lines
  TABLE_TEXT = 'StatusRowsPlanpending1,204Index scanshipped912,330Sequential scan';
const LIGHT = 'rgba(251, 224, 122, 0.5)',
  DARK = 'rgba(227, 199, 102, 0.24)',
  DOT = { [LIGHT]: '211,158,16', [DARK]: '227,199,102' }; // the margin dot's, #d39e10 and #e3c766
const LIST = '<ul><li>Refresh the statistics.</li><li>Run the query again.</li></ul>';
// A formula as KaTeX lays one out: hidden MathML, then one box per breakable part.
const KATEX =
  '<p>An index scan costs <span class="katex"><span class="katex-mathml"><math><mi>hidden</mi></math></span><span class="katex-html" aria-hidden="true">' +
  '<span class="base">C&thinsp;=&thinsp;</span><span class="base">s&thinsp;·&thinsp;N</span></span></span> page reads.</p>';
const CSS_ = `${BLOCK_CSS}
  .katex { font:italic 19px/23px serif } .katex-mathml { position:absolute; clip-path:inset(50%); overflow:hidden; width:1px; height:1px }
  .katex .base { display:inline-block; position:relative; white-space:nowrap }
  [data-markdown-text-style] ul { padding-inline-start:1.625em } [data-markdown-text-style] li { padding-inline-start:6px }`;

export default {
  name: 'marker',
  description: 'The marker: a saved selection, a formula, a code block’s code and a table’s text keep a butter fill, over a reload and in dark theme, until removed; one over several paragraphs has a margin dot instead',
  scene: ({ live }) => ({ said: { [T]: [...codeAndTable(live), KATEX, LIST] }, css: CSS_ }),
  store: [
    // Both whole: `end` is past their text's end in either markup.
    row(T, 1, { end: 200, text: 'EXPLAIN ANALYZE' }),
    row(T, 3, { end: 200, text: 'Status' }),
    row(T, FORMULA, { start: 9, text: 'An index scan costs C\u2009=\u2009s', time: 5 }),
    row(T, ITEM, { text: 'Refresh the statistics.', excerpt: 'Refresh the statistics. Run the', spans: true }),
  ],
  async run(qa) {
    const { page, shots, check, open, select, bookmark, scrollTo, dotCount, removeRow, tickCard, stored, LIVE, PARAS, block, jumpByRow } = qa;
    // What is filled in question 6's answer: the text a highlight paints and its colour, the
    // formula's filled boxes, and anything else that got a fill, a shadow or, but for a paragraph,
    // an attribute (`other`; the code block's own background is the fixture's).
    const filled = () =>
      page.evaluate(([id, PARAS]) => {
        const none = 'rgba(0, 0, 0, 0)',
          paras = [...document.querySelector(`[data-fx-answer="${id}"] [data-markdown-text-style]`).querySelectorAll(PARAS)],
          of = (el) => paras.findIndex((p) => p.contains(el));
        const text = [...CSS.highlights].flatMap(([name, h]) =>
          // Static ranges, each inside one text node.
          [...h].map((r) => ({ r, said: r.startContainer.data?.slice(r.startOffset, r.endOffset) })).filter(({ r, said }) => of(r.startContainer) >= 0 && said).map(({ r, said }) => ({
            para: of(r.startContainer),
            text: said,
            colour: getComputedStyle(r.startContainer.parentElement, `::highlight(${name})`).backgroundColor,
          })),
        );
        const formulas = paras.flatMap((p, para) =>
          [...p.querySelectorAll('.katex')].map((f) => ({ para, boxes: [...f.querySelectorAll('.base')].map((b) => getComputedStyle(b).backgroundColor) })),
        );
        const own = getComputedStyle(document.querySelector('.fx-surface, .fx-panel')).backgroundColor;
        const other = paras.flatMap((p) => [p, ...p.querySelectorAll('*:not(.katex, .katex *, button)')])
          .filter((el) => {
            const s = getComputedStyle(el);
            return s.backgroundImage !== 'none' || s.boxShadow !== 'none' || (!paras.includes(el) && el.hasAttribute('data-butter-marker')) ||
              s.backgroundColor !== (el.matches('.fx-surface, .fx-panel') ? own : none);
          })
          .map((el) => el.className || el.localName);
        return { text, formulas: formulas.filter((f) => f.boxes.some((c) => c !== none)), other, own };
      }, [answer(T), PARAS]);
    // The margin dots painted beside question 6's paragraphs in the view: the coloured pixels from 40
    // to 4 px outside the answer, by paragraph, and how far their middle is from the first line's.
    const marginDots = async () => {
      await page.mouse.move(10, 10);
      const shot = (await page.screenshot()).toString('base64');
      return page.evaluate(async ([id, PARAS, shot]) => {
        const image = new Image();
        image.src = `data:image/png;base64,${shot}`;
        await image.decode();
        const g = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d');
        g.drawImage(image, 0, 0);
        const root = document.querySelector(`[data-fx-answer="${id}"] [data-markdown-text-style]`),
          left = Math.round(root.getBoundingClientRect().left),
          { data } = g.getImageData(left - 40, 0, 36, image.height);
        return [...root.querySelectorAll(PARAS)].flatMap((p, para) => {
          const box = p.getBoundingClientRect(), at = [];
          for (let y = Math.max(0, Math.round(box.top)); y < Math.min(image.height, box.bottom); y++)
            for (let x = 0; x < 36; x++) {
              const rgb = data.slice((y * 36 + x) * 4, (y * 36 + x) * 4 + 3);
              if (Math.max(...rgb) - Math.min(...rgb) >= 40) at.push([x + left - 40, y]);
            }
          if (!at.length) return [];
          const [x0, x1] = [Math.min(...at.map((a) => a[0])), Math.max(...at.map((a) => a[0])) + 1],
            [y0, y1] = [at[0][1], at.at(-1)[1] + 1],
            middle = [...g.getImageData((x0 + x1) >> 1, (y0 + y1) >> 1, 1, 1).data].slice(0, 3).join();
          const line = document.createRange();
          line.setStart(p.firstChild, 0);
          line.setEnd(p.firstChild, 1);
          const q = line.getBoundingClientRect();
          return [{ para, colour: middle, width: x1 - x0, height: y1 - y0, out: left - x0, off: (y0 + y1) / 2 - (q.top + q.bottom) / 2 }];
        });
      }, [answer(T), PARAS, shot]);
    };
    // The list at the view's bottom, 30 px above it.
    const toList = () =>
      page.evaluate(([id, PARAS, k]) => {
        const p = document.querySelector(`[data-fx-answer="${id}"] [data-markdown-text-style]`).querySelectorAll(PARAS)[k];
        document.querySelector('.thread-scroll-container').scrollTop += p.getBoundingClientRect().bottom - innerHeight + 30;
      }, [answer(T), PARAS, ITEM + 1]);
    const checkAll = async (when, colour, { saved = true, across = true } = {}) => {
      // In view: the marker leaves text far from it out of the highlight.
      await toList();
      await page.waitForTimeout(100);
      const f = await filled(),
        at = (para) => f.text.filter((x) => x.para === para),
        said = (para) => at(para).map((x) => x.text).join('');
      check(`marker: ${when}, the saved selection is ${saved ? 'filled, exactly its text' : 'not filled'}`,
        said(TEXT) === (saved ? SAVED : '') && at(TEXT).every((x) => x.colour === colour), { text: at(TEXT) });
      check(`marker: ${when}, a formula partly bookmarked is filled whole, the words before it as text`,
        said(FORMULA) === 'scan costs ' && f.formulas.length === 1 && f.formulas[0].para === FORMULA && f.formulas[0].boxes.every((c) => c === colour),
        { text: at(FORMULA), formulas: f.formulas });
      check(`marker: ${when}, the code block has its code filled, not its label or button`,
        said(1) === CODE_TEXT && at(1).every((x) => x.colour === colour), { text: at(1) });
      check(`marker: ${when}, the table has its cells' text filled`, said(3) === TABLE_TEXT && at(3).every((x) => x.colour === colour), { text: at(3) });
      check(`marker: ${when}, no box, cell or row is filled or ringed, and the code block keeps its own background`,
        !f.other.length && f.own === (colour === LIGHT ? 'rgb(244, 244, 244)' : 'rgb(23, 23, 23)'), { other: f.other, own: f.own });
      const dots = await marginDots();
      check(`marker: ${when}, ${across ? 'the paragraph and the list item' : 'only the list item'} whose bookmark runs on ${across ? 'have' : 'has'} a margin dot, in line, and no fill`,
        dots.map((d) => d.para).join() === (across ? [ACROSS, ITEM] : [ITEM]).join() && !at(ACROSS).length && !at(ITEM).length &&
          dots.every((d) => d.colour === DOT[colour] && [d.width - 6, d.height - 6, d.out - 14, d.off].every((x) => Math.abs(x) <= 1)),
        { dots, text: [...at(ACROSS), ...at(ITEM)] });
    };
    // From the code block to the list.
    const shoot = async (name) => {
      await toList();
      await page.mouse.move(10, 10);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${shots}/${name}.png`, clip: { x: 310, y: 60, width: 780, height: 840 } });
    };

    await open('light');
    await dotCount(1);
    await scrollTo(T);
    await select(T, TEXT, START, TEXT, END);
    const pill = await bookmark(T, TEXT, false, { keep: true });
    await pill.click();
    await page.waitForFunction(() => getSelection().isCollapsed);
    await page.waitForTimeout(300);
    check('marker: the selection is saved', (await stored()).some((b) => b.para === TEXT && b.start === START && b.end === END));
    await checkAll('on save', LIGHT, { across: false });
    await select(T, TEXT, START, TEXT, END);
    const again = await page.evaluate(() => getSelection().toString());
    await page.evaluate(() => getSelection().removeAllRanges());
    check('marker: the marked text can be selected', again === SAVED, { again });
    await select(T, ACROSS, FROM, FORMULA, 8);
    await (await bookmark(T, ACROSS, false, { keep: true })).click();
    await page.waitForFunction(() => getSelection().isCollapsed);
    await page.waitForTimeout(300);
    const run = (await stored()).find((b) => b.para === ACROSS);
    check('marker: the selection across paragraphs is saved as one that spans, the other is not',
      run?.start === FROM && run.spans === true && !(await stored()).some((b) => b.para === TEXT && 'spans' in b), { run });
    await checkAll('once that is saved', LIGHT);

    await open('light');
    await dotCount(1);
    await checkAll('after a reload', LIGHT);
    await shoot('marker-light');
    await open('dark');
    await dotCount(1);
    await checkAll('in the dark theme', DARK);
    await shoot('marker-dark');

    await open('light');
    await dotCount(1);
    await qa.toTop();
    await qa.hoverTick(T);
    const rowOf = async (text) => (await tickCard()).rows.findIndex((r) => r.text.startsWith(text.trim().slice(0, 20)));
    const k = await rowOf(SAVED);
    await removeRow(T, k);
    check('marker: × removes the saved selection only', k >= 0 && !(await stored()).some((b) => b.para === TEXT) && (await stored()).length === 5, { k });
    await checkAll('once it is removed', LIGHT, { saved: false });

    await qa.toTop();
    await qa.hoverTick(T);
    const runRow = await rowOf(PARAGRAPH(T, 2).slice(FROM)),
      jumped = await jumpByRow(T, runRow);
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished))); // its flash
    const { fromTop } = await block(T, ACROSS),
      landed = (await marginDots()).find((d) => d.para === ACROSS);
    check('marker: a jump to the selection across paragraphs lands with its margin dot below the header',
      jumped && Math.abs(fromTop - 64) <= 3 && landed?.height === 6, { runRow, fromTop, landed });
    await removeRow(T, runRow);
    check('marker: × removes that one only', !(await stored()).some((b) => b.para === ACROSS) && (await stored()).length === 4);
    await checkAll('once both are removed', LIGHT, { saved: false, across: false });
  },
};
