// The rail's look (`ButterRailStyle`): the CSS text of the rail's shadow root, in the rail frame and in
// the page. A constant; rail/view.js and rail/frames.js put it in the `<style>` they build. Loads after
// rail/model.js (the rail's sizes).
(() => {
  const { RAIL_W, BAR_H, PAD, MORE_H, COUNT_H, REST } =
    globalThis.ButterRailModel || require('./model.js');
  const { FADE } = globalThis.ButterRailWindow || require('./window.js');
  const CSS = `
    :host { all: initial; position: fixed; top: 0; right: 0; width: 0; height: 0; z-index: 20; display: block;
      color: #0d0d0d; font: 13px/1.45 ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif;
      --surface: #fff; --line: rgb(0 0 0 / .08); --muted: #6b6b6b; --streak: rgb(0 0 0 / .09);
      --shadow: 0 10px 30px rgb(0 0 0 / .12), 0 1px 3px rgb(0 0 0 / .08);
      --hoverbg: rgb(0 0 0 / .06); --dot: #d39e10; }
    :host([data-dark]) { color: #ececec; --surface: #2f2f2f; --line: rgb(255 255 255 / .1); --muted: #b4b4b4; --streak: rgb(255 255 255 / .1);
      --shadow: 0 10px 30px rgb(0 0 0 / .5), 0 1px 3px rgb(0 0 0 / .3);
      --hoverbg: rgb(255 255 255 / .08); --dot: #e3c766; }
    .rail { position: absolute; top: 0; right: 0; width: ${RAIL_W}px; box-sizing: border-box; padding: ${PAD}px 6px;
      transform: translate(calc(-1 * var(--r)), var(--y)); opacity: 0; pointer-events: none; will-change: transform; }
    :host(:not([data-on])) .rail { visibility: hidden; }
    :host([data-fades]) .rail { transition: opacity .3s, visibility .3s; }
    :host([data-on]) .rail { opacity: 1; pointer-events: auto; }
    .pill { position: absolute; inset: 0; border-radius: 14px; background: var(--surface); box-shadow: var(--shadow);
      opacity: 0; transform: scaleX(.4); transform-origin: right center;
      transition: opacity .2s, transform .35s cubic-bezier(.2, .9, .25, 1.15); }
    :is(.rail.hot, .rail.focus) .pill { opacity: .94; transform: none; }
    button { all: unset; position: relative; display: flex; align-items: center; justify-content: flex-end;
      width: 100%; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .more { box-sizing: border-box; height: ${MORE_H}px; gap: 3px; padding-right: 2px; }
    .more i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; opacity: .35; transition: opacity .2s; }
    .more:hover i, .more.over i, .more.ring i, .more:focus-visible i { opacity: 1; }
    .more.busy i { animation: dots .7s ease-in-out infinite alternate; }
    .more.busy i:nth-child(2) { animation-delay: .15s; }
    .more.busy i:nth-child(3) { animation-delay: .3s; }
    .more[hidden] { display: none; }
    .tick { height: var(--pitch); }
    .tick.busy .bar { animation: busy .7s ease-in-out infinite alternate; }
    @keyframes busy { to { opacity: .25; } }
    @keyframes dots { from { opacity: 1; } to { opacity: .2; } }
    .bar { position: relative; width: 12px; height: ${BAR_H}px; border-radius: 2px; background: currentColor;
      opacity: ${REST.o}; transform-origin: right center; }
    button.ring, button:focus-visible { outline: 2px solid #10a37f; outline-offset: 0; border-radius: 4px; }
    /* Its ring is clear of the bar's right end, which stays where it is. */
    .tick.ring, .tick:focus-visible { margin-right: -3px; padding-right: 3px; }
    .rail.pressed button:focus-visible { outline: none; }
    .rail.pressed .more:not(:hover, .over):focus-visible i { opacity: .35; }
    .marks { position: absolute; inset: 0; pointer-events: none; }
    /* A long rail shows a window of its ticks (rail/window.js), 4 px larger than they are for a stop's ring. The
       mask also hides the bookmark dots outside it, which are placed from the rail's corner: nothing here may
       be positioned but the strip of ticks. */
    .count { display: none; }
    .long .count { display: block; position: relative; height: ${COUNT_H}px; font-size: 11px; line-height: ${COUNT_H}px;
      text-align: right; color: var(--muted); font-variant-numeric: tabular-nums; pointer-events: none; opacity: 0;
      transition: opacity .2s; }
    .long:is(.hot, .focus) .count { opacity: 1; }
    .long .window { --fade: calc(4px + min(${FADE}px, var(--size) / 4)); --above: #000; --below: #000;
      height: var(--size); margin: -4px -6px; padding: 4px 6px; overflow: clip;
      mask: linear-gradient(var(--above) 4px, #000 var(--fade) calc(100% - var(--fade)), var(--below) calc(100% - 4px)); }
    .window.above { --above: transparent; }
    .window.below { --below: transparent; }
    .long .ticks { position: relative; }
    .bdot { position: absolute; top: 0; right: 6px; border-radius: 50%; background: var(--dot); pointer-events: none; }
    .bdot.stale { background: transparent; box-shadow: inset 0 0 0 1px var(--dot); }
    .bdot.gone { opacity: 0; transition: opacity .16s; }
    .bdot.new { animation: dot-in .18s cubic-bezier(.2, .8, .2, 1), dot-halo .6s .18s; }
    @keyframes dot-in { from { scale: 0; } }
    @keyframes dot-halo { 50% { box-shadow: 0 0 0 4px color-mix(in srgb, var(--dot) 35%, transparent); } }
    .cardpos { position: absolute; top: 0; right: 0; pointer-events: none;
      transform: translate(calc(-1 * var(--r) - ${RAIL_W + 8}px), var(--cy));
      transition: transform .18s cubic-bezier(.2, .8, .2, 1); }
    .cardpos.instant { transition: none; }
    .card { position: absolute; top: 0; right: 0; box-sizing: border-box; width: max-content; max-width: 320px;
      padding: 9px 12px 10px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line);
      box-shadow: var(--shadow); opacity: 0; transform: translate(10px, -50%) scale(.97); transform-origin: right center;
      transition: opacity .16s, transform .22s cubic-bezier(.2, .8, .2, 1); }
    .card.show { opacity: 1; transform: translate(0, -50%); }
    .meta { font-size: 11px; color: var(--muted); margin-bottom: 2px; font-variant-numeric: tabular-nums; }
    .card:not(.qb) > .bmc, .card.bare > .text { display: none; }
    .card.qb { width: 320px; }
    .card.qb.show { pointer-events: auto; }
    .card.qb > .text { -webkit-line-clamp: 2; }
    .bmc { margin-top: 7px; padding-top: 5px; border-top: 1px solid var(--line); }
    .bare .bmc { margin-top: 2px; padding-top: 0; border-top: 0; }
    /* Five rows of two lines. */
    .rows { margin: 0 -6px; max-height: calc(5 * (8px + 2 * 1.45em)); overflow-y: auto; overscroll-behavior: contain; }
    .it { display: flex; align-items: flex-start; border-radius: 6px; }
    .it.solo { margin: 0 -6px; }
    .it:hover, .it:focus-within { background: var(--hoverbg); }
    .it .go { flex: 1; min-width: 0; flex-wrap: wrap; align-items: flex-start; justify-content: flex-start; gap: 0 7px;
      padding: 4px 6px; }
    .tx { flex: 1; min-width: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      overflow-wrap: anywhere; }
    .solo .tx { -webkit-line-clamp: 3; }
    .bmc .it .x { display: grid; width: 24px; height: 24px; margin: 1px 2px 0 0; border-radius: 6px; place-items: center;
      justify-content: center; color: var(--muted); flex: none; opacity: 0; }
    .bmc .it:hover .x, .bmc .it:focus-within .x { opacity: 1; }
    @media (hover: none) { .bmc .it .x { opacity: 1; } }
    .bmc .it .x:hover, .bmc .it .x:focus-visible { background: var(--hoverbg); color: inherit; }
    .x svg { width: 10px; height: 10px; }
    .it.stale .go, .it.wait .go { color: var(--muted); }
    .why { flex: 0 0 100%; box-sizing: border-box; padding-left: 12px; font-size: 11px; color: var(--muted); }
    .wspin { box-sizing: content-box; width: 10px; height: 10px; margin: 7px 7.5px 0 5.5px; border-radius: 50%; flex: none;
      border: 1.5px solid var(--muted); border-right-color: transparent; animation: spin .8s linear infinite; }
    .warn { font-size: 11px; color: var(--muted); margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--line); }
    .dot { width: 5px; height: 5px; margin-top: 7px; border-radius: 50%; background: var(--dot); flex: none; }
    .it.stale .dot { background: transparent; box-shadow: inset 0 0 0 1px var(--dot); }
    @keyframes spin { to { transform: rotate(1turn); } }
    .text { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden;
      white-space: pre-wrap; overflow-wrap: anywhere; }
    @media (prefers-reduced-motion: reduce) { :host([data-fades]) .rail, .pill, .count, .cardpos, .card { transition: none; } .wspin, .tick.busy .bar, .more.busy i, .bdot.new { animation: none; }
      .bdot.gone { transition: none; } }
    @media (forced-colors: active) { :host, :host([data-dark]) { --dot: Highlight; }
      .bar, .more i, .bdot, .dot { forced-color-adjust: none; } .bar, .more i { background: CanvasText; } }`;
  globalThis.ButterRailStyle = CSS;
  if (typeof module !== 'undefined') module.exports = CSS;
})();
