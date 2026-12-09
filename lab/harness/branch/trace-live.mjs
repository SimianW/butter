// Usage: node lab/harness/branch/trace-live.mjs <disposable unpacked extension copy>
// Adds a probe before branch/content.js in that copy. The two builds use the same probe.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

function install() {
  const run = globalThis.ButterBranchRun;
  const start = run.start;
  run.start = (options) => {
    const { page, clock, job, onState } = options;
    const logic = globalThis.ButterBranch;
    const expected = logic.formatMessage(job.quote, job.question);
    let state = null;

    const emit = (event) =>
      document.dispatchEvent(
        new CustomEvent('butter-lab-branch', { detail: JSON.stringify(event) }),
      );
    const summarize = (name, result) => {
      if (name === 'identity')
        return result === job.original
          ? 'original'
          : logic.isBranch(result, job.original)
            ? 'branch'
            : 'unknown';
      if (name === 'composerText')
        return result === null
          ? 'missing'
          : !result
            ? 'empty'
            : logic.sameDraft(result, expected)
              ? 'matches-job'
              : 'different';
      if (name === 'reachTarget' || name === 'reachProgress') return result;
      return typeof result === 'undefined' ? null : !!result;
    };
    // The real adapter methods are synchronous. Return the same values and propagate exceptions.
    const timedPage = Object.fromEntries(
      Object.entries(page).map(([name, call]) => [
        name,
        (...args) => {
          const at = Date.now();
          const began = performance.now();
          try {
            const result = call.apply(page, args);
            emit({
              type: 'call',
              state,
              name,
              at,
              durationMs: performance.now() - began,
              result: summarize(name, result),
            });
            return result;
          } catch (error) {
            emit({
              type: 'call',
              state,
              name,
              at,
              durationMs: performance.now() - began,
              threw: true,
            });
            throw error;
          }
        },
      ]),
    );
    return start({
      ...options,
      page: timedPage,
      clock: {
        now: () => clock.now(),
        sleep(ms) {
          const at = Date.now();
          const began = performance.now();
          // Return the original promise, so the run adds no extra async boundary.
          const pending = clock.sleep(ms);
          const log = (rejected) =>
            emit({
              type: 'sleep',
              state,
              at,
              durationMs: performance.now() - began,
              requestedMs: ms,
              rejected,
            });
          pending.then(
            () => log(false),
            () => log(true),
          );
          return pending;
        },
      },
      onState(next, info) {
        state = next;
        emit({ type: 'state', state, at: Date.now(), cause: info.cause ?? null });
        onState(next, info);
      },
    });
  };
}

const dir = process.argv[2];
assert.ok(dir, 'Pass the path to a disposable extension copy.');
const manifestPath = path.join(dir, 'manifest.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const { js } = manifest.content_scripts.find((script) => script.js?.includes('branch/content.js'));
const probe = 'branch/lab-timing.js';
assert.ok(!js.includes(probe), 'The extension already has the timing probe.');
js.splice(js.indexOf('branch/content.js'), 0, probe);
await fs.writeFile(path.join(dir, probe), `(${install.toString()})();\n`, { flag: 'wx' });
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('Added Ask in branch timing probe to the extension copy.');
