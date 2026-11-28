// Scroll-freeze capture for a reader's own browser (notes/runs/2026-11-28-wheel-freeze/report.md).
// Paste the whole file into the DevTools Console of the ChatGPT tab (context "top") and press
// Enter, then scroll the chat as usual for 60 s. It records every long animation frame (50 ms or
// more) with how much of it was ChatGPT's script, an extension's script and rendering, whether a
// turn came into the page in it, and whether it came as a scroll started. At the end it prints a
// table and copies one JSON object to the clipboard.
// It reads no chat text, ids or URLs: times, counts, pixel distances, Butter's switches that are
// off, and extension script paths (such as stream/offscreen.js) only. It sends nothing.
// Another length: set window.__butterFreezeSecs = 120 before pasting.
(async () => {
  const SECS = Number(window.__butterFreezeSecs) || 60;
  const sc = [...document.querySelectorAll('.thread-scroll-container')].find((s) => s.clientHeight > 0);
  if (!sc) return console.log('Butter capture: no chat is open in this tab.');
  if (!PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame'))
    return console.log('Butter capture: this browser does not report long animation frames (needs Chrome 123 or later).');
  const t0 = performance.now(), r1 = (v) => Math.round(v * 10) / 10;
  const EXT = /^chrome-extension:\/\/[a-p]{32}\//;
  const src = (u) =>
    !u ? 'other' : EXT.test(u) ? 'extension:' + u.replace(EXT, '').replace(/[?#].*$/, '')
      : /(^|\.)(chatgpt\.com|oaistatic\.com|oaiusercontent\.com)$/.test(new URL(u, location.href).hostname) ? 'chatgpt' : 'other';
  const frames = [], wheels = [], mounts = [], jumps = [];
  const po = new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      const by = {};
      let forced = 0;
      for (const s of e.scripts || []) {
        const k = src(s.sourceURL);
        by[k] = r1((by[k] || 0) + s.duration);
        forced += s.forcedStyleAndLayoutDuration || 0;
      }
      frames.push({ at: r1(e.startTime - t0), ms: r1(e.duration), blocking: r1(e.blockingDuration),
        render: r1(e.styleAndLayoutStart > 0 ? e.startTime + e.duration - e.styleAndLayoutStart : 0), forced: r1(forced), scripts: by });
    }
  });
  po.observe({ type: 'long-animation-frame' });
  const onWheel = (e) => wheels.push(r1(e.timeStamp - t0));
  addEventListener('wheel', onWheel, { capture: true, passive: true });
  const vh = sc.clientHeight;
  let lastY = sc.scrollTop, lastAt = performance.now();
  const onScroll = () => {
    const y = sc.scrollTop, now = performance.now();
    if (Math.abs(y - lastY) > vh && now - lastAt < 200) jumps.push({ at: r1(now - t0), px: Math.round(y - lastY) });
    lastY = y;
    lastAt = now;
  };
  sc.addEventListener('scroll', onScroll, { passive: true });
  const has = (n) => n.nodeType === 1 && (n.hasAttribute('data-turn-key') || !!n.querySelector?.('[data-turn-key]'));
  const mo = new MutationObserver((recs) => {
    let add = 0;
    for (const rec of recs) for (const n of rec.addedNodes) if (has(n)) add++;
    if (add) mounts.push(r1(performance.now() - t0));
  });
  mo.observe(sc, { childList: true, subtree: true });
  console.log(`Butter capture: recording for ${SECS} s. Scroll the chat as you usually do.`);
  await new Promise((r) => setTimeout(r, SECS * 1000));
  po.disconnect();
  mo.disconnect();
  removeEventListener('wheel', onWheel, { capture: true });
  sc.removeEventListener('scroll', onScroll);
  // A scroll start: a wheel event after half a second without one.
  const starts = wheels.filter((t, i) => i === 0 || t - wheels[i - 1] > 500);
  for (const f of frames) {
    f.turnMount = mounts.some((t) => t >= f.at - 50 && t <= f.at + f.ms + 50);
    f.scrollStart = starts.some((t) => t >= f.at - 100 && t <= f.at + f.ms);
    f.whileScrolling = wheels.some((t) => t >= f.at - 300 && t <= f.at + f.ms);
  }
  const html = document.documentElement, st = window.__heightCacheDump?.().stats;
  const count = (sel) => document.querySelectorAll(sel).length;
  const out = {
    kind: 'butter-scroll-freeze', schema: 1, seconds: SECS, viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
    butter: { off: html.getAttribute('data-butter-off'), disabled: html.hasAttribute('data-butter-disabled'),
      seen: count('[data-butter-seen]'), unrendered: count('[data-butter-unrendered]'), veil: count('[data-butter-veil]'),
      restored: st?.restored ?? null, restoreHooks: st?.hooks ?? null },
    chat: { height: sc.scrollHeight, turnsMounted: count('.thread-scroll-container [data-turn-key]') },
    wheelEvents: wheels.length, scrollStarts: starts.length, turnMounts: mounts.length, jumps, frames,
  };
  const scrolling = frames.filter((f) => f.whileScrolling);
  console.table(scrolling.map((f) => ({ 'at (s)': r1(f.at / 1000), ms: f.ms, chatgpt: f.scripts.chatgpt || 0,
    extension: r1(Object.entries(f.scripts).filter(([k]) => k.startsWith('extension:')).reduce((a, [, v]) => a + v, 0)),
    render: f.render, 'scroll start': f.scrollStart, 'turn mount': f.turnMount })));
  console.log(`Butter capture: ${scrolling.length} long frames while scrolling (${scrolling.filter((f) => f.scrollStart).length} at a scroll start, ${scrolling.filter((f) => f.turnMount).length} with a turn coming into the page), ${starts.length} scroll starts, ${jumps.length} jumps of more than a screen.`);
  try {
    copy(JSON.stringify(out));
    console.log('Butter capture: JSON copied to the clipboard. Paste it into your reply.');
  } catch {
    console.log('Butter capture: could not copy; the JSON follows.');
    console.log(JSON.stringify(out));
  }
  return out;
})();
