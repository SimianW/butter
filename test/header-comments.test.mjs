// Every JavaScript module under extension/ and every test file under test/ (helpers included,
// fixtures not) opens with a comment that states its role. Replaces the AGENTS.md "Dev docs" rule
// "put each module's and test's role in its header comment" for the files' presence of one; whether
// the comment is accurate stays a reviewer's call.
// The files that lacked one when this check was added are listed in LACKING, a ratchet: a new file
// must have a header, and a listed file that gains one must leave the list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// Lacked a header comment on 2026-12-04. Only remove entries.
const LACKING = new Set([
  'extension/popup/popup.js',
  'test/bookmark-anchor.test.js',
  'test/bookmark-card.test.js',
  'test/bookmark-model.test.js',
  'test/bookmark-store.test.js',
  'test/bookmark-wash.test.js',
  'test/branch-logic.test.js',
  'test/dev-recorder.test.js',
  'test/fallback-text.test.js',
  'test/helpers/layout-fixture.cjs',
  'test/history-pagination.test.mjs',
  'test/history-thumb-hold.test.mjs',
  'test/layout-check.test.js',
  'test/layout-consent.test.js',
  'test/layout-fingerprint.test.js',
  'test/layout-storage.test.js',
  'test/layout-store.test.js',
  'test/manifest-locales.test.mjs',
  'test/popup-assets.test.mjs',
  'test/popup-drip.test.mjs',
  'test/popup-model.test.mjs',
  'test/popup-startup.test.cjs',
  'test/press-decision.test.js',
  'test/review-r2.test.js',
  'test/seek-fallback.test.js',
  'test/seek-landing.test.js',
  'test/seek-settings.test.mjs',
  'test/seek-ui.test.mjs',
  'test/seek-write.test.mjs',
  'test/single-turn-unseen.test.js',
  'test/status-session.test.mjs',
  'test/status.test.mjs',
]);

// Tracked files plus untracked ones that are not ignored, so a new file is checked before it is
// committed.
const FILES = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z', 'extension', 'test'],
  { cwd: root, encoding: 'utf8' },
)
  .split('\0')
  .filter((f) => /\.(js|mjs|cjs)$/.test(f) && !f.startsWith('test/fixtures/'));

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
    for (; i < lines.length; i++) {
      text.push(lines[i].replace(/^\s*(\/\*+|\*\/|\*)?/, '').replace(/\*\/\s*$/, ''));
      if (lines[i].includes('*/')) break;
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
  assert.ok(FILES.length > 100, `only ${FILES.length} files found; is git available?`);
  const missing = FILES.filter((f) => !LACKING.has(f) && !hasHeader(f));
  assert.deepEqual(
    missing,
    [],
    'start each of these files with a comment that says what it is for (what it does, where it ' +
      `runs or which seam it tests), as the other files do:\n${missing.join('\n')}`,
  );
});

test('LACKING lists only files that still lack a header comment', () => {
  const stale = [...LACKING].filter((f) => !FILES.includes(f) || hasHeader(f));
  assert.deepEqual(
    stale,
    [],
    `remove these from LACKING in test/header-comments.test.mjs (they have a header now, or are ` +
      `gone):\n${stale.join('\n')}`,
  );
});
