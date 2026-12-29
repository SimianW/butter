// The reader's input on the rail as ChatGPT's page sees it (`ButterRailInput`). While the rail was part
// of the page, a press on it reached the page's own listeners (which close an open menu, say), as did a
// key pressed on a focused tick (ChatGPT's shortcuts, and typing, which goes to its composer). Input in
// a frame stays in the frame, so the rail frame packs such an event as plain data (`pack`) and the page
// half dispatches it again on the rail's host (`replay`). Not the pointer's moves, and not the keys the
// rail itself used.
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
  // The editing command a chord stands for that works on the page's selection, or null.
  const command = (e) =>
    e.type === 'keydown' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey
      ? ({ c: 'copy', a: 'selectAll' }[e.key.toLowerCase()] ?? null)
      : null;
  // Whether a key types or edits text, for which the page may move the focus to its composer.
  const edits = (e) =>
    !e.ctrlKey && !e.altKey && !e.metaKey && ([...e.key].length === 1 || e.key in EDITS);
  // What a key does by itself in a text field, which a scripted event leaves out.
  const EDITS = { Backspace: 'delete', Delete: 'forwardDelete' };
  const MOVES = {
    ArrowLeft: ['left', 'character'],
    ArrowRight: ['right', 'character'],
    ArrowUp: ['backward', 'line'],
    ArrowDown: ['forward', 'line'],
    Home: ['backward', 'lineboundary'],
    End: ['forward', 'lineboundary'],
  };
  const editable = (el) =>
    !!el && (el.isContentEditable || /^(textarea|input)$/.test(el.localName));
  // Dispatches the packed event: a press on `host`; a key there too, or, when it was struck `after`
  // another whose answer was still out, wherever that one took the focus. Then does what the browser
  // does with the key where the focus is now: a letter typed on a tick lands in the composer when the
  // page's own listener focuses it.
  // Except Enter, once a key has moved the focus: it is dropped. Not every key before it can be replayed
  // in full (Tab, a word deleted), so it could send a draft that is not what the reader left.
  const replay = (host, { type, ...init }, after = false) => {
    Object.assign(init, { bubbles: true, cancelable: true, composed: true });
    const key = KEYS.includes(type);
    const Kind = key ? KeyboardEvent : MOUSE.includes(type) ? MouseEvent : PointerEvent;
    const focused = document.activeElement,
      moved = key && after && focused && focused !== document.body && focused !== host;
    if (moved && init.key === 'Enter') return;
    const went = (moved ? focused : host).dispatchEvent(new Kind(type, init));
    if (type !== 'keydown' || !went) return;
    const act = command({ type, ...init });
    if (act) return void document.execCommand(act);
    if (!editable(document.activeElement)) return;
    if (
      moved &&
      (init.ctrlKey || init.metaKey) &&
      !init.altKey &&
      !init.shiftKey &&
      init.key === 'z'
    )
      return void document.execCommand('undo');
    if (init.ctrlKey || init.altKey || init.metaKey) return;
    if ([...init.key].length === 1) document.execCommand('insertText', false, init.key);
    else if (moved && EDITS[init.key]) document.execCommand(EDITS[init.key]);
    else if (moved && MOVES[init.key])
      getSelection().modify(init.shiftKey ? 'extend' : 'move', ...MOVES[init.key]);
  };
  globalThis.ButterRailInput = { POINTER, KEYS, pack, command, edits, replay };
})();
