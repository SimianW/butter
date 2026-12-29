// Isolated world. Where the rail's view runs (`ButterRailFrames`), for rail/rail.js. The host in
// ChatGPT's page holds two transparent frames of the extension:
// - the rail frame (rail/frame.html), a strip as high as the window at the rail's side of the chat, wide
//   enough for the widest card and its shadow. It draws the whole rail and never takes the pointer,
//   except while a card with bookmark rows shows;
// - the pointer sheet (rail/sheet.html), exactly the rail's box, above it, which takes the pointer.
// Both run in the extension's process and talk over a port of their own, so a hover needs nothing of the
// page, which may be blocked. This module gives the frames their ports (rail/hello.js), places them,
// passes the pointer to the card and back, and gives the page the input it would have had
// (rail/input.js).
// A click on the rail leaves the keyboard focus in the page. The rail's keys still work on the clicked
// tick right after it, as they do when a click focuses the tick: the next such key goes to the frame.
// When the frames can't be used (there is no extension page to load, as in an incognito tab, they do
// not answer within WAIT ms, or their process is gone), the view is drawn in the page instead, over the same messages.
(() => {
  const WAIT = 3000; // ms for the frames to say hello
  const CARD_W = 320, // the widest card (.card in rail/style.js)
    SHADOW = 48; // px beside the rail and the card that their shadows need at most
  const CSS = `
    iframe { position: fixed; border: 0; background: transparent; color-scheme: light; pointer-events: none; }
    .frame { top: 0; height: 100vh; }
    :host([data-on]) .frame.takes, :host([data-on]) .sheet { pointer-events: auto; }
    :host([data-drag]) iframe { pointer-events: none !important; }`;
  const RAIL_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'Enter', ' ', 'Tab'];
  let slots = 0; // the frames of this tab's rails, by their URL's hash

  // `host`, `root`: the rail's host in the page and its shadow root. `connect(port)`: the view is up;
  // the page half's facts and messages go to `port`. `hear(message)`: one of the view's intents.
  // `holds(id)`: whether the stop `id` (a question, or EARLIER) has a bookmark card.
  function ButterRailFrames({ host, root, connect, hear, holds }) {
    const { RAIL_W, EARLIER } = globalThis.ButterRailModel,
      { isReaderInput } = globalThis.ButterLeaveGesture;
    let frame = null, // the rail frame, or null once the view is in the page
      sheet = null,
      port = null,
      timer = 0, // waits for the frames' hello, or for an answer to a ping
      card = null, // the card that takes the pointer: { n, box }
      over = null, // whether the page last saw the pointer on it; null: the frames have the pointer
      stop = null; // the stop last clicked with the pointer, while its keys are the rail's

    // ---- The pointer on a bookmark card.
    // When the pointer came to a frame, on the machine's clock. The page hears of its last moves before
    // that afterwards, in its next frame or once it is no longer busy: they say nothing of now.
    let came = 0;
    const late = (e) => performance.timeOrigin + e.timeStamp <= came + 1;
    const takes = (on) => frame?.classList.toggle('takes', on);
    const onCard = (e) => {
      if (late(e)) return;
      const { left, right, top, bottom } = card.box,
        now = e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom;
      if (now) takes(true);
      if (now === over) return;
      over = now;
      port.postMessage({ type: 'card', n: card.n, over });
    };
    const cardAt = ({ n, box, pointing }) => {
      const was = !!card;
      card = box && { n, box };
      over = null;
      if (!box) takes(false);
      else if (pointing) takes(true);
      if (was !== !!box)
        (box ? addEventListener : removeEventListener)('pointermove', onCard, { capture: true });
      port.postMessage({ type: 'card', n });
    };
    // The pointer is over the page: it has left the rail. (The sheet says so itself, unless the event
    // got lost.) One look per visit.
    let visit = 0;
    const away = (e) => {
      if (late(e)) return;
      removeEventListener('pointermove', away, { capture: true });
      port.postMessage({ type: 'away', visit });
      visit = 0;
    };
    const own = {
      pong() {
        clearTimeout(timer);
        timer = 0;
      },
      card: cardAt,
      out() {
        takes(false);
        over = null;
      },
      reach(m) {
        over = null;
        came = m.at ?? 0;
        if (m.visit && !visit) addEventListener('pointermove', away, { capture: true });
        visit = m.visit ?? visit;
        hear(m);
      },
      input({ event, beside }) {
        if (!beside) return ButterRailInput.replay(host, event);
        own.out();
        ButterRailInput.under(host, event);
      },
    };

    // ---- Keys in the page: Escape puts the three dots' card away; the rail's keys after a click on it.
    const key = (e) => {
      if (!frame || !port || !isReaderInput(e)) return;
      if (e.key === 'Escape') return port.postMessage({ type: 'escape' });
      if (stop == null || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      const id = stop;
      if (!RAIL_KEYS.includes(e.key) || e.ctrlKey || e.altKey || e.metaKey) stop = null;
      else if (e.key !== 'ArrowLeft' || holds(id)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.key !== 'Enter' && e.key !== ' ') {
          stop = null; // the frame has the focus from here on
          frame.focus();
        }
        port.postMessage({ type: 'key', key: e.key, back: e.shiftKey, id });
      }
    };
    addEventListener('keydown', key, { capture: true });
    // Until the reader presses elsewhere, or the focus moves in the page.
    const elsewhere = (e) => {
      if (isReaderInput(e)) stop = null;
    };
    for (const type of ['pointerdown', 'focusin'])
      addEventListener(type, elsewhere, { capture: true });

    // A file or text dragged over the page passes the frames by, to ChatGPT's own drop target.
    const drag = (on) => (e) => {
      if (on || e.type !== 'dragleave' || !e.relatedTarget) host.toggleAttribute('data-drag', on);
    };
    addEventListener('dragenter', drag(true), { capture: true });
    for (const type of ['dragleave', 'drop', 'dragend'])
      addEventListener(type, drag(false), { capture: true });

    const listen = (p, then) => {
      port = p;
      p.onmessage = ({ data }) => {
        if ((data.type === 'go' || data.type === 'earlier') && data.pointer)
          stop = data.type === 'go' ? data.id : EARLIER;
        (own[data.type] ?? hear)(data);
      };
      then(p);
    };

    // A frame's connection ended. Its process is gone (Chrome then paints a grey box over the chat), or
    // the extension was reloaded or switched off, which leaves the frames running: ask the view.
    const check = () => {
      if (!frame || timer) return;
      port?.postMessage({ type: 'ping' });
      // Two turns, as a busy page may have the answer still in its queue.
      timer = setTimeout(() => (timer = setTimeout(local, 50)), 150);
    };

    // ---- The view in the page.
    const local = () => {
      clearTimeout(timer);
      removeEventListener('pointermove', onCard, { capture: true });
      frame?.remove();
      sheet?.remove();
      frame = sheet = card = stop = null;
      const { port1, port2 } = new MessageChannel();
      ButterRailView({ host, root, port: port2 });
      listen(port1, connect);
    };

    // ---- The view in the frames.
    const framed = (url) => {
      const { port1: page, port2: view } = new MessageChannel(),
        { port1: toSheet, port2: fromSheet } = new MessageChannel();
      const make = (name, file, ports) => {
        const el = document.createElement('iframe'),
          slot = `${name}${++slots}`;
        el.className = name;
        el.src = `${url(file)}#${slot}`;
        root.append(el);
        return { el, slot, ports };
      };
      const both = [
        make('frame', 'rail/frame.html', [view, toSheet]),
        make('sheet', 'rail/sheet.html', [fromSheet]),
      ];
      [frame, sheet] = both.map((x) => x.el);
      frame.setAttribute('aria-label', 'Butter');
      sheet.setAttribute('aria-hidden', 'true');
      sheet.tabIndex = -1;
      const { origin } = new URL(url('')); // the extension's own: a frame navigated elsewhere hears nothing
      const hello = (m, connection) => {
        const at = both.find((x) => x.slot === m.slot);
        if (!at || !frame) return;
        connection.onDisconnect.addListener(check);
        if (!at.ports) return; // it connected again
        at.el.contentWindow.postMessage({ token: m.token }, origin, at.ports);
        at.ports = null;
        if (both.some((x) => x.ports)) return;
        clearTimeout(timer);
        timer = 0;
        listen(page, connect);
      };
      const connected = (connection) => {
        if (connection.name === 'butter-rail') connection.onMessage.addListener(hello);
      };
      chrome.runtime.onConnect.addListener(connected);
      // A page busy since the start may have the hello still in its queue: look once more.
      const late = () => both.some((x) => x.ports) && local();
      timer = setTimeout(() => (timer = setTimeout(late, 500)), WAIT);
    };

    return {
      start() {
        let url = null;
        try {
          url = (file) => chrome.runtime.getURL(file);
          if (new URL(url('rail/frame.html')).protocol !== 'chrome-extension:') url = null;
          // An incognito tab has no process for a page of an extension that spans both.
          if (chrome.extension?.inIncognitoContext) url = null;
        } catch {
          url = null; // no extension, or one reloaded since this page opened
        }
        if (url) framed(url);
        else local();
      },
      // The rail's seat (rail/model.js `seat`) at pixel ratio `dpr`: puts the frames there, on whole
      // device pixels, and returns how far the rail frame's right edge is from the window's.
      place({ y, height, right }, dpr) {
        if (!frame) return 0;
        const edge = right > SHADOW ? Math.floor((right - SHADOW) * dpr) / dpr : 0,
          width = right - edge + RAIL_W + 8 + CARD_W + SHADOW;
        const set = (el, css) => {
          for (const [name, px] of Object.entries(css))
            if (el.style[name] !== `${px}px`) el.style[name] = `${px}px`;
        };
        set(frame, { right: edge, width: Math.ceil(width * dpr) / dpr });
        set(sheet, { right, top: y, width: RAIL_W, height });
        return edge;
      },
      get framed() {
        return !!frame;
      },
    };
  }
  Object.assign(ButterRailFrames, { CSS });
  globalThis.ButterRailFrames = ButterRailFrames;
})();
