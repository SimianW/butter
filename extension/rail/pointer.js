// The pointer over the rail and its card (`ButterRailPointer`), for rail/view.js. The page's view and the
// rail frame's each have one. Either the page has the pointer or the pointer sheets have it
// (rail/owner.js):
// - the page: its view does everything, unseen, and tells the frame's what there is to see (`look`:
//   where the pointer is, the row under it, how far the rows are scrolled; the open card goes with the keys,
//   rail/keys.js). The frame's follows (`led`);
// - the sheets: their events go straight to the frame's view, which needs nothing of the page.
// As the pointer changes hands the frame's view keeps what it shows. Until the sheet's first event, a frame
// or two later, the page still passes the pointer on.
//
// `view`: the view's elements (`rail`, `more`, `cardEl`, `bmc`), its `model`, `card()`, `keys()`, `post`,
// `kick`, `click(stop, pointer)`, `top()`, and in the frame `origin(sheet)`, `shift()`. `overCard`: the
// card's sheet, in the frame (rail/over-card.js).
(() => {
  const { EARLIER } = globalThis.ButterRailModel;
  const clock = (e) => performance.timeOrigin + e.timeStamp;

  function ButterRailPointer(view, overCard) {
    const { rail, more, cardEl, bmc, model, card, keys, post, kick, click } = view;
    let visit = 0; // counts the times the pointer came to the rail
    const onDots = (y) => more.classList.toggle('over', y != null && model.indexAt(y) === EARLIER);
    const enter = (at) => {
      post('reach', { visit: ++visit, at });
      card().over(false);
      card().stay();
      model.hold(false);
      rail.classList.add('hot');
    };
    const move = (x, y) => {
      onDots(y); // CSS can't see it through a sheet
      // Heading left from a tick or the three dots to its bookmark card, within the card's height, the
      // card stays.
      if (model.move(x, y) && card().spans(y)) return kick();
      card().show(model.indexAt(y));
      kick();
    };
    const leave = () => {
      onDots(null);
      const stays = model.leave(); // a bookmark card, while the pointer crosses the gap onto it
      kick();
      if (stays) return card().leave();
      rail.classList.remove('hot');
      card().show(-2);
    };

    if (!overCard) {
      // ---- In the page.
      let has = true, // the page has the pointer
        at = null; // where it is over the rail, [x, y], also on its way to the sheet
      const sheet = (el) => !!el?.classList?.contains('sheet');
      const tell = () => keys().show();
      const seen = (e) => {
        at = [e.clientX, e.clientY];
        tell();
      };
      rail.addEventListener('pointerenter', (e) => {
        if (!has) return seen(e);
        // Back from the sheet, which gave it up: the pointer never left the rail.
        if (sheet(e.relatedTarget)) {
          card().stay();
          rail.classList.add('hot');
        } else enter(clock(e));
        seen(e);
      });
      rail.addEventListener('pointermove', (e) => {
        if (has) move(e.clientX, e.clientY);
        seen(e);
      });
      rail.addEventListener('pointerleave', (e) => {
        if (!has && sheet(e.relatedTarget)) return;
        if (has) leave();
        at = null;
        tell();
      });
      rail.addEventListener('click', (e) => {
        if (e.detail === 0) click(e.target === more ? EARLIER : keys().indexOf(e.target), false);
        else click(e.target === more ? EARLIER : model.indexAt(e.clientY), true);
      });
      cardEl.addEventListener('pointerenter', (e) => post('reach', { at: clock(e) }));
      // Also as the rows scroll under a resting pointer.
      for (const type of ['pointerover', 'pointerout', 'pointerleave'])
        cardEl.addEventListener(type, tell);
      cardEl.addEventListener('scroll', tell, { capture: true });
      // The row under the pointer on the card, [its place, whether on its ×], as the browser has it.
      const under = () => {
        const row = model.shownBm ? bmc.querySelector('.it:hover') : null;
        return (
          row && [[...bmc.querySelectorAll('.it')].indexOf(row), !!row.querySelector('.x:hover')]
        );
      };
      return {
        look: () => ({
          page: has,
          at,
          over: under(),
          hot: has && rail.classList.contains('hot'),
          top: has && model.shownBm ? (bmc.querySelector('.rows')?.scrollTop ?? 0) : 0,
        }),
        // The page has the pointer from now on, `open` being the id of the stop whose bookmark card the
        // frame shows, or null; or the sheets have it: what the page's view had of it goes, but for a card the keyboard
        // opened.
        owner(page, open) {
          if (has === page) return;
          has = page;
          if (page) {
            at = null;
            const i = keys().stopOf(open);
            if (i !== null && model.shown === -2) {
              rail.classList.add('hot');
              card().show(i);
              card().leave();
            }
          } else {
            onDots(null);
            model.leave();
            rail.classList.remove('hot');
            card().over(false);
            card().stay();
            if (!keys().opened()) card().show(-2);
          }
          tell();
        },
        // The page got a press or a click that was the sheet's, whose box begins at `left`.
        stray(e, left) {
          if (e.type === 'click') return click(model.indexAt(e.clientY), true);
          e.preventDefault();
          keys().press(keys().idAt(model.stopAt(e.clientX - left, e.clientY)));
        },
        away() {},
      };
    }

    // ---- In the frame.
    let inside = false, // the pointer is over the rail: 'sheet', or 'page' as the page last had it
      follows = true, // the page has the pointer, and has said where it is
      offAt = 0; // when the page last saw it: what a sheet tells from before that comes late
    // The pointer is elsewhere, seen by whoever has it now.
    const away = () => {
      if (inside) leave();
      inside = false;
      if (overCard.leave()) card().over(false);
    };
    return {
      // The page's word on the pointer and its card, `was` the one before. True when the card shown is the
      // page's to say.
      led(now, was) {
        if (now.page) {
          if (!was.page) follows = !inside; // until then, what the sheet had it show stays
          if (now.at || now.over || now.card != null) follows = true;
          if (!follows) return false;
          inside = false;
          if (overCard.leave()) card().over(false);
          card().stay(); // its going is the page's to say
          if (now.at) model.move(...now.at);
          else if (model.pointing) model.leave();
          onDots(now.at?.[1]);
          rail.classList.toggle('hot', now.hot);
          return true;
        }
        if (was.page) {
          follows = false;
          if (!now.at && !now.over) {
            if (model.shownBm) card().leave();
            return false;
          }
          inside = now.at ? 'page' : false;
          card().over(!!now.over);
          post('reach', {
            visit: ++visit,
            at: performance.timeOrigin + performance.now(),
            again: true,
          });
        } else if (inside === 'page' && `${now.at}` !== `${was.at}`) {
          if (now.at) move(...now.at);
          else away();
        }
        return false;
      },
      // The rail's sheet: its events in its own coordinates (the rail's box). Its `leave` can be missing
      // (input sent through DevTools has none), so `off` counts too.
      onRail({ type, x, y: down, at }) {
        const y = down + view.top();
        if (type === 'leave') return away();
        const late = at <= offAt;
        if (late && (type === 'enter' || type === 'move')) return;
        // From the page's hands it is no new visit: a card put away by a click stays away.
        if (!late && inside !== 'page' && (!inside || type === 'enter')) enter(at);
        inside = late ? false : 'sheet';
        if (type === 'click') click(model.indexAt(y), true);
        else if (type === 'press') post('press', { id: keys().idAt(model.stopAt(x, y)), at });
        else if (type === 'move') move(x, y);
      },
      // The card's sheet.
      onCard({ type, x, y, at, top: scrolled }) {
        if (type === 'scroll') return overCard.scroll(scrolled);
        if (type === 'leave') return away();
        const late = at <= offAt;
        if (late && type !== 'click') return;
        if (type === 'enter') {
          away(); // from the rail
          post('reach', { visit: ++visit, at });
        }
        const { left, top } = view.origin('card');
        overCard.move(left + x - view.shift(), top + y);
        if (!late) card().over(true);
        if (type === 'press') overCard.press();
        if (type === 'click') overCard.click();
        if (late) overCard.leave();
      },
      // The page saw the pointer elsewhere at `at`, after that visit.
      off(m) {
        if (m.visit !== visit) return;
        offAt = m.at;
        away();
      },
      away,
    };
  }
  globalThis.ButterRailPointer = ButterRailPointer;
})();
