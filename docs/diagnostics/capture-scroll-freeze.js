// Scroll-freeze capture for a reader's own browser (notes/runs/2026-11-28-wheel-freeze/report.md).
// Paste the whole file into the DevTools Console of the ChatGPT tab (context "top") and press
// Enter, then scroll the chat as usual for 60 s. Each run has a number (1 in a fresh page) that it
// prints with every message and keeps in the JSON, so two runs that overlap stay apart. It records
// every long animation frame (50 ms or more) with how much of it was ChatGPT's script, an
// extension's script and rendering, whether a turn came into the page in it, and whether it came
// as a scroll started. At the end it prints a table and, every time, the JSON object on its own
// Console line; it also tries to copy the JSON to the clipboard as a shortcut. The clipboard holds
// only the last run to end: take each run's JSON from its Console line.
// It keeps no chat text, no conversation or message id and no address. It reads each script's
// address to tell whose script it is (for a script written into the page, that is the page's own
// address) and keeps only "chatgpt", "other" or an extension script's path (such as
// stream/offscreen.js). The rest is times, counts, pixel distances and Butter's switches that are
// off. It sends nothing.
// Another length: set window.__butterFreezeSecs = 120 before pasting.
(async () => {
  const SECS = Number(window.__butterFreezeSecs) || 60;
  const N = (window.__butterFreezeCount = (Number(window.__butterFreezeCount) || 0) + 1);
  const say = (text) => console.log(`Butter capture ${N}: ${text}`);
  // The Console's copy() is in scope only until the first await: keep it now for the end.
  const toClipboard = typeof copy === 'function' ? copy : null;
  const sc = [...document.querySelectorAll('.thread-scroll-container')].find((s) => s.clientHeight > 0);
  if (!sc) return say('no chat is open in this tab.');
  if (!PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame'))
    return say('this browser does not report long animation frames (needs Chrome 123 or later).');
  const t0 = performance.now(), r1 = (v) => Math.round(v * 10) / 10;
  const EXT = /^chrome-extension:\/\/[a-p]{32}\//;
  // A script's address is absolute, so its host is read without the page's own address.
  const host = (u) => {
    try {
      return new URL(u).hostname;
    } catch {
      return '';
    }
  };
  const src = (u) =>
    !u ? 'other' : EXT.test(u) ? 'extension:' + u.replace(EXT, '').replace(/[?#].*$/, '')
      : /(^|\.)(chatgpt\.com|oaistatic\.com|oaiusercontent\.com)$/.test(host(u)) ? 'chatgpt' : 'other';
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
    // More than a screen between two scroll events, also after a pause (`sinceMs`, the time since
    // the scroll event before it): a jump while the chat should stand still counts too.
    if (Math.abs(y - lastY) > vh) jumps.push({ at: r1(now - t0), px: Math.round(y - lastY), sinceMs: Math.round(now - lastAt) });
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
  say(`recording for ${SECS} s. Scroll the chat as you usually do.`);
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
  const html = document.documentElement;
  const count = (sel) => document.querySelectorAll(sel).length;
  const out = {
    kind: 'butter-scroll-freeze', schema: 1, capture: N, seconds: SECS, viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
    butter: { off: html.getAttribute('data-butter-off'), disabled: html.hasAttribute('data-butter-disabled'),
      seen: count('[data-butter-seen]'), unrendered: count('[data-butter-unrendered]'), veil: count('[data-butter-veil]'),
      // Turns that remount restore gave their recorded sizes carry them as inline styles.
      restoredTurns: count('.thread-scroll-container [data-turn-key][style*="content-visibility"]') },
    chat: { height: sc.scrollHeight, turnsMounted: count('.thread-scroll-container [data-turn-key]') },
    wheelEvents: wheels.length, scrollStarts: starts.length, turnMounts: mounts.length, jumps, frames,
  };
  const scrolling = frames.filter((f) => f.whileScrolling);
  console.table(scrolling.map((f) => ({ 'at (s)': r1(f.at / 1000), ms: f.ms, chatgpt: f.scripts.chatgpt || 0,
    extension: r1(Object.entries(f.scripts).filter(([k]) => k.startsWith('extension:')).reduce((a, [, v]) => a + v, 0)),
    render: f.render, 'scroll start': f.scrollStart, 'turn mount': f.turnMount })));
  say(`${scrolling.length} long frames while scrolling (${scrolling.filter((f) => f.scrollStart).length} at a scroll start, ${scrolling.filter((f) => f.turnMount).length} with a turn coming into the page), ${starts.length} scroll starts, ${jumps.length} jumps of more than a screen.`);
  say('JSON on the next line.');
  console.log(JSON.stringify(out));
  try {
    toClipboard(JSON.stringify(out));
    say('the JSON is also copied to the clipboard; a later capture\'s copy replaces it, so the Console line is the record.');
  } catch {
    say('could not copy to the clipboard. Copy the JSON from the Console line above.');
  }
  return out;
})();
