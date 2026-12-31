// Isolated world. The trip (`ButterRailTrip`): how a far jump looks. The chat fades out, and the
// clicked question comes in at once, drawn by Butter in the look of the real question bubbles: from
// above for an earlier question, from below for a later one, a little farther and longer the more
// questions lie between. It stops exactly where the real one will be. Once ChatGPT has rendered the
// target behind it, the chat fades in at rest and the drawn question goes. A question that can't be
// drawn as ChatGPT draws it isn't: then only the chat fades. Grey rows stand in for an answer
// that takes a while (rail/rows.js). The three dots have no question to show
// until their pages have loaded: placeholder lines stream past instead (`warp`, `streak`).
// All of it is things the compositor runs by itself, so it keeps moving while the page is busy: the
// drawn question's and the rows' transform and opacity, opacity of the chat's content (the virtualizer's
// full-height box: turn > its wrapper > the window of mounted turns > the box) and the browser's own
// smooth scrolling. (A transform on the content box would make Chrome repaint all of it.)
// It privately owns the trip in progress: whose jump it is (`tok`), the content's fades, the drawn
// question, its look, the rows, and the lines; and the end of each: nothing of a trip outlives its jump's time. The jump (rail/jump.js) decides when to depart, redirect,
// arrive or end; this module does the animating and puts everything back.
// `ButterRailTrip.CSS` styles its layers in the shadow root of the rail's host in the page.
// test/rail-trip.test.mjs drives it directly, test/rail-trip-chromium.test.mjs in Chromium.
(() => {
  const LEAVE = 140, // ms for the chat to fade out; ChatGPT's work starts after it
    SHOW = 200, // ms for it to fade in
    SPARE = 1000, // ms after its jump's last moment by which a trip that nobody ended ends itself
    LATE = 300, // ms after that by which everything of the trip is gone, however busy the page is
    SPEED = 2.5, // the lines stream at this many viewport heights per second
    STREAK = 420, // height of one repeat of the lines, px
    GAP = 60; // px from the question to the rows: the first is where an answer's first line is
  const TURN = '[data-turn-key]',
    BUBBLE = '[data-user-message-bubble]';
  // How far (px) and how long (ms) a question comes in, `n` questions away.
  const near = (n) => Math.min(1, Math.log(Math.max(1, n)) / Math.log(20));
  const distance = (n, height) => Math.min(40 + 120 * near(n), height * 0.2);
  const duration = (n) => 200 + 80 * near(n);
  // Paragraphs of text lines and a centered formula, as seen when scrolling too fast to read. Used as
  // a mask so the color follows the theme.
  const STREAK_SVG =
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="${STREAK}" preserveAspectRatio="none">` +
        [
          [14, 100],
          [40, 96],
          [66, 98],
          [92, 58],
          [150, 30, 35],
          [204, 100],
          [230, 93],
          [256, 97],
          [282, 71],
          [340, 99],
          [366, 88],
        ]
          .map(([y, w, x = 0]) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="2"/>`)
          .join('') +
        '</svg>',
    );
  const CSS = `.warp { position: fixed; left: var(--wl); top: var(--wt); width: var(--ww); height: var(--wh); overflow: hidden;
      pointer-events: none; visibility: hidden; opacity: 0;
      -webkit-mask-image: linear-gradient(transparent, #000 15%, #000 85%, transparent);
      mask-image: linear-gradient(transparent, #000 15%, #000 85%, transparent); }
    .streak { position: absolute; left: 0; right: 0; top: -${STREAK}px; height: calc(100% + ${2 * STREAK}px);
      background: var(--streak); will-change: transform;
      -webkit-mask: url("${STREAK_SVG}") 0 0 / 100% ${STREAK}px repeat-y; mask: url("${STREAK_SVG}") 0 0 / 100% ${STREAK}px repeat-y; }
    .asked { position: fixed; top: var(--wt); height: var(--wh); overflow: hidden; pointer-events: none;
      user-select: none; -webkit-user-select: none; }
    :host(:not([data-on])) .asked { display: none; }
    .asked > div { position: absolute; display: flex; flex-direction: column; }
    ${globalThis.ButterRailRows.CSS}`;

  // ---- The look of a real question bubble, read from the page.
  // What makes text look and wrap as it does; all inherited, so the text's own element has them.
  const TEXT =
    `color font-family font-size font-weight font-style font-stretch font-size-adjust font-kerning
    font-optical-sizing font-feature-settings font-variation-settings font-variant-ligatures
    font-variant-caps font-variant-numeric font-variant-east-asian font-variant-alternates
    font-variant-position font-variant-emoji font-palette letter-spacing word-spacing line-height
    text-align text-indent text-transform text-rendering text-shadow white-space text-wrap-style
    tab-size overflow-wrap word-break line-break hyphens text-autospace
    text-spacing-trim -webkit-font-smoothing -webkit-text-fill-color -webkit-text-stroke-width
    -webkit-text-stroke-color`.split(/\s+/);
  const SIDES = ['top', 'right', 'bottom', 'left'];
  const BOX = [
    'box-sizing',
    'max-width',
    'box-shadow',
    'border-top-left-radius',
    'border-top-right-radius',
    'border-bottom-left-radius',
    'border-bottom-right-radius',
    ...SIDES.flatMap((s) => ['width', 'style', 'color'].map((p) => `border-${s}-${p}`)),
  ];
  const copied = (style, names) =>
    names.map((name) => `${name}:${style.getPropertyValue(name)};`).join('');
  const px = (v) => parseFloat(v) || 0;
  const inner = (el, style, side) =>
    px(style.getPropertyValue(`border-${side}-width`)) +
    px(style.getPropertyValue(`padding-${side}`));
  // The element that holds a bubble's text, or null when it holds more than one run of plain text.
  const textOf = (bubble) => {
    let el = bubble;
    while (el.childElementCount === 1 && el.textContent === el.firstElementChild.textContent)
      el = el.firstElementChild;
    return el.childElementCount || !el.textContent.trim() ? null : el;
  };
  // The CSS of the colour a bubble shows on the page: a translucent one on top of what is behind it,
  // since the drawn one must hide the real one.
  const backgroundOf = (bubble) => {
    const over = [];
    let color = 'Canvas';
    for (let el = bubble; el; el = el.parentElement) {
      const own = getComputedStyle(el).backgroundColor;
      if (own === 'rgba(0, 0, 0, 0)') continue;
      if (/^rgb\(/.test(own)) {
        color = own;
        break;
      }
      over.push(`linear-gradient(${own},${own})`);
    }
    return `background-color:${color};background-image:${over.join() || 'none'};`;
  };
  // How far a turn's bubble sits below the turn's top.
  const belowOf = (turn) =>
    turn.querySelector(BUBBLE).getBoundingClientRect().top - turn.getBoundingClientRect().top;
  // The look of the bubble in `turn`: the CSS of its box and its text, where its column is and at
  // which side of it bubbles sit, and how far below the turn's top. Null without a plain-text bubble.
  const lookOf = (turn) => {
    const bubble = turn.querySelector(BUBBLE),
      text = bubble && textOf(bubble);
    if (!text) return null;
    const b = bubble.getBoundingClientRect();
    if (!b.width) return null;
    let block = text;
    while (block !== bubble && /^inline/.test(getComputedStyle(block).display))
      block = block.parentElement;
    const style = getComputedStyle(bubble),
      own = getComputedStyle(text),
      at = getComputedStyle(block),
      t = block.getBoundingClientRect();
    const gap = (side, d) =>
      d - px(style.getPropertyValue(`border-${side}-width`)) + inner(block, at, side);
    const pads = [
      gap('top', t.top - b.top),
      gap('right', b.right - t.right),
      gap('bottom', b.bottom - t.bottom),
      gap('left', t.left - b.left),
    ];
    // The column: the nearest box around the bubble that isn't shrunk to it.
    let column, left, right;
    for (let el = bubble.parentElement; ; el = el.parentElement) {
      const r = el.getBoundingClientRect(),
        s = getComputedStyle(el);
      column = s;
      left = r.left + inner(el, s, 'left');
      right = r.right - inner(el, s, 'right');
      if (right - left - b.width > 1 || el === turn) break;
    }
    const rtl = column.direction === 'rtl',
      gaps = { left: b.left - left, right: right - b.right },
      side = Math.abs(gaps.left - gaps.right) < 1 ? (rtl ? 'left' : 'right') : null;
    const end = side ?? (gaps.left < gaps.right ? 'left' : 'right');
    const dir = text.closest('[dir]'),
      inBubble = dir && bubble.contains(dir);
    return {
      box:
        copied(style, BOX) +
        backgroundOf(bubble) +
        `padding:${pads.map((p) => `${Math.max(0, p).toFixed(2)}px`).join(' ')};`,
      text: copied(own, TEXT) + (inBubble ? '' : `direction:${own.direction};`),
      dir: inBubble ? dir.getAttribute('dir') : null,
      lang: text.closest('[lang]')?.getAttribute('lang') ?? '',
      column: { left, width: right - left },
      rtl,
      end,
      gap: gaps[end],
      below: belowOf(turn),
    };
  };

  // `warp` and `streak`: the lines' layer and the lines; `asked`: the drawn question's layer; all in
  // the page's host. `scroller()`: the visible chat's scroller.
  function ButterRailTrip({ warp, streak, asked, scroller }) {
    let trip = null;
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const painted = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const scrollEnd = () =>
      new Promise((r) => {
        scroller().addEventListener('scrollend', r, { once: true });
        setTimeout(r, 1500);
      });
    const stream = (m) =>
      streak.animate([{ transform: 'none' }, { transform: `translateY(${m * STREAK}px)` }], {
        // A chat 0 px tall would make it Infinity, which animate() rejects.
        duration: STREAK / ((SPEED * Math.max(1, scroller().clientHeight)) / 1000),
        iterations: Infinity,
      });

    // ---- The lines.
    const lines = (m) => {
      if (trip.in && (!trip.loop || trip.m === m)) return;
      trip.loop?.cancel();
      warp.style.visibility = 'visible';
      trip.in ??= warp.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: LEAVE,
        fill: 'forwards',
      });
      if (!still()) trip.loop = stream(m);
    };
    const noLines = (t) => {
      for (const a of [t.in, t.out, t.loop]) a?.cancel();
      t.in = t.out = t.loop = null;
      warp.style.visibility = 'hidden';
    };

    // ---- The drawn question.
    const undraw = (t) => {
      t.moves?.cancel();
      t.question = t.moves = t.rows = null;
      asked.replaceChildren();
    };
    // The look for question `el` (its turn, or null while unmounted): its own bubble's, else that of
    // the mounted bubble nearest the view, of the `plain(turn)` ones: a picture above a bubble moves it.
    // ChatGPT puts a date above some questions, so where a bubble sits in its turn is taken from the one
    // that sits highest.
    const look = (el, plain) => {
      if (el) return lookOf(el);
      const { top, height } = scroller().getBoundingClientRect(),
        mid = top + height / 2;
      const turns = [...scroller().querySelectorAll(TURN)]
        .filter((turn) => turn.querySelector(BUBBLE) && plain(turn))
        .map((turn) => [turn, turn.getBoundingClientRect()])
        .map(([turn, r]) => [turn, Math.max(r.top - mid, mid - r.bottom)])
        .sort((a, b) => a[1] - b[1])
        .map(([turn]) => turn);
      for (const turn of turns) {
        const found = lookOf(turn);
        if (found) return { ...found, below: Math.min(...turns.map(belowOf)) };
      }
      return trip.look ?? null; // a takeover's page can hold no turn yet
    };
    // The rows (rail/rows.js) of an answer still to come, in the column of `found` in a chat at `r`, `top` px below the
    // layer's top.
    const drawRows = ({ column: { left, width }, rtl }, r, top) => {
      trip.rows = globalThis.ButterRailRows(asked, {
        ...{ left: left - r.left, width, top, rtl, still: still() },
      });
      trip.place = placeOf(scroller());
    };
    // They alone, where the target will be, for one that isn't drawn.
    const drawTarget = (inset) => {
      const found = look(null, () => true);
      if (!found) return;
      const r = scroller().getBoundingClientRect();
      Object.assign(asked.style, { left: `${r.left}px`, width: `${scroller().clientWidth}px` });
      const top = Math.max(0, r.top + inset - asked.getBoundingClientRect().top);
      drawRows(found, r, top);
    };
    // Draws the question `{ text, el, y, inset, plain }` where the real one will be and has it come in.
    // `y`: where its turn should be while it has no `el`, in scroll coordinates; `inset`: how far below
    // the scroller's top a jump lands it, unless the chat's end or top is reached first; `plain`: see
    // `look`. Returns whether it could be drawn.
    const draw = ({ text, el, y, inset, plain }, m, n) => {
      const found = look(el, plain);
      if (!found || !text) return false;
      trip.look = found;
      const sc = scroller(),
        r = sc.getBoundingClientRect(),
        inChat = (x) => x.getBoundingClientRect().top - r.top + sc.scrollTop,
        top = el ? inChat(el) : Math.max(y, inChat(trip.content)), // no turn is above the content
        at = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, top - inset));
      Object.assign(asked.style, { left: `${r.left}px`, width: `${sc.clientWidth}px` });
      const column = document.createElement('div'),
        box = document.createElement('div'),
        words = document.createElement('div');
      column.style.cssText = `left:${found.column.left - r.left}px;width:${found.column.width}px;align-items:${found.end === 'left' ? 'flex-start' : 'flex-end'};direction:ltr;`;
      box.style.cssText = `${found.box}margin-${found.end}:${found.gap}px;min-width:0;`;
      words.style.cssText = found.text;
      if (found.dir != null) words.setAttribute('dir', found.dir);
      words.setAttribute('lang', found.lang);
      words.textContent = text.slice(0, 10_000); // more than any window shows
      box.append(words);
      column.append(box);
      asked.replaceChildren(column);
      const view = asked.getBoundingClientRect();
      column.style.top = `${r.top + top - at + found.below - view.top}px`;
      const b = box.getBoundingClientRect();
      // Between ChatGPT's header and its composer, with room for its first line at least.
      if (b.top < view.top - 1 || b.top + Math.min(b.height, 48) > view.bottom) {
        asked.replaceChildren();
        return false;
      }
      const from = still() ? 'none' : `translateY(${-m * distance(n, sc.clientHeight)}px)`;
      trip.question = { column, box, text, look: found };
      trip.moves = column.animate(
        [
          { opacity: 0, transform: from },
          { opacity: 1, offset: 0.45 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: duration(n), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' },
      );
      drawRows(found, r, b.bottom - view.top + GAP);
      return true;
    };
    // Whether the real question in `turn` is what was drawn, where it was drawn.
    const matches = ({ box, text, look: drawn }, turn) => {
      const real = turn && lookOf(turn);
      if (!real || real.box !== drawn.box || real.text !== drawn.text) return false;
      const bubble = turn.querySelector(BUBBLE);
      if (bubble.textContent.trim() !== text) return false;
      const a = box.getBoundingClientRect(),
        b = bubble.getBoundingClientRect(),
        end = asked.getBoundingClientRect().bottom;
      return [
        a.left - b.left,
        a.right - b.right,
        a.top - b.top,
        Math.min(a.bottom, end) - Math.min(b.bottom, end),
      ].every((d) => Math.abs(d) <= 0.5);
    };

    // The drawn question is a copy of what was read once: it goes as soon as that no longer holds. Until
    // the chat arrives, that is where its scroller is (a side chat or the sidebar can move it); from
    // then on, the real question it lies over (`turn`), if it is the same.
    const placeOf = (sc) => {
      const { left, top, width, height } = sc.getBoundingClientRect();
      return [left, top, width, height].map(Math.round).join();
    };
    const holds = ({ question, place, content, over }) =>
      content.isConnected && placeOf(scroller()) === place && (!over || matches(question, over));
    const watch = (t, rows) => {
      if (trip !== t || !rows || t.rows !== rows) return;
      attempt(() => holds(t) || undraw(t));
      requestAnimationFrame(() => watch(t, rows));
    };
    // Whatever goes wrong with the drawn question (the page is ChatGPT's, and may refuse to be read), it
    // is only not there: the jump goes on.
    const attempt = (work) => {
      try {
        return work();
      } catch {
        undraw(trip);
        return false;
      }
    };
    // What a trip shows while the chat is away: the lines, or the question if it can be drawn.
    const show = ({ lines: streams, question, inset, n }, m) => {
      undraw(trip);
      if (streams) return lines(m);
      noLines(trip);
      if (!trip.content) return;
      if (!question || !attempt(() => draw(question, m, n))) attempt(() => drawTarget(inset));
      watch(trip, trip.rows);
    };
    // The chat has gone and what is shown instead is on the screen, moving by itself: only then may
    // ChatGPT's work begin. (`ready`: the compositor has it. It never comes in a hidden tab.)
    const gone = () =>
      Promise.all([
        wait(LEAVE),
        ...[trip.moves, trip.rows].map(
          (a) => a && Promise.race([a.ready.catch(() => {}), wait(1000)]),
        ),
      ]);
    // Puts everything back at once: the one end of every trip.
    const clear = () => {
      const t = trip;
      trip = null;
      if (!t) return;
      t.off?.cancel();
      t.back?.cancel();
      undraw(t);
      noLines(t);
    };
    // Ends trip `t` in `ms` whatever happens until then, unless told again.
    const endIn = (t, ms) => {
      const due = (t.due = {});
      wait(ms).then(() => trip === t && t.due === due && clear());
    };
    return {
      // The chat fades out from `turn` (a mounted turn, or null), moving a little, and what is shown
      // meanwhile comes in: `{ n, lines, question, inset, max }`, `n` questions away; `lines` (the three dots)
      // or `question` (see `draw`; null when there is none to draw: `inset` then says how far below
      // the scroller's top the target lands); `max`: ms the jump can last, also
      // when others take it over.
      // `m` = +1 moves things down (going up the chat), -1 up. Resolves once the chat has gone.
      depart(turn, m, tok, what) {
        const sc = scroller(),
          box = turn?.parentElement?.parentElement?.parentElement,
          content = box && box !== sc && sc.contains(box) ? box : null;
        // From a trip that is still arriving, the chat fades on from where it is.
        const from = trip?.content && content ? +getComputedStyle(content).opacity : 1;
        clear();
        trip = { tok, m, content };
        endIn(trip, what.max + SPARE);
        trip.off = content?.animate([{ opacity: from }, { opacity: 0 }], {
          duration: LEAVE,
          easing: 'cubic-bezier(.2,.7,.4,1)',
          fill: 'forwards',
        });
        show(what, m);
        if (!still())
          sc.scrollTo({
            top: sc.scrollTop - m * distance(what.n, sc.clientHeight) * 0.35,
            behavior: 'smooth',
          });
        return gone();
      },
      // A new click mid-trip: the chat stays hidden and the new question replaces the old one at once.
      // Waiting as long as leaving would means a burst of clicks sends the chat only to the last target,
      // instead of making ChatGPT render every one on the way.
      redirect(m, tok, what) {
        trip.tok = tok;
        show(what, m);
        trip.m = m;
        return gone();
      },
      // The drawn question has stopped (at once without one).
      rest: () =>
        Promise.race([trip?.moves?.finished.catch(() => {}), trip?.moves ? wait(1000) : null]),
      // Whether a question is drawn.
      get asked() {
        return !!trip?.question;
      },
      // The chat fades in with the target in place, `turn` its turn. The drawn question goes once the
      // chat is fully there if the real one is the same under it; else it fades out meanwhile. Without
      // one the chat waits `lead` px short of `top()` and scrolls the rest. Resolves once it stopped.
      arrive(lead, top, turn) {
        const t = trip;
        if (!t || t.arriving) return Promise.resolve();
        t.arriving = true;
        endIn(t, SHOW + LATE); // first of all: from here on nobody else ends it
        if (!t.content?.isConnected)
          clear(); // nothing hides the chat any more
        else {
          const fade = [{ opacity: 1 }, { opacity: 0 }];
          t.back = t.content.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: SHOW,
            easing: 'ease-out',
          });
          t.off?.cancel();
          if (t.in) t.out = warp.animate(fade, { duration: SHOW, fill: 'forwards' });
          attempt(() => t.rows?.go(LEAVE));
          // The same question stays two frames longer than the fade: only then does Chrome draw the real
          // text as sharp as it is at rest. The page takes it away; should it be busy again by then, the
          // compositor does.
          attempt(() => {
            if (!t.question) return;
            // The jump leaves the chat up to 2 px off, which would show under the drawn question.
            scroller().scrollTop = top();
            const same = matches(t.question, turn);
            if (same) t.over = turn;
            t.question.column.animate(
              fade,
              same
                ? { delay: SHOW + LATE, duration: 1, fill: 'forwards' }
                : { duration: SHOW, easing: 'ease-out', fill: 'forwards' },
            );
          });
        }
        const faded = t.back ? t.back.finished.then(painted, () => {}) : null;
        const done = Promise.race([faded, wait(SHOW + LATE)]).then(() => {
          if (trip === t) clear();
        });
        // Already there (near the chat's bottom both clamp): smooth scrolling won't move, so no
        // scrollend would come.
        const sc = scroller();
        if (!lead || Math.abs(top() - sc.scrollTop) < 1) return done;
        const stopped = scrollEnd();
        sc.scrollTo({ top: top(), behavior: 'smooth' });
        return stopped;
      },
      // A click during a trip takes the trip over: it belongs to jump `tok` now. Whether there was one
      // to take: one that is arriving isn't.
      take(tok) {
        if (!trip || trip.arriving) return false;
        trip.tok = tok;
        return true;
      },
      // Shows the chat again at once, with nothing left over: any trip, or the trip of jump `tok` unless
      // it is arriving, which ends by itself.
      end(tok) {
        if (tok === undefined || (trip?.tok === tok && !trip.arriving)) clear();
      },
      get active() {
        return !!trip;
      },
    };
  }
  Object.assign(ButterRailTrip, { CSS, lookOf });
  globalThis.ButterRailTrip = ButterRailTrip;
  if (typeof module !== 'undefined') module.exports = ButterRailTrip;
})();
