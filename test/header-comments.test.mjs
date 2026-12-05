// Every JavaScript module under extension/, every test file under test/ (helpers included,
// fixtures not) and every harness script under lab/harness/ (JavaScript, Python and shell, helpers
// included) opens with a comment that states its role. Replaces the AGENTS.md "Dev docs" rule "put
// each module's and test's role in its header comment" and lab/README.md's "each harness script's
// role ... is in its header comment" for the files' presence of one; whether the comment is
// accurate stays a reviewer's call.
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
  [
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '-z',
    'extension',
    'test',
    'lab/harness',
  ],
  { cwd: root, encoding: 'utf8' },
)
  .split('\0')
  .filter(
    (f) =>
      (f.startsWith('lab/harness/') ? /\.(js|mjs|py|sh)$/ : /\.(js|mjs|cjs)$/).test(f) &&
      !f.startsWith('test/fixtures/') &&
      existsSync(root + f),
  );

// Lines that are tool directives, not a description of the file.
const DIRECTIVE = /^(eslint|global|prettier-ignore|@ts-|istanbul|c8 |shellcheck |-\*-)/;

// The text of the comment the file opens with (after a shebang and 'use strict'), or ''. A
// comment that holds only tool directives, such as `/* eslint-disable */`, is skipped and the next
// one read.
function headerText(source) {
  const lines = source.split('\n');
  let i = 0;
  const skip = (re) => {
    while (i < lines.length && re.test(lines[i])) i++;
  };
  skip(/^\s*$/);
  skip(/^#!/);
  skip(/^\s*$|^\s*['"]use strict['"];?\s*$/);
  for (;;) {
    const text = [];
    let codeAfter = false;
    if (/^\s*\/\*/.test(lines[i] ?? '')) {
      // Up to the first `*/`: code after the comment is not part of it.
      for (const first = i; i < lines.length; i++) {
        const end = lines[i].indexOf('*/', i === first ? lines[i].indexOf('/*') + 2 : 0);
        const part = end < 0 ? lines[i] : lines[i].slice(0, end);
        text.push(part.replace(/^\s*(\/\*+|\*)?/, ''));
        if (end >= 0) {
          codeAfter = lines[i].slice(end + 2).trim() !== '';
          i++;
          break;
        }
      }
    } else {
      for (; i < lines.length && /^\s*\/\//.test(lines[i]); i++) {
        text.push(lines[i].replace(/^\s*\/\/+/, ''));
      }
    }
    const kept = text.map((l) => l.trim()).filter((l) => l && !DIRECTIVE.test(l));
    if (kept.length || !text.length || codeAfter) return kept.join(' ');
    skip(/^\s*$/);
  }
}

// The header of a Python or shell script: the `#` comment it opens with (after a shebang) or, in
// Python, its module docstring, or ''.
function hashHeaderText(source) {
  const lines = source.split('\n');
  let i = 0;
  while (i < lines.length && /^\s*$|^#!/.test(lines[i])) i++;
  const text = [];
  const doc = (lines[i] ?? '').match(/^\s*[rRuU]?("""|''')(.*)$/);
  if (doc) {
    // Up to the closing quotes.
    for (let rest = doc[2]; ; rest = lines[++i]) {
      const end = rest.indexOf(doc[1]);
      text.push(end < 0 ? rest : rest.slice(0, end));
      if (end >= 0 || i + 1 >= lines.length) break;
    }
  } else {
    for (; i < lines.length && /^\s*#/.test(lines[i]); i++)
      text.push(lines[i].replace(/^\s*#+/, ''));
  }
  return text
    .map((l) => l.trim())
    .filter((l) => l && !DIRECTIVE.test(l))
    .join(' ');
}

// At least four words: enough to say what the file is for, not just a directive or a title.
const hasHeader = (file) =>
  (/\.(py|sh)$/.test(file) ? hashHeaderText : headerText)(readFileSync(root + file, 'utf8'))
    .split(/\s+/)
    .filter(Boolean).length >= 4;

test('every module, test and harness script opens with a comment stating its role', () => {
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

test('a directive-only comment is skipped and the role comment after it is read (fixture)', () => {
  assert.equal(
    headerText('/* eslint-disable no-console */\n// Prints the run summary.\nconst x = 1;'),
    'Prints the run summary.',
  );
  assert.equal(
    headerText('// eslint-disable-next-line\n\n/* Reads the store. */\nconst x = 1;'),
    'Reads the store.',
  );
  assert.equal(headerText('/* eslint-disable */\nconst x = 1; // Not a header.'), '');
});

test('a Python or shell script header is its # comment or its module docstring (fixture)', () => {
  assert.equal(hashHeaderText('#!/bin/sh\n# Runs the bench.\nset -e'), 'Runs the bench.');
  assert.equal(
    hashHeaderText('#!/usr/bin/env python3\n"""Makes a GIF.\n\nUsage: x\n"""\nimport os'),
    'Makes a GIF. Usage: x',
  );
  assert.equal(hashHeaderText("'''One line.'''\nimport os"), 'One line.');
  assert.equal(hashHeaderText('import json\n# Not a header.'), '');
});
