// The rail frame (rail/frame.html): a transparent frame of the extension over the right edge of the
// chat, in which the rail's view (rail/view.js) runs away from ChatGPT's page. It gets two ports from the
// content script (rail/hello.js): the page half's, which is the view's, and the pointer sheet's
// (rail/sheet.js), whose events it hands to the view. The frame takes the pointer itself only while a
// card with bookmark rows shows: `out` tells the page that the pointer in the frame is beside that card,
// so that the page lets it through to the chat (rail/frames.js). `input` carries presses, and the keys
// the rail has no use for, to the page (rail/input.js).
ButterRailHello((port, sheet) => {
  const host = document.createElement('chatgpt-butter-nav'),
    root = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  const view = ButterRailView({ host, root, port });
  const relay = (packed, dx = 0, dy = 0) => {
    if ('clientX' in packed) {
      packed.clientX = view.pageX(packed.clientX) + dx;
      packed.clientY += dy;
    }
    port.postMessage({ type: 'input', event: packed });
  };
  sheet.onmessage = ({ data }) => {
    if (!data.input) return view.pointer(data.type, data.x, data.y);
    const box = root.querySelector('.rail').getBoundingClientRect();
    relay(data.input, box.left, box.top);
  };
  let out = false;
  const beside = (e) => {
    const now = !view.onCard(view.pageX(e.clientX), e.clientY);
    if (now && !out) port.postMessage({ type: 'out' });
    out = now;
  };
  document.documentElement.addEventListener('pointerenter', () => (out = false));
  addEventListener('pointermove', beside);
  for (const type of ButterRailInput.POINTER)
    addEventListener(type, (e) => relay(ButterRailInput.pack(e)));
  // Tab walks out of the frame by itself; Enter and Space press the focused button.
  const own = (e) => e.defaultPrevented || ['Tab', 'Enter', ' '].includes(e.key);
  for (const type of ButterRailInput.KEYS)
    addEventListener(type, (e) => own(e) || relay(ButterRailInput.pack(e)));
});
