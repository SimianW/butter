// Placeholder simulator (issue #131), offline, pure Node: predicts, per surveyed answer and per
// placeholder rule, how tall a finished answer would be right after a stream with Butter, against
// its real height, from block-heights-live.mjs's surveys.
//
// node lab/harness/placeholder-sim.mjs <survey.json> [<survey2.json> ...] [RENDERED_PX=<px>]
//   [MIN_SAMPLE=<n>] [OUT=<json>]      (the KEY=value settings may also come from the environment)
//
// Model: an answer block whose real top (running sum of real heights and margins, adjacent margins
// collapsed) is within RENDERED_PX (2700) of the answer's start rendered while streaming and has its
// real height; every later answer block is held and has the rule's placeholder as its height; wide
// blocks keep their height; margins do not change. Only answers with held blocks count.
// Rules: `fixed N` (N = 24, 24.5, ..., 120; 120 is today's), `adaptive` (the mean of the answer's
// rendered blocks as the adaptive variant rounds it, clamped to 24..240, falling back to 120 when
// fewer than MIN_SAMPLE (8) rendered; `adaptive fb N` falls back to the best fixed N instead) and
// `oracle` (the held blocks' own mean: the best any one number can do).
// Output: `REPORT answer ...` per answer (blocks, rendered, held, real and predicted heights),
// `REPORT rule ...` per shown rule (predicted/real ratio: median, p10, p90, min, max, share within
// ±15% and ±30%, and the mean |real - placeholder| over held blocks), `REPORT best-fixed ...`, the
// same per fixture, the collision table (share of blocks whose real height equals a candidate within
// 0.02 px) and the 10 most common heights. The JSON (OUT, default next to the first survey as
// <name>.sim-<RENDERED_PX>.json) has every rule. Judges nothing; exit 2 on a bad argument or file.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Two adjoining vertical margins collapse as CSS does: the largest positive plus the most negative.
const collapse = (a, b) => Math.max(0, a, b) + Math.min(0, a, b);

// Each block's top (border box) from the answer's start: running sum of real heights and collapsed
// margins; the first block's top margin counts from the start.
export function blockTops(blocks) {
  const tops = [];
  let y = 0;
  blocks.forEach((x, i) => {
    y += i ? blocks[i - 1].h + collapse(blocks[i - 1].mb, x.mt) : x.mt;
    tops.push(y);
  });
  return tops;
}

// Indices of the answer blocks that render while streaming (top within renderedPx of the start)
// and of those held (every later one). Wide blocks are neither: Butter never skips them.
export function splitRendered(blocks, renderedPx) {
  const tops = blockTops(blocks), rendered = [], held = [];
  blocks.forEach((x, i) => {
    if (!x.wide) (tops[i] < renderedPx ? rendered : held).push(i);
  });
  return { rendered, held };
}

const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// The adaptive rule's placeholder from the rendered blocks' heights, as the adaptive variant
// computes it (lab/variants/placeholder/adaptive.patch): their mean to one decimal, moved off an
// integer by 0.5 (no real block lands on it then), clamped to lo..hi; `fallback` when fewer than
// `minSample` blocks rendered.
export function adaptivePlaceholder(heights, { minSample = 8, fallback = 120, lo = 24, hi = 240 } = {}) {
  if (heights.length < minSample) return fallback;
  let px = Math.round(mean(heights) * 10) / 10;
  if (Number.isInteger(px)) px += 0.5;
  return clamp(px, lo, hi);
}

// One rule's placeholder for an answer. rule: { kind: 'fixed', px } | { kind: 'adaptive',
// fallback, minSample } | { kind: 'oracle' } (the held blocks' own mean: the best one number does).
function placeholderFor(rule, renderedHeights, heldHeights) {
  if (rule.kind === 'fixed') return rule.px;
  if (rule.kind === 'oracle') return mean(heldHeights);
  return adaptivePlaceholder(renderedHeights, rule);
}

