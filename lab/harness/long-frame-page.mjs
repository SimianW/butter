// In-page code for the long-frame harness (#195, long-frame-live.mjs). Self-contained functions
// passed to page.evaluate, to Page.addScriptToEvaluateOnNewDocument (the reload) or to
// Runtime.callFunctionOn (a node's description). Nothing here returns page text, ids or URLs:
// numbers, tag names, attribute names and reduced script sources only.
//
//   lfPage(cfg)       window.__lf: marks (`lf:<name>`), mounted-turn ordinals, the unscored reads,
//                     the scroll counter, the frame sampler and the completion watcher. With
//                     cfg.reload it runs from document start and marks `fixture-ready`.
//   describeNode()    `this` is a DOM node: its structural description (post-window observation).

export function lfPage(cfg = {}) {
  if (window.__lf) return;
  const SCROLLER = '.thread-scroll-container', TURN = '[data-turn-key]';
  const COLUMN = '[data-markdown-text-style="assistant-message"]', IP = '[data-talvt-turn-state="in_progress"]';
  const COMPOSER = 'form #prompt-textarea, form [data-composer-markdown][contenteditable="true"]';
  const r1 = (v) => Math.round(v * 10) / 10;
  const L = (window.__lf = { marks: {}, sc: null, scrolls: 0, lastScrollAt: 0, scrollFrame: 0, sampler: null });
  L.mark = (name, detail) => {
    if (L.marks[name] != null) return L.marks[name];
    const m = performance.mark(`lf:${name}`, detail ? { detail } : undefined);
    return (L.marks[name] = r1(m.startTime));
  };
  // Marks already made (ours and the replay hook's), re-emitted as lf:ref:<name> with their time.
  L.refMarks = () => {
    const all = { ...(window.__replay?.marks || {}), ...L.marks };
    for (const [k, t] of Object.entries(all)) performance.mark(`lf:ref:${k}`, { detail: { t } });
    return all;
  };
  // ChatGPT's turn order, read from React's props (no layout).
  const order = () => {
    const t = L.sc?.querySelector(TURN) || document.querySelector(TURN);
    let f = t?.[Object.keys(t).find((k) => k.startsWith('__reactFiber$'))];
    for (let d = 0; f && d < 80; d++, f = f.return) {
      const e = f.memoizedProps?.entries;
      if (Array.isArray(e) && e.length && e.every((x) => typeof x?.turnKey === 'string')) return e.map((x) => x.turnKey);
    }
    return null;
  };
  L.ordinals = () => {
    const ids = order() || [];
    return [...(L.sc || document).querySelectorAll(TURN)].map((t) => ids.indexOf(t.getAttribute('data-turn-key')));
  };
  // ---- unscored reads (geometry allowed: no scored window is open) ----
  const onScroll = () => { L.scrolls++; L.lastScrollAt = performance.now(); L.scrollFrame = L.sampler?.n ?? 0; };
  L.attach = () => {
    const sc = [...document.querySelectorAll(SCROLLER)].find((s) => s.clientHeight > 0) || null;
    if (sc !== L.sc) { L.sc?.removeEventListener('scroll', onScroll); sc?.addEventListener('scroll', onScroll, { passive: true }); L.sc = sc; }
    return !!sc;
  };
  L.snapshot = () => {
    L.attach();
    const s = L.sc;
    return { turns: order()?.length ?? null, mounted: L.ordinals(), scrollTop: s ? Math.round(s.scrollTop) : null, scrollHeight: s?.scrollHeight ?? null, clientHeight: s?.clientHeight ?? null,
      nodes: document.getElementsByTagName('*').length, butterOff: document.documentElement.getAttribute('data-butter-off'), hasRail: !!document.querySelector('chatgpt-butter-nav') };
  };
  L.box = () => { L.attach(); const b = L.sc.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; };
  L.toEnd = () => { L.attach(); L.sc.scrollTop = L.sc.scrollHeight; return Math.round(L.sc.scrollHeight - L.sc.clientHeight - L.sc.scrollTop); };
  L.toTop = (y = 0) => { L.attach(); L.sc.scrollTop = y; };
  L.env = () => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, visible: document.visibilityState, focus: document.hasFocus() });
  // For Node's sweep loop: counters only, no geometry.
  L.scrollState = () => ({ scrolls: L.scrolls, sinceMs: r1(performance.now() - L.lastScrollAt), framesSince: (L.sampler?.n ?? 0) - L.scrollFrame });

  // ---- the frame sampler ----
  const extOrigin = /^chrome-extension:\/\/[a-p]{32}\//;
  const src = (url) => {
    if (!url) return 'other';
    if (/__playwright_evaluation_script__|^pptr:/.test(url)) return 'harness';
    if (extOrigin.test(url)) return 'butter:' + url.replace(extOrigin, '').replace(/[?#].*$/, '');
    try { const u = new URL(url); if (/(^|\.)(chatgpt\.com|oaistatic\.com|oaiusercontent\.com)$/.test(u.hostname)) { const f = u.pathname.split('/').pop(); return 'chatgpt:' + (/\.[a-z0-9]{1,5}$/i.test(f) ? f : '(document)'); } } catch { /* not a URL */ }
    return 'other';
  };
  const clean = (s) => String(s ?? '').replace(/(?:https?|chrome-extension):\/\/[^\s)]+/g, (u) => src(u)).replace(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, '<id>').slice(0, 120);
  const loafRow = (e) => ({
    s: r1(e.startTime), d: r1(e.duration), b: r1(e.blockingDuration ?? Math.max(0, e.duration - 50)),
    script: r1(e.renderStart > 0 ? e.renderStart - e.startTime : e.duration),
    frameCb: r1(e.renderStart > 0 && e.styleAndLayoutStart > 0 ? e.styleAndLayoutStart - e.renderStart : 0),
    render: r1(e.styleAndLayoutStart > 0 ? e.startTime + e.duration - e.styleAndLayoutStart : 0),
    scripts: (e.scripts || []).map((x) => ({ invokerType: x.invokerType, invoker: clean(x.invoker), fn: clean(x.sourceFunctionName), src: src(x.sourceURL), s: r1(x.startTime), d: r1(x.duration), forced: r1(x.forcedStyleAndLayoutDuration || 0) })),
  });
  // SAMPLER=layout: the reads the real-send run's sampler made, every frame, in one named function.
  function lfLayoutReads(sc) {
    const turns = sc.querySelectorAll(TURN), last = turns[turns.length - 1];
    return sc.getClientRects().length + sc.getBoundingClientRect().width + sc.scrollTop + sc.scrollHeight + sc.clientHeight + (last ? last.getBoundingClientRect().top : 0);
  }
  L.startSampler = (name, { layout = false, cap = 20000, buffered = false } = {}) => {
    const S = (L.sampler = { name, t: new Float64Array(cap), n: 0, loaf: [], running: true, layout, start: r1(performance.now()) });
    let sc = L.sc;
    const loop = (ts) => {
      if (!S.running) return;
      if (S.n < cap) S.t[S.n++] = ts;
      if (layout && !sc?.isConnected) sc = document.querySelector(SCROLLER); // after a reload
      if (layout && sc) lfLayoutReads(sc);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    if (PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
      S.po = new PerformanceObserver((l) => { for (const e of l.getEntries()) S.loaf.push(loafRow(e)); });
      S.po.observe({ type: 'long-animation-frame', buffered });
    }
    return S.start;
  };
  L.stopSampler = () => {
    const S = L.sampler;
    if (!S) return null;
    S.running = false;
    if (S.po) { for (const e of S.po.takeRecords()) S.loaf.push(loafRow(e)); S.po.disconnect(); }
    const frames = Array.from(S.t.subarray(0, S.n), r1);
    let gap = 0;
    for (let i = 1; i < frames.length; i++) gap = Math.max(gap, frames[i] - frames[i - 1]);
    L.sampler = null;
    return { name: S.name, layout: S.layout, start: S.start, end: r1(performance.now()), frames, longestGapMs: r1(gap), capped: S.n >= S.t.length, loaf: S.loaf };
  };

  // ---- completion: enter, first content in the new answer, in_progress gone, completion-end ----
  L.armCompletion = (tailMs) => {
    addEventListener('keydown', (e) => { if (e.key === 'Enter') L.mark('enter'); }, { capture: true, once: true });
    let seen = false;
    const mo = new MutationObserver(() => {
      const ip = document.querySelector(IP);
      if (ip) {
        seen = true;
        if (L.marks['first-content'] == null && ip.querySelector(COLUMN)?.firstElementChild) L.mark('first-content');
      } else if (seen && L.marks['in-progress-gone'] == null) {
        L.mark('in-progress-gone');
        mo.disconnect();
        setTimeout(() => L.mark('completion-end'), tailMs);
      }
    });
    mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-talvt-turn-state'] });
  };

  // ---- the reload: from document start, `fixture-ready` once the composer and the last saved
  // answer are attached (any answer after 15 s without it, marked by: 'any'); then the sampler ----
  if (cfg.reload) {
    const { lastId, lastTurnKey, tailMs, sampler } = cfg.reload;
    const want = [
      lastId && `[data-message-author-role="assistant"][data-message-id="${CSS.escape(lastId)}"]`,
      // The live grouped renderer keys the enclosing turn by its user message.
      lastTurnKey && `${SCROLLER} [data-turn-key="${CSS.escape(lastTurnKey)}"] ${COLUMN}`,
    ].filter(Boolean).join(', ');
    const t0 = performance.now();
    L.startSampler('reload', { ...sampler, buffered: true });
    const check = () => {
      if (!document.querySelector(COMPOSER)) return false;
      const by = want && document.querySelector(want) ? 'last-saved'
        : (!want || performance.now() - t0 > 15000) && document.querySelector(COLUMN) ? 'any' : null;
      if (!by) return false;
      L.mark('fixture-ready', { by });
      setTimeout(() => L.mark('reload-settle'), tailMs);
      return true;
    };
    const mo = new MutationObserver(() => { if (check()) mo.disconnect(); });
    mo.observe(document, { subtree: true, childList: true });
  }
}

// `this` is the node a trace node id resolved to. Structure only: no text, ids or attribute values.
export function describeNode() {
  const SCROLLER = '.thread-scroll-container', TURN = '[data-turn-key]', COLUMN = '[data-markdown-text-style="assistant-message"]';
  const DIL = '[class*="DilResponseRoot"]';
  const el = this.nodeType === 1 ? this : null;
  if (!el) return { nodeType: this.nodeType, tag: this.nodeName === '#document' ? '#document' : this.nodeName.toLowerCase().slice(0, 20) };
  const sc = el.closest(SCROLLER);
  const order = (() => {
    const t = sc?.querySelector(TURN);
    let f = t?.[Object.keys(t).find((k) => k.startsWith('__reactFiber$'))];
    for (let d = 0; f && d < 80; d++, f = f.return) {
      const e = f.memoizedProps?.entries;
      if (Array.isArray(e) && e.length && e.every((x) => typeof x?.turnKey === 'string')) return e.map((x) => x.turnKey);
    }
    return [];
  })();
  const isBlock = (n) => !!n.parentElement && (n.parentElement.matches(COLUMN) || n.parentElement.matches(DIL));
  const kind = (n) =>
    n.matches(SCROLLER) ? 'scroller' : n.matches(TURN) ? 'turn' : n.matches(COLUMN) ? 'answer-column' : isBlock(n) ? 'answer-block'
      : n.closest(COLUMN) ? 'inside-block' : sc && sc.contains(n) && n.querySelector(TURN) ? 'wrapper' : n.closest(TURN) ? 'inside-turn' : sc ? 'in-scroller' : 'outside-scroller';
  const dataNames = (n) => [...n.attributes].map((a) => a.name).filter((x) => x.startsWith('data-'));
  const css = (n) => {
    const s = getComputedStyle(n);
    const cis = s.containIntrinsicSize;
    return { cv: s.contentVisibility, contain: s.contain, cis: cis === 'none' ? 'none' : cis.includes('auto') ? `auto ${cis.replace(/auto\s*/g, '').trim()}` : cis, containerType: s.containerType, opacity: s.opacity, display: s.display };
  };
  const compact = (n) => {
    const names = dataNames(n);
    return { tag: n.tagName.toLowerCase(), kind: kind(n), data: names.filter((x) => !x.startsWith('data-butter-')), butter: names.filter((x) => x.startsWith('data-butter-')), ...css(n) };
  };
  const turn = el.closest(TURN);
  const column = el.closest(COLUMN);
  let block = null;
  for (let n = el; n && n !== column; n = n.parentElement) if (isBlock(n)) { block = n; break; }
  const ancestors = [];
  for (let n = el.parentElement; n && ancestors.length < 6; n = n.parentElement) {
    ancestors.push(compact(n));
    if (n === sc) break;
  }
  return {
    ...compact(el),
    turn: turn ? { ordinal: order.indexOf(turn.getAttribute('data-turn-key')), of: order.length, role: turn.querySelector('[data-message-author-role="user"], [data-user-message-bubble]') ? 'user' : turn.querySelector('[data-message-author-role="assistant"]') ? 'assistant' : null } : null,
    block: block ? { index: [...block.parentElement.children].indexOf(block), tag: block.tagName.toLowerCase(), self: block === el } : null,
    subtreeElements: el.getElementsByTagName('*').length,
    ancestors,
  };
}
