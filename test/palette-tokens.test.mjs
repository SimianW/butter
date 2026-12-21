// design/palette.md's colour tables match the code: the Tokens table matches the colour custom
// properties of both themes in extension/popup/popup.css (`:root` light, `:root.dark` dark), names
// and values, the rail's bookmark dot table matches `--dot` in extension/rail/style.js, and the
// marker table matches the fill and the margin dot of each theme in extension/bookmarks/marker.css.
// Replaces the prose rule "if this page and the stylesheet disagree, the stylesheet wins": the code
// is the truth, so a failure here is fixed in design/palette.md unless the code change was wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');

// A colour as [r, g, b, a], so `#FFF`, `#ffffff` and `rgb(255 255 255 / 1)` compare equal and
// `.1` equals `0.10`. Anything that is not a colour gives null.
function rgba(value) {
  const v = value.trim().toLowerCase();
  const hex = v.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = h.match(/../g).map((p) => parseInt(p, 16));
    return [n[0], n[1], n[2], n.length === 4 ? +(n[3] / 255).toFixed(3) : 1];
  }
  const fn = v.match(/^rgba?\(([^)]*)\)$/);
  if (fn) {
    const parts = fn[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    if (parts.length < 3 || parts.length > 4 || parts.some(Number.isNaN)) return null;
    return [parts[0], parts[1], parts[2], parts[3] ?? 1];
  }
  return null;
}

// The custom properties that are not colours, by name. Every other one is taken as a colour.
const NON_COLOUR = new Set(['--popup-height', '--noise']);

// The colour custom properties of the first rule whose selector matches, in order, found by name
// (comments skipped) whatever their value, so a value rgba() cannot read still needs a table row.
function colourProperties(css, selector) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const start = css.search(selector);
  assert.ok(start >= 0, `no ${selector} rule found`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const props = new Map();
  // A declaration ends at `;` or at the end of the block (`}`), where the `;` is optional.
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)(?:;|$)/g)) {
    if (!NON_COLOUR.has(m[1])) props.set(m[1], m[2].trim());
  }
  return props;
}

// The rows of the Markdown table that follows `heading`, as { name, light, dark }.
function tableRows(md, heading) {
  const start = md.indexOf(`\n${heading}\n`);
  assert.ok(start >= 0, `design/palette.md has no "${heading}" heading`);
  const rows = [];
  for (const line of md.slice(start + heading.length + 2).split('\n')) {
    if (/^#{1,6} /.test(line)) break;
    const cells = line.split('|').map((c) => c.trim());
    const name = cells[1]?.match(/^`(--[\w-]+)`$/)?.[1];
    if (name)
      rows.push({ name, light: cells[2].replace(/`/g, ''), dark: cells[3].replace(/`/g, '') });
  }
  return rows;
}

function compare(rows, themes, source) {
  const problems = [];
  const names = new Set(rows.map((r) => r.name));
  for (const [theme, props] of Object.entries(themes)) {
    for (const name of props.keys()) {
      if (!names.has(name)) {
        problems.push(`${name} (${theme}) is in ${source} but not in the table: add a row for it`);
      }
    }
  }
  for (const row of rows) {
    for (const [theme, props] of Object.entries(themes)) {
      const code = props.get(row.name);
      if (code === undefined) {
        problems.push(
          `${row.name} is in the table but has no ${theme} value in ${source}: remove` +
            ' the row, or rename it to the token the code now uses',
        );
      } else if (!rgba(code)) {
        problems.push(
          `${row.name} ${theme} is ${code} in ${source}, which this test cannot read as a colour:` +
            ' teach rgba() in test/palette-tokens.test.mjs that format, or add the token to' +
            ' NON_COLOUR if it is not a colour',
        );
      } else if (String(rgba(row[theme])) !== String(rgba(code))) {
        problems.push(
          `${row.name} ${theme} is ${row[theme]} in the table but ${code} in ${source}:` +
            ` set the table to ${code}`,
        );
      }
    }
  }
  return problems;
}

test('design/palette.md Tokens table matches the popup.css colour tokens of both themes', () => {
  const css = read('extension/popup/popup.css');
  const themes = {
    light: colourProperties(css, /^:root \{/m),
    dark: colourProperties(css, /^:root\.dark \{/m),
  };
  const rows = tableRows(read('design/palette.md'), '## Tokens');
  assert.ok(rows.length > 0, 'design/palette.md Tokens table has no `--token` rows');
  const problems = compare(rows, themes, 'extension/popup/popup.css');
  assert.deepEqual(problems, [], `fix design/palette.md:\n${problems.join('\n')}`);
});

test("design/palette.md bookmark dot table matches --dot in the rail's style", () => {
  const css = read('extension/rail/style.js');
  const themes = {
    light: new Map([...colourProperties(css, /:host \{/)].filter(([n]) => n === '--dot')),
    dark: new Map(
      [...colourProperties(css, /:host\(\[data-dark\]\) \{/)].filter(([n]) => n === '--dot'),
    ),
  };
  const rows = tableRows(read('design/palette.md'), "## The rail's bookmark dot");
  const problems = compare(rows, themes, 'extension/rail/style.js');
  assert.deepEqual(problems, [], `fix design/palette.md:\n${problems.join('\n')}`);
});

test("design/palette.md marker table matches the marker's fill and margin dot in both themes", () => {
  const css = read('extension/bookmarks/marker.css');
  const props = colourProperties(css, /^:root \{/m);
  const names = ['--butter-marker', '--butter-margin-dot'];
  assert.deepEqual(
    [...props.keys()],
    names.flatMap((n) => [`${n}-light`, `${n}-dark`]),
    'one colour of each for each theme',
  );
  const [light, dark] = ['light', 'dark'].map(
    (theme) => new Map(names.map((n) => [n, props.get(`${n}-${theme}`)])),
  );
  const rows = tableRows(read('design/palette.md'), '## The marker');
  const problems = compare(rows, { light, dark }, 'extension/bookmarks/marker.css');
  assert.deepEqual(problems, [], `fix design/palette.md:\n${problems.join('\n')}`);
});

test('the last declaration of a rule counts without a trailing semicolon (fixture)', () => {
  // extension/rail/style.js keeps its CSS in a JS string that Prettier does not format.
  const props = colourProperties(
    ':host { --line: #000; --dot: #d39e10 }\n.x { --y: #fff; }',
    /:host \{/,
  );
  assert.deepEqual(
    [...props],
    [
      ['--line', '#000'],
      ['--dot', '#d39e10'],
    ],
  );
});
