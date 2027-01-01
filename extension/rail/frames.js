// Isolated world. Where the rail's view runs (`ButterRailFrames`), for rail/rail.js. The host in
// ChatGPT's page holds the page's own view (rail/view.js) and, above it, two transparent frames of the
// extension:
// - the rail frame (rail/frame.html), a strip as high as the window at the rail's side of the chat, wide
//   enough for the widest card and its shadow. It draws the ticks, the wave and the plain card, and never takes
//   the pointer;
// - the pointer sheet above it (rail/sheet.html), exactly over the rail, which does, during a jump.
// They run in the extension's process and talk over a port of their own, so a hover needs nothing of the
// page, which may be blocked. The page's own view draws all until the frame has drawn the same (`take`). Then
// its ticks and its plain card stay there unseen (`data-unseen`): they have the focus, the keys (rail/keys.js),
// the names and, but for a jump, the pointer (rail/owner.js). The card with bookmark rows is always the page's,
// seen, above the frames. This module gives the frames their ports (rail/hello.js), places them, and gives the
// page the presses it would have had (rail/input.js).
// Once up, both are watched, the sheet through the rail frame (`ping`): a visible rail whose sheet is
// gone would take no clicks. A frame that loads afresh (moved in the page, or "Reload frame") starts all again.
// When the frames can't be used (there is no extension page to load, as in an incognito tab, they do
// not answer within WAIT ms, or their process is gone), the page's view goes on drawing, or does again.
(() => {
  const WAIT = 3000, // ms for the frames to say hello
    START = 12000, // for their first answer after it
    ANSWER = 600, // and to answer a ping later on
    STEP = 100, // of all three
    ORPHAN = 5000; // between pings once no connection can tell of a frame's end
  const STARTS = 4; // sets of frames to try in a page's life
  const CLOSE = 5, // ms the two clocks are to be known to, asked for this many times at most
    TRIES = 8;
  const CARD_W = 320, // the widest card (.card in rail/style.js)
    SHADOW = 48; // px beside the rail and the card that their shadows need at most
  const CSS = `
    iframe { position: fixed; border: 0; background: transparent; color-scheme: light; pointer-events: none; }
    .frame { top: 0; height: 100vh; }
    :host(:not([data-unseen])) .frame { opacity: 0; }
    :host([data-unseen]) .rail { opacity: 0 !important; transition: none !important; will-change: auto; }
    :host([data-unseen]) .rail * { animation: none !important; transition: none !important; }
    :host([data-unseen]) .cardpos { z-index: 1; }
    :host([data-unseen]) .card:not(.qb) { clip-path: inset(50%); }
    :host([data-on][data-unseen]) .sheet.up { pointer-events: auto; }
    :host([data-drag]) iframe { pointer-events: none !important; }`;
  let slots = 0; // the frames of this tab's rails, by their URL's hash

  // The two ends of a port within this script: a message arrives at once.
  const pair = () => {
    const a = {},
      b = {};
    a.postMessage = (data) => b.onmessage({ data });
    b.postMessage = (data) => a.onmessage({ data });
    return [a, b];
  };

  // `host`, `root`: the rail's host in the page and its shadow root. `connect(port, view)`: a view is up
  // (`page` or `frame`): the page half's facts and messages go to `port`, until `disconnect(port)`.
  // `hear(message)`: one of a view's intents.
  function ButterRailFrames({ host, root, connect, disconnect, hear }) {
    const { RAIL_W } = globalThis.ButterRailModel,
      { isReaderInput } = globalThis.ButterLeaveGesture;
    let frame = null, // the rail frame, or null without one
      sheet = null, // the pointer sheet
      up = false, // both have answered: the frame's view hears the facts
      port = null, // the frame's view's
      timer = 0, // waits for the frames' hello, or for an answer to a ping
      skew = 0, // the frames' clock less the page's
      slack = Infinity; // and how far off that may be
    const put = (el, css) => {
      for (const [name, px] of Object.entries(css))
        if (el.style[name] !== `${px}px`) el.style[name] = `${px}px`;
    };
    const own = {
      input({ event }) {
        ButterRailInput.replay(host, event);
        owner.sheet(event.type);
      },
      press: (m) => owner.press({ ...m, at: m.at - skew }),
      answer: (m) => owner.answer(m),
      over: (m) => view.pointer.over({ ...m, at: m.at - skew }),
      clicked: () => view.clicked(),
      drawn(m) {
        take();
        hear(m);
      },
    };

    // ---- The page's own view, there from the start.
    const [mine, its] = pair();
    mine.onmessage = ({ data }) => {
      if (data.type === 'remove' && data.keyboard) owner.once(() => hear(data));
      else hear(data);
    };
    const view = ButterRailView({
      host,
      root,
      port: its,
      tell: (type, fields) => port?.postMessage({ type, ...fields }),
    });
    const taken = () => host.hasAttribute('data-unseen');
    const owner = ButterRailOwner({
      host,
      root,
      keys: view.keys,
      change(sheeted) {
        sheet.classList.toggle('up', sheeted);
        view.pointer.owner(!sheeted);
      },
      ask: (n) => port?.postMessage({ type: 'ask', n }),
      slack: () => slack,
    });
    // The frame has drawn the rail: it goes on from here, in one and the same frame of the page.
    const take = () => {
      if (taken()) return;
      host.setAttribute('data-unseen', '');
      view.see(false);
      owner.run(true);
    };

    // Escape in the page ends a jump.
    const escape = (e) => {
      if (up && e.key === 'Escape' && isReaderInput(e)) owner.cancelled();
    };
    addEventListener('keydown', escape, { capture: true });

    // The page's part of a press that may have its other part on a sheet (rail/press.js).
    const half = (e) => {
      if (!up || !isReaderInput(e)) return;
      const [el] = e.composedPath();
      port.postMessage({
        ...{ type: 'half', press: e.type === 'mousedown', x: e.clientX, y: e.clientY },
        // On the sheet itself, as Chrome does not send it there yet: to the browser another thing than the tick.
        by: el === sheet ? 'stray' : 'page',
        on: el.getRootNode?.() === root && !!el.closest('.rail, .sheet'),
        button: e.button,
        at: performance.timeOrigin + e.timeStamp + skew,
      });
    };
    for (const type of ['mousedown', 'mouseup']) addEventListener(type, half, { capture: true });

    // A file or text dragged over the page passes the frames by, to ChatGPT's own drop target.
    const drag = (on) => (e) => {
      if (on || e.type !== 'dragleave' || !e.relatedTarget) host.toggleAttribute('data-drag', on);
    };
    addEventListener('dragenter', drag(true), { capture: true });
    for (const type of ['dragleave', 'drop', 'dragend'])
      addEventListener(type, drag(false), { capture: true });

    // `then()` after `ms` in which the page could have heard an answer: counted in short steps, so that a
    // stall, after which a timer can be due before the answer that came meanwhile is read, is one step.
    const wait = (ms, then) => {
      clearTimeout(timer);
      let left = Math.ceil(ms / STEP);
      const step = () => {
        if (left-- <= 0) return then();
        timer = setTimeout(step, STEP);
      };
      step();
    };
    // Takes the frames away, with their ports and what they had of the pointer: nothing of them stays.
    const clear = () => {
      stop();
      clearTimeout(timer);
      timer = 0;
      owner.run(false);
      view.pointer.owner(true);
      for (const el of [frame, sheet]) el?.remove();
      if (port) disconnect(port);
      frame = sheet = port = null;
      up = false;
      slack = Infinity;
      if (!taken()) return;
      host.removeAttribute('data-unseen');
      view.see(true);
    };

    // ---- The view in the frames.
    const nothing = () => {}; // not made where it would keep old frames' ports alive
    let stop = nothing, // forgets the frames there are
      starts = 0,
      last = null, // where the frames were placed last
      edge = 0;
    const framed = () => {
      let url;
      try {
        url = (file) => chrome.runtime.getURL(file);
        if (new URL(url('')).protocol !== 'chrome-extension:') return clear();
        // An incognito tab has no process for a page of an extension that also runs outside.
        if (chrome.extension?.inIncognitoContext || ++starts > STARTS) return clear();
      } catch {
        return clear(); // no extension, or one reloaded since this page opened
      }
      const { port1: page, port2: theirs } = new MessageChannel(),
        toSheet = new MessageChannel(); // the rail frame's port to the sheet
      const { origin } = new URL(url('')); // the extension's own: a frame navigated elsewhere hears nothing
      let pings = 0, // how often the frames were asked
        sent = 0, // when they were last
        fresh = false; // a frame said hello again, as another document
      const links = new Set(); // the frames' connections
      // Is each frame there? The page asks the rail frame, which asks the sheet.
      const check = () => {
        if (port !== page) return; // not up yet, or no longer the frames there are
        wait(ANSWER, lost);
        ping();
      };
      const ping = () => {
        sent = performance.now();
        page.postMessage({ type: 'ping', n: ++pings });
      };
      // A frame that did not answer: begin again if another document came up in it, else do without.
      const lost = () => {
        if (!fresh) return clear();
        clear();
        framed();
      };
      const pong = (m) => {
        if (m.n !== pings) return; // to an earlier question
        clearTimeout(timer);
        timer = 0;
        fresh = false;
        // Two clocks may differ by more than the time between a press and a key; the quickest answer
        // tells best by how much.
        const now = performance.now(),
          off = (now - sent) / 2;
        if (off < slack) {
          slack = off;
          skew = m.at - performance.timeOrigin - (now + sent) / 2;
        }
        if (slack > CLOSE && pings < TRIES) setTimeout(check, ANSWER);
        if (up) return;
        up = true;
        port = page;
        page.onmessage = ({ data }) =>
          data.type === 'pong' ? pong(data) : (own[data.type] ?? hear)(data);
        connect(page, 'frame');
        view.keys.told(true); // before it draws, as it goes on from what the reader sees
      };
      const make = (name, file, ports) => {
        const el = document.createElement('iframe'),
          slot = `${name}${++slots}`;
        el.className = name;
        el.src = `${url(file)}#${slot}`;
        el.addEventListener('load', check);
        root.append(el);
        return { el, slot, ports, token: null };
      };
      const hello = ({ slot, token }, connection) => {
        const at = all.find((x) => x.slot === slot);
        if (!at) return;
        // Another document in the frame, which has no port; or one of the page's own making with the
        // frame's address, which gets nothing. The frame's own answer tells.
        if (at.token && at.token !== token) {
          fresh = true;
          return check();
        }
        links.add(connection);
        connection.onDisconnect.addListener(() => {
          links.delete(connection);
          // Its process is gone (Chrome then paints a grey box over the chat), or the extension was
          // reloaded or switched off, which leaves the frames running.
          if (up) check();
          else lost();
        });
        at.token = token;
        at.el.contentWindow.postMessage({ token }, origin, at.ports);
        at.ports = null;
        if (all.some((x) => x.ports)) return;
        page.onmessage = ({ data }) => data.type === 'pong' && pong(data);
        // They have said hello, so they are there, though perhaps busy; one that dies loses its
        // connection, which ends the wait.
        wait(START, lost);
        ping();
      };
      const connected = (connection) => {
        if (connection.name === 'butter-rail') connection.onMessage.addListener(hello);
      };
      // A frame taken out says nothing. And once the extension was reloaded or switched off, which
      // leaves the frames running, this script hears of no connection any more.
      const kept = new MutationObserver(check);
      const orphan = setInterval(() => {
        if (!timer && (links.size < all.length || !chrome.runtime?.id)) check();
      }, ORPHAN);
      stop = () => {
        page.close();
        for (const p of all.flatMap((x) => x.ports ?? [])) p.close();
        kept.disconnect();
        clearInterval(orphan);
        all.length = 0;
        page.onmessage = null;
        try {
          chrome.runtime.onConnect.removeListener(connected);
          for (const connection of links) connection.disconnect();
        } catch {
          // the extension is gone, and its events with it
        }
        stop = nothing;
      };
      const all = [];
      all.push(make('frame', 'rail/frame.html', [theirs, toSheet.port1]));
      all.push(make('sheet', 'rail/sheet.html', [toSheet.port2]));
      [frame, sheet] = all.map((x) => x.el);
      // The names and the focus are the page's own view's.
      for (const el of [frame, sheet]) {
        el.setAttribute('aria-hidden', 'true');
        el.tabIndex = -1;
      }
      // For a frame or two after the sheet comes up, Chrome still sends the page what lands on it.
      const box = sheet;
      for (const type of ['pointermove', 'mousedown', 'click', 'wheel'])
        box.addEventListener(type, (e) => view.pointer.stray(e, box.getBoundingClientRect().left));
      kept.observe(root, { childList: true });
      if (last) place(...last);
      chrome.runtime.onConnect.addListener(connected);
      wait(WAIT, clear);
    };

    // The rail's seat (rail/model.js `seat`) at pixel ratio `dpr`: puts the frames there, on whole
    // device pixels.
    const place = (seat, dpr) => {
      const { y, height, right } = seat;
      last = [seat, dpr];
      if (!frame) return;
      edge = right > SHADOW ? Math.floor((right - SHADOW) * dpr) / dpr : 0;
      const width = right - edge + RAIL_W + 8 + CARD_W + SHADOW;
      put(frame, { right: edge, width: Math.ceil(width * dpr) / dpr });
      put(sheet, { right, top: y, width: RAIL_W, height });
    };

    connect(mine, 'page');
    return {
      start: framed,
      place,
      jump: owner.jump,
      cancelled: owner.cancelled,
      // How far the view's right edge is from the window's: the rail frame's, or none in the page.
      get edge() {
        return up ? edge : 0;
      },
    };
  }
  Object.assign(ButterRailFrames, { CSS });
  globalThis.ButterRailFrames = ButterRailFrames;
})();
