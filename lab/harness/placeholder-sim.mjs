// Placeholder simulator (issue #131), offline, pure Node: predicts, per surveyed answer and per
// placeholder rule, how tall a finished answer would be right after a stream with Butter, against
// its real height, from block-heights-live.mjs's surveys.
//
// node lab/harness/placeholder-sim.mjs <survey.json> [<survey2.json> ...] [RENDERED_PX=<px>]
//   [MIN_SAMPLE=<n>] [PAD_TAGS=span:32,...] [OUT=<json>]   (KEY=value may also come from the env)
//
// Model: an answer block whose real top (running sum of real heights and margins, adjacent margins
// collapsed) is within RENDERED_PX (2700) of the answer's start rendered while streaming and has its
// real height; every later answer block is held. The placeholder (`contain-intrinsic-size: auto
// <N>px`) sizes the content box, so a held block's border box is N plus its vertical padding and
// border (`pad`): the survey's `pv` when it has one, else assumed by tag (PAD_TAGS, default span:32,
// display math; any other tag 0). An hr, or a block with no content height (h - pad <= 0), is never
// held (Butter's marker waits for a content height above 0) and keeps its real height. Wide blocks
// keep their height; margins do not change. Only answers with held blocks count.
// Rules: `fixed N` (N = 24, 24.5, ..., 120; 120 is today's), `adaptive` (the mean border-box height
// of the answer's blocks that rendered, rendered hr included, as the adaptive variant rounds it,
// clamped to 24..240, then used as the content-box N; falling back to 120 when fewer than
// MIN_SAMPLE (8) rendered; `adaptive fb N` falls back to the best fixed N instead) and `oracle`
// (the held blocks' mean content height: the one number that makes the answer's height exact).
// Output: `REPORT padding` (pv surveyed or assumed, for how many blocks), `REPORT never-held`,
// `REPORT answer ...` per answer (blocks, rendered, held, real and predicted heights), `REPORT rule
// ...` per shown rule (fixed 120, 60.5, 42.5, 34, the best; predicted/real ratio: median, p10, p90,
// min, max, share within ±15% and ±30%, and the mean |real - (N + pad)| over held blocks), `REPORT
// best-fixed ...`, the same per fixture, the collision table (share of blocks whose content height
// equals a candidate within 0.02 px: the veil's height watch compares a ResizeObserver contentRect
// height with N) and the 10 most common content heights. The JSON (OUT, default next to the first
// survey as <name>.sim-<RENDERED_PX>.json) has every rule. Judges nothing; exit 2 on a bad argument
// or file.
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

// The padding assumed by tag for a block the survey has no `pv` for: display-math wrappers
// (span) have 32 px of vertical padding, every other tag none. PAD_TAGS= replaces the table.
export const DEFAULT_PAD_TAGS = Object.freeze({ span: 32 });

// A block's vertical padding plus border: its surveyed `pv`, else the table's value for its tag
// (0 for a tag not in it). A held block's border box is its placeholder plus this.
export const blockPad = (x, padTags = DEFAULT_PAD_TAGS) =>
  typeof x.pv === 'number' ? x.pv : (padTags[x.tag] ?? 0);

// PAD_TAGS (`span:32,blockquote:0`) as a tag -> px table, tags lower-cased; unset gives the
// default table, empty gives none; null when a pair is not `<tag>:<px >= 0>`.
export function parsePadTags(text) {
  if (text == null) return { ...DEFAULT_PAD_TAGS };
  if (!text.trim()) return {};
  const out = {};
  for (const pair of text.split(',')) {
    const m = /^\s*([a-z][a-z0-9-]*)\s*:\s*(\d+(?:\.\d+)?)\s*$/i.exec(pair);
    if (!m) return null;
    out[m[1].toLowerCase()] = Number(m[2]);
  }
  return out;
}

// Whether Butter never holds the block: an hr, or no content height (`h - pad` <= 0). Butter's
// marker (extension/stream/offscreen.js) waits for a content height above 0, so such a block is
// never marked and keeps its real height under every rule.
export const neverHeld = (x, padTags = DEFAULT_PAD_TAGS) => x.tag === 'hr' || x.h - blockPad(x, padTags) <= 0;

