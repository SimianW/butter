// Every pointer in the agent text resolves: each relative Markdown link (and its #anchor, for a
// Markdown target), each backticked repo-relative path, and each GLOSSARY `_Where_` path names a
// file or folder that exists in the checkout. A backticked token counts as a path by its shape, not
// by whether it exists: a bare file name with a known extension, or a path under a known root
// folder (ROOT_FOLDERS), so a rename or deletion cannot turn its pointers into unchecked prose. Replaces the prose rule that docs keep their pointers
// current: a renamed or deleted file now fails here instead of leaving a dead pointer.
// Agent text is the instruction set agents read (AGENT_TEXT below); records such as run reports,
// CHANGELOG.md and README files are not checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const AGENT_TEXT = [
  'AGENTS.md',
  'CLAUDE.md',
  'CODING_STANDARDS.md',
  'GLOSSARY.md',
  ...readdirSync(join(root, 'docs/agents'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => `docs/agents/${f}`),
  'docs/bugfix.md',
  'docs/development.md',
  'docs/history-rail.md',
  'docs/how-it-works.md',
  'docs/install.md',
  'docs/layout-storage-data.md',
  'docs/layout-storage-design.md',
  'docs/runtime-api.md',
  'design/palette.md',
  'lab/README.md',
  'notes/runs/README.md',
  'notes/diagnostics/README.md',
  'notes/review.md',
];

// Paths that may be named although they do not exist. Keep it short; each entry says why.
const ALLOWED_MISSING = new Set([
  // The domain-modeling skill creates the ADR folder with the first ADR (docs/agents/domain.md).
  'docs/adr',
  // Gitignored on purpose: ChatGPT bundle notes kept only in the main checkout.
  'notes/bundle-hooks.md',
]);

// Tracked files plus untracked ones that are not ignored: what a fresh checkout (CI) has, plus
// work in progress, less tracked files deleted from the working tree. A gitignored path (lab
// output, mockups/) is not something a doc can point to.
const FILES = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
  { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
)
  .split('\0')
  .filter((f) => f && existsSync(join(root, f)));
const ENTRIES = new Set(FILES);
for (const file of FILES) {
  for (let d = dirname(file); d !== '.'; d = dirname(d)) ENTRIES.add(d);
}
// Base names for a bare file name, such as `rail.js`. Run reports under notes/runs/ keep copies of
// old scripts, so a copy there never stands in for a file a doc points to.
const BASENAMES = new Set(
  FILES.filter((f) => !f.startsWith('notes/runs/')).map((f) => basename(f)),
);
// Docs whose bare file names all live in one folder: lab/README.md names harness scripts.
const BARE_NAME_HOME = { 'lab/README.md': 'lab/harness' };
// The repo's root folders, listed by hand so that a token under one is a path even after the folder
// is renamed or deleted (a test below keeps every current folder listed); any other existing
// top-level entry counts too.
const ROOT_FOLDERS = [
  '.github',
  '.husky',
  'design',
  'docs',
  'extension',
  'lab',
  'notes',
  'report',
  'results',
  'scripts',
  'test',
];
const TOP_LEVEL = new Set([...ROOT_FOLDERS, ...[...ENTRIES].map((p) => p.split('/')[0])]);
// A bare name with one of these extensions is a file name, such as `CHANGELOG.md`.
const FILE_NAME = /^[\w.-]+\.(md|mjs|cjs|js|json|css|html|py|sh|ya?ml|txt)$/;

const allowedUsed = new Set();
function exists(path) {
  const clean = normalize(path).replace(/\/+$/, '');
  if (clean === '.' || ENTRIES.has(clean)) return true;
  if (ALLOWED_MISSING.has(clean)) allowedUsed.add(clean);
  return ALLOWED_MISSING.has(clean);
}

// The doc's text with fenced code blocks blanked, so line numbers stay right.
function proseLines(text) {
  let fence = null;
  return text.split('\n').map((line) => {
    const open = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length) fence = null;
      return '';
    }
    if (open) {
      fence = open[1];
      return '';
    }
    return line;
  });
}

