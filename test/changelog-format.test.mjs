// CHANGELOG.md keeps the Keep a Changelog shape: a standing `## [Unreleased]` first, then one
// `## [<version>] - <YYYY-MM-DD>` per build, newest first; inside each, `###` headings only from
// CATEGORIES, in its order with Known issues last, none repeated or empty, and every entry a `- `
// bullet. Whether a bullet is something the user can notice stays a reviewer's call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const changelog = readFileSync(root + 'CHANGELOG.md', 'utf8');

// The `###` categories, in this order; a problem the build ships with goes last, under Known issues.
const CATEGORIES = [
  'Added',
  'Changed',
  'Fixed',
  'Removed',
  'Deprecated',
  'Security',
  'Performance',
  'Known issues',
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

test('each section uses only the categories, in order, once, and none empty', () => {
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

test('an indented line between a ### heading and its first bullet is stray (fixture)', () => {
  const fixture = ['## [Unreleased]', '### Added', '  orphan', '- a bullet', '  its continuation'];
  assert.deepEqual(releases(fixture.join('\n'))[0].stray, [3]);
});
