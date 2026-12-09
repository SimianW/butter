// List the list items a Markdown body renders, for the PR-body check.
//
// Usage: node scripts/list-items.mjs < body.md
//
// Parses the body with commonmark (the CommonMark reference parser) and prints a JSON array with
// the first source line of each list item whose first block is a paragraph on the marker's line,
// from the marker on, with any `<!-- ... -->` closed on that line removed and the ends trimmed.
// So an item counts only where it renders as a list item: never in a fenced or indented code
// block, an HTML block (such as a comment that opens a line), or a paragraph's continuation lines.
// Two rules follow GitHub past the parse, failing closed: raw HTML that, once its closed comments
// are dropped, still holds a `<!--` or ends inside a tag or a quoted attribute value hides every
// later item (GitHub's sanitizer reads the rest of the page as part of it), and a `<!--` that
// renders as text (it opens after other text and does not close inline) hides every item from its
// block to the next line holding `-->`, as the source reads it, although GitHub shows them.
// scripts/check-pr-body.py runs this; exits 2 with a message when commonmark is missing.
import { readFileSync } from 'node:fs';

let commonmark;
try {
  commonmark = await import('commonmark');
} catch (error) {
  process.stderr.write(`list-items: cannot load commonmark (${error.message}); run npm ci\n`);
  process.exit(2);
}

const COMMENT = /<!--(?:>|->|[\s\S]*?-->)/g;

// Whether raw HTML, its closed comments dropped, ends inside a tag or a quoted attribute value, or
// holds a `<!--`: on GitHub the rest of the page then becomes part of it.
function leftOpen(html) {
  html = html.replace(COMMENT, '');
  let state = ''; // '' outside a tag, '<' inside one, or the quote of an attribute value
  for (const [i, char] of html.split('').entries()) {
    if (!state) state = char === '<' && /[A-Za-z/!?]/.test(html[i + 1] ?? '') ? '<' : '';
    else if (state !== '<') state = char === state ? '<' : state;
    else state = `"'`.includes(char) ? char : char === '>' ? '' : '<';
  }
  return state !== '' || html.includes('<!--');
}

// The start line of a node's block: its own, or its nearest block ancestor's for an inline.
function startLine(node) {
  while (!node.sourcepos) node = node.parent;
  return node.sourcepos[0][0];
}

function listItems(source) {
  const lines = source.split(/\r\n|\n|\r/);
  const walker = new commonmark.Parser().parse(source).walker();
  const items = [];
  const hidden = []; // [after line, through line]: items that start in it do not count
  const texts = new Map(); // block start line -> its text nodes joined, other inlines as \0
  for (let event = walker.next(); event; event = walker.next()) {
    const { node, entering } = event;
    if (!entering) continue;
    const [line, column] = node.sourcepos?.[0] ?? [];
    if (node.type === 'item' && node.firstChild?.type === 'paragraph') {
      const text = lines[line - 1]
        .slice(column - 1)
        .replace(COMMENT, '')
        .trim();
      if (node.firstChild.sourcepos[0][0] === line) items.push({ line, text });
    }
    if (/^html_/.test(node.type) && leftOpen(node.literal))
      hidden.push([startLine(node), Infinity]);
    if (!node.sourcepos) {
      const from = startLine(node);
      texts.set(from, (texts.get(from) ?? '') + (node.type === 'text' ? node.literal : '\0'));
    }
  }
  for (const [from, text] of texts) {
    if (!text.includes('<!--')) continue;
    const to = lines.findIndex((line, index) => index + 1 > from && line.includes('-->')) + 1;
    if (to > 0) hidden.push([from, to]);
  }
  return items
    .filter(({ line }) => !hidden.some(([from, to]) => line > from && line <= to))
    .map(({ text }) => text);
}

process.stdout.write(JSON.stringify(listItems(readFileSync(0, 'utf8'))) + '\n');
