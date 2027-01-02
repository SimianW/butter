// The reader's press on the rail as ChatGPT's page sees it (`ButterRailInput`). While the rail was part of
// the page, a press on it reached the page's own listeners (which close an open menu, say). A press in a
// frame stays in the frame, so the pointer sheet packs it as plain data (`pack`) and the page half
// dispatches it again on the rail's host (`replay`). Not the pointer's moves, and no keys: those are the
// page's own (rail/keys.js).
(() => {
  const POINTER = [
    'pointerdown',
    'mousedown',
    'pointerup',
    'pointercancel',
    'mouseup',
    'click',
    'auxclick',
    'contextmenu',
  ];
  const MOUSE = ['mousedown', 'mouseup'];
  const FIELDS = [
    ...['ctrlKey', 'shiftKey', 'altKey', 'metaKey', 'clientX', 'clientY', 'button', 'buttons'],
    ...['detail', 'pointerId', 'pointerType'],
  ];
  const pack = (e) => {
    const out = { type: e.type };
    for (const name of FIELDS) if (e[name] !== undefined) out[name] = e[name];
    return out;
  };
  const replay = (host, { type, ...init }) => {
    const Kind = MOUSE.includes(type) ? MouseEvent : PointerEvent;
    host.dispatchEvent(
      new Kind(type, { ...init, bubbles: true, cancelable: true, composed: true }),
    );
  };
  globalThis.ButterRailInput = { POINTER, pack, replay };
})();
