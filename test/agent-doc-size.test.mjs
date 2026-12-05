// Agents read AGENTS.md at the start of most tasks, so it stays small.
// The cap only comes down: after the doc shrinks, lower its cap to the new size in the same PR.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const HOW_TO_SHRINK =
  'move a section that only some tasks need into docs/agents/<topic>.md and leave a one-line pointer to it';

test('AGENTS.md stays within 26 lines', () => {
  const limit = 26;
  const text = readFileSync(root + 'AGENTS.md', 'utf8');
  const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  assert.ok(
    lines <= limit,
    `AGENTS.md is ${lines} lines, over its ${limit}-line limit: ${HOW_TO_SHRINK}`,
  );
});
