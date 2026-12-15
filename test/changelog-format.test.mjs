// CHANGELOG.md keeps the shape the Changelog section of docs/releasing.md sets: a standing
// `## [Unreleased]` first, then one `## [<version>] - <YYYY-MM-DD>` per build, newest first; inside each, `###` headings only
// from the guide's category table plus `### Known issues`, in the table's order with Known issues
// last, none repeated or empty, and every entry a `- ` bullet. Replaces those shape rules in the
// guide's prose; the categories are read from the guide's table, so the guide stays the one list.
// Whether a bullet is something the user can notice stays a reviewer's call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const changelog = readFileSync(root + 'CHANGELOG.md', 'utf8');
const guide = readFileSync(root + 'docs/releasing.md', 'utf8');

// The first cells of the rows of the guide's table headed `Category`, in order.
function categoryTable(guide) {
  const cells = (line) =>
    line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
  const lines = guide.split('\n');
  const start = lines.findIndex((l) => /^\s*\|/.test(l) && cells(l)[0] === 'Category');
  if (start < 0) return [];
  const rows = [];
  for (const line of lines.slice(start + 2)) {
    if (!/^\s*\|/.test(line)) break;
    rows.push(cells(line)[0]);
  }
  return rows;
}

// The guide's category table rows, in order, then Known issues, which always goes last.
const CATEGORIES = [
  ...categoryTable(guide),
  ...(/`### Known issues`/.test(guide) ? ['Known issues'] : []),
];

const RELEASE = /^## \[(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)\] - (\d{4}-\d{2}-\d{2})$/;

// One { heading, line, sections: [{ name, line, bullets }], stray } per `## ` heading.
function releases(changelog) {
  const out = [];
  let section = null;
  let afterBullet = false;
  changelog.split('\n').forEach((text, i) => {
    const line = i + 1;
    if (text.startsWith('## ')) {
      out.push({ heading: text, line, sections: [], stray: [] });
      section = null;
      afterBullet = false;
    } else if (text.startsWith('### ')) {
      section = { name: text.slice(4), line, bullets: 0 };
      out.at(-1)?.sections.push(section);
      afterBullet = false;
    } else if (text.startsWith('- ') && section) {
      section.bullets++;
      afterBullet = true;
    } else if (out.length && text.trim() && !(afterBullet && /^ {2}\S/.test(text))) {
      out.at(-1).stray.push(line);
    }
  });
  return out;
}

// Semver precedence for the versions this changelog uses (x.y.z with an optional pre-release).
function compareVersions(a, b) {
  const [coreA, preA] = a.split('-');
  const [coreB, preB] = b.split('-');
  const nums = (v) => v.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (nums(coreA)[i] !== nums(coreB)[i]) return nums(coreA)[i] - nums(coreB)[i];
  }
  if (!preA || !preB) return (preA ? -1 : 0) + (preB ? 1 : 0);
  const pa = preA.split('.');
  const pb = preB.split('.');
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if (pa[i] === undefined) return -1;
    if (pb[i] === undefined) return 1;
    const [na, nb] = [Number(pa[i]), Number(pb[i])];
    const diff = Number.isNaN(na) || Number.isNaN(nb) ? pa[i].localeCompare(pb[i]) : na - nb;
    if (diff) return diff;
  }
  return 0;
}

test('the Changelog section of docs/releasing.md still lists its categories in a table', () => {
  assert.ok(
    CATEGORIES.includes('Added') && CATEGORIES.at(-1) === 'Known issues',
    `read ${CATEGORIES} from the Changelog section of docs/releasing.md; keep its "| Category |" table and the ` +
      '`### Known issues` rule, or update test/changelog-format.test.mjs to where they moved',
  );
});

test('CHANGELOG.md opens with # Changelog and a standing ## [Unreleased]', () => {
  const all = releases(changelog);
  assert.equal(changelog.split('\n')[0], '# Changelog', 'keep "# Changelog" as the first line');
  assert.equal(
    all[0]?.heading,
    '## [Unreleased]',
    'the first ## heading must be "## [Unreleased]": a version bump renames it and adds a new, ' +
      'empty one above',
  );
  const extra = all.slice(1).filter((r) => r.heading === '## [Unreleased]');
  assert.deepEqual(
    extra.map((r) => r.line),
    [],
    'keep exactly one ## [Unreleased] heading',
  );
});

test('every release heading is ## [<version>] - <date>, newest first', () => {
  const problems = [];
  let prev = null;
  for (const r of releases(changelog).slice(1)) {
    const m = r.heading.match(RELEASE);
    if (!m) {
      problems.push(`line ${r.line}: "${r.heading}" should read "## [<version>] - <YYYY-MM-DD>"`);
      continue;
    }
    const [, version, date] = m;
    if (prev && compareVersions(version, prev.version) >= 0) {
      problems.push(
        `line ${r.line}: ${version} is listed below ${prev.version}; newest goes first`,
      );
    }
    if (prev && date > prev.date) {
      problems.push(
        `line ${r.line}: ${version}'s date ${date} is after ${prev.version}'s ${prev.date}`,
      );
    }
    prev = { version, date };
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('each section uses only the guide categories, in order, once, and none empty', () => {
  const problems = [];
  for (const r of releases(changelog)) {
    let last = -1;
    const seen = new Set();
    for (const s of r.sections) {
      const at = CATEGORIES.indexOf(s.name);
      const where = `line ${s.line} (${r.heading})`;
      if (at < 0) {
        problems.push(
          `${where}: "### ${s.name}" is not a category; use one of ${CATEGORIES.join(', ')}`,
        );
        continue;
      }
      if (seen.has(s.name)) problems.push(`${where}: a second "### ${s.name}"; merge them`);
      else if (at < last) {
        problems.push(
          `${where}: "### ${s.name}" is out of order; the order is ${CATEGORIES.join(', ')}`,
        );
      }
      if (s.bullets === 0)
        problems.push(`${where}: "### ${s.name}" has no bullets; drop the heading`);
      seen.add(s.name);
      last = Math.max(last, at);
    }
    for (const line of r.stray) {
      problems.push(
        `line ${line} (${r.heading}): not a bullet (or its indented continuation) under a ### category`,
      );
    }
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('categories come from the trimmed cells of the Category table only (fixture)', () => {
  const fixture = [
    '| Rule | Why |',
    '| --- | --- |',
    '| Bullets | one per change |',
    '',
    '| Category   | Use for |',
    '| ---------- | ------- |',
    '| Added      | new     |',
    '| Fixed      | bugs    |',
  ].join('\n');
  assert.deepEqual(categoryTable(fixture), ['Added', 'Fixed']);
});

test('an indented line between a ### heading and its first bullet is stray (fixture)', () => {
  const fixture = ['## [Unreleased]', '### Added', '  orphan', '- a bullet', '  its continuation'];
  assert.deepEqual(releases(fixture.join('\n'))[0].stray, [3]);
});
