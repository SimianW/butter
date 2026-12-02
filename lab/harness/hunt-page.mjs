// In-page probe for hunt-live.mjs (real sends on the live lab). Installed with page.evaluate after
// every navigation as window.__hunt. It measures frames, Long Animation Frames (attributed to
// Butter, ChatGPT or other by script source), keystroke-to-frame latency, the scroller's distance
// from the end every frame (pinned phase) and an on-screen anchor's drift (scrolled-up phase), and
// it checks a finished answer: blocks drawn invisible, Butter marks left behind, rendered text
// against the server's, and the rail's ticks and earlier stop. It returns numbers and attribute names, never text.
export function installHunt() {
  if (window.__hunt) return;
  const USER = '[data-user-message-bubble]', ANSWER = '[data-markdown-text-style="assistant-message"]';
  const vis = (el) => el && el.getClientRects().length && el.getBoundingClientRect().width > 0;
  const scroller = () => [...document.querySelectorAll('.thread-scroll-container')].find(vis) || null;
  const src = (u = '') => (u.startsWith('chrome-extension://') ? 'butter' : /chatgpt\.com|oaistatic|oaiusercontent/.test(u) ? 'chatgpt' : u ? 'other' : 'unknown');
  const q = (arr, p) => {
    if (!arr.length) return null;
    const s = [...arr].sort((a, b) => a - b);
    return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1);
  };
  const H = (window.__hunt = {
    rec: null,
    start(phase) {
      const r = (this.rec = { phase, t0: performance.now(), frames: [], loaf: [], keys: [], events: [], pin: [], anchor: null, drift: [], running: true });
      let last = performance.now();
      const loop = (t) => {
        if (!r.running) return;
        r.frames.push(t - last);
        last = t;
        const sc = scroller();
        if (sc && r.pinOn) r.pin.push(Math.round(sc.scrollHeight - sc.scrollTop - sc.clientHeight));
        if (r.anchor?.isConnected && sc) {
          const top = r.anchor.getBoundingClientRect().top;
          r.drift.push(Math.round(top - r.anchorTop - (r.anchorScroll - sc.scrollTop)));
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      r.po = new PerformanceObserver((l) => {
        for (const e of l.getEntries())
          r.loaf.push({
            t: Math.round(e.startTime - r.t0),
            dur: Math.round(e.duration),
            block: Math.round(e.blockingDuration),
            sl: e.styleAndLayoutStart ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart) : 0,
            scripts: e.scripts.map((s) => ({ src: src(s.sourceURL), file: (s.sourceURL || '').split('/').slice(-2).join('/').slice(0, 60), fn: (s.sourceFunctionName || '').slice(0, 40), inv: (s.invoker || '').slice(0, 50), dur: Math.round(s.duration), fsl: Math.round(s.forcedStyleAndLayoutDuration || 0) })),
          });
      });
      r.po.observe({ type: 'long-animation-frame', buffered: false });
      r.pe = new PerformanceObserver((l) => {
        for (const e of l.getEntries()) r.events.push({ name: e.name, dur: Math.round(e.duration), delay: Math.round(e.processingStart - e.startTime) });
      });
      r.pe.observe({ type: 'event', durationThreshold: 50 });
      r.onKey = (e) => {
        const t0 = e.timeStamp;
        requestAnimationFrame(() => setTimeout(() => r.keys.push(performance.now() - t0)));
      };
      addEventListener('keydown', r.onKey, true);
    },
    pin(on) { if (this.rec) this.rec.pinOn = on; },
    // Pick the block at the scroller's centre as the anchor; its drift is how far it moved beyond
    // the user's own scrolling.
    anchorAt() {
      const r = this.rec, sc = scroller();
      if (!r || !sc) return false;
      const b = sc.getBoundingClientRect();
      let el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      while (el && el !== sc && el.getBoundingClientRect().height > b.height * 0.6) el = el.firstElementChild;
      if (!el || el === sc) return false;
      r.anchor = el; r.anchorTop = el.getBoundingClientRect().top; r.anchorScroll = sc.scrollTop;
      return true;
    },
    anchorOff() { if (this.rec) this.rec.anchor = null; },
    stop() {
      const r = this.rec;
      if (!r) return null;
      r.running = false; r.po.disconnect(); r.pe.disconnect();
      removeEventListener('keydown', r.onKey, true);
      const wall = performance.now() - r.t0, f = r.frames.slice(2);
      const bySrc = {};
      for (const e of r.loaf) for (const s of e.scripts) bySrc[s.src] = (bySrc[s.src] || 0) + s.dur;
      const butterFns = {};
      for (const e of r.loaf) for (const s of e.scripts) if (s.src === 'butter') {
        const k = `${s.file} ${s.fn || s.inv}`;
        butterFns[k] = (butterFns[k] || 0) + s.dur;
      }
      const top = [...r.loaf].sort((a, b) => b.dur - a.dur).slice(0, 5);
      const drift = r.drift.map(Math.abs);
      return {
        phase: r.phase, wallMs: Math.round(wall),
        frames: f.length, fps: +(f.length / (wall / 1000)).toFixed(1), p50: q(f, 0.5), p95: q(f, 0.95), max: f.length ? Math.round(Math.max(...f)) : null,
        over50: f.filter((x) => x > 50).length, over100: f.filter((x) => x > 100).length,
        loafN: r.loaf.length, loafBlock: r.loaf.reduce((s, e) => s + e.block, 0), loafMax: Math.max(0, ...r.loaf.map((e) => e.dur)),
        scriptBySrc: bySrc, butterFns: Object.entries(butterFns).sort((a, b) => b[1] - a[1]).slice(0, 6),
        topLoaf: top,
        keysN: r.keys.length, keyP50: q(r.keys, 0.5), keyP95: q(r.keys, 0.95), keyMax: r.keys.length ? Math.round(Math.max(...r.keys)) : null,
        slowEvents: r.events.length, slowEventMax: Math.max(0, ...r.events.map((e) => e.dur)),
        pinN: r.pin.length, pinMax: r.pin.length ? Math.max(...r.pin) : null, pinOver: r.pin.filter((x) => x > 200).length,
        driftN: drift.length, driftMax: drift.length ? Math.max(...drift) : null, driftOver: drift.filter((x) => x > 40).length,
      };
    },
    geo() {
      const sc = scroller();
      return sc ? { y: Math.round(sc.scrollTop), h: sc.scrollHeight, ch: sc.clientHeight, fromEnd: Math.round(sc.scrollHeight - sc.scrollTop - sc.clientHeight) } : null;
    },
    box() {
      const sc = scroller();
      if (!sc) return null;
      const b = sc.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    },
    // The newest answer's id and text length: cheap enough to poll while it streams. A count of
    // answers would not do, since ChatGPT unmounts turns far from the view.
    lastAnswer() {
      const md = [...(scroller() || document).querySelectorAll(ANSWER)].at(-1);
      return { id: md?.closest('[data-chatgpt-selection-message-id]')?.getAttribute('data-chatgpt-selection-message-id') || null, len: md?.textContent.length || 0 };
    },
    streaming() {
      return !!document.querySelector('[data-talvt-turn-state="in_progress"], [data-testid="stop-button"], button[aria-label*="Stop" i]');
    },
    counts() {
      const sc = scroller() || document;
      return {
        user: sc.querySelectorAll(USER).length,
        assistant: sc.querySelectorAll(ANSWER).length,
        nodes: document.getElementsByTagName('*').length,
        path: location.pathname.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>'),
        convId: (/\/c\/([0-9a-f-]{36})/.exec(location.pathname) || [])[1] || null,
        butterOff: document.documentElement.getAttribute('data-butter-off'),
        nav: !!document.querySelector('chatgpt-butter-nav'),
      };
    },
    // Checks on the last answer once it is done. Every number here is judged in hunt-live.mjs.
    check() {
      const sc = scroller() || document;
      const md = [...sc.querySelectorAll(ANSWER)].at(-1);
      const last = md?.closest('[data-turn-key]') || md;
      const blocks = md ? [...md.children] : [];
      const view = (scroller() || document.documentElement).getBoundingClientRect();
      let invisible = 0, invisibleInView = 0, cvAuto = 0;
      for (const b of blocks) {
        const s = getComputedStyle(b), r = b.getBoundingClientRect();
        const hidden = s.opacity === '0' || s.visibility === 'hidden';
        if (hidden) invisible++;
        if (hidden && r.bottom > view.top + 10 && r.top < view.bottom - 10 && r.height > 0) invisibleInView++;
        if (s.contentVisibility === 'auto') cvAuto++;
      }
      const marks = {};
      for (const el of [last, ...(last ? last.querySelectorAll('*') : [])]) {
        if (!el) continue;
        for (const a of el.getAttributeNames()) if (a.startsWith('data-butter')) marks[a] = (marks[a] || 0) + 1;
      }
      const page = {};
      for (const el of document.querySelectorAll('[data-butter-settle], [data-butter-veil], [data-butter-unrendered]'))
        for (const a of ['data-butter-settle', 'data-butter-veil', 'data-butter-unrendered']) if (el.hasAttribute(a)) page[a] = (page[a] || 0) + 1;
      const navRoot = document.querySelector('chatgpt-butter-nav')?.shadowRoot;
      const more = navRoot?.querySelector('button.more');
      return {
        blocks: blocks.length, invisible, invisibleInView, cvAuto, marks, pageMarks: page,
        textLen: md?.innerText.length ?? 0,
        ticks: navRoot ? navRoot.querySelectorAll('.tick').length : null,
        // The rail's earlier stop (the three dots): shown while older history is not loaded.
        earlier: navRoot ? !!more && !more.hidden && !!vis(more) : null,
        msgId: md?.closest('[data-chatgpt-selection-message-id]')?.getAttribute('data-chatgpt-selection-message-id') || null,
      };
    },
    // Hit-test 7 points down the text column: blocks under them drawn at opacity 0 or skipped.
    veilProbe() {
      const sc = scroller();
      if (!sc) return null;
      const b = sc.getBoundingClientRect();
      let veiled = 0, tested = 0;
      for (let i = 1; i <= 7; i++) {
        const el = document.elementFromPoint(b.left + b.width / 2, b.top + (b.height * i) / 8);
        if (!el || !el.closest('[data-turn-key]')) continue;
        tested++;
        for (let e = el; e && e !== sc; e = e.parentElement) if (getComputedStyle(e).opacity === '0') { veiled++; break; }
      }
      return { veiled, tested };
    },
  });
  void H;
}

