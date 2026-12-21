// Isolated world. One paragraph of an answer as bookmarks read it (`ButterParagraph`): its text as
// rendered, offsets into that text, where its rendered lines end, and the box a code block or a
// table draws. It never changes the page; page/reader.js says which elements are paragraphs, and
// bookmarks/content.js uses this for the selection, saving, landing and the wash.
(() => {
  const MEASURE = 1000; // UTF-16 units measured for line ends; the excerpt keeps at most 240 characters

  // ---- Text in a paragraph, as rendered: formulas count once (their visible glyphs, not MathML).
  const textNodes = (block) => {
    const w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT),
      nodes = [];
    let at = 0;
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.parentElement?.closest('button,script,style,.katex-mathml')) continue;
      nodes.push({ n, start: at });
      at += n.data.length;
    }
    return nodes;
  };
  const textOf = (block) =>
    textNodes(block)
      .map((x) => x.n.data)
      .join('');
  // Where the first rendered lines of a run of text end, measured character by character. `parts`
  // are `{ block, from, to }` ranges in paragraph offsets, in order; the run's text joins them with
  // one separator each, as ButterBookmarks.anchor does, and `ends` are offsets into that text.
  const measure = (parts) => {
    const r = document.createRange(),
      ends = [];
    let top = null,
      mid = 0,
      base = 0;
    for (const { block, from, to } of parts) {
      for (const { n, start } of textNodes(block)) {
        if (start + n.data.length <= from) continue;
        for (let i = Math.max(0, from - start); i < n.data.length && start + i < to; i++) {
          if (ends.length >= 3 || base + start + i - from >= MEASURE) return ends;
          if (/\s/.test(n.data[i])) continue;
          r.setStart(n, i);
          r.setEnd(n, i + 1);
          const q = r.getClientRects()[0];
          if (!q?.height) continue;
          if (top !== null && q.top > mid) ends.push(base + start + i - from);
          if (top === null || q.top > mid) {
            top = q.top;
            mid = q.top + q.height / 2;
          }
        }
      }
      base += to - from + 1;
    }
    return ends;
  };
  // A range boundary (node, offset) as an offset into the block's rendered text.
  const offsetOf = (block, node, offset) => {
    const nodes = textNodes(block),
      own = nodes.find((x) => x.n === node);
    if (own) return own.start + Math.min(offset, node.data.length);
    const r = document.createRange();
    r.setStart(node, offset);
    let at = 0;
    for (const x of nodes)
      if (r.comparePoint(x.n, 0) < 0) at = x.start + x.n.data.length;
      else break;
    return at;
  };

  // A code block's or a table's drawn box (#74): ChatGPT's code widget surface, a <pre> (or the
  // rounded panel inside it), or a <table>. A paragraph is such a block when all its text is in
  // that box; a paragraph that holds one among its own text (a list item with code) gets the text
  // wash. Null for any other paragraph.
  const SURFACE = '[data-code-block], pre, table';
  const surfaceOf = (block) => {
    let el = block.matches(SURFACE) ? block : block.querySelector(SURFACE);
    if (!el || textOf(el).trim().length < textOf(block).trim().length) return null;
    // ChatGPT's <pre> holds the rounded panel it draws, as its only child, down a wrapper or two.
    if (el.matches('pre'))
      for (let k = el; k; k = k.children.length === 1 ? k.firstElementChild : null)
        if (parseFloat(getComputedStyle(k).borderTopLeftRadius)) {
          el = k;
          break;
        }
    return el;
  };

  globalThis.ButterParagraph = { textNodes, textOf, measure, offsetOf, surfaceOf };
})();
