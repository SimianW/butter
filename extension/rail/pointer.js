// The pointer over the rail (`ButterRailPointer`), for rail/view.js. The page's view and the rail frame's each
// have one.
// - In the page it does all that the rail does with a pointer: the wave's place, the card, the look. Its own
//   ticks tell it where the pointer is, and during a jump the pointer sheet does, through the frame (`over`): to
//   it both are the same. It tells the frame's what there is to see (`look`, with the focus; rail/keys.js).
// - In the frame it does the same with the sheet's events at once, ahead of a page that may be blocked. Each goes
//   on to the page with a number; once the page has caught up with the last one, its word is what shows (`led`).
// The wheel over a rail with a window (rail/window.js) moves it, and so which tick is under the pointer; without one
// it is the browser's. Each of the sheet's events tells the page where the window was for the reader.
// The card with bookmark rows is the page's alone. The frame's card shows only a question's text, and never while
// the page's shows rows: on a stop with bookmarks it stands in once the page has been busy for PLAIN ms.
//
// `view`: the view's elements (`rail`, `more`, `cardEl`), its `model`, `card()`, `keys()`, `post`, `kick`,
// `click(stop, pointer)`, and in the frame `corner()`, the rail's place in the page.
(() => {
  const { EARLIER } = globalThis.ButterRailModel;
  const PLAIN = 60; // ms
  const clock = (e) => performance.timeOrigin + e.timeStamp;

  function ButterRailPointer(view, framed) {
    const { rail, more, cardEl, model, card, keys, post, kick, click } = view;
    const onDots = (y) => more.classList.toggle('over', y != null && model.indexAt(y) === EARLIER);
    const enter = () => {
      card().stay();
      model.hold(false);
      rail.classList.add('hot');
    };
    const move = (x, y) => {
      onDots(y); // CSS can't see it through a sheet
      // Heading left from a tick or the three dots to its bookmark card, within the card's height, the
      // card stays.
      if (!model.move(x, y) || !card().spans(y)) card().show(model.indexAt(y));
      kick();
    };
    // Whether the wheel event is the rail's: not a zoom, nor sideways.
    const scrolls = (e) => !!model.view && !e.ctrlKey && !!e.deltaY;
    const leave = () => {
      onDots(null);
      // A bookmark card stays while the pointer crosses the gap onto it. When it goes is the page's to say.
      if (model.leave()) return void (kick(), framed || card().leave());
      rail.classList.remove('hot');
      card().show(-2);
      kick();
    };

    if (!framed) {
      // ---- In the page.
      let has = true, // the pointer is the page's own, not the sheet's
        quiet = false, // it is so again, and has not moved since
        on = false, // it is over the rail
        at = null, // where, [x, y], once it was heard to move there
        last = 0, // when it was heard of last: what comes later but is from before that is old
        n = 0; // the sheet's last event heard
      const tell = () => keys().show();
      const came = () => {
        if (on) return;
        on = true;
        enter();
        post('reach');
      };
      const go = (x, y, time) => {
        if (time < last) return;
        last = time;
        came();
        at = [x, y];
        move(x, y);
        tell();
      };
      const gone = (time) => {
        if (time <= last) return; // the move that crossed onto the sheet has its first one's time
        last = time;
        if (!on) return;
        on = false;
        at = null;
        leave();
        tell();
      };
      const own = (e) => {
        quiet = false;
        go(e.clientX, e.clientY, clock(e));
      };
      const turned = (e) => {
        if (!scrolls(e)) return;
        e.preventDefault(); // at an end too
        model.wheel(e);
        own(e);
        tell();
      };
      rail.addEventListener('wheel', turned, { passive: false });
      const sheet = (el) => !!el?.classList?.contains('sheet');
      rail.addEventListener('pointermove', own);
      // As the sheet gives the pointer up, Chrome tells of where it was before, until it moves.
      rail.addEventListener('pointerenter', () => {
        if (quiet) return;
        came(); // the rail may have come under a pointer that rests
        tell();
      });
      rail.addEventListener('pointerleave', (e) => {
        if (!quiet && !sheet(e.relatedTarget)) gone(clock(e));
      });
      // Off the sheet, whose word may come later, or not at all.
      const elsewhere = (e) => {
        const path = e.composedPath();
        if (path.includes(rail) || sheet(path[0])) return;
        quiet = false;
        gone(clock(e));
      };
      addEventListener('pointermove', elsewhere, { capture: true, passive: true });
      cardEl.addEventListener('pointerenter', () => post('reach'));
      rail.addEventListener('click', (e) => {
        if (e.detail === 0) click(e.target === more ? EARLIER : keys().indexOf(e.target), false);
        else click(e.target === more ? EARLIER : model.indexAt(e.clientY), true);
      });
      return {
        look: () => ({
          ...{ page: has, n, at, hot: rail.classList.contains('hot'), held: model.held },
          rows: model.shownBm && model.shown !== -2,
        }),
        // The sheet's event `m`, at `m.at` on the page's clock. It gave the pointer up as the page took it: that
        // is no way out.
        over(m) {
          n = m.n;
          if (m.at >= last) model.aim(m.spot);
          if (!m.out) go(m.x, m.y, m.at);
          else if (!has) gone(m.at);
          tell();
        },
        owner(page) {
          if (has === page) return;
          has = quiet = page;
          tell();
        },
        // Chrome may still bring the page what lands on the sheet, whose box begins at `left`.
        stray(e, left) {
          if (e.type === 'pointermove') return own(e);
          if (e.type === 'wheel') return turned(e);
          if (e.type === 'click') return click(model.indexAt(e.clientY), true);
          e.preventDefault();
          keys().press(keys().idAt(model.stopAt(e.clientX - left, e.clientY)));
        },
        away() {
          on = false;
          at = null;
        },
        shown: tell,
      };
    }

    // ---- In the frame.
    let page = { page: true, n: 0, at: null, hot: false, held: false, rows: false }, // its last word
      sent = 0, // the last event's number
      timer = 0,
      busy = false; // the page has been, for as long as the card is on this stop
    const veil = () => {
      if (model.shown === -2) return; // as it fades out it stays as it was
      cardEl.style.visibility = page.rows || (model.shownBm && !busy) ? 'hidden' : '';
    };
    // Where a sheet's event is in the page, on the same whole pixel as the page would say, also if the
    // sheet's corner is not on one.
    const inPage = ({ x, y }) => {
      const { left, top } = view.corner(),
        at = (from, by) => (Number.isInteger(by) ? Math.ceil(from + by) : from + by);
      return { x: at(left, x), y: at(top, y) };
    };
    const half = globalThis.ButterRailPress(({ x, y }) => {
      post('input', { event: { type: 'click', button: 0, detail: 1, clientX: x, clientY: y } });
      click(model.indexAt(y), true);
    });
    return {
      half,
      // The card shows another stop, or none.
      shown() {
        clearTimeout(timer);
        busy = false;
        timer = setTimeout(() => {
          busy = true;
          veil();
        }, PLAIN);
        veil();
      },
      // The page's word on the pointer and its card `i` (null: none).
      led(now, i) {
        page = now;
        veil();
        if (now.n !== sent) return; // it has yet to hear of the last event
        model.aim(now.spot);
        if (now.at) model.move(...now.at);
        else model.leave();
        onDots(now.at?.[1] ?? null);
        rail.classList.toggle('hot', now.hot);
        model.hold(false);
        card().show(i ?? -2);
        model.hold(now.held);
      },
      // The window goes where the page's is, in a list of questions that may have changed since it said so.
      place: () => void (page.n === sent && model.aim(page.spot)),
      // The sheet's events, in its own coordinates (the rail's box).
      onRail(e) {
        const { type, at, button } = e,
          { x, y } = inPage(e),
          press = type === 'press';
        if (press) post('press', { id: keys().idAt(model.stopAt(e.x, y)), at });
        if (press || type === 'release')
          return half({ ...{ press, by: 'sheet', on: true, button }, ...{ x, y, at } });
        if (type === 'click') return click(model.indexAt(y), true);
        if (type === 'wheel') {
          if (!scrolls(e)) return;
          model.wheel(e);
        }
        const out = type === 'leave';
        if (!out) {
          if (!model.pointing) enter();
          move(x, y);
        } else if (!page.page) leave(); // else it goes back to the page's ticks, which say so
        post('over', { ...{ n: ++sent, out }, ...{ x, y, at }, spot: model.spot });
      },
      away() {},
    };
  }
  globalThis.ButterRailPointer = ButterRailPointer;
})();
