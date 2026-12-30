// The pointer over the rail and its card (`ButterRailPointer`), for rail/view.js. The page's view and the
// rail frame's each have one. Either the page has the pointer or the pointer sheets have it
// (rail/owner.js):
// - the page: its view does everything, unseen, and tells the frame's what there is to see (`look`:
//   where the pointer is, the row under it, how far the rows are scrolled; the open card goes with the keys,
//   rail/keys.js). The frame's follows (`led`), and says how its bookmark card stands on the screen
//   (`shows`): a click in the page counts only on a card that the reader sees just so (`saw`);
// - the sheets: their events go straight to the frame's view, which needs nothing of the page.
// A press that goes to one of them and its release to the other: the frame's view makes the click
// (rail/press.js).
// As the sheets take over, the page passes the pointer on until the sheet's first event, a frame or two later.
// As the page takes over, nothing is copied once: the frame says how its card stands at that moment, and the
// page's card follows it (`follow`): its list scrolls as the frame's until the reader scrolls the page's own,
// and what a sheet still hears of the pointer is the page's (`late`) until that hears a move itself. The
// hovered row is worked out from where the pointer is, so it stays right as the list moves.
//
// `view`: the view's elements (`rail`, `more`, `cardEl`, `bmc`), its `model`, `card()`, `keys()`, `post`,
// `kick`, `click(stop, pointer)`, and in the frame `origin(sheet)`, `shift()`. `overCard`: the
// card's sheet, in the frame (rail/over-card.js).
(() => {
  const { EARLIER } = globalThis.ButterRailModel;
  const clock = (e) => performance.timeOrigin + e.timeStamp;

  function ButterRailPointer(view, overCard) {
    const { root, rail, more, cardEl, bmc, model, card, keys, post, kick, click } = view;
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
    // The bookmark card as it stands here: its stop's id, its rows' bookmarks, how far they are scrolled,
    // and its place; null when none shows.
    const stands = () => {
      if (!model.shownBm || model.shown === -2 || card().waiting) return null;
      const id = keys().idAt(model.shown),
        { h, cy } = card().size();
      return {
        id,
        rows: (model.mark(id)?.bookmarks ?? []).map((b) => b.key).join(),
        top: bmc.querySelector('.rows')?.scrollTop ?? 0,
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
        quiet = false, // nothing has been heard of the pointer here since the page took it over
        missed = false, // that it came to the rail was heard then, which may be old news
        awaits = false, // the card the frame shows is still to be taken over
        trail = null, // { id, top }: the list of that stop's card scrolls as the frame's does, to `top` last
        rests = false, // the pointer is on the card taken over, or on the rail beside it, still unheard of here
        lent = null, // where the pointer is on the card, { spot, lit, over }; `over`: [the row, whether on its ×]
        had = { at: null, on: false }; // as the sheets had it last: where on the card, whether there or on the rail
      const sheet = (el) => !!el?.classList?.contains('sheet');
      const tell = () => opening || keys().show();
      const passed = (e) => {
        at = [e.clientX, e.clientY];
        awaits = false;
        tell();
      };
      // `back`: from the sheet, which gave it up: the pointer never left the rail.
      const enters = (e, back) => {
        missed = false;
        if (!back) return enter(clock(e));
        card().stay();
        rail.classList.add('hot');
      };
      rail.addEventListener('pointerenter', (e) => {
        if (quiet) return void (missed = true);
        if (has) enters(e, sheet(e.relatedTarget));
        passed(e);
      });
      rail.addEventListener('pointermove', (e) => {
        if (has && missed) enters(e, had.on);
        if (has) move(e.clientX, e.clientY);
        passed(e);
      });
      rail.addEventListener('pointerleave', (e) => {
        if (quiet || (!has && sheet(e.relatedTarget))) return;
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
          if (quiet) return;
          lend(type === 'pointerleave' || !keys().heard() ? null : place(e));
          tell();
        });
      // The pointer went to (x, y) on the sheet over the rail or the card, after the page took it over.
      const late = ({ on, x, y }) => {
        if (!has || !quiet) return;
        if (!had.on) model.hold(false); // back on the rail, after the click that put its card away
        rests = true;
        had = { at: on === 'card' ? [x, y] : null, on: true };
        card().stay();
        if (on === 'card') {
          at = null;
          lend([x, y]);
          return tell();
        }
        lend(null);
        awaits = false;
        at = [x, y];
        rail.classList.add('hot');
        move(x, y);
        tell();
      };
      const place = (e) => [e.clientX, e.clientY];
      // Inside a sheet the pointer moves unheard, and until it really moves here, Chrome's word on what is under
      // it (`pointerover` and the like) is of where it was before.
      const heard = (e) => {
        const path = e.composedPath(),
          [el] = path;
        if (!has) return void (sheet(el) || (had = { at: null, on: false })); // it left the sheets
        if (quiet && sheet(el)) {
          // Chrome brings it here already, but the page still has the sheet on top.
          const on = el.classList.contains('over-rail') ? 'rail' : 'card';
          return late({ on, x: e.clientX, y: e.clientY });
        }
        quiet = false;
        if (!rests) return;
        rests = false;
        if (path.includes(cardEl)) return;
        lend(null);
        if (path.includes(rail)) return;
        if (!at) return card().leave();
        leave();
        at = null;
        tell();
      };
      addEventListener('pointermove', heard, { capture: true, passive: true });
      cardEl.addEventListener(
        'scroll',
        () => {
          // The reader's own scroll: from now on the frame's list goes as this one does.
          if (trail && list().scrollTop !== trail.top) trail = null;
          if (lent) lend(lent.spot);
          tell();
        },
        { capture: true },
      );
      // The pointer is at `spot` on the card (null: elsewhere): the row and the × there look hovered. Worked out
      // from the place, as the browser's own hover comes later and knows nothing of what a sheet heard.
      const lend = (spot) => {
        for (const el of lent?.lit ?? []) el.classList.remove('over');
        lent = spot && { spot, lit: [], over: null };
        const hit = (part) => {
          const el = spot && root.elementFromPoint(...spot),
            its = cardEl.contains(el) ? el.closest(part) : null;
          if (its) lent.lit.push(its);
          its?.classList.add('over');
          return its;
        };
        const row = hit('.it'); // which brings its ×
        if (row) lent.over = [[...bmc.querySelectorAll('.it')].indexOf(row), !!hit('.x')];
      };
      const list = () => bmc.querySelector('.rows');
      // The card goes on as the frame's stands, as long as the page has no word of its own.
      const follow = () => {
        const i = keys().stopOf(seen?.id);
        if (i === null) return;
        const takes = awaits && model.shown === -2;
        opening = true; // told once it is scrolled
        if (takes) {
          rail.classList.add('hot');
          card().show(i);
        }
        if (awaits && model.shown === i) trail = { id: seen.id, top: 0 };
        awaits = false;
        if (trail && model.shown === i && list()) {
          list().scrollTop = seen.top;
          trail.top = list().scrollTop;
        }
        if (quiet) lend(had.at);
        else if (lent) lend(lent.spot);
        opening = false;
        if (takes) {
          rests = quiet && had.on;
          if (!rests) card().leave();
        }
        tell();
      };
      // How far the list is scrolled; null: as the frame's is.
      const scrolled = () => {
        if (trail && trail.id !== keys().idAt(model.shown)) trail = null;
        if (trail || awaits) return null;
        return has && model.shownBm ? (list()?.scrollTop ?? 0) : 0;
      };
      return {
        look: () => ({
          page: has,
          at,
          over: lent?.over ?? null,
          hot: has && rail.classList.contains('hot'),
          top: scrolled(),
        }),
        opening: () => opening,
        drew() {},
        // How the frame's bookmark card stands now; whether its list was scrolled.
        shows({ list: now, pointer }) {
          const was = seen;
          seen = now;
          had = pointer ?? had;
          if (has) follow();
          return !!was && was.id === now?.id && was.top !== now.top;
        },
        late,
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
          const now = stands(),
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
            quiet = awaits = true; // the frame answers with how its card stands now (`led`)
          } else {
            quiet = awaits = false;
            trail = null;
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
      scrolls = true, // and its list is scrolled by itself, not as this one is
      offAt = 0; // when the page last saw it: what a sheet tells from before that comes late
    // The pointer is elsewhere, seen by whoever has it now.
    const away = () => {
      if (inside) leave();
      inside = false;
      if (overCard.leave()) card().over(false);
    };
    // Where a sheet's event is in the page, on the same whole pixel as the page would say, also if the sheet's
    // corner is not on one.
    const inPage = (on, { x, y }) => {
      const { left, top } = view.origin(on),
        at = (from, by) => (Number.isInteger(by) ? Math.ceil(from + by) : from + by);
      return { x: at(left, x), y: at(top, y) };
    };
    // What a sheet hears of the pointer once the page has it goes to the page, as if that had heard it. True
    // when that is all: the page has said what there is to see, and this view shows it.
    const passes = (on, e) => {
      if (!pages || !['enter', 'move', 'leave'].includes(e.type)) return false;
      if (e.type !== 'leave') post('late', { on, ...inPage(on, e) });
      return follows;
    };
    // A press on one side and its release on the other (rail/press.js).
    const onto = ({ x, y }) => overCard.move(x - view.shift(), y);
    const half = globalThis.ButterRailPress({
      pressed(at) {
        onto(at);
        overCard.press();
      },
      click(at) {
        post('input', {
          event: { type: 'click', button: 0, detail: 1, clientX: at.x, clientY: at.y },
        });
        if (at.on === 'rail') return click(model.indexAt(at.y), true);
        onto(at);
        overCard.click();
        if (pages) overCard.leave();
      },
    });
    // The same of a sheet's `press` or `release`.
    const sheets = (on, e) =>
      half({
        press: e.type === 'press',
        by: 'sheet',
        on,
        button: e.button,
        at: e.at,
        ...inPage(on, e),
      });
    // Says how the bookmark card stands, and while the sheets have the pointer where that is: once it is drawn
    // so, or at once (`say`).
    let said = '',
      due = 0;
    const say = () => {
      cancelAnimationFrame(due);
      due = 0;
      const spot = overCard.at(),
        at = spot && [spot.x + view.shift(), spot.y],
        now = { list: stands(), pointer: pages ? null : { at, on: model.pointing || !!at } },
        next = JSON.stringify(now);
      if (next !== said) post('shows', now);
      said = next;
    };
    const drew = () => {
      due ||= requestAnimationFrame(say);
    };
    cardEl.addEventListener('scroll', drew, { capture: true });
    return {
      drew,
      half,
      saw: () => true, // it is what the reader sees
      // The page's word on the pointer and its card, `was` the one before. True when the card shown is the
      // page's to say.
      led(now, was) {
        if (now.page && !was.page) {
          said = '';
          say(); // what the sheets told last: the page goes on from there
        }
        pages = now.page;
        scrolls = now.page && now.top !== null;
        if (now.page) {
          // As it takes over, what the sheet had this view show stays, until the page has a word of its own.
          if (!was.page) follows = false;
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
          overCard.say(); // the page may have scrolled the list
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
        const { type, at } = e,
          { x, y } = inPage('rail', e);
        if (type === 'release') return sheets('rail', e);
        if (passes('rail', e)) return;
        // To the page's ticks beneath, which say so in a moment; or out of the window.
        if (type === 'leave' && pages)
          return void setTimeout(() => !follows && inside === 'sheet' && away(), 100);
        if (type === 'leave') return away();
        const stale = at <= offAt;
        if (stale && (type === 'enter' || type === 'move')) return;
        // From the page's hands it is no new visit: a card put away by a click stays away.
        if (!stale && inside !== 'page' && (!inside || type === 'enter')) enter(at);
        inside = stale ? false : 'sheet';
        if (!stale) overCard.leave(); // its sheet's word may come later, or not at all
        if (type === 'click') click(model.indexAt(y), true);
        else if (type === 'press') {
          post('press', { id: keys().idAt(model.stopAt(e.x, y)), at });
          sheets('rail', e);
        } else if (type === 'move') move(x, y);
        if (model.shownBm) drew(); // whether the pointer is on the rail beside its card
      },
      // The card's sheet.
      onCard(e) {
        const { type, at } = e;
        if (type === 'scroll') return scrolls || overCard.scroll(e.top);
        if (type === 'release') return sheets('card', e);
        if (passes('card', e)) return;
        if (type === 'leave') return away();
        const stale = at <= offAt;
        if (stale && type !== 'click') return;
        if (type === 'enter') {
          away(); // from the rail
          post('reach', { visit: ++visit, at });
        }
        const { x, y } = inPage('card', e);
        overCard.move(x - view.shift(), y);
        if (!stale) card().over(true);
        if (type === 'press') {
          if (!e.button) overCard.press();
          sheets('card', e);
        }
        if (type === 'click') overCard.click();
        if (stale || (pages && follows)) overCard.leave();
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
