// Builds one of the placeholder variants of issue #131 (lab/variants/placeholder/README.md): copies
// this checkout's extension/ to <out dir>/butter, applies the variant's patch and appends
// `+ph.<name>` to the manifest's version_name, so the build names itself in chrome://extensions.
//
// node lab/harness/placeholder-variants.mjs <leave|fixed|adaptive> <out dir> [--px <N>]
//   leave     today's build, no patch (+ph.leave)
//   fixed     fixed.patch: the never-rendered block placeholder 34px, or --px <N> (+ph.fixed<N>)
//   adaptive  adaptive.patch: the placeholder from the answer's rendered blocks (+ph.adaptive)
// The lab's Chromium is a snap: give an out dir under ~/snap/chromium/common/, never a hidden
// folder or /tmp. Prints `built <variant> <dir> <version_name>`. Exits 1 with a message when a
// patch does not apply or leaves a file it names unchanged (a variant is never silently the
// unpatched build), and 2 on a usage error. An existing <out dir>/butter is replaced only when an
// earlier run of this script built it, and only once the new build is whole: the variant is built
// beside it, in a folder of its own (<out dir>/butter.building-XXXXXX), and swapped in, so a
// rebuild that fails, also at the swap, leaves the earlier build, which lab evidence may have been
// measured on, as it was.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const PATCHES = path.join(root, 'lab/variants/placeholder');
export const VARIANTS = ['leave', 'fixed', 'adaptive'];
// The fixed patch's value as it writes it into the answer-block rule.
const FIXED = /contain-intrinsic-size: auto (\d+(?:\.\d+)?)px;/;

export class VariantError extends Error {}

// The fixed patch's own placeholder value (the + line it adds).
export function patchPx() {
  const m = fs.readFileSync(path.join(PATCHES, 'fixed.patch'), 'utf8').match(new RegExp(`^\\+\\s*${FIXED.source}`, 'm'));
  if (!m) throw new VariantError('fixed.patch: no `contain-intrinsic-size: auto <N>px;` line added');
  return Number(m[1]);
}

// Applies `patch` (git diff against extension/, paths a/extension/...) inside `dir`, the copy.
// GIT_CEILING_DIRECTORIES keeps git from taking a repository above `dir` as its own, where it
// would skip the paths outside the current folder instead of failing.
function apply(patch, dir) {
  const env = { ...process.env, GIT_CEILING_DIRECTORIES: path.dirname(dir) };
  const files = [...fs.readFileSync(patch, 'utf8').matchAll(/^\+\+\+ b\/extension\/(.+)$/gm)].map((m) => m[1]);
  if (!files.length) throw new VariantError(`${path.basename(patch)} names no file under extension/`);
  const before = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const args of [['apply', '--check', '-p2', patch], ['apply', '-p2', patch]])
    try {
      execFileSync('git', args, { cwd: dir, env, stdio: 'pipe' });
    } catch (e) {
      throw new VariantError(`${path.basename(patch)} does not apply to this checkout's extension/: ${String(e.stderr || e.message).trim()}`);
    }
  files.forEach((f, i) => {
    if (fs.readFileSync(path.join(dir, f), 'utf8') === before[i]) throw new VariantError(`${path.basename(patch)} left ${f} unchanged`);
  });
}

// Builds `name` into <outDir>/butter; returns { dir, versionName, px }.
export function buildVariant(name, outDir, { px, extension = path.join(root, 'extension') } = {}) {
  if (!VARIANTS.includes(name)) throw new VariantError(`unknown variant ${name} (${VARIANTS.join(', ')})`);
  if (px != null && name !== 'fixed') throw new VariantError('--px is for the fixed variant only');
  if (px != null && !(Number.isFinite(px) && px > 0)) throw new VariantError(`--px ${px} is not a positive number`);
  const dir = path.resolve(outDir, 'butter');
  if (fs.existsSync(dir)) {
    let built = false;
    try {
      built = /\+ph\./.test(JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).version_name);
    } catch {}
    if (!built) throw new VariantError(`${dir} exists and is not a build of this script: remove it or choose another out dir`);
  }
  fs.mkdirSync(path.dirname(dir), { recursive: true });
  const work = fs.mkdtempSync(`${dir}.building-`); // this run's own, beside the build it replaces
  try {
    fs.cpSync(extension, work, { recursive: true });
    let tag = name;
    if (name !== 'leave') apply(path.join(PATCHES, `${name}.patch`), work);
    if (name === 'fixed') {
      // The answer-block rule's line as the patch wrote it (the turn rule's `auto 1500px` stays).
      const css = path.join(work, 'stream/containment.css'), text = fs.readFileSync(css, 'utf8');
      const line = `contain-intrinsic-size: auto ${patchPx()}px;`, hits = text.split(line).length - 1;
      if (hits !== 1) throw new VariantError(`the fixed build's containment.css has ${hits} \`${line}\` lines, not 1`);
      px ??= patchPx();
      fs.writeFileSync(css, text.replace(line, `contain-intrinsic-size: auto ${px}px;`));
      tag = `fixed${px}`;
    }
    const mf = path.join(work, 'manifest.json'), m = JSON.parse(fs.readFileSync(mf, 'utf8'));
    m.version_name = `${m.version_name || m.version}+ph.${tag}`;
    fs.writeFileSync(mf, JSON.stringify(m, null, 2) + '\n');
    // The earlier build steps aside, and comes back if the new one cannot take its place.
    const old = fs.existsSync(dir) ? `${work}.old` : null;
    if (old) fs.renameSync(dir, old);
    try {
      fs.renameSync(work, dir);
    } catch (e) {
      if (old) fs.renameSync(old, dir);
      throw e;
    }
    if (old) fs.rmSync(old, { recursive: true, force: true });
    return { dir, versionName: m.version_name, px: name === 'fixed' ? px : null };
  } catch (e) {
    fs.rmSync(work, { recursive: true, force: true }); // never leave a half-built variant behind
    throw e;
  }
}

function main(argv) {
  const usage = 'usage: node lab/harness/placeholder-variants.mjs <leave|fixed|adaptive> <out dir> [--px <N>]';
  const i = argv.indexOf('--px');
  const px = i >= 0 ? Number(argv[i + 1]) : null;
  const rest = i >= 0 ? argv.filter((_, k) => k !== i && k !== i + 1) : argv;
  if (rest.length !== 2 || (i >= 0 && argv[i + 1] == null)) {
    console.error(usage);
    process.exit(2);
  }
  try {
    const b = buildVariant(rest[0], rest[1], { px });
    console.log(`built ${rest[0]} ${b.dir} ${b.versionName}`);
    if (/\/(\.[^/]+|tmp)(\/|$)/.test(b.dir) || !b.dir.includes('/snap/chromium/common/'))
      console.log('note: the lab\'s snap Chromium reads extensions only under ~/snap/chromium/common/ (no hidden folders, no /tmp)');
  } catch (e) {
    if (!(e instanceof VariantError)) throw e;
    console.error(`placeholder-variants: ${e.message}`);
    process.exit(e.message.startsWith('unknown') || e.message.startsWith('--px') ? 2 : 1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main(process.argv.slice(2));
