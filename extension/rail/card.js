// Isolated world. The card's DOM adapter (`ButterRailCard`): the panel a tick or the three dots
// shows. The rail presentation model (rail/model.js) decides what the card shows (`hover`,
// `refill`, `cardKey`); this module privately owns the card's elements and patches them from it:
// the question tooltip, a row per bookmark, its place (`--cy` on the host), the 200 ms grace
// before a bookmark card left by the pointer goes, and its keys.
// rail/view.js builds it once the rail's shadow root exists, with `els`: the host, the rail (only
// to tell whether focus moved there) and the card's own elements; and `view`, the rail's side:
// - `jumpTo(id, b, keyboard)`: a row was clicked: jump to bookmark `b` under `id` (a question id
//   or EARLIER);
// - `remove(id, b)`: a row's × was clicked;
// - `focusStop(t)`: focus the rail's stop for index `t` (a tick, or the three dots for EARLIER);
// - `focused()`: whether a row of the card has the keyboard;
// - `cool()`: the pointer is gone for good: the rail drops its hover look;
// - `moved()` (optional): the card was shown, refilled or put away: it may take the pointer elsewhere;
// - `framed` (optional): in the frame, where nothing takes the focus (rail/keys.js), a card with rows
//   shows once the page has made room for its clicks (`placed`), as those would else go to the page
//   beneath; a tick's plain card stands in when that takes more than PLAIN ms, which only a busy page does;
// - `unseen()` (optional): the page doesn't know yet where the card takes the pointer (it is busy), so
//   the pointer can't have reached it: the grace goes on.
// test/rail-card-dom.test.mjs drives it directly; test/rail-card.test.mjs tests the model's card.
(() => {
  const { EARLIER } = globalThis.ButterRailModel || require('./model.js');
  const X =
    '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const make = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tag === 'button') e.type = 'button';
    if (txt != null) e.textContent = txt;
    return e;
  };

  const PLAIN = 60; // ms

  function ButterRailCard(model, { host, rail, cardPos, card, meta, text, bmc }, view) {
    let to = { card, meta, text, bmc }; // what is filled: the card, or its double (`prepare`)
    // ---- The card of a tick or the three dots that hold bookmarks: a row per bookmark, each
    // starting with the rail's dot; one bookmark's row runs to three lines.
    // The rows of a model fill (`c`, a `ButterBookmarks.card` or `questionCard`, for the bookmarks
    // under `id`, a question id or EARLIER), then its footer. While earlier messages load for one of
    // the three dots' bookmarks (`wait`, its key), its row shows a spinner where its × was.
    const fillRows = ({ id, card: c, wait }) => {
      const rows = c.single ? null : make('div', 'rows');
      rows?.style.setProperty('--rows', c.visible);
      const its = c.rows.map((b) => {
        const it = make('div', c.single ? 'it solo' : 'it'),
          g = make('button', 'go'),
          dot = make('i', 'dot');
        dot.setAttribute('aria-hidden', 'true');
        g.append(dot, make('span', 'tx', b.excerpt));
        g.addEventListener('click', (ev) => view.jumpTo(id, b, ev.detail === 0));
        // A stale row is grey; in a list it also says so (the space only separates them in its name).
        if (b.stale) {
          it.classList.add('stale');
          if (!c.single) g.append(' ', make('span', 'why', c.tag));
        }
        if (id === EARLIER && wait === b.key) {
          const spin = make('span', 'wspin');
          spin.setAttribute('aria-hidden', 'true');
          it.classList.add('wait');
          it.append(g, spin);
        } else {
          const x = make('button', 'x');
          x.innerHTML = X;
          x.setAttribute('aria-label', model.text.del(b.excerpt));
          x.addEventListener('click', () => view.remove(id, b));
          it.append(g, x);
        }
        return it;
      });
      rows?.append(...its);
      to.bmc.replaceChildren(
        ...(rows ? [rows] : its),
        ...(c.warn ? [make('div', 'warn', c.warn)] : []),
      );
    };
    // A tick's card when its question holds bookmarks (#70): the question's text, then its bookmarks.
    const fillQuestion = (f) => {
      to.text.textContent = f.text;
      to.card.setAttribute('role', 'group');
      to.card.setAttribute('aria-label', f.group);
      fillRows(f);
    };
    // The three dots' card (#72): its meta line, then the bookmarks.
    const fillEarlier = (f) => {
      to.meta.hidden = false;
      to.meta.textContent = f.meta;
      to.card.setAttribute('role', 'group');
      to.card.setAttribute('aria-label', f.group);
      fillRows(f);
    };
    // The centre of a tick's card at `cy`, moved so that its top is on a whole pixel: its text and
    // dots then draw as crisply as the page's.
    const whole = (cy, el = card) => {
      const h = parseFloat(getComputedStyle(el).height);
      return Math.round(cy - h / 2) + h / 2;
    };

    // Shows the model's card for index `i` (-2: none).
    const show = (i) => {
      const c = model.hover(i);
      if (!c) return;
      forget();
      if (c.qb && view.framed) {
        waiting = { c, size: sizeOf(c), timer: setTimeout(() => plain(c), PLAIN) };
        view.moved();
        return;
      }
      draw(c);
      view.moved?.();
    };
    // The card with rows that waits for its place, or null: { c, size, timer }; `drawn` once the
    // keyboard is in it, unseen.
    let waiting = null;
    const forget = () => {
      clearTimeout(waiting?.timer);
      waiting = null;
    };
    // The size of a card with rows and where its centre goes, from a double that is never drawn.
    const sizeOf = (c) => {
      const twin = card.cloneNode(true),
        own = to;
      to = { card: twin };
      for (const part of ['meta', 'text', 'bmc']) to[part] = twin.querySelector(`.${part}`);
      twin.classList.toggle('qb', c.qb);
      twin.classList.toggle('bare', c.bare);
      twin.style.visibility = 'hidden';
      if (c.earlier) fillEarlier(c.earlier);
      else {
        to.meta.textContent = c.meta;
        to.meta.hidden = c.metaHidden;
        fillQuestion(c.question);
      }
      cardPos.append(twin);
      const size = { w: twin.offsetWidth, h: twin.offsetHeight };
      size.cy = whole(centre(c, size.h), twin);
      twin.remove();
      to = own;
      return size;
    };
    // What a tick without bookmarks, or the three dots, would show.
    const plain = (c) => {
      const { instant, cy } = c,
        look = { inert: true, instant, qb: false, bare: false, cy };
      draw(
        c.earlier
          ? { ...look, meta: '', metaHidden: true, text: model.text.more }
          : { ...look, meta: c.meta, metaHidden: c.metaHidden, text: c.text },
      );
    };
    const centre = (c, h) => (c.clamp != null ? Math.max(c.cy, c.clamp + h / 2) : c.cy);
    const draw = (c) => {
      card.inert = c.inert;
      if (c.hide) return void card.classList.remove('show');
      // Slide between ticks; appear in place.
      cardPos.classList.toggle('instant', c.instant);
      card.classList.toggle('qb', c.qb);
      card.classList.toggle('bare', c.bare);
      if (c.earlier) {
        fillEarlier(c.earlier);
        host.style.setProperty('--cy', `${whole(centre(c, card.offsetHeight))}px`);
        card.classList.add('show');
        return;
      }
      card.setAttribute('role', 'tooltip');
      card.removeAttribute('aria-label');
      meta.textContent = c.meta;
      meta.hidden = c.metaHidden;
      text.textContent = c.text;
      if (c.question) fillQuestion(c.question);
      host.style.setProperty('--cy', `${c.whole ? whole(c.cy) : c.cy}px`);
      card.classList.add('show');
    };

    // A bookmark card the pointer left goes after a grace, unless the pointer or focus came back.
    let overCard = false,
      leaveTimer = 0;
    const leaveSoon = () => {
      clearTimeout(leaveTimer);
      if (waiting && !waiting.drawn) {
        view.cool(); // no rows to go to
        return show(-2);
      }
      leaveTimer = setTimeout(() => {
        if (overCard || model.pointing || view.focused()) return;
        if (view.unseen?.()) return leaveSoon();
        view.cool();
        show(-2);
      }, 200);
    };

    // A click in the card keeps focus (and the reader's selection) where it was.
    card.addEventListener('mousedown', (e) => e.preventDefault());
    const over = (on) => {
      if (on === overCard) return;
      overCard = on;
      if (on) clearTimeout(leaveTimer);
      else if (!model.pointing) leaveSoon();
    };
    card.addEventListener('pointerenter', () => over(true));
    // In a frame a pointer that left without an event (see rail/view.js) comes back without one too.
    card.addEventListener('pointermove', () => over(true));
    card.addEventListener('pointerleave', () => over(false));
    card.addEventListener('focusout', (e) => {
      if (!card.contains(e.relatedTarget) && !rail.contains(e.relatedTarget) && !model.pointing)
        leaveSoon();
    });
    // In the card: arrows between rows, Delete removes one, ArrowRight or Escape back to the tick,
    // or to the three dots for theirs.
    card.addEventListener('keydown', (e) => {
      const rows = [...bmc.querySelectorAll('.go')],
        k = model.cardKey(e.key, rows.indexOf(e.target), rows.length);
      if (!k) return;
      e.preventDefault();
      if (k.back != null) {
        view.focusStop(k.back);
        if (k.hide) show(-2);
      } else if (k.row != null) rows[k.row].focus();
      else e.target.closest('.it')?.querySelector('.x')?.click();
    });

    return {
      show,
      // The keyboard enters the card of index `i`: its first row takes focus (in the page).
      enter(i) {
        show(i);
        if (waiting && !waiting.drawn) {
          clearTimeout(waiting.timer);
          waiting.drawn = true;
          draw(waiting.c);
          card.classList.remove('show'); // until it has its place: the keyboard needs none
        }
        if (!view.framed) bmc.querySelector('.go')?.focus();
      },
      // Takes the card off screen without telling the model (the rail hidden).
      hide: () => card.classList.remove('show'),
      // The card open on the three dots or a tick follows its bookmarks, keeping keyboard focus on
      // the same row.
      refill() {
        if (!model.shownBm || model.shown === -2) return; // no bookmark card
        if (waiting && !waiting.drawn) return show(model.unshow());
        const a = host.shadowRoot.activeElement,
          inCard = card.contains(a),
          r = model.refill(
            [...bmc.querySelectorAll('.go')].indexOf(a?.closest('.it')?.querySelector('.go') ?? a),
          );
        if (!r) return;
        if (r.back != null) {
          show(-2);
          if (inCard) view.focusStop(r.back);
          return;
        }
        if (r.earlier) fillEarlier(r.earlier);
        else {
          fillQuestion(r.question);
          host.style.setProperty('--cy', `${whole(r.cy)}px`);
        }
        if (inCard) bmc.querySelectorAll('.go')[r.row]?.focus();
        view.moved?.();
      },
      // The page has made room for the card as last reported.
      placed() {
        if (!waiting) return;
        const { c, drawn } = waiting;
        forget();
        if (drawn) card.classList.add('show');
        else draw(c);
        view.moved();
      },
      get waiting() {
        return !!waiting;
      },
      // The card's size and centre, the one that waits first.
      size: () =>
        (!waiting?.drawn && waiting?.size) || {
          w: card.offsetWidth,
          h: card.offsetHeight,
          cy: parseFloat(host.style.getPropertyValue('--cy')),
        },
      // The pointer is on the card, or left it, as the page saw it before the card took the pointer.
      over,
      // Whether `el` is in the card; whether the card spans the viewport's `y` (a layout read).
      holds: (el) => card.contains(el),
      spans(y) {
        const r = card.getBoundingClientRect();
        return y >= r.top && y <= r.bottom;
      },
      // The pointer reached the rail: a pending grace ends with the card kept; it left the rail
      // while a bookmark card stays: the grace starts.
      stay: () => clearTimeout(leaveTimer),
      leave: leaveSoon,
      // The page's keydown (capture): Escape puts the dots' card away, also while the pointer holds
      // it; any loading goes on.
      escape(e) {
        if (e.key !== 'Escape' || !model.shownBm || model.shown !== EARLIER) return;
        if (view.focused()) return; // the card's own keys handle it
        show(-2);
        model.hold(true);
      },
    };
  }
  globalThis.ButterRailCard = ButterRailCard;
  if (typeof module !== 'undefined') module.exports = ButterRailCard;
})();
