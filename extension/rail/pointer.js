// The pointer over the rail and its card (`ButterRailPointer`), for rail/view.js. The page's view and the
// rail frame's each have one. Either the page has the pointer or the pointer sheets have it
// (rail/owner.js):
// - the page: its view does everything, unseen, and tells the frame's what there is to see (`look`:
//   where the pointer is, the row under it, how far the rows are scrolled; the open card goes with the keys,
//   rail/keys.js). The frame's follows (`led`), and says how its bookmark card stands on the screen
//   (`shows`): a click in the page counts only on a card that the reader sees just so (`saw`);
// - the sheets: their events go straight to the frame's view, which needs nothing of the page.
// A press that goes to one of them and its release to the other: the frame's view makes the click (`half`).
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
    // The bookmark card as it stands here: its stop's id, its rows' bookmarks, how far they are scrolled, the
    // row that looks hovered, whether the pointer is on it or on the rail, and its place; null when none shows.
    const list = () => {
      if (!model.shownBm || model.shown === -2 || card().waiting) return null;
      const id = keys().idAt(model.shown),
        its = [...bmc.querySelectorAll('.it')],
        row = its.findIndex((it) => it.matches('.over')),
        { h, cy } = card().size();
      return {
        id,
        rows: (model.mark(id)?.bookmarks ?? []).map((b) => b.key).join(),
        top: bmc.querySelector('.rows')?.scrollTop ?? 0,
        over: row < 0 ? null : [row, !!its[row].querySelector('.x.over')],
        on: model.pointing || row >= 0,
        ...{ h, cy },
      };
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
        at = null, // where it is over the rail, [x, y], also on its way to the sheet
        seen = null, // the frame's bookmark card, as it last said it stands
        caught = true, // and nothing that it said before the page had the pointer is still to be heard
        opening = false,
        rests = false, // the pointer is on the card taken over, or on the rail beside it, still unheard of here
        lent = null, // the row that looks hovered as the frame had it, { row, over }, until the pointer moves
        known = null; // where the page last heard of the pointer, before that
      const sheet = (el) => !!el?.classList?.contains('sheet');
      const tell = () => opening || keys().show();
      const passed = (e) => {
        at = [e.clientX, e.clientY];
        tell();
      };
      rail.addEventListener('pointerenter', (e) => {
        if (!has) return passed(e);
        // Back from the sheet, which gave it up: the pointer never left the rail.
        if (sheet(e.relatedTarget)) {
          card().stay();
          rail.classList.add('hot');
        } else enter(clock(e));
        passed(e);
      });
      rail.addEventListener('pointermove', (e) => {
        if (has) move(e.clientX, e.clientY);
        passed(e);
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
      for (const type of ['pointerover', 'pointerout', 'pointerleave', 'pointermove'])
        cardEl.addEventListener(type, (e) => {
          if (lent && `${place(e)}` === `${known}`) return; // it has not moved since
          lend(null);
          tell();
        });
      // Inside a sheet the pointer moves unheard. As it comes back Chrome tells of it where it was last heard.
      const place = (e) => [e.clientX, e.clientY];
      for (const type of ['pointerover', 'pointermove'])
        addEventListener(
          type,
          (e) => {
            if (lent && `${place(e)}` === `${known}`) return;
            known = place(e);
            if (!rests) return;
            rests = false;
            const path = e.composedPath();
            if (!path.includes(rail) && !path.includes(cardEl)) card().leave();
          },
          { capture: true, passive: true },
        );
      cardEl.addEventListener('scroll', tell, { capture: true });
      // The row under the pointer on the card, [its place, whether on its ×], as the browser has it.
      const under = () => {
        if (lent) return lent.over;
        const row = model.shownBm ? bmc.querySelector('.it:hover') : null;
        return (
          row && [[...bmc.querySelectorAll('.it')].indexOf(row), !!row.querySelector('.x:hover')]
        );
      };
      const lend = (over) => {
        lent?.row.classList.remove('over');
        const row = over && bmc.querySelectorAll('.it')[over[0]];
        lent = row ? { row, over } : null;
        row?.classList.add('over');
      };
      return {
        look: () => ({
          page: has,
          at,
          over: under(),
          hot: has && rail.classList.contains('hot'),
          top: has && model.shownBm ? (bmc.querySelector('.rows')?.scrollTop ?? 0) : 0,
        }),
        opening: () => opening,
        drew() {},
        shows: (now) => (seen = now),
        // Every message the frame sent before now has arrived, and is heard before this one of the page's own.
        settled() {
          const { port1, port2 } = new MessageChannel();
          port1.onmessage = () => {
            caught = true;
            port1.close();
          };
          port2.postMessage(null);
        },
        // Whether the click `e` on a row was on what the reader sees: the frame may be behind, or the page. Also
        // not where the row's × would be if the page knew of the pointer yet.
        saw(e) {
          if (!keys().heard()) return true; // the page draws
          const now = list(),
            near = (a, b) => Math.abs(a - b) <= 1;
          if (!caught || !now || !seen || now.id !== seen.id || now.rows !== seen.rows)
            return false;
          if (!near(now.top, seen.top) || !near(now.h, seen.h) || !near(now.cy, seen.cy))
            return false;
          const x = e.target.closest('.x') ? null : e.target.closest('.it')?.querySelector('.x'),
            r = x?.getBoundingClientRect();
          return !r?.width || e.clientX < r.left || e.clientX > r.right;
        },
        // The page has the pointer from now on, and takes over the bookmark card the frame shows, scrolled as it
        // is; or the sheets have it: what the page's view had of it goes, but for a card the keyboard opened.
        owner(page) {
          if (has === page) return;
          has = page;
          if (page) {
            at = null;
            caught = false;
            const i = keys().stopOf(seen?.id);
            if (i !== null && model.shown === -2) {
              rail.classList.add('hot');
              opening = true; // told once it is scrolled
              card().show(i);
              const rows = bmc.querySelector('.rows');
              if (rows) rows.scrollTop = seen.top;
              lend(seen.over);
              opening = false;
              rests = seen.on;
              if (!rests) card().leave();
            }
          } else {
            lend(null);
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
      pages = true, // the page has the pointer
      follows = true, // and has said what there is to see
      offAt = 0; // when the page last saw it: what a sheet tells from before that comes late
    // The pointer is elsewhere, seen by whoever has it now.
    const away = () => {
      if (inside) leave();
      inside = false;
      if (overCard.leave()) card().over(false);
    };
    // ---- A press on one side and its release on the other, as the pointer changed hands in between: neither
    // document has the click, so it is made here, as a browser would. Each side tells of both, in either
    // order: { press, by, on, x, y, at }, `by` a sheet, the page, or the page as the pointer was on a sheet
    // (`stray`), `on` the rail, its card or neither, at (x, y) in the page.
    let held = null, // the last press, until it is let go
      loose = null, // a release whose press is still to be heard of
      last = 0; // when the last press was let go: what comes from before that is over
    const join = (from, to) => {
      last = to.at;
      if (!from.on || from.on !== to.on) return;
      const { x, y } = to;
      post('input', { event: { type: 'click', button: 0, detail: 1, clientX: x, clientY: y } });
      if (to.on === 'rail') return click(model.indexAt(y), true);
      overCard.move(x - view.shift(), y);
      overCard.click();
      if (pages) overCard.leave();
    };
    const half = (now) => {
      if (now.at < (held?.at ?? last)) return;
      if (!now.press) {
        const from = held;
        held = null;
        if (!from) loose = now;
        else if (from.by === now.by) last = now.at;
        else join(from, now);
        return;
      }
      const to = loose;
      loose = null;
      if (to && to.by !== now.by && now.at < to.at) {
        // What stood on the card at the time of the press can't be told any more.
        if (now.on === 'rail') join(now, to);
        return;
      }
      held = now;
      if (now.by !== 'sheet' && now.on === 'card') {
        overCard.move(now.x - view.shift(), now.y);
        overCard.press();
      }
    };
    // The same of a sheet's `press` or `release`.
    const sheets = (on, { type, x, y, at, button }) => {
      if (button) return;
      const { left, top } = view.origin(on);
      half({ press: type === 'press', by: 'sheet', on, x: left + x, y: top + y, at });
    };
    // Says how the bookmark card stands, once it is drawn so.
    let said = 'null',
      due = false;
    const drew = () => {
      if (due) return;
      due = true;
      requestAnimationFrame(() => {
        due = false;
        const now = list(),
          next = JSON.stringify(now);
        if (next !== said) post('shows', { list: now });
        said = next;
      });
    };
    cardEl.addEventListener('scroll', drew, { capture: true });
    return {
      drew,
      half,
      saw: () => true, // it is what the reader sees
      // The page's word on the pointer and its card, `was` the one before. True when the card shown is the
      // page's to say.
      led(now, was) {
        pages = now.page;
        if (now.page) {
          // As it takes over, what the sheet had this view show stays, until the page has a word of its own.
          if (!was.page) follows = !inside;
          if (now.at || now.over || now.card != null) follows = true;
          if (now.at) {
            inside = false;
            model.move(...now.at);
            onDots(now.at[1]);
          } else if (was.at) {
            model.leave();
            onDots(null);
          }
          if (!follows) return false;
          if (overCard.leave()) card().over(false);
          card().stay(); // its going is the page's to say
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
        } else if (`${now.at}` !== `${was.at}` && inside === 'page') {
          if (now.at) move(...now.at);
          else away();
        }
        return false;
      },
      // The rail's sheet: its events in its own coordinates (the rail's box). Its `leave` can be missing
      // (input sent through DevTools has none), so `off` counts too.
      onRail(e) {
        const { type, x, at } = e,
          y = e.y + view.top();
        if (type === 'release') return sheets('rail', e);
        // To the page's ticks beneath, which say so in a moment; or out of the window.
        if (type === 'leave' && pages)
          return void setTimeout(() => pages && inside === 'sheet' && away(), 100);
        if (type === 'leave') return away();
        const late = at <= offAt;
        if (late && (type === 'enter' || type === 'move')) return;
        // From the page's hands it is no new visit: a card put away by a click stays away.
        if (!late && inside !== 'page' && (!inside || type === 'enter')) enter(at);
        inside = late ? false : 'sheet';
        if (type === 'click') click(model.indexAt(y), true);
        else if (type === 'press') {
          post('press', { id: keys().idAt(model.stopAt(x, y)), at });
          sheets('rail', e);
        } else if (type === 'move') move(x, y);
        if (model.shownBm) drew(); // whether the pointer is on the rail beside its card
      },
      // The card's sheet.
      onCard(e) {
        const { type, x, y, at } = e;
        if (type === 'scroll') return overCard.scroll(e.top);
        if (type === 'release') return sheets('card', e);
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
        if (type === 'press') {
          overCard.press();
          sheets('card', e);
        }
        if (type === 'click') overCard.click();
        if (late) overCard.leave();
        drew();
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