// The finished answer's height right after a stream under `rule`: its real (surveyed) height with
// each held block's real height swapped for the placeholder; margins do not change. null when no
// block is held. blockError: the mean |real - placeholder| over its held blocks.
export function predict(answer, rule, renderedPx) {
  const { rendered, held } = splitRendered(answer.blocks, renderedPx);
  if (!held.length) return null;
  const hs = (ix) => ix.map((i) => answer.blocks[i].h);
  const heldH = hs(held), placeholder = placeholderFor(rule, hs(rendered), heldH);
  const predicted = answer.height + held.length * placeholder - heldH.reduce((s, h) => s + h, 0);
  return {
    rendered: rendered.length,
    held: held.length,
    placeholder,
    predicted,
    ratio: predicted / answer.height,
    blockError: mean(heldH.map((h) => Math.abs(h - placeholder))),
  };
}

// The q-quantile of xs (0..1), interpolating linearly between the sorted values.
export function quantile(xs, q) {
  const s = [...xs].sort((a, b) => a - b), pos = (s.length - 1) * q, i = Math.floor(pos);
  return i + 1 < s.length ? s[i] + (pos - i) * (s[i + 1] - s[i]) : s[i];
}

// Predicted/real ratios over answers: median, p10, p90, min, max, and the shares within ±15%/±30%.
export function ratioStats(ratios) {
  if (!ratios.length) return { n: 0 };
  const share = (d) => ratios.filter((r) => Math.abs(r - 1) <= d + 1e-12).length / ratios.length;
  return {
    n: ratios.length,
    median: quantile(ratios, 0.5),
    p10: quantile(ratios, 0.1),
    p90: quantile(ratios, 0.9),
    min: Math.min(...ratios),
    max: Math.max(...ratios),
    within15: share(0.15),
    within30: share(0.3),
  };
}

// The fixed rule's candidates: every integer and half-integer from 24 to 120 (120 is today's).
export const fixedCandidates = () => Array.from({ length: 193 }, (_, i) => 24 + i / 2);

// The ratios a rule gives over the answers that have held blocks.
export const ratiosFor = (answers, rule, renderedPx) =>
  answers.map((a) => predict(a, rule, renderedPx)).filter(Boolean).map((p) => p.ratio);

// The fixed candidate with the smallest median |log(predicted/real)| (the first on a tie).
export function bestFixed(answers, candidates, renderedPx) {
  let best = null;
  for (const px of candidates) {
    const rs = ratiosFor(answers, { kind: 'fixed', px }, renderedPx);
    if (!rs.length) return null;
    const m = quantile(rs.map((r) => Math.abs(Math.log(r))), 0.5);
    if (!best || m < best.medianAbsLog) best = { px, medianAbsLog: m };
  }
  return best;
}

// For each candidate, the share of blocks whose real height equals it within `tol` px: such a block
// keeps its placeholder height when it renders, so the veil's height watch gets no report for it.
export const collisionTable = (heights, candidates, tol = 0.02) =>
  candidates.map((px) => ({
    px,
    share: heights.filter((h) => Math.abs(h - px) <= tol + 1e-9).length / heights.length,
  }));

// The k most common real heights, rounded to 0.01 px, with their count and share.
export function commonHeights(heights, k = 10) {
  const counts = new Map();
  for (const h of heights) {
    const key = Math.round(h * 100) / 100;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, k)
    .map(([h, count]) => ({ h, count, share: count / heights.length }));
}

// Every answer root of the surveys (block-heights-live.mjs's JSON), grouped by fixture; a survey at
// another column width (WIDTH=) is its own group, `<fixture>@<width>`.
export function answersFrom(surveys) {
  const out = [];
  for (const s of surveys)
    for (const [name, fx] of Object.entries(s.fixtures))
      for (const t of fx.turns)
        t.roots.forEach((r, root) =>
          out.push({ fixture: s.width ? `${name}@${s.width}` : name, ordinal: t.ordinal, root, ...r }),
        );
  return out;
}