// Indices of the answer blocks that render while streaming (top within renderedPx of the start),
// of those held (every later one), of those never held (`unheld`, wherever they are) and the
// adaptive variant's sample (`sample`: the blocks that rendered, never-held ones included, since
// it measures every rendered block). Wide blocks are none of these: Butter never skips them.
export function splitRendered(blocks, renderedPx, padTags = DEFAULT_PAD_TAGS) {
  const tops = blockTops(blocks), rendered = [], held = [], unheld = [], sample = [];
  blocks.forEach((x, i) => {
    if (x.wide) return;
    const early = tops[i] < renderedPx;
    if (early) sample.push(i);
    if (neverHeld(x, padTags)) unheld.push(i);
    else (early ? rendered : held).push(i);
  });
  return { rendered, held, unheld, sample };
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

// One rule's placeholder (a content-box height) for an answer. rule: { kind: 'fixed', px } |
// { kind: 'adaptive', fallback, minSample } (from the sample's border-box heights, as the variant
// measures them) | { kind: 'oracle' } (the held blocks' mean content height: the one number that
// makes the answer's height exact).
function placeholderFor(rule, sampleHeights, heldContent) {
  if (rule.kind === 'fixed') return rule.px;
  if (rule.kind === 'oracle') return mean(heldContent);
  return adaptivePlaceholder(sampleHeights, rule);
}

// The finished answer's height right after a stream under `rule`: its real (surveyed) height with
// each held block's real (border-box) height swapped for the placeholder plus the block's padding
// (`contain-intrinsic-size` sizes the content box); never-held blocks and margins do not change.
// null when no block is held. blockError: the mean |real - (placeholder + pad)| over held blocks.
export function predict(answer, rule, renderedPx, padTags = DEFAULT_PAD_TAGS) {
  const { rendered, held, sample } = splitRendered(answer.blocks, renderedPx, padTags);
  if (!held.length) return null;
  const blocks = held.map((i) => answer.blocks[i]), pads = blocks.map((x) => blockPad(x, padTags));
  const placeholder = placeholderFor(rule, sample.map((i) => answer.blocks[i].h), blocks.map((x, k) => x.h - pads[k]));
  const after = pads.map((pad) => placeholder + pad);
  const predicted = answer.height - blocks.reduce((s, x) => s + x.h, 0) + after.reduce((s, h) => s + h, 0);
  return {
    rendered: rendered.length,
    held: held.length,
    placeholder,
    predicted,
    ratio: predicted / answer.height,
    blockError: mean(blocks.map((x, k) => Math.abs(x.h - after[k]))),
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
export const ratiosFor = (answers, rule, renderedPx, padTags = DEFAULT_PAD_TAGS) =>
  answers.map((a) => predict(a, rule, renderedPx, padTags)).filter(Boolean).map((p) => p.ratio);

// The fixed candidate with the smallest median |log(predicted/real)| (the first on a tie).
export function bestFixed(answers, candidates, renderedPx, padTags = DEFAULT_PAD_TAGS) {
  let best = null;
  for (const px of candidates) {
    const rs = ratiosFor(answers, { kind: 'fixed', px }, renderedPx, padTags);
    if (!rs.length) return null;
    const m = quantile(rs.map((r) => Math.abs(Math.log(r))), 0.5);
    if (!best || m < best.medianAbsLog) best = { px, medianAbsLog: m };
  }
  return best;
}

// For each candidate, the share of blocks whose content height (h - pad) equals it within `tol` px:
// such a block keeps its placeholder height when it renders, so the veil's height watch (a
// ResizeObserver contentRect height against the placeholder) gets no report for it.
export const collisionTable = (heights, candidates, tol = 0.02) =>
  candidates.map((px) => ({
    px,
    share: heights.filter((h) => Math.abs(h - px) <= tol + 1e-9).length / heights.length,
  }));

// The k most common heights (the simulation passes content heights), rounded to 0.01 px, with their count and share.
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
// error. The best fixed value, the same split by fixture, where the padding came from, the
// never-held blocks, and the collision table and common heights over content heights.
export function simulate(surveys, { renderedPx = 2700, minSample = 8, padTags = DEFAULT_PAD_TAGS } = {}) {
  const all = answersFrom(surveys), candidates = fixedCandidates();
  const best = bestFixed(all, candidates, renderedPx, padTags);
  const rules = rulesFor({ minSample, fallback: best?.px });
  const answers = [], perRule = {};
  for (const name of Object.keys(rules)) perRule[name] = { ratios: [], err: 0, held: 0 };
  for (const a of all) {
    const preds = Object.entries(rules).map(([name, rule]) => [name, predict(a, rule, renderedPx, padTags)]);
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
  const out = { renderedPx, minSample, padTags, answers, rules: {}, bestFixed: best, byFixture: {} };
  for (const [name, r] of Object.entries(perRule))
    out.rules[name] = { ratios: r.ratios, stats: ratioStats(r.ratios), blockError: r.held ? r.err / r.held : null };
  for (const fx of [...new Set(all.map((a) => a.fixture))]) {
    const group = all.filter((a) => a.fixture === fx);
    out.byFixture[fx] = {
      rules: Object.fromEntries(Object.entries(rules).map(([n, rule]) => [n, ratioStats(ratiosFor(group, rule, renderedPx, padTags))])),
      bestFixed: bestFixed(group, candidates, renderedPx, padTags),
    };
  }
  const blocks = all.flatMap((a) => a.blocks.filter((x) => !x.wide));
  const assumed = blocks.filter((x) => typeof x.pv !== 'number');
  out.padding = {
    surveyed: blocks.length - assumed.length,
    assumed: assumed.length,
    assumedPadded: assumed.filter((x) => blockPad(x, padTags) > 0).length,
    tags: padTags,
  };
  const unheld = blocks.filter((x) => neverHeld(x, padTags));
  out.unheld = { blocks: unheld.length, hr: unheld.filter((x) => x.tag === 'hr').length, empty: unheld.filter((x) => x.tag !== 'hr').length };
  const content = blocks.map((x) => x.h - blockPad(x, padTags));
  out.collisions = collisionTable(content, candidates);
  out.commonHeights = commonHeights(content, 10);
  out.blocksSurveyed = blocks.length;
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
  const fixed = [120, 60.5, 42.5, 34, result.bestFixed?.px].filter((x) => x != null);
  const names = [...new Set(fixed)].sort((a, b) => b - a).map((px) => `fixed ${px}`);
  return [...names, ...Object.keys(result.rules).filter((n) => !n.startsWith('fixed'))];
}

export function report(result, log = console.log) {
  const names = shown(result);
  const { padding: pd, unheld: un, blocksSurveyed: n } = result;
  const tags = Object.entries(pd.tags).map(([t, px]) => `${t}:${px}`).join(', ');
  log(`REPORT settings RENDERED_PX ${result.renderedPx} MIN_SAMPLE ${result.minSample} answers-with-held ${result.answers.length} blocks-surveyed ${n}`);
  log(`REPORT padding pv surveyed for ${pd.surveyed} of ${n} blocks; assumed by tag (${tags ? `${tags}, any other 0` : 'every tag 0'}) for ${pd.assumed}, of which ${pd.assumedPadded} padded`);
  log(`REPORT never-held ${un.blocks} of ${n} blocks (hr ${un.hr}, no content height ${un.empty})`);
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
  log(`REPORT collision (content height) candidates hit ${hit.length} of ${result.collisions.length}: ${hit.map((c) => `${c.px}=${pct(c.share)}`).join(' ') || 'none'}`);
  for (const px of [...new Set([120, 60.5, 42.5, 34, result.bestFixed?.px])].filter((x) => x != null))
    log(`REPORT collision ${px}: ${pct(result.collisions.find((c) => c.px === px)?.share ?? 0)}`);
  log(`REPORT common-heights (content height) ${result.commonHeights.map((c) => `${c.h}=${c.count}(${pct(c.share)})`).join(' ')}`);
}

function main(argv, env) {
  const files = [], opts = { ...env };
  for (const a of argv) {
    const m = /^([A-Z_]+)=(.*)$/.exec(a);
    if (m) opts[m[1]] = m[2];
    else files.push(a);
  }
  const renderedPx = Number(opts.RENDERED_PX ?? 2700), minSample = Number(opts.MIN_SAMPLE ?? 8);
  const padTags = parsePadTags(opts.PAD_TAGS);
  if (!files.length || !(renderedPx >= 0) || !(minSample >= 1) || !padTags) {
    console.error('usage: node lab/harness/placeholder-sim.mjs <survey.json> [...] [RENDERED_PX=<px>] [MIN_SAMPLE=<n>] [PAD_TAGS=span:32,...] [OUT=<json>]');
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
  const result = simulate(surveys, { renderedPx, minSample, padTags });
  report(result);
  const out = opts.OUT || files[0].replace(/(\.json)?$/, `.sim-${renderedPx}.json`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ surveys: files.map((f) => path.basename(f)), ...result }, null, 1));
  console.log(`REPORT wrote ${out.replace(env.HOME || '\0', '~')}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main(process.argv.slice(2), process.env);
