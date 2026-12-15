// Dev build only. MAIN world, after dev/recorder.js and dev/sources.js: records the rail trace's
// events (dev/rail-trace.js) for 30 s, and builds a snapshot when dev/content.js asks. Reads only
// Butter's own diagnostics and the page structure the diagnostics snippets read; no page text, no
// requests.
(() => {
  const recorder = ButterDevRecorder.createRecorder();

  // Which conversation the page is on, as a per-page ordinal (0 for the one it loaded on). The
  // address says which; its ID is compared here and never stored. A switch is recorded as a
  // `conversation` event, before any event from the new one.
  let convId = null,
    conversation = 0;
  const readConv = () => /\/c\/([0-9a-f-]{36})/.exec(location.pathname)?.[1] ?? null;
  convId = readConv();
  const currentConversation = () => {
    const id = readConv();
    if (id !== convId) {
      convId = id;
      conversation++;
      recorder.record('conversation', { conversation }, performance.now());
    }
  };
  // ChatGPT switches chats without a page load.
  setInterval(currentConversation, 250);

  // The rail trace's events, from the isolated world (dev/rail-trace.js).
  document.addEventListener('butter-dev-rail', (e) => {
    let m;
    try {
      m = JSON.parse(e.detail);
    } catch {
      return;
    }
    if (typeof m?.type !== 'string') return;
    currentConversation();
    recorder.record(m.type, m.fields, performance.now());
  });

  // The snapshot's `rail` part: the rail trace answers inside this dispatch, once per snapshot
  // (read on its first part). The questions' ids are compared with ChatGPT's turn order here and
  // never stored: `order.missing` lists the rail questions the order lacks, by rail index.
  const railPart = () => {
    let reply = null;
    const ask = () => {
      if (reply) return reply;
      let detail = null;
      const receive = (e) => {
        if (typeof e.detail === 'string') detail = e.detail;
      };
      document.addEventListener('butter-dev-rail-snapshot-response', receive);
      document.dispatchEvent(new CustomEvent('butter-dev-rail-snapshot-request'));
      document.removeEventListener('butter-dev-rail-snapshot-response', receive);
      try {
        reply = detail === null ? { unavailable: 'missing' } : JSON.parse(detail);
      } catch {
        reply = { unavailable: 'error' };
      }
      return reply;
    };
    const part = (fn) => () => {
      const r = ask();
      return r.unavailable ? { unavailable: r.unavailable } : fn(r);
    };
    return {
      order: part(({ ids }) => {
        const sc = ButterDevSources.scrollerOf(document);
        if (!sc) return { unavailable: 'no-scroller' };
        const order = ButterDevSources.turnOrder(sc),
          known = new Set(order.ids);
        return {
          questions: ids.length,
          count: order.ids.length,
          fiberFound: order.fiberFound,
          missing: ids.flatMap((id, i) => (known.has(id) ? [] : [i])),
        };
      }),
      state: part((r) => r.state),
      ticks: part((r) => r.ticks),
    };
  };

  document.addEventListener('butter-dev-snapshot-request', (e) => {
    let request;
    try {
      request = JSON.parse(e.detail);
    } catch {
      return;
    }
    currentConversation();
    const now = performance.now(),
      date = new Date();
    // The turn order is read here, before any of the DOM reads the snapshot runs below.
    let page;
    try {
      page = ButterDevSources.collect({ document, getComputedStyle });
    } catch {
      page = { turns: { unavailable: 'error' } };
    }
    const snapshot = recorder.snapshot({
      now,
      date,
      bug: request.bug,
      round: request.round,
      version: request.version,
      trigger: request.trigger,
      sources: {
        settings: () => request.settings,
        turns: page.turns,
        rail: railPart(),
        failures: () => request.failures,
      },
    });
    document.dispatchEvent(
      new CustomEvent('butter-dev-snapshot-response', {
        detail: ButterDevRecorder.serialize(snapshot),
      }),
    );
  });
})();