// Text coverage: the share of the server answer's words (Latin words of 3+ letters, and CJK
// characters) that appear in the rendered answer. Runs in the page with the server text.
export function coverage([serverText, msgId]) {
  const sc = [...document.querySelectorAll('.thread-scroll-container')].find((e) => e.getClientRects().length) || document;
  const A = '[data-markdown-text-style="assistant-message"]';
  const el = (msgId && sc.querySelector(`[data-chatgpt-selection-message-id="${msgId}"] ${A}`)) || [...sc.querySelectorAll(A)].at(-1);
  const words = (t) => (t.toLowerCase().match(/[a-z]{3,}|[一-鿿]/g) || []);
  const want = words(serverText.replace(/\\[a-zA-Z]+/g, ' ').replace(/```[a-z]*\n?/g, ' '));
  const cover = (text) => {
    const have = new Set(words(text));
    return want.length ? +(1 - want.filter((w) => !have.has(w)).length / want.length).toFixed(3) : null;
  };
  // What a reader gets: the DOM's text (textContent), the rendered text (innerText) and a selection
  // of the whole answer (what copy puts on the clipboard).
  const sel = getSelection(), saved = sel.rangeCount ? sel.getRangeAt(0) : null;
  let selected = '';
  if (el) { const r = document.createRange(); r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r); selected = sel.toString(); sel.removeAllRanges(); if (saved) sel.addRange(saved); }
  const dom = el?.textContent || '', inner = el?.innerText || '';
  return { want: want.length, ratio: cover(dom), innerRatio: cover(inner), selRatio: cover(selected), domLen: dom.length, innerLen: inner.length, selLen: selected.length };
}
