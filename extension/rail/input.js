// The reader's input on the rail as ChatGPT's page sees it (`ButterRailInput`). While the rail was part
// of the page, a press on it reached the page's own listeners (which close an open menu, say), as did a
// key pressed on a focused tick (ChatGPT's shortcuts, and typing, which goes to its composer). Input in
// a frame stays in the frame, so the rail frame packs such an event as plain data (`pack`) and the page
// half dispatches it again on the rail's host (`replay`). Not the pointer's moves, and not the keys the
// rail itself used.
(() => {
  const POINTER = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
  const KEYS = ['keydown', 'keyup'];
  const FLAGS = ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'];
  const FIELDS = {
    pointer: ['clientX', 'clientY', 'button', 'buttons', 'detail', 'pointerId', 'pointerType'],
    key: ['key', 'code', 'location', 'repeat', 'keyCode', 'which'],
  };
  const pack = (e) => {
    const out = { type: e.type };
    for (const name of [...FLAGS, ...FIELDS[KEYS.includes(e.type) ? 'key' : 'pointer']])
      if (e[name] !== undefined) out[name] = e[name];
    return out;
  };
  // Dispatches the packed event on `host`; for a letter typed on the rail, puts it where the page's own
  // listener then moved the focus, as the browser does when the key goes down in the page.
  const replay = (host, { type, ...init }) => {
    Object.assign(init, { bubbles: true, cancelable: true, composed: true });
    const Kind = KEYS.includes(type)
      ? KeyboardEvent
      : type.startsWith('pointer') || type === 'click'
        ? PointerEvent
        : MouseEvent;
    const went = host.dispatchEvent(new Kind(type, init));
    if (type !== 'keydown' || !went || [...init.key].length !== 1) return;
    if (init.ctrlKey || init.altKey || init.metaKey) return;
    const at = document.activeElement;
    if (at?.isContentEditable || /^(textarea|input)$/.test(at?.localName))
      document.execCommand('insertText', false, init.key);
  };
  // The same for a press in the frame beside the card, on what the page has under that point.
  const under = (host, event) => {
    const at = (root) => root.elementFromPoint(event.clientX, event.clientY);
    let el = at(document);
    while (el?.shadowRoot && at(el.shadowRoot) && at(el.shadowRoot) !== el) el = at(el.shadowRoot);
    if (event.type === 'mousedown')
      el?.closest('[contenteditable="true"], textarea, input')?.focus();
    replay(el ?? host, event);
  };
  globalThis.ButterRailInput = { POINTER, KEYS, pack, replay, under };
})();
