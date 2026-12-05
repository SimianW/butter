// AGENTS.md keeps its `## Agent skills` heading. The setup-matt-pocock-skills, simianize and
// ask-simian skills find the repo's skill configs (issue tracker, triage labels, domain docs) under
// that exact heading, and setup adds a second block when it is missing; a prune removed it once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

test('AGENTS.md keeps its "## Agent skills" heading', () => {
  const headings = readFileSync(root + 'AGENTS.md', 'utf8')
    .split('\n')
    .filter((l) => /^#{1,6} /.test(l));
  assert.ok(
    headings.includes('## Agent skills'),
    'AGENTS.md has no "## Agent skills" heading. Put it back, spelled exactly so, over the ' +
      'pointers to the skill configs in docs/agents/: the setup-matt-pocock-skills, ' +
      'simianize and ask-simian skills look for that heading, and setup writes a duplicate ' +
      `block when it is missing. Headings now: ${headings.join(' | ')}`,
  );
});
