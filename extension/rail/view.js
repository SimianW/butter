// The rail's view (`ButterRailView`): everything the reader sees and touches of the rail. It runs twice
// (rail/frames.js):
// - in ChatGPT's page: it has the focus, the names screen readers read, and the card with bookmark rows. It gets
//   every event of the pointer, and decides. It draws the ticks and the plain card too until the frame does
//   (`see`), and again if the frame is lost;
// - in the rail frame (rail/frame.html, a page of the extension with its own process, so it keeps moving while
//   ChatGPT blocks the page): it draws the ticks, the wave and the plain card. During a jump the pointer sheet's
//   events come here first (rail/pointer.js). Nothing there ever takes the focus.
// It is the DOM adapter of a rail presentation model of its own (rail/model.js), which it feeds with
// the facts the page half (rail/rail.js) posts and with the pointer; it builds the DOM in `root`, the
// shadow root of `host` (its CSS: rail/style.js), patches the rail, its ticks, the three dots and the
// dots from the model, runs frames only while the model says something moves, and runs focus. The card
// is rail/card.js.
//
// Over `port` it hears:
// - `state`: the facts that changed (rail/rail.js `facts` lists them);
// - `found {id, keyboard}`: an earlier trip's bookmark is under question `id` now;
// - `keys`, in the frame: what has the focus in the page, where the pointer is and what the page's card shows
//   (rail/keys.js, rail/pointer.js); `half`: a press or release in the page (rail/press.js);
// - `ping {n}`: are the view and its sheet still there? (`pong {n}`);
// - `boxes {n}`: the dev build asks for the ticks' boxes.
// It posts intents, by question id and bookmark key, never by index, as the list can change on the way:
// - `go {id}`, `earlier`, `bookmark {id, key, keyboard}`: a jump, numbered `n`: its look shows at
//   once, before the page answers, and holds until a `jump` fact acknowledges `n`;
// - `remove {id, key}`; `reach`: the pointer or focus came to the rail or its card;
// - from the frame: `over {n, x, y, at, out, spot}`: where the pointer is on the sheet, and a long rail's window
//   (rail/window.js); `press {id, at}`: it pressed that stop (null: beside them), which takes the focus in the
//   page; `clicked`: a stop was clicked there;
// - `drawn {ticks}`: how many ticks it drew; `boxes {n, ticks}`.
// test/rail.test.mjs drives it with the page half; test/rail-frame-*-chromium.test.mjs in Chromium.
(() => {
  const { EARLIER, RAIL_W } = globalThis.ButterRailModel;

  // `framed`: in the frame, where `alive()` answers a `ping`. `tell(type, fields)`: in the page, what the frame's
  // view has to hear of this one.
  function ButterRailView({ host, root, port, framed = false, alive = null, tell = () => {} }) {
    let draws = true; // in the page only while no frame does
    // What the model reads of a conversation; the conversations themselves are the page half's.
    const convs = { items: [], hasPrev: false };
    const model = ButterRailModel(convs);
    const post = (type, fields) => port.postMessage({ type, ...fields });
    const parts = document.createElement('div');
    parts.innerHTML =
      `<style>${ButterRailStyle}</style><nav class="rail" aria-label="${model.text.label}"><div class="pill"></div>` +
      `<button class="more" tabindex="-1" aria-label="${model.text.more}"><i></i><i></i><i></i></button>` +
      `<div class="count" id="above" aria-hidden="true"></div><div class="window"><div class="ticks"></div><div class="marks"></div></div>` +
      `<div class="count" id="below" aria-hidden="true"></div></nav>` +
      `<div class="cardpos instant"><div class="card" role="tooltip"><div class="meta"></div><div class="text"></div><div class="bmc"></div></div></div>`;
    root.append(...parts.childNodes);
    const $ = (s) => root.querySelector(s);
    const [rail, more, tickBox, markBox] = ['.rail', '.more', '.ticks', '.marks'].map($);
    const [windowBox, above, below] = ['.window', '#above', '#below'].map($);
    let ticks = [],
      bars = [],
      on = false, // the rail shows
      chat = null, // which conversation the questions are of
      seat = null, // { box, vw, dpr, right }: where the chat is, and the frame's own right edge
      stood = null, // the chat whose rail has shown
      first = null, // the id of the first tick's question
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
    const clicked = () => {
      card.show(-2);
      model.hold(true);
    };
    // Stop `i` (EARLIER: the three dots) was clicked, by the pointer or the keyboard.
    const click = (i, pointer) => {
      if (pointer) clicked();
      if (pointer && framed) post('clicked');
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
        model.hold(true);
        if (!model.pointing) rail.classList.remove('hot');
      }
      ask('bookmark', { id, key: b.key, keyboard }, { busy: id, active: id });
    };

    // ---- Focus and keys: rail/keys.js. The pointer: rail/pointer.js.
    const own = {
      ...{ root, rail, more, cardEl: $('.card'), ticks: () => ticks },
      ...{ model, post, tell, kick: () => kick(), click },
      ...{ card: () => card, keys: () => keys, pointer: () => pointer },
      // The rail's corner in the page.
      corner: () => ({ left: seat ? seat.vw - model.inset(seat.vw) - RAIL_W : 0, top }),
    };
    const keys = ButterRailKeys(own, framed),
      pointer = ButterRailPointer(own, framed);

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
        remove: (id, b, keyboard) => post('remove', { id, key: b.key, keyboard }),
        focusStop: keys.focusStop,
        cool: () => rail.classList.remove('hot'),
        shown: pointer.shown,
        plain: framed,
      },
    );

    // ---- Bookmarks on the rail. A question that holds bookmarks shows one dot beside its tick (#71),
    // and earlier history that isn't loaded yet one beside the three dots (#72): no pointer events, no
    // focus, hidden from the accessibility tree; the tick's or the three dots' name says what they
    // hold, and their card lists them. The model decides which dots there are, their look and place.
    const dotEls = new Map(); // question id or EARLIER -> its dot
    const motion = matchMedia('(prefers-reduced-motion: reduce)'),
      reduced = () => motion.matches;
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
          (id === EARLIER ? rail : markBox).append(el);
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

    // The window of a long rail: where its ticks are, and how many it hides at each end.
    let seen = ''; // as drawn
    const drawWindow = () => {
      const view = model.view,
        now = JSON.stringify(view);
      if (now === seen) return;
      seen = now;
      rail.classList.toggle('long', !!view);
      tickBox.style.top = view ? `${-view.offset}px` : '';
      for (const [el, end] of [
        [above, 'above'],
        [below, 'below'],
      ]) {
        el.textContent = view?.[end] ? `+${view[end]}` : '';
        windowBox.classList.toggle(end, !!view?.[end]);
      }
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
      drawWindow();
      if (f.moving) requestAnimationFrame(step);
    };
    const kick = () => {
      if (!draws || reduced()) model.settle();
      drawWindow();
      if (draws && !model.moving && model.kick(performance.now())) requestAnimationFrame(step);
    };

    const makeTick = () => {
      const b = document.createElement('button');
      b.className = 'tick';
      b.tabIndex = -1; // rail/keys.js
      b.append(document.createElement('span'));
      b.firstChild.className = 'bar';
      return b;
    };
    // `n` ticks. Older questions get theirs at the top, so that the others stay their questions', with the focus.
    const makeTicks = (n) => {
      const older = Array.from({ length: ticks.length && (model.index(first) ?? 0) }, makeTick);
      first = model.qs[0]?.id;
      tickBox.prepend(...older);
      ticks.unshift(...older);
      while (ticks.length > n) ticks.pop().remove();
      while (ticks.length < n) tickBox.append(ticks[ticks.push(makeTick()) - 1]);
      bars = ticks.map((b) => b.firstChild);
      return older.length;
    };

    const render = () => {
      const n = model.questions();
      if (!on || !seat) {
        host.setAttribute('data-fades', ''); // out now, and in again (rail/style.js)
        host.removeAttribute('data-on');
        pointer.away();
        card.hide();
        model.hide();
        card.show(-2);
        return;
      }
      const older = makeTicks(n);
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
      else if (older) card.follow();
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
        if ('lit' in s) model.band(s.lit);
        if ('opening' in s) model.opening(s.opening);
        if ('marks' in s) model.setMarks(null, new Map(s.marks));
        if ('off' in s && s.off) {
          card.show(-2);
          model.leave();
          rail.classList.remove('hot');
          pointer.away(); // the pointer comes anew once the rail is back
        }
        if ('chat' in s || 'seat' in s || 'on' in s) render();
        else if ('marks' in s || 'zh' in s) drawMarks();
        if ('zh' in s) {
          rail.setAttribute('aria-label', model.text.label);
          card.again();
        } else if ('marks' in s) card.refill();
        if ('lit' in s || 'opening' in s) kick();
        if ('jump' in s) {
          jump = s.jump;
          answered();
        }
        keys.update();
        const n = on ? ticks.length : 0;
        if (n === drawn) return;
        drawn = n;
        const say = () => post('drawn', { ticks: n });
        if (framed)
          requestAnimationFrame(() => requestAnimationFrame(say)); // on the screen by then
        else say();
      },
      found({ id, keyboard }) {
        if (framed) return; // the page's card says what there is to see
        if (keyboard) keys.focusStop(model.index(id));
        if (keyboard || model.shown === EARLIER) {
          card.show(-2);
          if (keyboard) model.hold(false);
          else model.hold(true);
        }
      },
      keys(m) {
        keys.hear(m);
        kick();
      },
      half: (m) => pointer.half(m),
      ping: alive,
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

    return {
      keys,
      pointer,
      clicked,
      corner: own.corner,
      // In the page: the frame draws from now on (false), or this view does again.
      see(on) {
        draws = on;
        keys.told(!on);
        if (on) render();
      },
    };
  }
  globalThis.ButterRailView = ButterRailView;
})();
