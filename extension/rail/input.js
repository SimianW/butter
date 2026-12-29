// The reader's input on the rail as ChatGPT's page sees it (`ButterRailInput`). While the rail was part
// of the page, a press on it reached the page's own listeners (which close an open menu, say). A press in a
// frame stays in the frame, so the pointer sheet packs it as plain data (`pack`) and the page half
// dispatches it again on the rail's host (`replay`). Not the pointer's moves. Keys need none of this: the
// focus stays in the page (rail/keys.js), but for the one Enter that had to wait (`strike`,
// rail/guard.js).
(() => {
  const POINTER = [
    'pointerdown',
    'mousedown',
    'pointerup',
    'mouseup',
    'click',
    'auxclick',
    'contextmenu',
  ];
  const MOUSE = ['mousedown', 'mouseup'];
  const FLAGS = ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'];
  const PRESS = ['clientX', 'clientY', 'button', 'buttons', 'detail', 'pointerId', 'pointerType'];
  const KEY = ['key', 'code', 'location', 'keyCode', 'which'];
  const ALL = { bubbles: true, cancelable: true, composed: true };
  const copy = (e, names) => {
    const out = {};
    for (const name of [...FLAGS, ...names]) if (e[name] !== undefined) out[name] = e[name];
    return out;
  };
  const pack = (e) => ({ type: e.type, ...copy(e, PRESS) });
  const replay = (host, { type, ...init }) => {
    const Kind = MOUSE.includes(type) ? MouseEvent : PointerEvent;
    host.dispatchEvent(new Kind(type, { ...init, ...ALL }));
  };
  const editable = (el) =>
    !!el && (el.isContentEditable || /^(textarea|input|select)$/.test(el.localName));
  // Whether a key puts text into the page's composer, from a tick too: a letter, or a paste.
  const types = (e) =>
    !e.altKey && (e.ctrlKey || e.metaKey ? /^v$/i.test(e.key) : [...e.key].length === 1);
  // Strikes the key of the keydown `e` on `el`, with what the browser does by itself when no listener
  // of the page takes it.
  const strike = (el, e) => {
    if (!el.dispatchEvent(new KeyboardEvent('keydown', { ...copy(e, KEY), ...ALL }))) return;
    if (!editable(el)) el.click();
    else if (el.isContentEditable)
      document.execCommand(e.shiftKey ? 'insertLineBreak' : 'insertParagraph');
    else if (el.localName === 'textarea') document.execCommand('insertText', false, '\n');
  };
  globalThis.ButterRailInput = { POINTER, pack, replay, editable, types, strike };
})();
