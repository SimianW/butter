// Isolated world, no DOM. The page half's end of the rail's port (`ButterRailLink`): tells the view
// (rail/view.js) what changed, and only that. rail/rail.js gives it `read()`, the facts as they are
// now, each `[name, signature, value()]`; `publish()` compares the signatures with what was last sent
// and posts one `state` message with the facts that differ. The first change of a frame goes out at
// the end of its task, later ones together in the next frame, so there is at most one message per
// frame, and none while nothing changes. A view that connects anew hears every fact.
// test/rail-link.test.mjs drives it directly.
(() => {
  function ButterRailLink(
    read,
    { task = queueMicrotask, frame = (f) => requestAnimationFrame(f) } = {},
  ) {
    let port = null,
      sent = new Map(),
      due = false, // a publish waits for the end of its task
      held = false, // a message went out in this frame
      late = false; // and something may have changed since
    const flush = () => {
      if (!port) return;
      const state = {};
      let any = false;
      for (const [name, signature, value] of read()) {
        if (sent.has(name) && sent.get(name) === signature) continue;
        sent.set(name, signature);
        state[name] = value();
        any = true;
      }
      if (!any) return;
      port.postMessage({ type: 'state', ...state });
      if (held) return;
      held = true;
      frame(() => {
        held = false;
        if (late) flush();
        late = false;
      });
    };
    return {
      connect(next) {
        port = next;
        sent = new Map();
        flush();
      },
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
        port?.postMessage(message);
      },
    };
  }
  globalThis.ButterRailLink = ButterRailLink;
  if (typeof module !== 'undefined') module.exports = ButterRailLink;
})();
