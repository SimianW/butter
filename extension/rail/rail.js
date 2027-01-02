// Isolated world. History rail: one tick per question at the right edge of the chat. Hovering swells
// the ticks around the pointer like a wave and previews the question; clicking jumps to it.
// Questions come from history/conversation-main.js (ChatGPT's own API responses); the turn tracker
// (rail/turns.js) finds every turn ChatGPT mounts.
// This file is the rail's page half: what has to be in ChatGPT's page. It keeps the conversations and
// what the page says (in a rail presentation model, rail/model.js), installs the turn tracker (the
// scroller, its turns and the user's scrolling), the trip (rail/trip.js: a far jump's look) and the
// jump (rail/jump.js: glide, trip, pin), and hands the bookmarks over. What the reader sees and touches
// is the view (rail/view.js), which rail/frames.js runs in a frame of the extension, so that it keeps
// moving while ChatGPT blocks the page, and in the page for the keyboard. Each talks with the page half
// over a port, in plain data: the page half posts the facts that changed (`facts` below, through
// rail/link.js), the views post intents (`intents`).
// The first turn of a side chat (ChatGPT's second chat beside this one) starts a second rail, the
// side chat's: this function again, given the chat's model as `chat`. It has no bookmarks, which
// follow the URL's conversation, and no dev trace.
(function startRail(chat = null) {
  const model = ButterRailModel(chat?.beside());
  const { RAIL_W, EARLIER } = ButterRailModel;
  const zh = () => document.documentElement?.getAttribute('data-butter-lang') === 'zh';
  model.lang(zh());
  const railOff = () =>
    document.documentElement?.getAttribute('data-butter-off')?.split(' ').includes('rail');
  document.addEventListener('butter-settings', () => {
    model.lang(zh());
    if (host) {
      host.style.display = railOff() ? 'none' : '';
      host.inert = !!railOff();
    }
    if (railOff()) cancelJump('off');
    changed();
    link.publish();
  });
  // The dev build's trace hook (dev/rail-trace.js), which records a jump's steps in its bug file;
  // undefined in a store build. `fields()` runs only when the hook is there, so the store build
  // reads nothing for it. A hook that throws is ignored.
  const trace = (type, fields) => {
    const hook = chat ? null : globalThis.__butterRailTrace;
    if (!hook) return;
    try {
      hook(type, fields());
    } catch {
      // the rail goes on
    }
  };
  const convOfPath = () => /\/c\/([0-9a-f-]{36})/.exec(location.pathname)?.[1] ?? null;

  // ---- Messages per conversation: rail/conversations.js, inside the model. The chat's rail takes
  // them for both rails, whose models share the conversations; then each hears of them.
  let side = null; // the side chat's rail, from its first turn on
  if (!chat)
    document.addEventListener('butter-nav', (e) => {
      let m;
      try {
        m = JSON.parse(e.detail);
      } catch {
        return;
      }
      syncConv();
      if (m.type === 'page') model.page(m);
      else if (m.type === 'send') model.send(m);
      heard(m);
      side?.heard(m);
    });
  const heard = (m) => {
    syncConv();
    if ((m.conv ?? null) === model.conv) {
      // Earlier messages go in above every recorded turn and push them all down: forget where they were.
      if (m.type === 'page' && m.before) turns.forget();
      if (m.type === 'send') cancelJump('send'); // ChatGPT scrolls to the new question
    }
    changed();
  };

  // The URL names the chat's conversation, never the side chat's: that is the one its turns are in.
  const syncConv = (s) => {
    const c = chat ? model.holding(turns.keys(s)) : convOfPath();
    if (!model.open(c)) return; // also forgets the marks and the active question
    turns.forget();
    turns.reband();
    cancelJump('conversation');
    chats++;
    marksSent++;
    if (c) {
      opening = { end: performance.now() + 8000, sc: null, top: -1, height: -1, since: 0 };
      model.opening(true);
      cancelAnimationFrame(openRaf);
      openRaf = requestAnimationFrame(settleOpen);
    }
    changed();
  };
  setInterval(() => syncConv(), 700);

  // Opening layout mustn't light the whole rail before ChatGPT restores its scroll; a kept copy
  // may restore somewhere in the middle. The model predicts the latest question until the visible
  // chat's geometry is quiet for 350ms, then trusts the band. The cap also releases
  // stalled/never-mounted chats.
  let opening = null,
    openRaf = 0;
  const endOpening = () => {
    if (!opening) return;
    opening = null;
    model.opening(false);
    cancelAnimationFrame(openRaf);
    openRaf = 0;
    kick();
  };
  addEventListener('wheel', endOpening, { capture: true, passive: true });
  addEventListener('touchstart', endOpening, { capture: true, passive: true });
  const settleOpen = () => {
    openRaf = 0;
    if (!opening) return;
    const now = performance.now();
    if (now >= opening.end) {
      endOpening();
      return;
    }
    // The previous chat can remain visible after the URL changes; don't settle against its scroller.
    if (model.box?.width && model.items.some((x) => x.q != null && turns.el(x.id))) {
      const s = sc(),
        top = s.scrollTop,
        height = s.scrollHeight;
      if (s !== opening.sc || top !== opening.top || height !== opening.height) {
        Object.assign(opening, { sc: s, top, height, since: now });
      } else if (now - opening.since >= 350) {
        endOpening();
        return;
      }
    } else opening.sc = null;
    openRaf = requestAnimationFrame(settleOpen);
  };

  // ---- Turns in the DOM: the turn tracker (rail/turns.js) follows the visible scroller and the
  // turns ChatGPT mounts in it, lights the band and notices the user scrolling.
  const turns = ButterRailTurns(model, {
    changed: () => changed(),
    kick: () => kick(),
    sync: syncConv,
    scrolled: cancelJump,
    coasted: () => jump.hold(),
    mounted: (el) => {
      jump.observe(el);
      if (!chat) globalThis.ButterBookmarkPage?.mounted(el);
    },
    ignore: (t) => t === host,
    side: chat ? null : (el) => (side ??= startRail(model)).found(el),
    watch: !chat,
  });
  const sc = () => turns.scroller;

  // ---- The host in ChatGPT's page: the frames the view runs in (rail/frames.js) and the trip's
  // layers, which the compositor moves by itself.
  let host = null,
    frames = null,
    trip = null, // the trip of a far jump (rail/trip.js), once the host is built
    edge = 0, // the rail frame's right edge, in px from the window's
    view = { vw: 0, dpr: 1 }; // the window as of the last render
  const build = () => {
    host = document.createElement('chatgpt-butter-nav');
    host.toggleAttribute('data-side-chat', !!chat);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML =
      `<style>${ButterRailTrip.CSS}${ButterRailFrames.CSS}</style>` +
      `<div class="warp"><div class="streak"></div></div><div class="asked" aria-hidden="true"></div>`;
    const $ = (s) => root.querySelector(s);
    trip = ButterRailTrip({
      warp: $('.warp'),
      streak: $('.streak'),
      asked: $('.asked'),
      scroller: () => turns.scroller,
    });
    host.style.display = railOff() ? 'none' : '';
    host.inert = !!railOff();
    document.body.append(host);
    const dark = () => {
      host.toggleAttribute('data-dark', ButterTheme.dark());
      link.publish();
    };
    dark();
    // Re-checked when what can carry the theme changes (shared/theme.js: `class`, `data-theme`,
    // which ChatGPT's settings change on a switch without a reload, 2026-11-18, and
    // `data-appearance-mode`). Not `style`, and no computed style: reading one on every change of
    // <html> forced a style recalc of the whole page while a long chat unloaded (#201). And the
    // page's language and direction, which the frame takes over.
    new MutationObserver(dark).observe(document.documentElement, {
      attributes: true,
      attributeFilter: [...ButterTheme.ATTRIBUTES, 'lang', 'dir'],
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () =>
      setTimeout(dark, 50),
    ); // theme "System"
    frames = ButterRailFrames({
      host,
      root,
      connect(port, view) {
        edge = frames?.edge ?? 0;
        acked[view] = 0; // a new view counts its jumps anew
        link.connect(port);
      },
      disconnect: (port) => link.disconnect(port),
      hear: (m) => {
        intents[m.type]?.(m);
        link.publish();
      },
    });
    frames.start();
  };

  // ---- Facts for the view: each with what tells whether it changed. Only what is drawn: a question's
  // text is cut to what its card shows, a bookmark is its key, excerpt and stale flag.
  let chats = 0, // counts the conversations shown
    marksSent = 0, // and the marks given
    lit = [], // the questions in the lit band
    shows = false,
    acked = { page: 0, frame: 0 }; // the last jump each view asked for that was handled here
  const attr = (name) => document.documentElement.getAttribute(name) ?? '';
  const facts = () => {
    const { box, qs, hasPrev } = model;
    const seat = { box, vw: view.vw, dpr: view.dpr, right: edge };
    const jump = {
      ack: { ...acked },
      flying: model.flying,
      pinned: model.pinned,
      active: model.activeId,
      busy: model.busy,
      wait: model.wait,
    };
    const page = { lang: attr('lang'), dir: attr('dir') };
    const plain = (name, value) => [name, value, () => value];
    const data = (name, value) => [name, JSON.stringify(value), () => value];
    return [
      plain('zh', zh()),
      plain('off', !!railOff()),
      plain('dark', host.hasAttribute('data-dark')),
      data('page', page),
      [
        'chat',
        `${chats} ${rendered} ${hasPrev}`,
        () => ({ n: chats, hasPrev, items: qs.map(({ id, q }) => ({ id, q: q.slice(0, 401) })) }),
      ],
      [
        'marks',
        marksSent,
        () =>
          [...model.marks].map(([id, { fresh, bookmarks }]) => [
            id,
            {
              fresh,
              bookmarks: bookmarks.map(({ key, excerpt, stale }) => ({ key, excerpt, stale })),
            },
          ]),
      ],
      ...(shows ? [data('seat', seat)] : []),
      plain('on', shows),
      data('lit', lit),
      plain('opening', !!opening),
      data('jump', jump),
    ];
  };
  const link = ButterRailLink(facts);

  // ---- The view's intents. A jump's `n` comes back in the `jump` fact, whatever came of it.
  const intents = {
    go({ id, n, view }) {
      acked[view] = n;
      const i = model.index(id);
      if (i == null || railOff()) return;
      endOpening();
      jump.go(i);
    },
    // The three dots: loads earlier pages.
    earlier({ n, view }) {
      acked[view] = n;
      if (railOff()) return;
      endOpening();
      jump.earlier();
    },
    // A row's jump, landing on that bookmark's text. A row on the dots' card loads earlier pages
    // until its answer is known and mounted; while they load the dots blink and its row shows a spinner.
    bookmark({ id, key, keyboard, n, view }) {
      acked[view] = n;
      const m = model.mark(id),
        b = m?.bookmarks.find((x) => x.key === key),
        i = model.index(id);
      if (!b || railOff()) return;
      if (id === EARLIER) {
        if (!turns.scroller || !model.qs.length) return;
        endOpening();
        return jump.earlier(b, keyboard);
      }
      if (i == null) return;
      endOpening();
      jump.bookmark(i, m, b);
    },
    remove({ id, key }) {
      const m = model.mark(id),
        b = m?.bookmarks.find((x) => x.key === key);
      if (b && !railOff()) m.remove(b);
    },
    reach: () => globalThis.ButterBookmarkPage?.reached?.(),
    drawn: ({ ticks }) => (drawn = ticks),
    boxes: ({ n, ...boxes }) => boxesAsked.get(n)?.(boxes),
  };
  let drawn = 0; // how many ticks the view drew
  const boxesAsked = new Map(); // the dev build's questions for the ticks' boxes, by number
  const askBoxes = () =>
    new Promise((resolve) => {
      const n = boxesAsked.size + 1;
      boxesAsked.set(n, resolve);
      if (host) link.send({ type: 'boxes', n });
      else resolve(null);
    });
  if (!chat)
    globalThis.ButterRail = {
      // The rail's width and its right inset from the viewport's right edge, as drawn (`--r`): the
      // bookmark notification (bookmarks/notice.js) sits 8 px left of it. 0 before a chat is seen.
      WIDTH: RAIL_W,
      inset: () => model.inset(innerWidth),
      // How many ticks the view says it drew (shared/settings.js tells by it whether the rail works).
      get drawn() {
        return drawn;
      },
      // The bookmarks on the rail (bookmarks/content.js sends them).
      // `revision`: the revision (`rev`) of the items `groups` were worked out from, or null.
      setMarks(conv, { revision, groups }) {
        if (conv !== model.conv) return;
        model.setMarks(revision, groups);
        marksSent++;
        if (shown() !== shows) changed(); // one question's rail is there for its bookmarks
        link.publish();
      },
    };

  // The questions in the lit band, or the jump's state, may have changed.
  const kick = () => {
    lit = turns.onScreen();
    model.band(lit);
    link.publish();
    frames?.jump(model.flying);
  };

  const shown = () => !turns.covered && model.shows(railOff());
  let renderQueued = false,
    rendered = null; // the items revision of the last render
  const changed = () => {
    if (!renderQueued) {
      renderQueued = true;
      requestAnimationFrame(render);
    }
  };
  const render = () => {
    renderQueued = false;
    model.questions();
    rendered = model.rev;
    // Bookmarks follow the conversation in view whether or not the rail shows: in a chat narrower
    // than 560 px the filled button and its remove work, and leaving a chat (for the home page, say)
    // clears what bookmarks/content.js last sent, so coming Back sends its marks again.
    if (!chat)
      globalThis.ButterBookmarkPage?.sync(model.conv, model.items, !model.hasPrev, model.rev);
    shows = shown();
    if (!shows) {
      if (trip?.active) cancelJump('off'); // its layers go with the rail: the chat must show
      host?.removeAttribute('data-on');
      model.hide();
      // The questions are here before ChatGPT has drawn their chat: the frames can load meanwhile.
      if (!host && !model.box && model.qs.length && !railOff() && document.body) build();
      link.publish();
      return;
    }
    if (!host) {
      if (!document.body) return;
      build();
    }
    view = { vw: innerWidth, dpr: devicePixelRatio };
    const seat = model.seat(view.vw, view.dpr);
    for (const [name, value] of seat.trip) host.style.setProperty(name, value);
    frames.place(seat, view.dpr);
    edge = frames.edge;
    host.setAttribute('data-on', '');
    kick();
  };

  // ---- Jumping: the jump (rail/jump.js) owns the jump in progress and publishes its status to
  // the model; the view hears of it as a fact.
  const jump = ButterRailJump(model, turns, () => trip, {
    kick,
    busy: () => link.publish(),
    wait: () => link.publish(),
    // An earlier trip found its bookmark under question `i`: focus follows a keyboard trip to the
    // bookmark's tick; the dots' card goes away.
    found: (i, keyboard) => link.send({ type: 'found', id: model.qs[i].id, keyboard }),
    trace,
  });
  trace('rail', () => ({ model, turns, host: () => host, boxes: askBoxes }));
  // Stops a jump in progress and shows the chat again at once. `cause`, for the dev build's trace:
  // the user's input (rail/turns.js `scrolled`), `off`, `send` or `conversation`.
  function cancelJump(cause) {
    endOpening();
    jump.cancel(cause);
    frames?.cancelled();
  }
  return { found: turns.found, heard };
})();
