// Dev build only. The bug file's `turns`: the turn order and what the pending-math snippet in
// docs/diagnostics/ reports, from the page in the MAIN world. collect() reads the turn order first
// and returns the DOM reads as functions, so the recorder runs them afterwards, one by one: a
// failing part becomes {unavailable}.
// Page objects are passed in, so node --test runs it against planted state.
(() => {
  const scrollerOf = (document) =>
    [...document.querySelectorAll('.thread-scroll-container')].find((s) => s.clientHeight > 0);
  // ChatGPT's virtualizer: turn order and measured row heights, the read-only lookup the snippets
  // use. Without it, the mounted turns in DOM order.
  function turnOrder(sc) {
    const mounted = [...sc.querySelectorAll('[data-turn-key]')];
    const t = mounted[0];
    let fiber = t?.[Object.keys(t).find((k) => k.startsWith('__reactFiber$'))];
    for (let depth = 0; fiber && depth < 80; depth++, fiber = fiber.return) {
      const props = fiber.memoizedProps;
      if (!Array.isArray(props?.entries) || !props.RowComponent) continue;
      const ids = props.entries.map((entry) => entry.turnKey);
      let heights = {};
      for (let hook = fiber.memoizedState, i = 0; hook && i < 80; hook = hook.next, i++) {
        const value = hook.memoizedState;
        if (
          value &&
          typeof value === 'object' &&
          !Array.isArray(value) &&
          ids.some((id) => typeof value[id] === 'number')
        ) {
          heights = value;
          break;
        }
      }
      return { ids, heights, mounted, fiberFound: true };
    }
    return { ids: mounted.map((m) => m.dataset.turnKey), heights: {}, mounted, fiberFound: false };
  }

  // capture-math-pending.js, per mounted turn, with each kind as its own count.
  const MATH_KINDS = {
    'katex-error': 'katexError',
    'mathml-only': 'mathmlOnly',
    'katex-parts-no-root': 'partsNoRoot',
    'raw-text': 'rawText',
    empty: 'empty',
  };
  function pendingMath(t, getComputedStyle) {
    const all = [...t.querySelectorAll('[data-math-source]')];
    const missing = all.filter((e) => !e.querySelector('.katex'));
    const out = {
      formulas: all.length,
      withoutKatex: missing.length,
      katexError: 0,
      mathmlOnly: 0,
      partsNoRoot: 0,
      rawText: 0,
      empty: 0,
      other: 0,
      missingInsideCvBlock: 0,
      displayMissing: 0,
    };
    for (const e of missing) {
      const k = e.querySelector('.katex-error')
        ? 'katex-error'
        : e.querySelector('math')
          ? 'mathml-only'
          : e.querySelector('.katex-display, .katex-html')
            ? 'katex-parts-no-root'
            : e.childElementCount === 0
              ? e.textContent.trim()
                ? 'raw-text'
                : 'empty'
              : 'other';
      out[MATH_KINDS[k] || 'other']++;
      for (let p = e.parentElement; p && p !== t; p = p.parentElement)
        if (getComputedStyle(p).contentVisibility === 'auto' && p.style.contentVisibility) {
          out.missingInsideCvBlock++;
          break;
        }
      if (e.closest('.katex-display') || e.tagName === 'DIV') out.displayMissing++;
    }
    return out;
  }

  // Runs fn now; its failure is thrown again when the part that needs it is read.
  const attempt = (fn) => {
    try {
      return { value: fn() };
    } catch (error) {
      return { error };
    }
  };
  const take = (result) => {
    if (result.error) throw result.error;
    return result.value;
  };

  function collect(env) {
    const { document, getComputedStyle } = env;
    // ---- memory, before any layout or style read ----
    const scroller = attempt(() => scrollerOf(document) || null);
    const sc = scroller.value;
    const order = attempt(() => sc && turnOrder(sc));
    // No visible conversation scroller: nothing to read (a failed lookup throws instead).
    const noScroller = () => (take(scroller) ? null : { unavailable: 'no-scroller' });

    // ---- DOM reads, run later by the recorder in this order ----
    return {
      turns: {
        order: () => {
          if (noScroller()) return noScroller();
          const { ids, mounted, fiberFound } = take(order);
          return {
            count: ids.length,
            mounted: mounted.length,
            fiberFound,
            idsFromFallback: !fiberFound,
            idsReason: fiberFound ? null : 'ids-from-dom',
          };
        },
        math: () => {
          if (noScroller()) return noScroller();
          const { ids, mounted } = take(order);
          return mounted.map((t) => {
            const index = ids.indexOf(t.dataset.turnKey);
            return { index: index < 0 ? null : index, ...pendingMath(t, getComputedStyle) };
          });
        },
      },
    };
  }

  globalThis.ButterDevSources = { collect, turnOrder, scrollerOf };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterDevSources;
})();
