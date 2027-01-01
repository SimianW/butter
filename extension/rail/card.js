// Isolated world. The card's DOM adapter (`ButterRailCard`): the panel a tick or the three dots
// shows. The rail presentation model (rail/model.js) decides what the card shows (`hover`,
// `refill`, `cardKey`); this module privately owns the card's elements and patches them from it:
// the question tooltip, a row per bookmark, its place (`--cy` on `.cardpos`: on the host, every tick
// would inherit it and restyle on each move), the 200 ms grace before a bookmark card left by the
// pointer goes, and its keys.
// rail/view.js builds it once the rail's shadow root exists, with `els`: the host, the rail (only
// to tell whether focus moved there) and the card's own elements; and `view`, the rail's side:
// - `jumpTo(id, b, keyboard)`: a row was clicked: jump to bookmark `b` under `id` (a question id
//   or EARLIER);
// - `remove(id, b, keyboard)`: a row's × was clicked;
// - `focusStop(t)`: focus the rail's stop for index `t` (a tick, or the three dots for EARLIER);
// - `cool()`: the pointer is gone for good: the rail drops its hover look;
// - `shown()` (optional): the card shows another stop, or none, or was refilled;
// - `plain`: in the rail frame, where a stop with bookmarks shows its question's text only: the card with rows
//   is the page's (rail/pointer.js).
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

  function ButterRailCard(model, { host, rail, cardPos, card, meta, text, bmc }, view) {
    // ---- The card of a tick or the three dots that hold bookmarks: a row per bookmark, each
    // starting with the rail's dot; one bookmark's row runs to three lines.
    // The rows of a model fill (`c`, a `ButterBookmarks.card` or `questionCard`, for the bookmarks
    // under `id`, a question id or EARLIER), then its footer. While earlier messages load for one of
    // the three dots' bookmarks (`wait`, its key), its row shows a spinner where its × was.
    const fillRows = ({ id, card: c, wait }) => {
      const rows = c.single ? null : make('div', 'rows');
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
          x.addEventListener('click', (ev) => view.remove(id, b, ev.detail === 0));
          it.append(g, x);
        }
        return it;
      });
      rows?.append(...its);
      bmc.replaceChildren(
        ...(rows ? [rows] : its),
        ...(c.warn ? [make('div', 'warn', c.warn)] : []),
      );
      tabs(false);
    };
    // Tab goes through the card's buttons only once the focus is in it, by ArrowLeft: the whole rail is one stop.
    const tabs = (on) => bmc.querySelectorAll('.go, .x').forEach((b) => (b.tabIndex = on ? 0 : -1));
    // A tick's card when its question holds bookmarks (#70): the question's text, then its bookmarks.
    const fillQuestion = (f) => {
      text.textContent = f.text;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', f.group);
      fillRows(f);
    };
    // The three dots' card (#72): its meta line, then the bookmarks.
    const fillEarlier = (f) => {
      meta.hidden = false;
      meta.textContent = f.meta;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', f.group);
      fillRows(f);
    };
    // Centres the filled card on `cy`, between `top` and `bottom`, with its top on a whole pixel: its text
    // and dots then draw as crisply as the page's. Reads the layout, so only for a card that changed.
    const put = ({ cy, top, bottom }) => {
      const h = parseFloat(getComputedStyle(card).height),
        y = Math.max(top, Math.min(bottom - h, cy - h / 2));
      cardPos.style.setProperty('--cy', `${Math.round(y) + h / 2}px`);
    };
    const focused = () => card.contains(host.shadowRoot.activeElement);

    // Shows the model's card for index `i` (-2: none).
    const show = (i) => {
      const c = model.hover(i);
      if (!c) return;
      draw(view.plain && c.qb ? plain(c) : c);
      view.shown?.();
    };
    const plain = (c) => ({
      ...(c.earlier ? { meta: '', metaHidden: true, text: model.text.more } : c),
      ...{ inert: true, instant: c.instant, cy: c.cy, top: c.top, bottom: c.bottom },
      ...{ qb: false, bare: false, question: null },
    });
    const draw = (c) => {
      card.inert = c.inert;
      if (c.hide) return void card.classList.remove('show');
      // Slide between ticks; appear in place.
      cardPos.classList.toggle('instant', c.instant);
      card.classList.toggle('qb', c.qb);
      card.classList.toggle('bare', c.bare);
      if (c.earlier) {
        fillEarlier(c.earlier);
        put(c);
        card.classList.add('show');
        return;
      }
      card.setAttribute('role', 'tooltip');
      card.removeAttribute('aria-label');
      meta.textContent = c.meta;
      meta.hidden = c.metaHidden;
      text.textContent = c.text;
      if (c.question) fillQuestion(c.question);
      put(c);
      card.classList.add('show');
    };

    // A bookmark card the pointer left goes after a grace, unless the pointer or focus came back.
    let overCard = false,
      leaveTimer = 0;
    const leaveSoon = () => {
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => {
        if (overCard || model.pointing || focused()) return;
        view.cool();
        show(-2);
      }, 200);
    };

    // A click in the card keeps focus (and the reader's selection) where it was.
    card.addEventListener('mousedown', (e) => e.preventDefault());
    card.addEventListener('pointerenter', () => {
      overCard = true;
      clearTimeout(leaveTimer);
    });
    card.addEventListener('pointerleave', () => {
      overCard = false;
      if (!model.pointing) leaveSoon();
    });
    card.addEventListener('focusin', () => tabs(true));
    card.addEventListener('focusout', (e) => {
      if (!card.contains(e.relatedTarget)) tabs(false);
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

    // Fills the card that shows anew.
    const again = () => {
      const i = model.unshow();
      if (i !== -2) show(i);
    };

    const api = {
      show,
      again,
      // The card's stop has moved.
      follow: () => (model.shownBm ? api.refill() : again()),
      // The keyboard enters the card of index `i`: its first row takes focus.
      enter(i) {
        show(i);
        bmc.querySelector('.go')?.focus();
      },
      // Takes the card off screen without telling the model (the rail hidden).
      hide: () => card.classList.remove('show'),
      // The card open on the three dots or a tick follows its bookmarks, keeping keyboard focus on
      // the same row.
      refill() {
        if (view.plain || !model.shownBm || model.shown === -2) return; // no bookmark card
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
        else fillQuestion(r.question);
        put(r);
        if (inCard) bmc.querySelectorAll('.go')[r.row]?.focus();
        view.shown?.();
      },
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
      // The page's keydown (capture): Escape puts the card away, also while the pointer holds it, and
      // goes on to the page; so does any loading.
      escape(e) {
        if (e.key !== 'Escape' || model.shown === -2) return;
        if (focused()) return; // the card's own keys handle it
        show(-2);
        model.hold(true);
      },
    };
    return api;
  }
  globalThis.ButterRailCard = ButterRailCard;
  if (typeof module !== 'undefined') module.exports = ButterRailCard;
})();