// GitHub's heading anchors for a Markdown file, plus explicit <a id|name="…"> anchors.
const anchorCache = new Map();
function anchorsOf(file) {
  if (anchorCache.has(file)) return anchorCache.get(file);
  const anchors = new Set();
  const seen = new Map();
  for (const line of proseLines(readFileSync(join(root, file), 'utf8'))) {
    for (const m of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) anchors.add(m[1]);
    const h = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
    if (!h) continue;
    const base = h[1]
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    anchors.add(n ? `${base}-${n}` : base);
  }
  anchorCache.set(file, anchors);
  return anchors;
}

const PLACEHOLDER = /[*<>{}$|]/;

function checkLink(file, target, problems, where) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('/') || target.startsWith('~')) {
    return;
  }
  if (PLACEHOLDER.test(target)) return;
  const [rawPath, anchor] = target.split('#');
  const path = decodeURIComponent(rawPath);
  const resolved = path ? normalize(join(dirname(file), path)) : file;
  if (path && !exists(resolved)) {
    problems.push(`${where}: link to ${target} - ${resolved} does not exist`);
    return;
  }
  if (anchor && resolved.endsWith('.md') && !anchorsOf(resolved).has(anchor)) {
    problems.push(
      `${where}: link to ${target} - ${resolved} has no heading with anchor #${anchor}`,
    );
  }
}

// A backticked token is read as a path only when it looks like one: no spaces or placeholders, and
// either its first segment is a root folder or top-level entry of the repo (or of the doc's own
// folder), or it is a bare file name. So `npm test` and `origin/main` are prose, `docs/bugfix.md`,
// `test/fixtures/` and `CHANGELOG.md` are paths. A bare file name may also name a file deeper in
// the repo by its base name, such as `rail.js`, or in its doc's BARE_NAME_HOME folder.
function pathOfCode(code) {
  let token = code.trim();
  if (!token || /\s/.test(token) || PLACEHOLDER.test(token) || /[=(),;'"]/.test(token)) {
    return null;
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(token) || /^[~/]/.test(token)) return null;
  token = token.replace(/(:\d+([-,]\d+)*)+$/, '').replace(/#.*$/, '');
  // ChatGPT's hashed bundle chunks, such as `77693.a20de07237.js`, are its files, not the repo's.
  if (/^\d+\.[0-9a-f]{10}\.js$/.test(token)) return null;
  return token || null;
}

function checkCode(file, code, problems, where) {
  const path = pathOfCode(code);
  if (!path) return;
  const first = path.split('/')[0];
  const dir = dirname(file);
  const local = dir !== '.' && ENTRIES.has(join(dir, first));
  const fileName = FILE_NAME.test(path);
  if (!TOP_LEVEL.has(first) && !local && !fileName) return;
  if (exists(path) || (local && exists(join(dir, path)))) return;
  const home = BARE_NAME_HOME[file];
  if (fileName && (home ? exists(join(home, path)) : BASENAMES.has(path))) return;
  problems.push(`${where}: \`${code}\` names ${path}, which does not exist`);
}

// GLOSSARY `_Where_` paths are relative to extension/, or to the folder a section names in a line
// such as "These `_Where_` paths are relative to `lab/harness/`." A path that begins with a
// top-level folder (`docs/`, `test/`, `lab/`) is relative to the repo root. Tokens without a slash or
// a file extension are symbol names, such as `experimental`.
const WHERE_BASE = /^These `_Where_` paths are relative to `([^`]+)`/;

function checkWhere(code, base, problems, where) {
  const path = pathOfCode(code);
  if (!path || !/\/|\.\w+$/.test(path)) return;
  const fromBase = join(base, path);
  const first = path.split('/')[0];
  if (exists(fromBase) || (path.includes('/') && TOP_LEVEL.has(first) && exists(path))) return;
  problems.push(`${where}: _Where_ path \`${code}\` resolves to ${fromBase}, which does not exist`);
}

