// The marker (extension/bookmarks/marker.js): bookmarked text keeps a light butter fill. In question
// 6's answer (fixture.mjs `codeAndTable`, with a formula after them): a selection saved with the pill
// is filled at once, exactly its text, and can be selected again; from an earlier session, a formula
// partly bookmarked is filled whole, a code block has its code filled but not its label, button or
// box, and a table its cells' text only; a reload shows them all again, in the dark theme with its
// own colour; × clears one bookmark's fill and leaves the others.
// Shots: marker-light.png and marker-dark.png, from the code block to the formula.
import { BLOCK_CSS, BLOCK_TURN, PARAGRAPH, answer, row, codeAndTable } from '../fixture.mjs';

const T = BLOCK_TURN,
  TEXT = 2, // blocks: p, code block, p, table, p, p with a formula
  FORMULA = 5,
  [START, END] = [20, 149],
  SAVED = PARAGRAPH(T, 1).slice(START, END),
  CODE_TEXT = "EXPLAIN ANALYZESELECT * FROM orders WHERE status = 'pending';", // its two lines
  TABLE_TEXT = 'StatusRowsPlanpending1,204Index scanshipped912,330Sequential scan';
const LIGHT = 'rgba(251, 224, 122, 0.5)',
  DARK = 'rgba(227, 199, 102, 0.24)';
// A formula as KaTeX lays one out: hidden MathML, then one box per breakable part.
const KATEX =
  '<p>An index scan costs <span class="katex"><span class="katex-mathml"><math><mi>hidden</mi></math></span><span class="katex-html" aria-hidden="true">' +
  '<span class="base">C&thinsp;=&thinsp;</span><span class="base">s&thinsp;·&thinsp;N</span></span></span> page reads.</p>';
const CSS_ = `${BLOCK_CSS}
  .katex { font:italic 19px/23px serif } .katex-mathml { position:absolute; clip-path:inset(50%); overflow:hidden; width:1px; height:1px }
  .katex .base { display:inline-block; position:relative; white-space:nowrap }`;

export default {
  name: 'marker',
  description: 'The marker: a saved selection, a formula, a code block’s code and a table’s text keep a butter fill, over a reload and in dark theme, until removed',
  scene: ({ live }) => ({ said: { [T]: [...codeAndTable(live), KATEX] }, css: CSS_ }),
  store: [
    // Both whole: `end` is past their text's end in either markup.
    row(T, 1, { end: 200, text: 'EXPLAIN ANALYZE' }),
    row(T, 3, { end: 200, text: 'Status' }),
    row(T, FORMULA, { start: 9, text: 'An index scan costs C\u2009=\u2009s', time: 5 }),
  ],
  async run(qa) {
    const { page, shots, check, open, select, bookmark, scrollTo, dotCount, removeRow, tickCard, stored, LIVE, PARAS } = qa;
    // What is filled in question 6's answer: the text a highlight paints and its colour, the
    // formula's filled boxes, and anything else that got a fill, a shadow or, but for a paragraph,
    // an attribute (`other`; the code block's own background is the fixture's).
    const filled = () =>
      page.evaluate(([id, PARAS]) => {
        const none = 'rgba(0, 0, 0, 0)',
          paras = [...document.querySelector(`[data-fx-answer="${id}"] [data-markdown-text-style]`).querySelectorAll(PARAS)],
          of = (el) => paras.findIndex((p) => p.contains(el));
        const text = [...CSS.highlights].flatMap(([name, h]) =>
          [...h].filter((r) => of(r.startContainer) >= 0 && String(r)).map((r) => ({
            para: of(r.startContainer),
            text: String(r),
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
    const checkAll = async (when, colour, { saved = true } = {}) => {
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
    };
    // From the code block to the formula, which ends 30 px above the view's bottom.
    const shoot = async (name) => {
      await page.evaluate(([id, PARAS, k]) => {
        const p = document.querySelector(`[data-fx-answer="${id}"] [data-markdown-text-style]`).querySelectorAll(PARAS)[k];
        document.querySelector('.thread-scroll-container').scrollTop += p.getBoundingClientRect().bottom - innerHeight + 30;
      }, [answer(T), PARAS, FORMULA]);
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
    await checkAll('on save', LIGHT);
    await select(T, TEXT, START, TEXT, END);
    const again = await page.evaluate(() => getSelection().toString());
    await page.evaluate(() => getSelection().removeAllRanges());
    check('marker: the marked text can be selected', again === SAVED, { again });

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
    const k = (await tickCard()).rows.findIndex((r) => r.text.startsWith(SAVED.trim().slice(0, 20)));
    await removeRow(T, k);
    check('marker: × removes the saved selection only', k >= 0 && !(await stored()).some((b) => b.para === TEXT) && (await stored()).length === 3, { k });
    await checkAll('once it is removed', LIGHT, { saved: false });
  },
};
