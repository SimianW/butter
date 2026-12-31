// Runs a fixture harness's scenarios side by side: each task is one scenario in a process of its
// own, with its own browser and, with `display`, its own X display (Xvfb), so that real key presses
// reach only the browser they are meant for. For harnesses whose scenarios need nothing from each
// other. Nothing here is for the live lab, whose browsers are shared.
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';

const STAGGER = 1000;

// Everything started here ends with this process, also when an error, a timeout or Ctrl+C stops it.
const running = new Set();
process.on('exit', () => running.forEach((child) => child.kill()));
function track(child) {
  if (!running.size) for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, stopAll);
  running.add(child);
  child.on('close', () => {
    running.delete(child);
    if (!running.size) for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.off(s, stopAll);
  });
  return child;
}
const stopAll = () => process.exit(130);

// Starts an Xvfb on the first free display from `:number` up and returns { DISPLAY, stop }. The number
// is always given: when Xvfb picks one itself it fails under WSL, whose /tmp/.X11-unix is read-only.
async function startDisplay(number, tries = 50) {
  const x = track(
    spawn('Xvfb', [`:${number}`, '-displayfd', '3', '-screen', '0', '1600x1000x24', '-nolisten', 'tcp'], {
      stdio: ['ignore', 'ignore', 'ignore', 'pipe'],
    }),
  );
  const ready = await new Promise((ok, no) => {
    x.on('error', (e) => no(new Error(`Xvfb did not start: ${e.message}`)));
    x.on('exit', () => ok(false)); // the display is taken
    x.stdio[3].on('data', (d) => String(d).includes('\n') && ok(true));
  });
  if (ready) return { DISPLAY: `:${number}`, stop: () => x.kill() };
  if (tries <= 1) throw new Error(`Xvfb found no free display up to :${number}`);
  return startDisplay(number + 1, tries - 1);
}

const runScript = (script, env) =>
  new Promise((done) => {
    const child = track(spawn(process.execPath, [script], { env, stdio: ['ignore', 'pipe', 'pipe'] }));
    let output = '';
    for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', (d) => (output += d));
    child.on('close', (code) => done({ code, output }));
  });

// Runs `script` once per task ({ name, env, summary, long }), `jobs` at a time, the `long` ones
// first so that none is left to run alone at the end. `summary` is the file the
// task's own run writes (runScenarios). Prints each task's output when it ends, and resolves to one
// { name, ok, summary } per task, in the order given. A task whose only scenario was skipped is ok,
// as it is in a serial run; one that wrote no summary is not.
export async function runTasks({ script, tasks, jobs, display = true, log = console.log }) {
  const done = new Array(tasks.length);
  const queue = tasks.map((_, i) => i).sort((a, b) => !!tasks[b].long - !!tasks[a].long);
  // Workers start `STAGGER` ms apart: a scenario measured while a dozen browsers launch can miss a
  // short-lived state (seen 2026-12-25).
  async function worker(_, k) {
    if (display) await new Promise((r) => setTimeout(r, k * STAGGER));
    if (!queue.length) return;
    const x = display ? await startDisplay(100 + k * 50) : null;
    try {
      while (queue.length) {
        const i = queue.shift(),
          { name, env, summary: file } = tasks[i];
        await fs.rm(file, { force: true });
        const { code, output } = await runScript(script, { ...process.env, ...env, ...(x && { DISPLAY: x.DISPLAY }) });
        const summary = await fs.readFile(file, 'utf8').then(JSON.parse).catch(() => null);
        const lists = Object.entries(summary ?? {}).filter(([k, v]) => k !== 'skipped' && Array.isArray(v));
        const onlySkipped = !!summary?.skipped.length && lists.every(([, v]) => !v.length);
        const ok = !!summary && (code === 0 || onlySkipped);
        if (!summary) log(`FAIL ${name}: exited with ${code} and no summary`);
        // A passing run's last line only counts its checks; the caller prints the total.
        const lines = output.trimEnd().split('\n');
        log((ok ? lines.slice(0, -1) : lines).map((l) => `[${name}] ${l}`).join('\n'));
        done[i] = { name, ok, summary };
      }
    } finally {
      x?.stop();
    }
  }
  await Promise.all(Array.from({ length: Math.min(jobs, tasks.length) }, worker));
  return done;
}

// One summary from several, in the shape runScenarios writes: every list joined, in task order. A
// task without a summary becomes a failing result.
export function mergeSummaries(done) {
  const merged = { results: [], skipped: [] };
  for (const { name, summary } of done)
    if (!summary) merged.results.push({ name: `${name} wrote no summary`, pass: false });
    else
      for (const [key, value] of Object.entries(summary))
        merged[key] = Array.isArray(value) ? [...(merged[key] ?? []), ...value] : value;
  return merged;
}
