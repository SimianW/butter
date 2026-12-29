// The rail frame (rail/frame.html): a transparent frame of the extension over the right edge of the
// chat, in which the rail's view (rail/view.js) runs away from ChatGPT's page. It gets three ports from the
// content script (rail/hello.js): the page half's, which is the view's, and one for each pointer sheet
// (rail/sheet.js), over the rail and over its bookmark card, whose events it hands to the view: the
// frame itself never takes the pointer. `input` carries presses, and the keys the rail has no use for,
// to the page (rail/input.js).
// Such a key may move the focus there (a letter goes to ChatGPT's composer), which the page can only do
// once it is free: until it has answered (`typed`), every later key goes the same way, so that nothing
// typed meanwhile is lost or taken for a rail key.
ButterRailHello((port, rail, card) => {
  const { KEYS, pack } = ButterRailInput;
  const host = document.createElement('chatgpt-butter-nav'),
    root = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  let sent = 0, // counts the keys sent to the page
    waits = 0, // the last one that may move the focus there, until the page has answered
    pressed = {}; // the Space struck on a button: { n, at }
  const view = ButterRailView({
    host,
    root,
    port,
    alive({ n }) {
      asked = n;
      quiet = new Set(Object.keys(sheets));
      for (const sheet of Object.values(sheets)) sheet.postMessage({ type: 'ping', n });
    },
    overCard: ButterRailOverCard(root, card),
    typed({ n, moved }) {
      if (n === pressed.n && !moved) pressed.at.click();
      if (n === waits && !moved) waits = 0; // moved: until the focus has left this frame
    },
  });
  addEventListener('blur', () => (waits = 0));

  // ---- The pointer, from the sheets. A press goes on to the page as well, at its place there.
  const sheets = { rail, card };
  let quiet = new Set(), // the sheets that have not answered the page's last ping
    asked = 0; // its number
  const from = (name, on) => {
    sheets[name].onmessage = ({ data }) => {
      if (data.type === 'pong') {
        if (data.n === asked && quiet.delete(name) && !quiet.size) port.postMessage(data);
      } else if (data.key) strike(data.key);
      else if (data.input) {
        const { left, top } = view.origin(name);
        const event = { ...data.input };
        event.clientX += left;
        event.clientY += top;
        port.postMessage({ type: 'input', event });
      } else on(data);
    };
  };
  from('rail', (m) => view.pointer(m.type, m.x, m.y, m.at));
  from('card', (m) => view.onCard(m));

  // ---- The keyboard.
  const forward = (e) => {
    port.postMessage({ type: 'input', event: pack(e), n: ++sent, after: !!waits });
    const alone = ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key);
    if (e.type === 'keydown' && !alone) waits = sent;
  };
  // A button is pressed by Space only when it comes up, and only if the page did not take the focus for
  // the text it is: the page hears of it first.
  const space = (e) => {
    if (e.key !== ' ' || !root.activeElement || e.defaultPrevented) return false;
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) {
      const at = root.activeElement;
      forward(e);
      pressed = { n: sent, at };
    }
    return true;
  };
  // Tab walks out of the frame by itself; Enter presses the focused button.
  const own = (e) =>
    e.defaultPrevented || e.key === 'Tab' || (e.key === 'Enter' && !!root.activeElement);
  for (const type of KEYS) {
    addEventListener(
      type,
      (e) => {
        if (!waits) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        forward(e);
      },
      { capture: true },
    );
    addEventListener(type, (e) => {
      if (space(e) || own(e)) return;
      if (ButterRailInput.command(e)) e.preventDefault(); // the page's selection, not this frame's
      forward(e);
    });
  }
  // A key the sheet got, before the focus had come on from it: as if struck on the focused tick.
  const strike = ({ type, ...init }) => {
    const at = root.activeElement ?? host;
    const went = at.dispatchEvent(
      new KeyboardEvent(type, { ...init, bubbles: true, cancelable: true, composed: true }),
    );
    if (went && type === 'keydown' && init.key === 'Enter') at.click();
  };
});
