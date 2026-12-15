// The tail after a streamed answer's standard observation window, for stream-replay-live.mjs
// through stream-api-probe.mjs. Measurement only: REPORT lines, never a verdict; structure only, no
// chat text.
//
// TAIL_MS (default 5000): how long the observation window stays open after the stream completes.
// Use 5000 or more. Below 5000 the standard window is not cut at 5 s, and below 3000 the long-frame
// probe still runs to 3 s (the verdicts' snapshot) while the ticks stop at TAIL_MS. splitTail()
// cuts the long-animation-frame entries at the standard window's end (5 s after the harness saw the
// stream complete), so every standard REPORT line keeps its meaning; tailReport() sums the frames
// after it: long frames, blocking, the longest frame, frames of at least 100 ms with the nearest
// hydration batch and flush marks, and the last turn's height over time.

const r1 = v => Math.round(v * 10) / 10;

// raw: stopLafProbe's result (page clock). Returns the standard window's raw and keeps the tail.
export function splitTail(raw) {
  if (!raw || raw.stdEnd == null) return { std: raw, tail: null };
  const cut = raw.stdEnd, before = r => r.s <= cut, after = r => r.s > cut;
  const marks = Object.fromEntries(Object.entries(raw.marks).map(([k, v]) => [k, Array.isArray(v) ? v.filter(m => m.t == null || m.t <= cut) : v]));
  const std = { ...raw, end: cut, loaf: raw.loaf.filter(before), longtask: raw.longtask.filter(before), marks };
  const tail = { start: cut, end: raw.end, enter: raw.enter, loaf: raw.loaf.filter(after), marks: raw.marks };
  return { std, tail };
}

const fmtRow = r => `${r.hydrated ?? '-'}/${r.pending ?? '-'}/${r.measuring}`;

// rows: hydration samples (t in ms after Enter); g: answerGeo after the window; d: lafDetail of the
// standard window, whose marks count when there is no tail.
export function tailReport(tail, rows, g, lines, d) {
  const z = tail?.enter ?? 0;
  const at = t => r1(t - z);
  const hyd = tail ? (tail.marks.hyd || []).map(m => ({ ...m, t: at(m.t) })) : d?.marks?.hyd || [];
  const flushes = tail ? (tail.marks.butter || []).filter(m => m.seen).map(m => ({ ...m, t: at(m.t) })) : (d?.marks?.butter || []).filter(m => m.seen);
  // Measuring blocks over time from the marks: most at once, hydration start and end.
  let cur = 0, most = 0;
  for (const m of hyd) { cur += m.measureOn - m.measureOff; most = Math.max(most, cur); }
  const on = hyd.filter(m => m.measureOn), offs = hyd.filter(m => m.measureOff);
  const hydration = { batches: on.length, first: on[0]?.t ?? null, lastOn: on.at(-1)?.t ?? null, lastOff: offs.at(-1)?.t ?? null, mostMeasuringFromMarks: most,
    measureOn: on.reduce((a, m) => a + m.measureOn, 0) };
  const sRows = rows.filter(r => r && r.turnH != null);
  const fin = g?.turn ?? sRows.at(-1)?.turnH ?? null;
  const exact = fin != null ? sRows.find((r, i) => r.turnH === fin && sRows.slice(i).every(x => x.turnH === fin)) : null;
  const out = { hydration, finalHeight: fin, heightFinalFrom: exact?.t ?? null };
  if (!tail) {
    lines.push(`tail: none (TAIL_MS ${tailMs()}); hydration marks in the window: ${JSON.stringify(hydration)}`);
    return out;
  }
  const fr = tail.loaf.map(f => ({ ...f, s: at(f.s) }));
  const near = (list, t) => list.reduce((b, m) => (b == null || Math.abs(m.t - t) < Math.abs(b.t - t) ? m : b), null);
  const big = fr.filter(f => f.d >= 100).map(f => {
    const b = near(on, f.s), fl = near(flushes, f.s);
    return { s: f.s, d: f.d, b: f.b, render: f.render, frameCb: f.frameCb, batch: b ? r1(b.t - f.s) : null, flush: fl ? r1(fl.t - f.s) : null };
  });
  const longest = fr.reduce((b, f) => (!b || f.d > b.d ? f : b), null);
  Object.assign(out, { from: at(tail.start), to: at(tail.end), frames: fr.length, blockingMs: r1(fr.reduce((a, f) => a + f.b, 0)), totalMs: r1(fr.reduce((a, f) => a + f.d, 0)),
    longest: longest ? { s: longest.s, d: longest.d } : null, hist: { ge100: big.length, ge200: fr.filter(f => f.d >= 200).length, ge500: fr.filter(f => f.d >= 500).length, ge1000: fr.filter(f => f.d >= 1000).length },
    ge100: big, forcedMs: r1(fr.reduce((a, f) => a + f.scripts.reduce((x, s) => x + s.forced, 0), 0)) });
  lines.push(`tail (${out.from}-${out.to} ms after Enter): LoAF ${out.frames}, total ${out.totalMs} ms, blocking ${out.blockingMs} ms, longest ${longest ? `${longest.d} ms at ${longest.s}` : '-'}, >=100/200/500/1000 ms ${out.hist.ge100}/${out.hist.ge200}/${out.hist.ge500}/${out.hist.ge1000}, forced ${out.forcedMs} ms`);
  lines.push(`tail frames >= 100 ms (start, duration, render part; ms to the nearest hydration batch and flush): ${big.map(f => `${f.d}@${f.s} r${f.render} batch ${f.batch ?? '-'} flush ${f.flush ?? '-'}`).join('; ') || 'none'}`);
  lines.push(`hydration marks: ${hydration.batches} batches (${hydration.measureOn} blocks) from ${hydration.first ?? '-'} to ${hydration.lastOn ?? '-'} ms, last measure off ${hydration.lastOff ?? '-'} ms, most measuring at once ${most}`);
  const tr = sRows.filter(r => r.t >= at(tail.start) - 6000);
  const every = tr.filter((r, i) => i === 0 || Math.floor(r.t / 1000) !== Math.floor(tr[i - 1].t / 1000));
  lines.push(`tail over time (s after Enter: hydrated/pending/measuring, last turn px): ${every.map(r => `${r1(r.t / 1000)}s:${fmtRow(r)},${r.turnH}`).join(' ')}`);
  lines.push(`last turn height: final ${fin ?? '-'} px, exactly final from ${exact ? `${exact.t} ms` : '-'}`);
  return out;
}
const tailMs = () => Number(process.env.TAIL_MS || 5000);
