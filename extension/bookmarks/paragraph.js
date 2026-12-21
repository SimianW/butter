// Isolated world. One paragraph of an answer as bookmarks read it (`ButterParagraph`): its text as
// rendered, offsets into that text, where its rendered lines end, what the marker fills of it, and
// the box a code block or a table draws. It never changes the page; page/reader.js says which
// elements are paragraphs, and bookmarks/content.js uses this for the selection, saving, landing, the
// wash and the marker.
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

  // A bookmark's text in its paragraph: its text runs only, so an element in the range (a link, bold
  // text) adds no box of its own.
  const runsOf = (block, b) =>
    textNodes(block)
      .map(({ n, start }) => ({
        n,
        from: Math.max(b.start - start, 0),
        to: Math.min(b.end - start, n.data.length),
      }))
      .filter(({ from, to }) => from < to);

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

  // Where bookmark `b`'s text is in its paragraph now: `{ start, end }`, or null when it isn't there.
  // ChatGPT's widget for long code holds only the lines near the view, so what it holds moves under a
  // stored offset as the reader scrolls in it: the bookmark is found again by its excerpt, the
  // nearest one. One that starts at the block's label is the whole block, whichever lines show.
  const placeOf = (block, b) => {
    if (!surfaceOf(block)?.querySelector('.cm-content')) return b;
    if (b.start === 0) return { start: 0, end: Infinity };
    const words = b.excerpt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'),
      starts = [...textOf(block).matchAll(new RegExp(words, 'g'))].map((m) => m.index);
    if (!starts.length) return null;
    const start = starts.reduce((x, y) => (Math.abs(y - b.start) < Math.abs(x - b.start) ? y : x));
    return { start, end: start + b.end - b.start };
  };

  // What the marker (bookmarks/marker.js) fills for bookmark `b`: ranges over its text, and as
  // `elements` the paragraph and the formulas it touches, each filled whole. Of a code block only the
  // code counts, not the label and button above it: its <code>, or the CodeMirror widget's content.
  // Code keeps its spaces, so each line is filled from its first word to its last, without its
  // indentation. Coloured code is many text nodes, and a line can start or go on in any of them; the
  // widget has no line breaks but an element for each line.
  const CODE_BLOCK = '[data-code-block], pre',
    CODE = 'code, .cm-content',
    LINE = /([^\n]*?)([^\S\n]*)(\n|$)/g; // a line's text in one node, the spaces after it, its end
  const fillOf = (block, b) => {
    const ranges = [],
      elements = new Set([block]);
    let fresh = true, // only spaces so far on this line of code
      row = null; // that line's element in the widget
    const add = (n, from, to) => {
      if (from >= to) return;
      const r = document.createRange();
      r.setStart(n, from);
      r.setEnd(n, to);
      ranges.push(r);
    };
    const place = placeOf(block, b);
    for (const { n, from, to } of place ? runsOf(block, place) : []) {
      const formula = n.parentElement.closest('.katex'),
        code = n.parentElement.closest(CODE_BLOCK)?.querySelector(CODE);
      if (formula) elements.add(formula);
      else if (!code) add(n, from, to);
      else if (code.contains(n)) {
        const own = n.parentElement.closest('.cm-line');
        if (own !== row) fresh = true;
        row = own;
        for (const { index, 1: text, 2: spaces, 3: end } of n.data.slice(from, to).matchAll(LINE)) {
          const line = end ? text : text + spaces, // more of the line can follow in the next node
            indent = fresh ? line.length - line.trimStart().length : 0;
          add(n, from + index + indent, from + index + line.length);
          fresh = !!end || (fresh && !text);
        }
      }
    }
    return { ranges, elements };
  };

  globalThis.ButterParagraph = {
    textNodes,
    textOf,
    measure,
    offsetOf,
    runsOf,
    fillOf,
    surfaceOf,
  };
})();
