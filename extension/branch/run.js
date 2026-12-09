// Ask in branch: the run in the new tab, as a state machine over an injected page adapter.
// No browser APIs here; extension/branch/page.js is the real adapter, tests use a fake page.
//
// States: loading → reaching → waiting-for-reply → branching → verifying → sending → ready,
// plus the end states unsure (filled, not sent), failed and cancelled. reaching and
// waiting-for-reply are entered only when needed: a target already mounted and finished goes
// from loading to branching.
//
// Rules:
// - Success is decided by identity: the tab shows a readable conversation other than the
//   original, and that conversation has rendered. Menu-step timeouts never decide it.
// - Before reporting a failure, even after an unexpected page error, the run re-checks whether
//   the tab already landed on a branch.
// - It sends only from a verified branch. Any doubt ends in unsure: filled, not sent.
// - It never types into or sends in the original conversation.
// - "Branch in new chat" is pressed at most once per run, so a slow branch is never made twice.
// - It branches from the job's target, the turn that holds the selected reply, and from no other.
//   With the job's answer id, only from that answer: it must be one of the turn's visible replies
//   (a turn can hold more than one; its More actions is on the last). Another version (a
//   regenerated answer), shown or with the selected one hidden, or visible replies whose ids
//   can't be read, fail as `reach`, with nothing pressed.
//   Each menu attempt first reaches it (rail/reach.js through the page): while the turn is not
//   mounted, the run is reaching. It fails as `reach` when the page reports the target missing, or
//   after TIMING.reach of visible time with no progress (a page of earlier history arriving, or the
//   target mounting). There is no total limit: the chat is finite, and cancel always works.
// - It branches only while no reply on the page is being written, the target's or a newer one: no
//   stream for TIMING.settle, checked after reaching and before every menu attempt (a new tab may
//   pick up a running stream late, and a stream can pause between thinking and writing). While a
//   stream runs, it is waiting-for-reply.
// - cancel() stops all further page calls at once.
(() => {
  const B = globalThis.ButterBranch || require('./logic.js');
  const TIMING = {
    poll: 100,
    load: 15_000, // original conversation and a reply rendered
    stream: 15 * 60_000, // a reply on the page still being written
    reach: 20_000, // visible time the target's turn may stay unmounted with no progress
    settle: 1_000, // the reply counts as finished once ChatGPT shows no stream for this long
    step: 4_000, // one menu item to appear
    verify: 15_000, // route change and render after "Branch in new chat"
    recheck: 3_000, // last look for a branch before reporting failure
    send: 3_000, // send button enabled after filling
  };
  const END = new Set(['ready', 'unsure', 'failed', 'cancelled']);
  class Cancelled extends Error {}
  class Timeout extends Error {}

  function start({ job, page: rawPage, clock, onState = () => {} }) {
    let cancelled = false,
      sending = false,
      state = null;
    // Every adapter call goes through here, so nothing reaches the page after cancel().
    const page = new Proxy(rawPage, {
      get: (target, key) => {
        const value = target[key];
        if (typeof value !== 'function') return value;
        return (...args) => {
          if (cancelled) throw new Cancelled();
          return value.apply(target, args);
        };
      },
    });
    const enter = (next, info = {}) => {
      if (cancelled && next !== 'cancelled') throw new Cancelled();
      state = next;
      onState(next, info);
      if (cancelled && next !== 'cancelled') throw new Cancelled();
    };
    const sleep = async (ms) => {
      if (cancelled) throw new Cancelled();
      await clock.sleep(ms);
      if (cancelled) throw new Cancelled();
    };
    // Poll a predicate until it returns something truthy or the window closes.
    const waitFor = async (predicate, ms) => {
      const end = clock.now() + ms;
      for (;;) {
        const value = predicate();
        if (value) return value;
        if (clock.now() >= end) throw new Timeout();
        await sleep(TIMING.poll);
      }
    };
    const verified = () => {
      const id = page.identity();
      return B.isBranch(id, job.original) && page.isRendered(id) ? id : null;
    };
    const step = async (cause, find) => {
      try {
        page.press(await waitFor(find, TIMING.step));
      } catch (error) {
        if (error instanceof Timeout) error.cause = cause;
        throw error;
      }
    };

    // Brings the target's turn into the page; enters reaching while it is not mounted. Returns
    // whether it did: false once the page reports it missing, or after TIMING.reach of visible
    // time with no progress.
    async function reached() {
      page.reach(job.target);
      let progress = page.reachProgress(),
        idle = 0,
        last = clock.now();
      for (;;) {
        const step = page.reachTarget();
        if (step === 'mounted') return true;
        if (step === 'missing') return false;
        if (state !== 'reaching') enter('reaching');
        await sleep(TIMING.poll);
        const now = clock.now();
        if (page.isVisible()) idle += now - last;
        last = now;
        const next = page.reachProgress();
        if (next !== progress) {
          progress = next;
          idle = 0;
        }
        if (idle >= TIMING.reach) return false;
      }
    }

    // Resolves once no reply is being written; enters waiting-for-reply while one streams.
    async function finished() {
      let quiet = null;
      try {
        await waitFor(() => {
          if (page.isStreaming()) {
            quiet = null;
            if (state !== 'waiting-for-reply') enter('waiting-for-reply');
            return false;
          }
          quiet ??= clock.now();
          return clock.now() - quiet >= TIMING.settle;
        }, TIMING.stream);
      } catch (error) {
        if (error instanceof Timeout) error.cause = 'stream';
        throw error;
      }
      if (state !== 'branching') enter('branching');
    }

    async function branch() {
      let cause = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        // Each attempt reaches again: the turn may have been unmounted since.
        if (!(await reached())) return { pressed: false, cause: 'reach' };
        await finished();
        // The turn's visible replies are another version of the selected one (a regenerated
        // answer): not the selected reply, and no later attempt makes it one. The menu lookup below
        // goes on only for the selected answer, so replies whose ids can't be read yet are waited
        // for there.
        const shown = job.answer ? page.shownAnswers() : null;
        if (shown?.length && !shown.includes(job.answer)) return { pressed: false, cause: 'reach' };
        try {
          await step('more', () => page.targetMenu(job.answer));
          await step('branch', () => page.branchItem());
          await step('newchat', () => page.newChatItem());
          return { pressed: true };
        } catch (error) {
          if (error instanceof Cancelled) throw error;
          // Pressing "Branch in new chat" threw after the press was dispatched: treat as pressed.
          if (!(error instanceof Timeout)) return { pressed: true };
          cause = error.cause;
          // No More actions because ChatGPT unmounted the target's turn since it was reached, or its
          // visible replies don't include the selected answer: the reply was lost, not the button.
          // The next attempt reaches it again.
          if (
            cause === 'more' &&
            (page.reachTarget() !== 'mounted' ||
              (job.answer && !page.shownAnswers()?.includes(job.answer)))
          )
            cause = 'reach';
          page.dismissMenus();
          if (B.isBranch(page.identity(), job.original)) return { pressed: false };
        }
      }
      return { pressed: false, cause };
    }

    async function verify(attempt) {
      try {
        return await waitFor(verified, attempt.pressed ? TIMING.verify : TIMING.poll);
      } catch (error) {
        if (!(error instanceof Timeout)) throw error;
      }
      // Re-check before reporting a failure: a slow page may still have made the branch.
      page.dismissMenus();
      try {
        return await waitFor(verified, TIMING.recheck);
      } catch (error) {
        if (!(error instanceof Timeout)) throw error;
      }
      return null;
    }

    async function fill(id) {
      const current = page.identity();
      // Typing is allowed only away from the original, and in the conversation verified (if any).
      if (current === job.original || (id && current !== id)) return { cause: 'identity' };
      const text = B.formatMessage(job.quote, job.question);
      const draft = page.composerText();
      if (draft === null) return { cause: 'composer' };
      const typed = !!draft.trim();
      if (typed && !B.sameDraft(draft, text)) return { cause: 'composer', kept: true };
      if (!typed && !page.fill(text)) return { cause: 'composer' };
      return { text };
    }

    async function run() {
      await Promise.resolve();
      enter('loading');
      let id = null;
      const already = () => B.isBranch(page.identity(), job.original);
      try {
        await waitFor(
          () => already() || (page.identity() === job.original && page.isLoaded()),
          TIMING.load,
        );
      } catch (error) {
        if (!(error instanceof Timeout)) throw error;
        return { state: 'failed', cause: 'load' };
      }
      let attempt = { pressed: false };
      if (!already()) {
        try {
          attempt = await branch();
        } catch (error) {
          if (!(error instanceof Timeout && error.cause === 'stream')) throw error;
          return { state: 'failed', cause: 'stream' };
        }
      }
      enter('verifying');
      id = await verify(attempt);
      if (!id) {
        const current = page.identity();
        const maybeBranch =
          attempt.pressed &&
          current !== job.original &&
          (current === null || B.isBranch(current, job.original));
        if (!maybeBranch) return { state: 'failed', cause: attempt.cause || 'identity' };
        // Something changed, but Butter can't be sure it is a branch: fill, never send.
        sending = true;
        enter('sending', { verified: false });
        const filled = await fill(null);
        if (filled.cause === 'identity') return { state: 'failed', cause: 'identity' };
        return { state: 'unsure', cause: filled.cause || 'unverified', identity: current };
      }
      return send(id);
    }

    // From a verified branch: fill, then send once.
    async function send(id) {
      sending = true;
      enter('sending', { verified: true, identity: id });
      const filled = await fill(id);
      if (filled.cause === 'identity') return { state: 'failed', cause: 'identity' };
      if (filled.cause) return { state: 'unsure', cause: filled.cause, identity: id };
      // ChatGPT enables its send button a moment after the text arrives.
      let button;
      try {
        button = await waitFor(() => page.sendButton(), TIMING.send);
      } catch (error) {
        if (!(error instanceof Timeout)) throw error;
        return { state: 'unsure', cause: 'send', identity: id };
      }
      // Send only while the tab still shows the verified branch.
      if (page.identity() !== id || !page.isRendered(id))
        return { state: 'unsure', cause: 'unverified', identity: id };
      // ...and while the composer still holds exactly what Butter typed.
      const draft = page.composerText();
      if (draft === null || !B.sameDraft(draft, filled.text))
        return { state: 'unsure', cause: 'composer', identity: id };
      if (!page.send(button)) return { state: 'unsure', cause: 'send', identity: id };
      return { state: 'ready', identity: id };
    }

    // An unexpected page error. Once filling has begun, never retry (a send may have gone out):
    // unsure. Before that, re-check for a branch like any other failure, and carry on if the
    // tab has one.
    async function recover(error) {
      if (sending) return { state: 'unsure', cause: 'error', error };
      let id = null;
      try {
        page.dismissMenus();
        id = await waitFor(verified, TIMING.recheck);
      } catch (again) {
        if (again instanceof Cancelled) throw again;
      }
      if (!id) return { state: 'failed', cause: 'error', error };
      try {
        return await send(id);
      } catch (again) {
        if (again instanceof Cancelled) throw again;
        return { state: 'unsure', cause: 'error', error: again };
      }
    }

    const done = run()
      .catch((error) => {
        if (error instanceof Cancelled || cancelled) throw error;
        return recover(error);
      })
      .catch((error) => {
        if (error instanceof Cancelled || cancelled) return { state: 'cancelled' };
        return { state: 'failed', cause: 'error', error };
      })
      .then((result) => {
        if (cancelled) result = { state: 'cancelled' };
        state = result.state;
        onState(result.state, result);
        return result;
      });
    return {
      done,
      get state() {
        return state;
      },
      cancel() {
        if (state && END.has(state)) return false;
        cancelled = true;
        return true;
      },
    };
  }

  globalThis.ButterBranchRun = { start, TIMING };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterBranchRun;
})();
