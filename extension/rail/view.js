// The rail's view (`ButterRailView`): everything the reader sees and touches of the rail. It runs twice
// (rail/frames.js):
// - in the rail frame (rail/frame.html, a page of the extension with its own process, so it keeps
//   moving while ChatGPT blocks the page): it draws, and has the pointer through the pointer sheets
//   (`overCard`). Nothing there ever takes the focus;
// - in ChatGPT's page, where its ticks and rows hold the focus and the names screen readers read. It
//   draws too, and has the pointer, until the frame does (`see`), and again if the frame is lost.
// It is the DOM adapter of a rail presentation model of its own (rail/model.js), which it feeds with
// the facts the page half (rail/rail.js) posts and with the pointer; it builds the DOM in `root`, the
// shadow root of `host` (its CSS: rail/style.js), patches the rail, its ticks, the three dots and the
// dots from the model, runs frames only while the model says something moves, and runs focus. The card
// is rail/card.js.
//
// Over `port` it hears:
// - `state`: the facts that changed (rail/rail.js `facts` lists them);
// - `found {id, keyboard}`: an earlier trip's bookmark is under question `id` now;
// - `away {visit, at}`: the pointer is over the page since that visit to the rail, seen at time `at`;
// - `escape`: Escape was pressed in the page; `keys`: who holds the keyboard there (rail/keys.js);
//   `clicked`: the pointer clicked a tick there;
// - `card {n, over}`: the page has seen card report `n`; `over`, when given: the pointer came onto the
//   card, or left it, before the card took the pointer;
// - `ping {n}`: are the view and its sheets still there? (`pong {n}`);
// - `boxes {n}`: the dev build asks for the ticks' boxes.
// It posts intents, by question id and bookmark key, never by index, as the list can change on the way:
// - `go {id}`, `earlier`, `bookmark {id, key, keyboard}`: a jump, numbered `n`: its look shows at
//   once, before the page answers, and holds until a `jump` fact acknowledges `n`;
// - `remove {id, key}`; `reach {visit, at}`: the pointer (at time `at`) or focus came to the rail or its
//   card, by the pointer on the rail for the `visit`-th time; `left {at}`: it left the rail;
// - `press {id, at}`: the pointer pressed that stop (null: beside them), which takes the focus in the
//   page; `drop`: the card the keyboard opened is gone; `hold`: a click put the card away until the
//   pointer comes back, for the keyboard too;
// - `card {n, box}`: where the card that takes the pointer is, or null;
// - `drawn {ticks}`: how many ticks it drew; `boxes {n, ticks}`.
// test/rail.test.mjs drives it with the page half; test/rail-frame-*-chromium.test.mjs in Chromium.
(() => {
  const { EARLIER, RAIL_W } = globalThis.ButterRailModel;
  const CARD_GAP = 8; // between the rail and its card (.cardpos in rail/style.js)

  // `alive()`: answers a `ping`; `overCard`: the card's pointer sheet (rail/over-card.js): both in the
  // frame. `tell(type, fields)`: in the page, what the frame's view has to hear of this one.
  function ButterRailView({ host, root, port, alive = null, overCard = null, tell = () => {} }) {
    const framed = !!overCard;
    let draws = true; // in the page only while no frame does
    // What the model reads of a conversation; the conversations themselves are the page half's.
    const convs = { items: [], hasPrev: false };
    const model = ButterRailModel(convs);
    const post = (type, fields) => port.postMessage({ type, ...fields });
    const parts = document.createElement('div');
    parts.innerHTML =
      `<style>${ButterRailStyle}</style><nav class="rail" aria-label="${model.text.label}"><div class="pill"></div>` +
      `<button class="more" aria-label="${model.text.more}"><i></i><i></i><i></i></button><div class="ticks"></div><div class="marks"></div></nav>` +
      `<div class="cardpos instant"><div class="card" role="tooltip"><div class="meta"></div><div class="text"></div><div class="bmc"></div></div></div>`;
    root.append(...parts.childNodes);
    const $ = (s) => root.querySelector(s);
    const [rail, more, tickBox, markBox] = ['.rail', '.more', '.ticks', '.marks'].map($);
    let ticks = [],
      bars = [],
      on = false, // the rail shows
      chat = null, // which conversation the questions are of
      seat = null, // { box, vw, dpr, right }: where the chat is, and the frame's own right edge
      lit = [],
      stood = null, // the chat whose rail has shown
      top = 0; // the rail's top

    // ---- Intents that jump. The clicked tick blinks at once; the page's answer replaces that look.
    let asked = 0, // the last jump asked for
      jump = null, // the page's last word on its jump
      waits = null; // the bookmark the three dots blink for
    const ask = (type, fields, look) => {
      model.journey({ flying: true, pinned: true, busy: null, wait: null, ...look });
      if (look.active != null) model.setActive(look.active);
      post(type, { ...fields, n: ++asked, view: framed ? 'frame' : 'page' });
      drawJump();
    };
    const drawJump = () => {
      ticks.forEach((b, i) => b.classList.toggle('busy', model.busyAt(i)));
      if (waits !== model.wait) {
        waits = model.wait;
        more.classList.toggle('busy', waits !== null);
        if (model.shown === EARLIER) card.refill();
      }
      kick();
    };
    const answered = () => {
      if (!jump || jump.ack[framed ? 'frame' : 'page'] < asked) return;
      const { flying, pinned, busy, wait, active } = jump;
      model.journey({ flying, pinned, busy, wait });
      model.setActive(active);
      drawJump();
    };
    // The click starts the trip: put the card away until the pointer comes back to the rail.
    const hold = () => {
      model.hold(true);
      if (framed) post('hold');
    };
    const clicked = () => {
      card.show(-2);
      hold();
    };
    // Stop `i` (EARLIER: the three dots) was clicked, by the pointer or the keyboard.
    const click = (i, pointer) => {
      if (pointer) {
        clicked();
        if (!draws) tell('clicked');
      }
      const id = model.qs[Math.max(i, 0)]?.id;
      if (id == null) return;
      ask(i === EARLIER ? 'earlier' : 'go', { id }, { busy: id, active: id });
    };
    const jumpTo = (id, b, keyboard) => {
      if (id === EARLIER)
        return ask(
          'bookmark',
          { id, key: b.key, keyboard },
          { wait: b.key, active: model.qs[0]?.id },
        );
      const i = model.index(id);
      if (i == null) return;
      if (keyboard) keys.focusStop(i);
      card.show(-2);
      if (!keyboard) {
        hold();
        if (!draws) tell('clicked');
        if (!model.pointing) rail.classList.remove('hot');
      }
      ask('bookmark', { id, key: b.key, keyboard }, { busy: id, active: id });
    };

    // ---- The pointer over the rail, in the frame's coordinates: from the pointer sheet
    // (rail/sheet.js) in the frame, from the rail itself in the page.
    let visit = 0, // counts the times the pointer came to the rail
      inside = false, // the sheet has the pointer
      offAt = 0; // when the page last saw it: what a sheet tells from before that comes late
    const clock = (e) => performance.timeOrigin + e.timeStamp; // the machine's, for the page
    const pointer = {
      enter(at) {
        post('reach', { visit: ++visit, at });
        card.over(false);
        card.stay();
        model.hold(false);
        rail.classList.add('hot');
      },
      move(x, y) {
        // The three dots' own hover look, which CSS can't see through the sheet.
        more.classList.toggle('over', model.indexAt(y) === EARLIER);
        // Heading left from a tick or the three dots to its bookmark card, within the card's height,
        // the card stays.
        if (model.move(x, y) && card.spans(y)) return kick();
        card.show(model.indexAt(y));
        kick();
      },
      leave() {
        more.classList.remove('over');
        // A bookmark card stays while the pointer crosses the gap onto it.
        if (model.leave()) {
          kick();
          card.leave();
          return;
        }
        rail.classList.remove('hot');
        card.show(-2);
        kick();
      },
      // A press gives the focus to the stop under it, as on any button.
      press: (x, y, at) => post('press', { id: keys.idAt(model.stopAt(x, y)), at }),
      click: (y) => click(model.indexAt(y), true),
    };
    rail.addEventListener('pointerenter', (e) => pointer.enter(clock(e)));
    rail.addEventListener('pointermove', (e) => pointer.move(e.clientX, e.clientY));
    rail.addEventListener('pointerleave', pointer.leave);
    rail.addEventListener('click', (e) => {
      if (e.detail === 0) click(e.target === more ? EARLIER : ticks.indexOf(e.target), false);
      else if (e.target === more) click(EARLIER, true);
      else pointer.click(e.clientY);
    });

    // ---- Focus and keys: rail/keys.js.
    const keys = ButterRailKeys(
      {
        ...{ root, rail, more, model, post, tell },
        ...{ bmc: $('.bmc'), cardEl: $('.card'), ticks: () => ticks, card: () => card },
      },
      framed,
    );

    // ---- The card, and where it takes the pointer. The page gives the frame the pointer there, so it
    // hears of each change; until it has seen the last one, a card the pointer left stays.
    let reports = 0,
      seen = 0,
      reported = 'null';
    const boxes = new Map([[0, null]]); // the cards' boxes by report, from the last one seen on
    const cardBox = () => {
      if (!on || !seat || !model.shownBm || model.shown === -2) return null;
      const { w, h, cy } = card.size(),
        x = seat.vw - model.inset(seat.vw) - RAIL_W - CARD_GAP;
      return { left: x - w, right: x, top: cy - h / 2, bottom: cy + h / 2 };
    };
    const report = () => {
      const box = cardBox();
      overCard?.lay(card.waiting ? null : box);
      keys.show();
      const next = JSON.stringify(box);
      if (next === reported) return;
      reported = next;
      boxes.set(++reports, box);
      post('card', { n: reports, box });
    };
    // Where a sheet's corner is in the page: the card's, as the page has placed it.
    const origin = (name) =>
      name === 'card'
        ? (boxes.get(seen) ?? { left: 0, top: 0 })
        : { left: seat ? seat.vw - model.inset(seat.vw) - RAIL_W : 0, top };
    const card = ButterRailCard(
      model,
      {
        host,
        rail,
        cardPos: $('.cardpos'),
        card: $('.card'),
        meta: $('.meta'),
        text: $('.text'),
        bmc: $('.bmc'),
      },
      {
        jumpTo,
        remove: (id, b) => post('remove', { id, key: b.key }),
        focusStop: keys.focusStop,
        focused: keys.inCard,
        cool: () => rail.classList.remove('hot'),
        moved: report,
        unseen: () => seen < reports,
        framed,
      },
    );
    $('.card').addEventListener('pointerenter', (e) => post('reach', { at: clock(e) }));

    // ---- Bookmarks on the rail. A question that holds bookmarks shows one dot beside its tick (#71),
    // and earlier history that isn't loaded yet one beside the three dots (#72): no pointer events, no
    // focus, hidden from the accessibility tree; the tick's or the three dots' name says what they
    // hold, and their card lists them. The model decides which dots there are, their look and place.
    const dotEls = new Map(); // question id or EARLIER -> its dot
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const placeDots = (place) => {
      for (const [id, translate] of place) dotEls.get(id).style.translate = translate;
    };
    const drawMarks = () => {
      const d = model.decorate();
      // A tick's name holds its question's bookmarks (#70), the three dots' name earlier history's (#72).
      ticks.forEach((t, i) => i < d.labels.length && t.setAttribute('aria-label', d.labels[i]));
      more.setAttribute('aria-label', d.more);
      // A question's last bookmark deleted, or the last one on the three dots loaded: its dot fades
      // out (at once under reduced motion).
      for (const [id, fade] of d.drop) {
        const el = dotEls.get(id);
        dotEls.delete(id);
        if (fade && !reduced()) {
          el.classList.add('gone');
          setTimeout(() => el.remove(), 160);
        } else el.remove();
      }
      for (const { id, create, fresh, q, size, look } of d.dots) {
        let el = dotEls.get(id);
        if (create) {
          el = document.createElement('i');
          el.className = fresh ? 'bdot new' : 'bdot';
          el.setAttribute('aria-hidden', 'true');
          markBox.append(el);
          dotEls.set(id, el);
        }
        el.setAttribute('data-q', q);
        el.style.width = el.style.height = `${size}px`;
        if (look == null) continue;
        el.classList.toggle('stale', look === 'hollow');
        el.classList.toggle('faint', look === 'faint');
      }
      placeDots(d.place);
    };

    // Hover wave: each bar eases toward its target width/opacity; runs only while the model says
    // something moves.
    const step = (now) => {
      const f = model.frame(now);
      if (!f) return;
      for (const [j, transform, opacity] of f.bars) {
        bars[j].style.transform = transform;
        bars[j].style.opacity = opacity;
      }
      placeDots(f.dots);
      if (f.moving) requestAnimationFrame(step);
    };
    const kick = () => {
      if (draws && model.kick(lit, performance.now())) requestAnimationFrame(step);
    };

    const render = () => {
      const n = model.questions();
      if (!on || !seat) {
        host.setAttribute('data-fades', ''); // out now, and in again (rail/style.js)
        host.removeAttribute('data-on');
        away();
        card.hide();
        model.hide();
        card.show(-2);
        return;
      }
      while (ticks.length < n) {
        const b = document.createElement('button');
        b.className = 'tick';
        b.append(document.createElement('span'));
        b.firstChild.className = 'bar';
        tickBox.append(b);
        ticks.push(b);
      }
      while (ticks.length > n) ticks.pop().remove();
      bars = ticks.map((b) => b.firstChild);
      model.measure(seat.box);
      const l = model.layout(seat.vw, seat.dpr);
      ticks.forEach((b, i) => {
        b.classList.toggle('busy', l.busy[i]);
      });
      l.bars.forEach(([transform, opacity], j) => {
        bars[j].style.transform = transform;
        bars[j].style.opacity = opacity;
        bars[j].style.top = l.nudges[j] ? `${l.nudges[j]}px` : ''; // onto the device-pixel grid
      });
      drawMarks();
      more.hidden = l.moreHidden;
      for (const [name, value] of l.css) host.style.setProperty(name, value);
      top = l.y;
      host.style.setProperty('--r', `${model.inset(seat.vw) - (framed ? seat.right : 0)}px`);
      host.setAttribute('data-on', '');
      // A chat's rail stands there at once; one that comes back in the same chat fades in.
      if (stood !== chat) host.removeAttribute('data-fades');
      stood = chat;
      // The card goes with its tick, or with the three dots once the last earlier page hides them.
      if (model.shown >= n || (model.shown === EARLIER && l.moreHidden)) card.show(-2);
      kick();
    };

    // ---- What the page half posts.
    let drawn = null;
    const hear = {
      state(s) {
        if ('dark' in s) host.toggleAttribute('data-dark', s.dark);
        if ('page' in s) {
          // The page's language picks the fonts for Chinese and Japanese text, its direction the side.
          for (const name of ['lang', 'dir'])
            if (s.page[name]) host.setAttribute(name, s.page[name]);
            else host.removeAttribute(name);
        }
        if ('zh' in s) model.lang(s.zh);
        if ('chat' in s) {
          if (s.chat.n !== chat) card.show(-2);
          chat = s.chat.n;
          convs.items = s.chat.items;
          convs.hasPrev = s.chat.hasPrev;
        }
        if ('seat' in s) seat = s.seat;
        if ('on' in s) on = s.on;
        if ('lit' in s) lit = s.lit;
        if ('opening' in s) model.opening(s.opening);
        if ('marks' in s) model.setMarks(null, new Map(s.marks));
        if ('off' in s && s.off) {
          card.show(-2);
          model.leave();
          rail.classList.remove('hot');
          away(); // the pointer comes anew once the rail is back
        }
        if ('chat' in s || 'seat' in s || 'on' in s) render();
        else if ('marks' in s || 'zh' in s) drawMarks();
        if ('zh' in s) {
          rail.setAttribute('aria-label', model.text.label);
          const i = model.unshow();
          if (i !== -2) card.show(i);
        } else if ('marks' in s) card.refill();
        if ('lit' in s || 'opening' in s) kick();
        if ('jump' in s) {
          jump = s.jump;
          answered();
        }
        report();
        const n = on ? ticks.length : 0;
        if (n === drawn) return;
        drawn = n;
        const say = () => post('drawn', { ticks: n });
        if (framed)
          requestAnimationFrame(() => requestAnimationFrame(say)); // on the screen by then
        else say();
      },
      found({ id, keyboard }) {
        if (keyboard) keys.focusStop(model.index(id));
        if (keyboard || model.shown === EARLIER) {
          card.show(-2);
          if (keyboard) model.hold(false);
          else hold();
        }
      },
      keys(m) {
        keys.hear(m);
        kick();
      },
      clicked,
      away(m) {
        if (m.visit !== visit) return;
        offAt = m.at;
        away();
      },
      ping: alive,
      escape: () => card.escape({ key: 'Escape' }),
      card({ n, over }) {
        seen = Math.max(seen, n);
        for (const k of boxes.keys()) if (k < seen) boxes.delete(k);
        if (over !== undefined) card.over(over);
        if (seen === reports) card.placed();
      },
      boxes({ n }) {
        if (!draws) return;
        const ticksNow = bars.map((bar) => {
          const r = bar.getBoundingClientRect(),
            t = bar.parentElement.getBoundingClientRect();
          return {
            transform: bar.style.transform,
            opacity: bar.style.opacity,
            top: r.top,
            height: r.height,
            width: r.width,
            tickTop: t.top,
            tickHeight: t.height,
          };
        });
        post('boxes', { n, pitch: host.style.getPropertyValue('--pitch'), ticks: ticksNow });
      },
    };
    port.onmessage = (e) => hear[e.data.type]?.(e.data);

    // The pointer is elsewhere, seen by whoever has it now.
    const away = () => {
      if (inside) pointer.leave();
      inside = false;
      if (overCard?.leave()) card.over(false);
    };
    return {
      // The pointer sheet's events, in its own coordinates (the rail's box). Its `leave` can be
      // missing (input sent through DevTools has none), so `away` counts too.
      pointer(type, x, y, at) {
        if (type === 'leave') {
          post('left', { at });
          return away();
        }
        const late = at <= offAt;
        if (late && (type === 'enter' || type === 'move')) return;
        if (!late && (!inside || type === 'enter')) pointer.enter(at);
        inside = !late;
        if (type === 'click') pointer.click(y + top);
        else if (type !== 'enter') pointer[type](x, y + top, at);
      },
      away,
      // What the card's sheet says, in its own coordinates.
      onCard({ type, x, y, at, top: scrolled }) {
        if (type === 'scroll') return overCard.scroll(scrolled);
        if (type === 'leave') return away();
        const late = at <= offAt;
        if (late && type !== 'click') return;
        if (type === 'enter') {
          away(); // from the rail
          post('reach', { visit: ++visit, at });
        }
        const { left, top: above } = origin('card');
        overCard.move(left + x - (seat.vw - seat.right - innerWidth), above + y);
        if (!late) card.over(true);
        if (type === 'press') overCard.press();
        if (type === 'click') overCard.click();
        if (late) overCard.leave();
      },
      origin,

      keys,
      // The page got a press or a click that was the pointer sheet's, whose box begins at `left`.
      stray(e, left) {
        if (e.type === 'click') return pointer.click(e.clientY);
        e.preventDefault();
        keys.press(keys.idAt(model.stopAt(e.clientX - left, e.clientY)));
      },
      hold: (on) => model.hold(on),
      // In the page: the frame draws from now on (false), or this view does again.
      see(on) {
        draws = on;
        keys.told(!on);
        if (on) render();
        else if (model.pointing) pointer.leave();
      },
    };
  }
  globalThis.ButterRailView = ButterRailView;
})();
