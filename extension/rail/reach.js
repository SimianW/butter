// Isolated world. Reach (`ButterRailReach`): bringing a turn into the page (mounted) without a
// jump's show: no trip, no pin, no lit tick, no flash. Ask in branch reaches the turn of the reply it
// branches from. A reach is started for a turn key (the id of the turn's question, as the rail names
// turns) and advanced by a synchronous `step()` its caller polls; it owns no frames, timers or
// observers, because a hidden tab gets none. Each step, in order:
// 1. the turn is mounted in the visible scroller: returns its element, read from the page, so this
//    does not depend on the rail presentation model having the conversation;
// 2. it is among the conversation's known questions: scrolls to the turn tracker's estimate, and
//    when it has not mounted there MOUNT_MS later, retargets and scrolls again, as a jump does;
// 3. it is not, and earlier history remains: loads the previous page as the jump's earlier trip
//    does (leaves the paging band, then re-enters it at the top), one page at a time: no page starts
//    before the last one has arrived and its first question has mounted;
// 4. it is not, and no earlier history remains: `'missing'`.
// Otherwise the step returns `'pending'`, as it does while the conversation is not known yet (no
// items): whether history remains is not known then. `progress` counts what moved the reach on: a
// page of earlier history arriving (the oldest loaded item changing, or earlier history running
// out) and the target mounting (each time a step finds it after one that did not). A caller resets
// its no-progress timer when it changes. Starting a reach cancels a jump in progress. A reach
// belongs to the conversation open when it started: once a step finds another one open, it returns
// `'missing'` from then on, before it touches any scroller.
// The jump (rail/jump.js) has the long forms of the paging and mount-by-estimate loops repeated here.
// rail/rail.js builds it with `model`, the rail presentation model (rail/model.js), and `turns`, the
// turn tracker (rail/turns.js), both of which run with the rail switched off or not showing, and:
// - `cancel()`: stops a jump in progress;
// - `sync()`: checks which conversation is open (the URL poll can lag the page).
// test/rail-reach.test.mjs drives it directly and through the rail.
(() => {
  const TOP_INSET = 64; // where a jump lands a question below the scroller's top (rail/jump.js)
  const PAGE_AT = 240; // ChatGPT loads earlier messages when scrolled within ~230px of the top
  const MOUNT_MS = 500; // a turn not mounted this long after a scroll to its estimate was missed
  const LEAVE_MS = 50; // out of the paging band this long before going back into it
  const PAGE_MS = 10000; // a page not arrived by then is asked for again
  const COMMIT_MS = 2000; // the longest wait for an arrived page's first question to mount
  function ButterRailReach(model, turns, { cancel, sync }) {
    const gesture = globalThis.ButterLeaveGesture || require('../shared/leave-gesture.js');
    // The visible chat's scroller: the turn tracker's while it is shown, else (a tab the tracker has
    // not laid out yet, or its scroller just became a hidden copy and its observer has not attached
    // the shown one) the page's one that has a size (ChatGPT keeps chats opened earlier as hidden copies).
    const shown = (s) => s?.isConnected && s.offsetWidth > 0;
    const scroller = () =>
      (shown(turns.scroller) ? turns.scroller : null) ??
      [...document.querySelectorAll('.thread-scroll-container')].find(shown) ??
      null;
    // Turn `key`'s element in scroller `sc`, read from the page (null: not mounted there).
    const mounted = (sc, key) =>
      [...(sc?.querySelectorAll('[data-turn-key]') ?? [])].find(
        (el) => el.getAttribute('data-turn-key') === key,
      ) ?? null;
    return (key) => {
      cancel();
      sync();
      const conv = model.conv;
      let progress = 0,
        left = false, // another conversation was found open: missing from then on
        shown = false,
        oldest = model.items[0]?.id,
        more = model.hasPrev,
        aim = null, // the last scroll to the estimate: { at }
        page = null; // the page in flight: { phase: 'leave' | 'top' | 'commit', at, first, id }
      const seen = new Set(); // positions read during this reach (the tracker's `retarget`)
      const now = () => performance.now();
      // The page in flight: 'pending' while it goes on, null once it has committed.
      const paging = (sc) => {
        if (page.phase === 'leave') {
          if (now() - page.at < LEAVE_MS) return 'pending';
          page = { phase: 'top', at: now(), first: model.items[0]?.id };
          sc.scrollTop = 0;
          return 'pending';
        }
        if (page.phase === 'top') {
          if (model.hasPrev && model.items[0]?.id === page.first) {
            if (now() - page.at >= PAGE_MS) page = null; // the next step crosses the band again
            return 'pending';
          }
          // The fetch hook reports before React commits. Don't start another page in that gap.
          const id = model.items.find((x) => x.q != null)?.id;
          page = { phase: 'commit', at: now(), id };
        }
        if (!mounted(sc, page.id) && now() - page.at < COMMIT_MS) {
          sc.scrollTop = 0;
          return 'pending';
        }
        page = null;
        return null;
      };
      const step = () => {
        sync();
        if (left || model.conv !== conv) {
          left = true;
          return 'missing';
        }
        const sc = scroller();
        if (model.items[0]?.id !== oldest || (more && !model.hasPrev)) progress++;
        oldest = model.items[0]?.id;
        more = model.hasPrev;
        const el = mounted(sc, key);
        if (el) {
          if (!shown) progress++;
          shown = true;
          aim = page = null;
          return el;
        }
        shown = false;
        if (!sc) return 'pending';
        if (page && paging(sc)) return 'pending';
        if (!model.items.length) return 'pending';
        if (model.items.some((x) => x.id === key && x.q != null)) {
          // Indexes follow the questions as of the last render, which a hidden tab may not have had.
          // The estimate is measured in the tracker's scroller: wait until that is the visible one.
          const i = model.index(key);
          if (i == null || sc !== turns.scroller) return 'pending';
          if (aim && now() - aim.at < MOUNT_MS) return 'pending';
          if (aim) turns.retarget(i, seen);
          else turns.measure(seen);
          const top = Math.max(0, turns.estimate(i) - TOP_INSET);
          gesture.leave(sc, top); // before the target can mount and grow: ChatGPT stops following the end
          sc.scrollTop = top;
          aim = { at: now() };
          return 'pending';
        }
        if (!model.hasPrev) return 'missing';
        // Leave and re-enter the paging band: a prepend can keep the sentinel intersecting.
        gesture.leave(sc, 0);
        sc.scrollTop = PAGE_AT + 32;
        page = { phase: 'leave', at: now() };
        return 'pending';
      };
      return {
        step,
        get progress() {
          return progress;
        },
      };
    };
  }
  globalThis.ButterRailReach = ButterRailReach;
  if (typeof module !== 'undefined') module.exports = ButterRailReach;
})();