// The rules simulated, by name: fixed N for every candidate, adaptive (falling back to 120, and to
// `fallback` when given), and oracle.
function rulesFor({ minSample, fallback }) {
  const rules = Object.fromEntries(fixedCandidates().map((px) => [`fixed ${px}`, { kind: 'fixed', px }]));
  rules.adaptive = { kind: 'adaptive', fallback: 120, minSample };
  if (fallback != null && fallback !== 120)
    rules[`adaptive fb ${fallback}`] = { kind: 'adaptive', fallback, minSample };
  rules.oracle = { kind: 'oracle' };
  return rules;
}

// The whole simulation. Per answer with held blocks: its blocks, rendered and held counts, real
// height and each rule's prediction. Per rule: the ratios, their statistics and the pooled per-block
// error. The best fixed value, the same split by fixture, the collision table and common heights.
export function simulate(surveys, { renderedPx = 2700, minSample = 8 } = {}) {
  const all = answersFrom(surveys), candidates = fixedCandidates();
  const best = bestFixed(all, candidates, renderedPx);
  const rules = rulesFor({ minSample, fallback: best?.px });
  const answers = [], perRule = {};
  for (const name of Object.keys(rules)) perRule[name] = { ratios: [], err: 0, held: 0 };
  for (const a of all) {
    const preds = Object.entries(rules).map(([name, rule]) => [name, predict(a, rule, renderedPx)]);
    if (!preds[0][1]) continue;
    for (const [name, p] of preds) {
      perRule[name].ratios.push(p.ratio);
      perRule[name].err += p.blockError * p.held;
      perRule[name].held += p.held;
    }
    const { rendered, held } = preds[0][1];
    answers.push({
      fixture: a.fixture,
      ordinal: a.ordinal,
      root: a.root,
      blocks: a.blocks.filter((x) => !x.wide).length,
      rendered,
      held,
      real: a.height,
      predicted: Object.fromEntries(preds.map(([name, p]) => [name, p.predicted])),
      placeholder: Object.fromEntries(preds.filter(([n]) => !n.startsWith('fixed')).map(([n, p]) => [n, p.placeholder])),
    });
  }
  const out = { renderedPx, minSample, answers, rules: {}, bestFixed: best, byFixture: {} };
  for (const [name, r] of Object.entries(perRule))
    out.rules[name] = { ratios: r.ratios, stats: ratioStats(r.ratios), blockError: r.held ? r.err / r.held : null };
  for (const fx of [...new Set(all.map((a) => a.fixture))]) {
    const group = all.filter((a) => a.fixture === fx);
    out.byFixture[fx] = {
      rules: Object.fromEntries(Object.entries(rules).map(([n, rule]) => [n, ratioStats(ratiosFor(group, rule, renderedPx))])),
      bestFixed: bestFixed(group, candidates, renderedPx),
    };
  }
  const heights = all.flatMap((a) => a.blocks.filter((x) => !x.wide).map((x) => x.h));
  out.collisions = collisionTable(heights, candidates);
  out.commonHeights = commonHeights(heights, 10);
  out.blocksSurveyed = heights.length;
  return out;
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;
const r3 = (x) => (x == null ? '-' : x.toFixed(3));
const statLine = (st) =>
  st.n
    ? `n ${st.n} median ${r3(st.median)} p10 ${r3(st.p10)} p90 ${r3(st.p90)} min ${r3(st.min)} max ${r3(st.max)} within15 ${pct(st.within15)} within30 ${pct(st.within30)}`
    : 'n 0';

// The rules the REPORT lines show (the JSON has them all).
function shown(result) {
  const fixed = [120, 100, 80, 70, 60.5, 50, 42.5, 40, 30, result.bestFixed?.px].filter((x) => x != null);
  const names = [...new Set(fixed)].sort((a, b) => b - a).map((px) => `fixed ${px}`);
  return [...names, ...Object.keys(result.rules).filter((n) => !n.startsWith('fixed'))];
}

export function report(result, log = console.log) {
  const names = shown(result);
  log(`REPORT settings RENDERED_PX ${result.renderedPx} MIN_SAMPLE ${result.minSample} answers-with-held ${result.answers.length} blocks-surveyed ${result.blocksSurveyed}`);
  for (const a of result.answers)
    log(`REPORT answer ${a.fixture}#${a.ordinal}${a.root ? '.' + a.root : ''} blocks ${a.blocks} rendered ${a.rendered} held ${a.held} real ${a.real.toFixed(1)} ` +
      names.map((n) => `${n.replaceAll(' ', '')}=${a.predicted[n].toFixed(0)}(${(a.predicted[n] / a.real).toFixed(3)})`).join(' '));
  const rendered = result.answers.map((a) => a.rendered);
  if (rendered.length)
    log(`REPORT rendered-per-answer median ${quantile(rendered, 0.5)} min ${Math.min(...rendered)} max ${Math.max(...rendered)}`);
  for (const n of names) {
    const r = result.rules[n];
    log(`REPORT rule ${n}: ${statLine(r.stats)} block-error ${r.blockError == null ? '-' : r.blockError.toFixed(1)}px`);
  }
  if (result.bestFixed) log(`REPORT best-fixed ${result.bestFixed.px} median|log ratio| ${result.bestFixed.medianAbsLog.toFixed(4)}`);
  for (const [fx, g] of Object.entries(result.byFixture)) {
    log(`REPORT fixture ${fx} best-fixed ${g.bestFixed ? `${g.bestFixed.px} median|log ratio| ${g.bestFixed.medianAbsLog.toFixed(4)}` : '-'}`);
    for (const n of names) log(`REPORT fixture ${fx} rule ${n}: ${statLine(g.rules[n])}`);
  }
  const hit = result.collisions.filter((c) => c.share > 0);
  log(`REPORT collision candidates hit ${hit.length} of ${result.collisions.length}: ${hit.map((c) => `${c.px}=${pct(c.share)}`).join(' ') || 'none'}`);
  for (const px of [120, 60.5, 42.5, result.bestFixed?.px].filter((x) => x != null))
    log(`REPORT collision ${px}: ${pct(result.collisions.find((c) => c.px === px)?.share ?? 0)}`);
  log(`REPORT common-heights ${result.commonHeights.map((c) => `${c.h}=${c.count}(${pct(c.share)})`).join(' ')}`);
}

function main(argv, env) {
  const files = [], opts = { ...env };
  for (const a of argv) {
    const m = /^([A-Z_]+)=(.*)$/.exec(a);
    if (m) opts[m[1]] = m[2];
    else files.push(a);
  }
  const renderedPx = Number(opts.RENDERED_PX ?? 2700), minSample = Number(opts.MIN_SAMPLE ?? 8);
  if (!files.length || !(renderedPx >= 0) || !(minSample >= 1)) {
    console.error('usage: node lab/harness/placeholder-sim.mjs <survey.json> [...] [RENDERED_PX=<px>] [MIN_SAMPLE=<n>] [OUT=<json>]');
    process.exit(2);
  }
  let surveys;
  try {
    surveys = files.map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
  } catch (e) {
    console.error(`cannot read a survey: ${e.message}`);
    process.exit(2);
  }
  const bad = files.find((f, i) => surveys[i].kind !== 'block-heights');
  if (bad) {
    console.error(`${bad} is not a block-heights-live.mjs survey (kind "block-heights")`);
    process.exit(2);
  }
  const result = simulate(surveys, { renderedPx, minSample });
  report(result);
  const out = opts.OUT || files[0].replace(/(\.json)?$/, `.sim-${renderedPx}.json`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ surveys: files.map((f) => path.basename(f)), ...result }, null, 1));
  console.log(`REPORT wrote ${out.replace(env.HOME || '\0', '~')}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main(process.argv.slice(2), process.env);