// The dead pointers in `file`, read from disk unless the fixture tests pass its `text`.
function problemsIn(file, text = readFileSync(join(root, file), 'utf8')) {
  const problems = [];
  let whereBase = 'extension';
  let inWhere = false;
  proseLines(text).forEach((line, i) => {
    if (/^## /.test(line)) whereBase = 'extension';
    whereBase = line.match(WHERE_BASE)?.[1] ?? whereBase;
    const where = `${file}:${i + 1}`;
    const codeSpans = [...line.matchAll(/(`+)(.+?)\1/g)];
    let prose = line;
    for (const m of codeSpans) prose = prose.replace(m[0], ' '.repeat(m[0].length));
    for (const m of prose.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      checkLink(file, m[1], problems, where);
    }
    for (const m of prose.matchAll(/^\[[^\]]+\]:\s+<?(\S+?)>?(\s|$)/g)) {
      checkLink(file, m[1], problems, where);
    }
    // A `_Where_` paragraph runs from its `_Where_:` line to the next blank line.
    inWhere = file === 'GLOSSARY.md' && (/^_Where_:/.test(line) || (inWhere && line.trim() !== ''));
    for (const m of codeSpans) {
      if (inWhere) checkWhere(m[2], whereBase, problems, where);
      else checkCode(file, m[2], problems, where);
    }
  });
  return problems;
}

test('every agent-text file named in this check exists', () => {
  const missing = AGENT_TEXT.filter((f) => !exists(f));
  assert.deepEqual(
    missing,
    [],
    `remove the deleted files from AGENT_TEXT in test/agent-text-paths.test.mjs: ${missing}`,
  );
});

for (const file of AGENT_TEXT.filter((f) => exists(f))) {
  test(`${file}: links and backticked paths resolve`, () => {
    const problems = problemsIn(file);
    assert.deepEqual(
      problems,
      [],
      `${problems.length} dead pointer(s) in ${file}. Point each at the file or heading that now ` +
        'holds what it names, or delete the pointer if nothing does:\n' +
        problems.join('\n'),
    );
  });
}

test('every ALLOWED_MISSING entry is still named in the agent text and still missing', () => {
  const stale = [...ALLOWED_MISSING].filter((p) => !allowedUsed.has(p) || ENTRIES.has(p));
  assert.deepEqual(
    stale,
    [],
    `remove these entries from ALLOWED_MISSING in test/agent-text-paths.test.mjs: ${stale}`,
  );
});

test('ROOT_FOLDERS lists every top-level folder, so pointers into one stay checked', () => {
  const folders = [...new Set(FILES.filter((f) => f.includes('/')).map((f) => f.split('/')[0]))];
  const unlisted = folders.filter((d) => !ROOT_FOLDERS.includes(d)).sort();
  assert.deepEqual(
    unlisted,
    [],
    `add these folders to ROOT_FOLDERS in test/agent-text-paths.test.mjs (keep a deleted one ` +
      `listed): ${unlisted}`,
  );
});

test('a bare file name is not satisfied by a historical copy under notes/runs/ (fixture)', () => {
  // before-gif.py exists only in notes/runs/2026-11-24-rail-jump-before/adhoc/.
  assert.equal(problemsIn('docs/agents/fixture.md', 'Run `before-gif.py`.').length, 1);
  assert.deepEqual(problemsIn('docs/agents/fixture.md', 'See `rail.js`.'), []);
});

test('a bare file name in lab/README.md names a script in lab/harness/ (fixture)', () => {
  assert.deepEqual(problemsIn('lab/README.md', '- `bench.mjs`: notes.'), []);
  // rail.js exists, but in extension/rail/, not lab/harness/.
  assert.equal(problemsIn('lab/README.md', '- `rail.js`: notes.').length, 1);
  assert.equal(problemsIn('lab/README.md', '- `before-gif.py`: notes.').length, 1);
});
