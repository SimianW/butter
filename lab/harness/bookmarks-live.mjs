// Bookmarks on live ChatGPT (#57 / #51, seam 3), in the live lab. Existing live
// fixture only: never fill a composer or send a prompt. The live lab library owns locking,
// restoration and the send guard; the extension is copied byte-for-byte to a unique, visible
// unpacked install (snap cannot read hidden worktrees), then removed. See bookmarks-live/lab.mjs.
//
// Run: EXT=<this checkout>/extension [LAB_ID=2] node lab/harness/bookmarks-live.mjs
// It takes the lab lock itself, on lab LAB_ID or the first free lab with the fixture (LAB_ID unset),
// waiting up to 60 s, and releases it after. In a sequence under one outer lock (lab/README.md),
// LAB_OWNER=<owner> LAB_ID="$LAB" borrows that lock instead and leaves releasing it to its holder;
// that outer lock must hold the perf lock too (`lab-lock acquire --perf`). The lab
// is restored after the run either way, since the run restarts its browser with a copy of Butter.
// Scenarios (bookmarks-live/scenarios.mjs) on the shared runner, with the perf lock,
// LAB_FIXTURE=math12 and the Bookmark command bound to Alt+Shift+M in the lab profile (restored
// after): a paragraph and a selection bookmarked, jumps from a question's card and into unloaded
// earlier history, live resolution after reload, delete, and a list item.
// `--list` prints them; ONLY=<name>[,<name>...] runs only those. Live scenarios can't reset or seed: each runs on what the
// ones before it left, declares what it needs, and is skipped with the reason when that is missing
// (`ONLY` with a later scenario alone gives that skip). The output is a FAIL line per failing check,
// one line per scenario and the cleanup's line; VERBOSE=1 prints every check and the INFO
// measurements. OUT=<dir> (default lab/harness/results/<today>-bookmarks-live), LAB_FIXTURE, LAB_ROOT,
// LAB_ID, LAB_OWNER and TESTED_HEAD (the commit of a copy run on the lab host without its
// .git) are optional.
//
// Output is an allowlist of numbers/booleans and public code labels in `<OUT>/summary.json`. No
// text, IDs, URLs, shots, raw CDP coverage, exception messages or account settings are saved in
// the report or printed; a throw's stack goes to /tmp/butter-bookmarks-live-error.txt (mode 0600).
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { liveLauncher, runLive } from './bookmarks-live/harness.mjs';
import { createRecord } from './bookmarks-live/record.mjs';
import { scenarios } from './bookmarks-live/scenarios.mjs';
import { select } from './runner/index.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const selected = select(scenarios);

// The lab library, only once a run starts: --list and an unknown ONLY work without the lab.
const L = await import(pathToFileURL(path.join(os.homedir(), '.local/share/chatgpt-lab/lib/lab.mjs')).href);
const record = createRecord({
  out: process.env.OUT || path.join(repo, `lab/harness/results/${new Date().toISOString().slice(0, 10)}-bookmarks-live`),
  testedHead: process.env.TESTED_HEAD || execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim(),
});
const ok = await runLive({
  scenarios: selected,
  record,
  launch: liveLauncher({
    L,
    source: path.resolve(process.env.EXT || path.join(repo, 'extension')),
    fixture: process.env.LAB_FIXTURE || 'math12',
    record,
    labId: process.env.LAB_ID,
    owner: process.env.LAB_OWNER,
  }),
});
process.exit(ok && !record.cleanupFailed ? 0 : 1);
