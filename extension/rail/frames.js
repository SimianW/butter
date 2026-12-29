// Isolated world. Where the rail's view runs (`ButterRailFrames`), for rail/rail.js. The host in
// ChatGPT's page holds three transparent frames of the extension:
// - the rail frame (rail/frame.html), a strip as high as the window at the rail's side of the chat, wide
//   enough for the widest card and its shadow. It draws the whole rail and never takes the pointer;
// - two pointer sheets above it (rail/sheet.html), which do: one exactly over the rail, and one exactly
//   over the card while that has bookmark rows. All around them the pointer is the chat's.
// They run in the extension's process and talk over ports of their own, so a hover needs nothing of the
// page, which may be blocked. This module gives the frames their ports (rail/hello.js), places them,
// and gives the page the input it would have had (rail/input.js).
// Once up, all are watched, the sheets through the rail frame (`ping`): a visible rail whose sheet is
// gone would take no clicks. A frame that loads afresh (moved in the page, or "Reload frame") starts all again.
// When the frames can't be used (there is no extension page to load, as in an incognito tab, they do
// not answer within WAIT ms, or their process is gone), the view is drawn in the page instead, over the
// same messages.
(() => {
  const WAIT = 3000, // ms for the frames to say hello
    START = 12000, // for their first answer after it
    ANSWER = 600, // and to answer a ping later on
    STEP = 100, // of all three
    ORPHAN = 5000; // between pings once no connection can tell of a frame's end
  const STARTS = 4; // sets of frames to try in a page's life
  const CARD_W = 320, // the widest card (.card in rail/style.js)
    SHADOW = 48; // px beside the rail and the card that their shadows need at most
  const CSS = `
    iframe { position: fixed; border: 0; background: transparent; color-scheme: light; pointer-events: none; }
    .frame { top: 0; height: 100vh; }
    :host([data-on]) .sheet.up { pointer-events: auto; }
    :host([data-drag]) iframe { pointer-events: none !important; }`;
  let slots = 0; // the frames of this tab's rails, by their URL's hash

  // `host`, `root`: the rail's host in the page and its shadow root. `connect(port)`: the view is up;
  // the page half's facts and messages go to `port`. `hear(message)`: one of the view's intents.
  function ButterRailFrames({ host, root, connect, hear }) {
    const { RAIL_W } = globalThis.ButterRailModel,
      { isReaderInput } = globalThis.ButterLeaveGesture;
    let frame = null, // the rail frame, or null without one
      sheets = null, // { rail, card }
      up = false, // all have answered: the view is in the frame
      port = null, // the view's
      timer = 0, // waits for the frames' hello, or for an answer to a ping
      card = null, // the bookmark card: { n, box }
      over = null; // whether the page last saw the pointer on it; null: the frames have the pointer

    // ---- The pointer on a bookmark card before its sheet is there, as while the page was busy.
    // When the pointer came to a frame, on the machine's clock. The page hears of its last moves before
    // that afterwards, in its next frame or once it is no longer busy: they say nothing of now.
    let came = 0;
    const late = (e) => performance.timeOrigin + e.timeStamp <= came + 1;
    const onCard = (e) => {
      if (late(e)) return;
      const { left, right, top, bottom } = card.box,
        now = e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom;
      if (now === over) return;
      over = now;
      port.postMessage({ type: 'card', n: card.n, over });
    };
    const put = (el, css) => {
      for (const [name, px] of Object.entries(css))
        if (el.style[name] !== `${px}px`) el.style[name] = `${px}px`;
    };
    const cardAt = ({ n, box }) => {
      const was = !!card;
      card = box && { n, box };
      over = null;
      if (up) {
        sheets.card.classList.toggle('up', !!box);
        if (box)
          put(sheets.card, {
            left: box.left,
            top: box.top,
            width: box.right - box.left,
            height: box.bottom - box.top,
          });
      }
      if (was !== !!box)
        (box ? addEventListener : removeEventListener)('pointermove', onCard, { capture: true });
      const placed = () => port.postMessage({ type: 'card', n });
      if (!box || !up) return placed();
      // Its sheet takes the pointer from the page's next frame on, not before, and the page may be
      // blocked again until then. The view shows the rows only once that frame is done.
      requestAnimationFrame(() => setTimeout(() => up && placed(), 0));
    };
    // The pointer is over the page: it has left the rail. (The sheet says so itself, unless the event
    // got lost.) One look per visit.
    let visit = 0,
      gone = false; // the focus, by a key of the rail's
    const away = (e) => {
      if (late(e)) return;
      removeEventListener('pointermove', away, { capture: true });
      port.postMessage({ type: 'away', visit, at: performance.timeOrigin + e.timeStamp });
      visit = 0;
    };
    const own = {
      card: cardAt,
      reach(m) {
        over = null;
        came = m.at ?? 0;
        if (m.visit && !visit) addEventListener('pointermove', away, { capture: true });
        visit = m.visit ?? visit;
        hear(m);
      },
      input({ event, n, after }) {
        const was = document.activeElement;
        ButterRailInput.replay(host, event, after);
        // Whether a key moved the focus out of the frame. The page may not have seen yet that it is in
        // there: what had it before and has it still did not get it from this key.
        const now = document.activeElement;
        if (now === host) gone = false;
        else if (now !== was) gone = true;
        if (n) port.postMessage({ type: 'typed', n, moved: gone });
      },
    };

    // Escape in the page puts the three dots' card away.
    const escape = (e) => {
      if (up && e.key === 'Escape' && isReaderInput(e)) port.postMessage({ type: 'escape' });
    };
    addEventListener('keydown', escape, { capture: true });

    // A file or text dragged over the page passes the frames by, to ChatGPT's own drop target.
    const drag = (on) => (e) => {
      if (on || e.type !== 'dragleave' || !e.relatedTarget) host.toggleAttribute('data-drag', on);
    };
    addEventListener('dragenter', drag(true), { capture: true });
    for (const type of ['dragleave', 'drop', 'dragend'])
      addEventListener(type, drag(false), { capture: true });

    const listen = (p, more = {}) => {
      port = p;
      p.onmessage = ({ data }) => (more[data.type] ?? own[data.type] ?? hear)(data);
    };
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
      removeEventListener('pointermove', onCard, { capture: true });
      removeEventListener('pointermove', away, { capture: true });
      for (const el of [frame, ...Object.values(sheets ?? {})]) el?.remove();
      frame = sheets = card = null;
      up = false;
      visit = 0;
    };

    // ---- The view in the page.
    const local = () => {
      clear();
      const { port1, port2 } = new MessageChannel();
      ButterRailView({ host, root, port: port2 });
      listen(port1);
      connect(port1);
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
        if (new URL(url('')).protocol !== 'chrome-extension:') return local();
        // An incognito tab has no process for a page of an extension that also runs outside.
        if (chrome.extension?.inIncognitoContext || ++starts > STARTS) return local();
      } catch {
        return local(); // no extension, or one reloaded since this page opened
      }
      const { port1: page, port2: view } = new MessageChannel(),
        toRail = new MessageChannel(), // the rail frame's ports to the sheets
        toCard = new MessageChannel();
      const { origin } = new URL(url('')); // the extension's own: a frame navigated elsewhere hears nothing
      let pings = 0, // how often the frames were asked
        fresh = false; // a frame said hello again, as another document
      const links = new Set(); // the frames' connections
      // Is each frame there? The page asks the rail frame, which asks the sheet.
      const check = () => {
        if (!up) return;
        wait(ANSWER, lost);
        page.postMessage({ type: 'ping', n: ++pings });
      };
      // A frame that did not answer: begin again if another document came up in it, else do without.
      const lost = () => {
        if (!fresh) return local();
        clear();
        framed();
      };
      const pong = (m) => {
        if (m.n !== pings) return; // to an earlier question
        clearTimeout(timer);
        timer = 0;
        fresh = false;
        if (!up) {
          up = true;
          sheets.rail.classList.add('up');
          listen(page, { pong });
          connect(page);
        }
      };
      const make = (name, file, ports) => {
        const el = document.createElement('iframe'),
          slot = `${name}${++slots}`;
        el.className = file === 'rail/frame.html' ? 'frame' : `sheet over-${name}`;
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
        page.postMessage({ type: 'ping', n: ++pings });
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
      all.push(make('frame', 'rail/frame.html', [view, toRail.port1, toCard.port1]));
      all.push(make('rail', 'rail/sheet.html', [toRail.port2]));
      all.push(make('card', 'rail/sheet.html', [toCard.port2]));
      frame = all[0].el;
      sheets = { rail: all[1].el, card: all[2].el };
      frame.setAttribute('aria-label', 'Butter');
      for (const el of Object.values(sheets)) {
        el.setAttribute('aria-hidden', 'true');
        el.tabIndex = -1;
      }
      kept.observe(root, { childList: true });
      if (last) place(...last);
      chrome.runtime.onConnect.addListener(connected);
      wait(WAIT, local);
    };

    // The rail's seat (rail/model.js `seat`) at pixel ratio `dpr`: puts the frames there, on whole
    // device pixels.
    const place = (seat, dpr) => {
      last = [seat, dpr];
      const { y, height, right } = seat;
      if (!frame) return;
      edge = right > SHADOW ? Math.floor((right - SHADOW) * dpr) / dpr : 0;
      const width = right - edge + RAIL_W + 8 + CARD_W + SHADOW;
      put(frame, { right: edge, width: Math.ceil(width * dpr) / dpr });
      put(sheets.rail, { right, top: y, width: RAIL_W, height });
    };

    return {
      start: framed,
      place,
      // How far the view's right edge is from the window's: the rail frame's, or none in the page.
      get edge() {
        return up ? edge : 0;
      },
    };
  }
  Object.assign(ButterRailFrames, { CSS });
  globalThis.ButterRailFrames = ButterRailFrames;
})();
