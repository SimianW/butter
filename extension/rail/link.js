// Isolated world, no DOM. The page half's end of the rail's ports (`ButterRailLink`): tells each view
// (rail/view.js: the page's, and the rail frame's) what changed, and only that. rail/rail.js gives it
// `read()`, the facts as they are now, each `[name, signature, value()]`; `publish()` compares the
// signatures with what a view was last sent and posts one `state` message with the facts that differ. The first change of a frame goes out at
// the end of its task, later ones together in the next frame, so there is at most one message per
// frame, and none while nothing changes. A view that connects anew hears every fact.
// test/rail-link.test.mjs drives it directly.
(() => {
  function ButterRailLink(
    read,
    { task = queueMicrotask, frame = (f) => requestAnimationFrame(f) } = {},
  ) {
    const views = new Map(); // a view's port -> the signatures it was last sent, by name
    let due = false, // a publish waits for the end of its task
      held = false, // a message went out in this frame
      late = false; // and something may have changed since
    const flush = () => {
      if (!views.size) return;
      const facts = read();
      let any = false;
      for (const [port, sent] of views) {
        const state = {};
        for (const [name, signature, value] of facts) {
          if (sent.has(name) && sent.get(name) === signature) continue;
          sent.set(name, signature);
          state[name] = value();
        }
        if (!Object.keys(state).length) continue;
        port.postMessage({ type: 'state', ...state });
        any = true;
      }
      if (!any || held) return;
      held = true;
      frame(() => {
        held = false;
        if (late) flush();
        late = false;
      });
    };
    return {
      connect(next) {
        views.set(next, new Map());
        flush();
      },
      disconnect: (port) => views.delete(port),
      publish() {
        if (due) return;
        due = true;
        task(() => {
          due = false;
          if (held) late = true;
          else flush();
        });
      },
      // A single message, after every fact the view has not heard yet.
      send(message) {
        flush();
        for (const port of views.keys()) port.postMessage(message);
      },
    };
  }
  globalThis.ButterRailLink = ButterRailLink;
  if (typeof module !== 'undefined') module.exports = ButterRailLink;
})();
