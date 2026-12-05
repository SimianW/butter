// Every JavaScript module under extension/ and every test file under test/ (helpers included,
// fixtures not) opens with a comment that states its role. Replaces the AGENTS.md "Dev docs" rule
// "put each module's and test's role in its header comment" for the files' presence of one; whether
// the comment is accurate stays a reviewer's call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// Tracked files plus untracked ones that are not ignored, so a new file is checked before it is
// committed, less tracked files deleted from the working tree.
const FILES = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z', 'extension', 'test'],
  { cwd: root, encoding: 'utf8' },
)
  .split('\0')
  .filter(
    (f) => /\.(js|mjs|cjs)$/.test(f) && !f.startsWith('test/fixtures/') && existsSync(root + f),
  );

// Lines that are tool directives, not a description of the file.
const DIRECTIVE = /^(eslint|global|prettier-ignore|@ts-|istanbul|c8 )/;

// The text of the comment the file opens with (after a shebang and 'use strict'), or ''.
function headerText(source) {
  const lines = source.split('\n');
  let i = 0;
  const skip = (re) => {
    while (i < lines.length && re.test(lines[i])) i++;
  };
  skip(/^\s*$/);
  skip(/^#!/);
  skip(/^\s*$|^\s*['"]use strict['"];?\s*$/);
  const text = [];
  if (/^\s*\/\*/.test(lines[i] ?? '')) {
    // Up to the first `*/`: code after the comment is not part of it.
    for (const first = i; i < lines.length; i++) {
      const end = lines[i].indexOf('*/', i === first ? lines[i].indexOf('/*') + 2 : 0);
      const part = end < 0 ? lines[i] : lines[i].slice(0, end);
      text.push(part.replace(/^\s*(\/\*+|\*)?/, ''));
      if (end >= 0) break;
    }
  } else {
    for (; i < lines.length && /^\s*\/\//.test(lines[i]); i++) {
      text.push(lines[i].replace(/^\s*\/\/+/, ''));
    }
  }
  return text
    .map((l) => l.trim())
    .filter((l) => l && !DIRECTIVE.test(l))
    .join(' ');
}

// At least four words: enough to say what the file is for, not just a directive or a title.
const hasHeader = (file) =>
  headerText(readFileSync(root + file, 'utf8'))
    .split(/\s+/)
    .filter(Boolean).length >= 4;

test('every extension module and test file opens with a comment stating its role', () => {
  const missing = FILES.filter((f) => !hasHeader(f));
  assert.deepEqual(
    missing,
    [],
    'start each of these files with a comment that says what it is for (what it does, where it ' +
      `runs or which seam it tests), as the other files do:\n${missing.join('\n')}`,
  );
});

test('a block comment ends at its first */, wherever it sits (fixture)', () => {
  assert.equal(headerText('/* Placeholder\n*/\nconst name = some code here;'), 'Placeholder');
  assert.equal(headerText('/* Title */ const name = some code here;'), 'Title');
  assert.equal(
    headerText('/*\n * Opens the popup and\n * reads settings.\n */'),
    'Opens the popup and reads settings.',
  );
});
