// Dev build only (the store package leaves extension/dev/ out). The bug file's privacy allowlist
// (`ButterDevAllowlist`): the keys a value may sit under, the event types, and the closed list of
// strings a value may hold. dev/recorder.js filters every event and snapshot part with it. Loaded
// before it.
(() => {
  // Keys from the event fields below, settings (shared/status.js) and session failures.
  const KEYS = new Set([
    // settings and failures
    'enabled',
    'opts',
    'container',
    'cv',
    'throttle',
    'rail',
    'branch',
    'lang',
    'streaming',
    // the conversation event's per-page ordinal
    'conversation',
    // turns: the order and pending math
    'order',
    'math',
    'count',
    'mounted',
    'fiberFound',
    'idsFromFallback',
    'idsReason',
    'index',
    // turns.math (capture-math-pending.js)
    'formulas',
    'withoutKatex',
    'katexError',
    'mathmlOnly',
    'partsNoRoot',
    'rawText',
    'empty',
    'other',
    'missingInsideCvBlock',
    'displayMissing',
    // the rail trace's events (dev/rail-trace.js)
    'jump',
    'target',
    'activeBefore',
    'mountedFrom',
    'mountedTo',
    'path',
    'earlier',
    'direction',
    'leave', // whether the jump showed ChatGPT the leave gesture
    'try',
    'estimate',
    'written',
    'scrollTop',
    'scrollHeight',
    'clientHeight',
    'scrollTopRead',
    'scrollTopAfter',
    'frames',
    'waitMs',
    'durationMs',
    'lastBottom',
    'lastWrapperBottom',
    'lastWrapperInline',
    'live',
    'pending',
    'wait',
    'lost',
    'cause',
    'outcome',
    'elapsedMs',
    'tries',
    'expired',
    'targetTop',
    // the snapshot's rail part
    'state',
    'ticks',
    'questions',
    'missing',
    'active',
    'lit',
    'busy',
    'pinned',
    'flying',
    'hasPrev',
    'shown',
    'pitch',
    'devicePixelRatio',
    'viewportScale',
    'bars',
    'scaleX',
    'scaleY',
    'opacity',
    'top',
    'height',
    'width',
    'tickTop',
    'tickHeight',
    // a whole-file cap that left part of the snapshot out
    'eventsDropped',
    // a source that could not be read
    'unavailable',
  ]);
  const EVENT_TYPES = new Set([
    'conversation',
    // the rail trace (dev/rail-trace.js)
    'rail-jump',
    'rail-try',
    'rail-wait',
    'rail-cancel',
    'rail-end',
  ]);
  // The closed list of strings a value may hold. Everything else is dropped.
  const CODES = new Set([
    ...EVENT_TYPES,
    // turn order without the virtualizer
    'ids-from-dom',
    // settings
    'en',
    'zh',
    // the rail trace: jump paths and directions, readiness waits, cancel causes (the user's
    // input, or the rail's reason) and jump outcomes ('error' is listed below)
    'glide',
    'trip',
    'takeover',
    'repeat',
    'up',
    'down',
    'page',
    'math',
    'quiet',
    'steady',
    'recheck',
    'wheel',
    'touch',
    'scrollbar',
    'middle',
    'key',
    'off',
    'send',
    'conversation',
    'other',
    'landed',
    'expired',
    'never-mounted',
    'cancelled',
    'superseded',
    'lost',
    'unpinned',
    'no-question',
    // unavailable sources
    'missing',
    'error',
    'redacted',
    'no-scroller',
    'too-large',
  ]);

  globalThis.ButterDevAllowlist = { KEYS, EVENT_TYPES, CODES };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterDevAllowlist;
})();
