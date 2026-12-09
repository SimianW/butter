// Isolated world. Marks turns and answer blocks with `data-butter-seen` once they've been laid out
// at their real size; stream/containment.css only skips rendering for marked elements. Because the browser has
// already remembered a marked element's real height (`contain-intrinsic-size: auto`), skipping it
// never swaps in a placeholder height: no scroll jumps, and ChatGPT's turn virtualizer measures
// true heights. (Marking whole answers instead isn't enough: ChatGPT inserts a remounted answer's
// blocks progressively, so late blocks would be skipped before they were ever measured.)
// Blocks of an answer still streaming are skipped before they are marked (containment.css). ChatGPT
// does not scroll with the stream, so most of a long answer arrives below the fold and is skipped
// before it ever renders: its size is then only the 120px placeholder. Such a block is not marked;
// at the flush it gets data-butter-unrendered instead, which keeps it skipped after the answer
// completes (containment.css). It is marked once it has rendered, when it comes into view.
// The attribute must be in place before completion: ChatGPT lays out every block that is no longer
// skipped in the same task that marks the answer complete, before any observer callback runs, so
// letting a long answer's never-rendered blocks render then cost a 0.5 s freeze.
// An answer block that starts being skipped before it ever rendered is veiled (data-butter-veil,
// containment.css) until it renders: the veil comes off first thing when it stops being skipped, in
// the frame where a height report finds its content rendered (after a find, see `sized`), at the
// flush that marks it seen, when its answer leaves in_progress (unless it is held), when cv goes
// off or comes back on, when its turn starts streaming again, and when it comes back into the page
// outside the veil's rules (see watch()). A block seek/layout-cache-main.js restored to its
// recorded size (data-butter-restored) is neither veiled nor held: skipped, it already has its real
// size, so the height watch would get no report when it renders (#183). It is not marked seen
// until it renders: its turn unrestored, it would skip at the placeholder as if that were real.
// Pre-layout: a held block's first style and layout, and the relayout its math fonts bring, would
// otherwise wait for whatever first needs them (a find, a jump into the answer); see prelayout().
(() => {
  const off = () =>
    document.documentElement?.getAttribute('data-butter-off')?.split(' ').includes('cv');
  // Turns, and the answer blocks stream/containment.css may skip (copied from there; separate
  // script world): the markdown root's children except the Dil source wrapper, and the children of
  // a Dil response root; never wide blocks or table frames. No :has(), as there.
  // The stylesheet names a Dil response root by data-butter-dil-root, which scan() sets on each one
  // in an answer as it comes into the page, before the style pass that lays out its blocks (a
  // mutation callback runs first), whether cv is on or off: it costs nothing, and the stylesheet
  // finds the roots already named when cv comes back on.
  const COLUMN = '[data-markdown-text-style="assistant-message"]';
  const KEEP = ':not([data-wide-block]):not([class*="TableFrame-"])';
  const DIL_ROOT = 'data-butter-dil-root',
    DIL = `${COLUMN} [class*="DilResponseRoot"]`;
  const BLOCKS = `${COLUMN} > :not([data-dil-source-message-id])${KEEP}, ${COLUMN} [${DIL_ROOT}] > ${KEEP}`;
  const TARGETS = `[data-turn-key], ${BLOCKS}`;
  const BUSY = '[data-talvt-turn-state="in_progress"]'; // a turn whose answer is streaming
  // containment.css skips a streaming answer's blocks from their first frame, and names them by
  // data-butter-streamed, which scan() sets on each block in a streaming turn as it comes into the
  // page and the observer on every block of a turn that starts streaming (both before the next
  // style pass: a mutation callback runs first). Only while cv is on: with cv off a marked block
  // would still be restyled when its turn completes, so cv going off removes every mark, and cv
  // coming back on marks the blocks of a turn still streaming (scan()). The mark stays when the
  // answer completes, so completion and a later stream into the same turn (Regenerate, Continue)
  // write no attribute for it.
  const STREAMED = 'data-butter-streamed',
    STREAMING = `${BUSY} ${COLUMN} > :not([data-dil-source-message-id])${KEEP}, ${BUSY} ${COLUMN} [${DIL_ROOT}] > ${KEEP}`;
  // Marks are flushed in one batch per second: each flush is one style invalidation pass instead
  // of one per streamed block. The delay also lets Chrome record the sizes before we mark.
  const FLUSH_MS = 1000;
  const queue = new Set(),
    skipped = new WeakSet(),
    waiting = new Set(), // skipped when their size came in: wait until they render
    // Waited and then rendered: content-visibility stopped skipping them, so they were laid out
    // and the browser remembered their real size. One scrolled past again before the flush (a
    // scrollbar drag through the answer) is marked anyway; holding it back again left it a
    // placeholder for the seek recorder however often it was read.
    shown = new WeakSet(),
    drawn = new WeakSet(); // blocks whose content has rendered at least once: never veiled again
  let scheduled = false;
  // Veil (GLOSSARY.md): see containment.css. Unveiling must not start an opacity transition when
  // ChatGPT's styles put one on a block, so an unveiled block keeps data-butter-unveiled, under
  // which containment.css turns transitions off, until the style change that unveils it is done:
  // the blocks unveiled before a frame are taken at its start and cleared at the next one's.
  const VEIL = 'data-butter-veil',
    UNVEILED = 'data-butter-unveiled',
    RESTORED = 'data-butter-restored', // set by seek/layout-cache-main.js restore()
    unveiled = new Set();
  const settle = () => {
    const batch = [...unveiled];
    unveiled.clear();
    requestAnimationFrame(() => batch.forEach((el) => el.removeAttribute(UNVEILED)));
  };
  // A find, a selection, a focus or a scrollIntoView in a skipped block renders it on the spot, and
  // the state-change event that unveils it is a task posted then: a frame that runs first (on a
  // busy page, the browser's find bar) lays the block out and draws it veiled, blank. So a veiled
  // block is also watched for its height: skipped, it has its placeholder height; it renders at its
  // own (very rarely the same), and a ResizeObserver reports that in the frame, after layout and
  // before paint. Each non-zero report asks whether the block's content renders now, and unveils it
  // if so, whatever came before: a block may be reported first when it already renders (veiled,
  // then removed or at display: none before its first report, and back in view). A block with an
  // element child asks its children (checkVisibility: inside a skipped block none is rendered). A
  // plain one (text only) has nothing to ask: it renders when its height is half a pixel or more off
  // its placeholder (layout rounds a skipped block's to 1/64 px), the contain-intrinsic-height
  // containment.css gives it, read from its computed style so that the stylesheet stays the one
  // place that sets it. Layout is clean in the callback, and neither read forces style or layout
  // (traced, #188). Limits: a block that renders at its placeholder height
  // (or, with element children, at the height its own style holds it to) gets no report and waits
  // for the event, as does a rendered one whose element children all have no box; a plain block
  // whose own style sets its height is unveiled at its first report, which loses only the gain. A
  // block that leaves the page or is unveiled is let go. One hidden in the page (0 px, display:
  // none) stays watched, as no event or insertion comes when it is shown again; if it then leaves
  // the page with no further report, Chromium still collects it (measured while observed).
  const renders = (el, height) =>
    el.firstElementChild
      ? [...el.children].some((c) => c.checkVisibility({ contentVisibilityAuto: true }))
      : Math.abs(
          height - parseFloat(getComputedStyle(el).containIntrinsicHeight.split(' ').at(-1)),
        ) >= 0.5;
  const sized = new ResizeObserver((entries) => {
    for (const { target: el, contentRect: r } of entries)
      if (!el.hasAttribute(VEIL) || !el.isConnected) sized.unobserve(el);
      else if (r.height && renders(el, r.height)) unveil(el);
  });
  const veil = (el) => {
    el.setAttribute(VEIL, '');
    sized.observe(el);
  };
  const unveil = (el) => {
    if (!el.hasAttribute(VEIL)) return;
    sized.unobserve(el);
    el.removeAttribute(VEIL);
    el.setAttribute(UNVEILED, '');
    unveiled.add(el);
    if (unveiled.size === 1) requestAnimationFrame(settle);
  };
  // Pre-layout (GLOSSARY.md): once an answer has completed, its held blocks are laid out in idle
  // time, a few per idle callback, so that a later find or jump into them finds them laid out, as
  // when ChatGPT's telemetry walk read into them at completion before the veil stopped it. A layout
  // read inside a skipped block (a Range over its contents; the block's own box is contained) makes
  // Chromium update that subtree on the spot, and the result persists. The blocks stay skipped,
  // held and veiled: nothing is drawn, written or resized. The first pass waits until the answer
  // has completed (never in an opened chat) and FLUSH_MS more, out of ChatGPT's completion work.
  // Web fonts that the pass itself requests (KaTeX's) arrive after it and invalidate the blocks laid
  // out before them, so every finished font load lays the laid-out blocks still held out again (a
  // clean block costs nothing). Each idle callback stops after CHUNK_MS, one block at least (live,
  // one block took 1-17 ms). It stops for good when cv goes off; while the document is hidden it
  // pauses, and it resumes where it stopped when the document shows (visibilitychange). A block is
  // skipped once it has rendered, left the page or its turn streams again.
  // A page that draws a frame every frame (a requestAnimationFrame loop, a scroll) gets no idle
  // periods at all: live, no idle callback ran for 15 s after completion. So each callback is also
  // due WAIT_MS after it is requested, and one that runs on that timeout still lays out CHUNK_MS
  // of blocks, at most one short task per WAIT_MS on a busy page
  // (notes/runs/2026-11-24-veil-acceptance/round2/prelayout-live/report.md).
  const CHUNK_MS = 8,
    WAIT_MS = 50,
    pending = new Set(), // held blocks queued for pre-layout
    prelaid = new WeakSet(); // blocks pre-layout has laid out (weak: a block that leaves is let go)
  let idle = 0;
  // A block pre-layout may lay out: in the page, held and not rendered since, its turn not streaming.
  const stillHeld = (el) =>
    el.isConnected &&
    waiting.has(el) &&
    el.hasAttribute('data-butter-unrendered') &&
    !el.closest(BUSY);
  const hidden = () => document.visibilityState === 'hidden';
  const stop = () => {
    pending.clear();
    if (idle) cancelIdleCallback(idle);
    idle = 0;
  };
  const request = () => {
    if (pending.size && !idle && !hidden()) idle = requestIdleCallback(chunk, { timeout: WAIT_MS });
  };
  const chunk = (deadline) => {
    idle = 0;
    if (off()) return stop();
    if (hidden()) return; // the queue waits for visibilitychange
    const end =
      performance.now() +
      (deadline.didTimeout ? CHUNK_MS : Math.min(CHUNK_MS, deadline.timeRemaining()));
    let range; // local: a Range kept across calls would keep the last block reachable
    for (const el of pending) {
      pending.delete(el);
      if (!stillHeld(el)) continue;
      range ??= document.createRange();
      range.selectNodeContents(el);
      range.getBoundingClientRect();
      prelaid.add(el);
      if (performance.now() >= end) break;
    }
    request();
  };
  const prelayout = (els) => {
    if (off()) return;
    for (const el of els) if (stillHeld(el)) pending.add(el);
    request();
  };
  const relayout = () => prelayout([...waiting].filter((el) => prelaid.has(el)));
  document.fonts?.addEventListener('loadingdone', relayout);
  document.addEventListener('visibilitychange', request);
  const flush = () => {
    scheduled = false;
    if (off()) {
      queue.clear();
      return;
    }
    for (const el of queue)
      if (!el.isConnected) continue;
      else if (skipped.has(el) && !shown.has(el)) {
        if (!el.hasAttribute(RESTORED)) hold(el); // restored: not seen until it renders (above)
      } else {
        el.setAttribute('data-butter-seen', '');
        el.removeAttribute('data-butter-unrendered');
        unveil(el);
      }
    queue.clear();
  };
  // Only answer blocks take the attribute; containment.css has no rule for it on turns.
  const hold = (el) => {
    waiting.add(el);
    if (!el.hasAttribute('data-turn-key')) el.setAttribute('data-butter-unrendered', '');
  };
  const rendered = (el) => {
    skipped.delete(el);
    drawn.add(el);
    // A restored block the flush let go unrendered (not held: not in `waiting`) is measured too.
    const restored = el.hasAttribute(RESTORED) && !el.hasAttribute('data-butter-seen');
    if ((waiting.delete(el) || restored) && el.isConnected) {
      shown.add(el);
      ro.observe(el); // reports its rendered size
    }
  };
  document.addEventListener(
    'contentvisibilityautostatechange',
    (e) => {
      const el = e.target;
      if (!e.skipped) {
        unveil(el); // first: a block that renders must never be drawn veiled
        return rendered(el);
      }
      skipped.add(el);
      if (
        !off() &&
        !drawn.has(el) &&
        !el.hasAttribute('data-butter-seen') &&
        !el.hasAttribute(RESTORED) &&
        el.matches(BLOCKS)
      )
        veil(el);
    },
    true,
  );
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      if (e.contentRect.height > 0 && e.target.isConnected) {
        ro.unobserve(e.target);
        queue.add(e.target);
      }
    }
    if (queue.size && !scheduled) {
      scheduled = true;
      setTimeout(() => requestAnimationFrame(flush), FLUSH_MS);
    }
  });
  const watch = (el) => {
    if (el.hasAttribute('data-turn-key')) globalThis.butterNavTurn?.(el); // history rail's turn tracker (rail/turns.js)
    // A block that comes into the page veiled, not held and outside a streaming turn left the veil's
    // rules where no completion sweep saw it (its turn completed out of the document, or it moved),
    // so it renders: unveil it before a hold brings it back under the rules on screen, which draws
    // a frame before the state-change event that would unveil it.
    if (el.hasAttribute(VEIL) && !el.hasAttribute('data-butter-unrendered') && !el.closest(BUSY))
      unveil(el);
    // Any other block that comes back still veiled (a Dil remount, its turn back in the page), held
    // or not held yet, posts no state-change event if it stays skipped, and the height watch let it
    // go when it left: watch it again. One that comes back rendered, in view, is unveiled at its
    // first report there, before the event.
    else if (el.hasAttribute(VEIL)) sized.observe(el);
    if (!off() && !el.hasAttribute('data-butter-seen')) ro.observe(el);
  };
  const name = (el) => el.hasAttribute(DIL_ROOT) || el.setAttribute(DIL_ROOT, '');
  const stream = (el) => el.hasAttribute(STREAMED) || el.setAttribute(STREAMED, '');
  const scan = (root) => {
    // Text and KaTeX spans make up most insertions while streaming; only containers can hold targets.
    const inner = !!root.firstElementChild;
    if (root.matches?.(DIL)) name(root);
    if (inner) root.querySelectorAll(DIL).forEach(name);
    if (!off()) {
      if (root.matches?.(STREAMING)) stream(root);
      if (inner) root.querySelectorAll(STREAMING).forEach(stream);
    }
    if (root.matches?.(TARGETS)) watch(root);
    if (inner) root.querySelectorAll(TARGETS).forEach(watch);
  };
  new MutationObserver((records) => {
    for (const r of records) {
      for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
      // An answer that completes is no longer under the streaming rule. Its held-back blocks stay
      // skipped (data-butter-unrendered). Skipped blocks still queued for the flush got no
      // attribute in time, so ChatGPT's completion layout has just rendered them: measure them.
      // Every veiled block that is not held renders now too, also one that was never queued:
      // unveil them all.
      if (r.type === 'attributes') {
        // A block not seen, its turn streaming again, is measured again: one restored (then
        // unrestored) that never rendered is still skipped, with no state-change event, and the
        // flush holds it, or it would be laid out at completion.
        if (r.oldValue !== 'in_progress' && !off() && r.target.matches(BUSY))
          for (const el of r.target.querySelectorAll(STREAMING))
            (stream(el), el.hasAttribute('data-butter-seen') || ro.observe(el));
        const t = r.target.closest?.('[data-turn-key]');
        if (t && !t.matches(BUSY) && !t.querySelector(BUSY)) {
          for (const el of queue)
            if (skipped.has(el) && t.contains(el))
              (queue.delete(el), waiting.add(el), rendered(el));
          for (const el of t.querySelectorAll(`[${VEIL}]`))
            if (!el.hasAttribute('data-butter-unrendered')) unveil(el);
          for (const el of waiting) if (!el.isConnected) waiting.delete(el);
          if (r.oldValue === 'in_progress')
            setTimeout(() => prelayout(t.querySelectorAll('[data-butter-unrendered]')), FLUSH_MS);
        } else if (t && r.oldValue !== 'in_progress' && r.target.matches(BUSY))
          // The turn streams again (Regenerate, Edit), maybe into its old elements: no veil from
          // before stays on. A held block so unveiled is still skipped; it only loses the gain.
          // Only the change into in_progress counts, not another state change inside a busy turn.
          for (const el of t.querySelectorAll(`[${VEIL}]`)) unveil(el);
      }
    }
  }).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeOldValue: true,
    attributeFilter: ['data-talvt-turn-state'],
  });
  let wasOff = off(); // the event also comes for other settings
  document.addEventListener('butter-settings', () => {
    const isOff = off();
    if (isOff) {
      stop();
      ro.disconnect();
      queue.clear();
      waiting.clear();
      // Every block renders with cv off, so none may be veiled again once it is back on.
      for (const el of document.querySelectorAll(`[${VEIL}]`)) (unveil(el), drawn.add(el));
      for (const el of document.querySelectorAll(`[${STREAMED}]`)) el.removeAttribute(STREAMED);
    } else {
      // Back on: every block in the page rendered while cv was off, also one streamed or brought
      // back then, which no event recorded and the cv-off sweep did not see. None keeps a veil,
      // and none is veiled again.
      if (wasOff) for (const el of document.querySelectorAll(BLOCKS)) (unveil(el), drawn.add(el));
      if (document.documentElement) scan(document.documentElement);
    }
    wasOff = isOff;
  });
  if (document.documentElement) scan(document.documentElement);
})();
