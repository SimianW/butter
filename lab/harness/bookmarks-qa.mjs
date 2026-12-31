// Bookmarks fixture QA (#52). The real MV3 extension in its own Chromium over a synthetic
// ChatGPT chat: every chatgpt.com request is answered locally (the page, /backend-api/me and the
// conversation's messages, which Butter's own fetch hook reads), and the run fails if anything
// else is requested. No ChatGPT requests.
// The fixture draws ChatGPT's own "Ask ChatGPT" below a selection in an answer, so that Butter's
// selection pill (#77) shows its Bookmark cell.
//
// Run: npm ci && xvfb-run -a -s '-screen 0 1600x1000x24' node lab/harness/bookmarks-qa.mjs
// Faster: npm ci && JOBS=8 node lab/harness/bookmarks-qa.mjs
// JOBS=<n> runs the same scenarios n at a time (runner/parallel.mjs), each in its own browser on its
// own X display, so it needs Xvfb but no xvfb-run. Allow about 400 MB of memory per job.
// `--list` prints the scenarios with what each checks (bookmarks/scenarios.mjs holds them, in run
// order); ONLY=<name>[,<name>...] runs only those. Each scenario starts from its own declared
// start on a fresh page in the run's one browser, so a scenario alone runs as it does in a full run.
// The output is a FAIL line per failing check and one line per scenario; VERBOSE=1 prints every
// check. Every result goes to `<SHOTS>/<markup>/summary.json`.
//
// The run covers both answer markups, each in its own browser: MARKUP=old has the earlier wrapper,
// [data-message-author-role="assistant"][data-message-id]; MARKUP=live renders answers as live chats
// do (notes/runs/2026-11-08-bookmarks-live), with no role or message id on any message and the
// answer's ancestor carrying data-chatgpt-selection-message-id and -conversation-id. MARKUP=old or
// MARKUP=live runs only that one.
// SHOTS=<dir> sets the screenshot directory (default /tmp/butter-bookmarks-qa); each markup writes
// to its own subdirectory.
// The shortcut must be real keyboard input (chrome.commands ignores DevTools key events): with an X
// display the browser runs headed and xtest-keys.py presses the key, so run it under xvfb-run as
// above. Without a display the run asks the worker to relay the command instead and says so.
// Mockup comparisons, when given: BUTTER_BOOKMARKS_DOT_MOCKUP=<#69's 1-Mockup.html> (card, dot*),
// BUTTER_BOOKMARKS_EARLIER_MOCKUP=<#51's 2-Earlier-history-mockup.html>
// (earlier-shots), and BUTTER_BOOKMARKS_MOCKUP=<#51's 1-Mockup.html> (stale); see bookmarks/mockup.mjs.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBookmarks } from './bookmarks/harness.mjs';
import { scenarios } from './bookmarks/scenarios.mjs';
import { runScenarios, select } from './runner/index.mjs';
import { mergeSummaries, runTasks } from './runner/parallel.mjs';

const selected = select(scenarios);
const MARKUPS = ['old', 'live'];
const { MARKUP } = process.env;
const root = process.env.SHOTS || '/tmp/butter-bookmarks-qa';
const jobs = Number(process.env.JOBS || 1);
if (!Number.isInteger(jobs) || jobs < 1) {
  console.error('JOBS is a whole number from 1');
  process.exit(2);
}
if (jobs > 1 && (!MARKUP || MARKUPS.includes(MARKUP))) process.exit((await runParallel()) ? 0 : 1);
if (!MARKUP) {
  const failed = [];
  for (const markup of MARKUPS) {
    console.log(`== markup: ${markup}`);
    try {
      execFileSync(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], {
        stdio: 'inherit',
        env: { ...process.env, MARKUP: markup },
      });
    } catch {
      failed.push(markup);
    }
  }
  console.log(failed.length ? `FAIL markup: ${failed.join(', ')}` : `markups passed: ${MARKUPS.join(', ')}`);
  process.exit(failed.length ? 1 : 0);
}
if (!MARKUPS.includes(MARKUP)) {
  console.error(`MARKUP is one of ${MARKUPS.join(', ')}`);
  process.exit(2);
}
const shots = path.join(root, MARKUP);
await fs.mkdir(shots, { recursive: true });
const ok = await runScenarios({
  scenarios: selected,
  summary: process.env.SUMMARY || path.join(shots, 'summary.json'),
  setup: (defer) => launchBookmarks({ markup: MARKUP, shots, defer }),
});
if (!process.env.SUMMARY) console.log(`screenshots and summary.json in ${shots}`);
process.exit(ok ? 0 : 1);

// Each markup and scenario as a task of its own, then one summary.json per markup as a serial run
// leaves it.
async function runParallel() {
  const markups = MARKUP ? [MARKUP] : MARKUPS;
  const parts = path.join(root, 'parts');
  await fs.mkdir(parts, { recursive: true });
  const tasks = markups.flatMap((markup) =>
    selected.map(({ name, long }) => {
      const summary = path.join(parts, `${markup}-${name}.json`);
      return { name: `${markup} ${name}`, markup, long, summary, env: { MARKUP: markup, ONLY: name, SUMMARY: summary, SHOTS: root, JOBS: '1' } };
    }),
  );
  const done = await runTasks({ script: fileURLToPath(import.meta.url), tasks, jobs });
  let ok = true;
  for (const markup of markups) {
    const mine = done.filter((_, i) => tasks[i].markup === markup);
    const summary = mergeSummaries(mine);
    await fs.mkdir(path.join(root, markup), { recursive: true });
    await fs.writeFile(path.join(root, markup, 'summary.json'), JSON.stringify(summary, null, 2));
    const failed = mine.filter((d) => !d.ok).map((d) => d.name);
    const passed = !failed.length && summary.results.length > 0;
    ok &&= passed;
    const skips = summary.skipped.length ? `; skipped: ${summary.skipped.join(', ')}` : '';
    console.log(`${passed ? '' : 'FAIL '}markup ${markup}: ${summary.results.filter((r) => r.pass).length} of ${summary.results.length} checks passed${skips}${failed.length ? `; failed: ${failed.join(', ')}` : ''}`);
  }
  console.log(`screenshots and summary.json in ${root}/{${markups.join(',')}}`);
  return ok;
}
