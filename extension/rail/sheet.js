// A pointer sheet (rail/sheet.html): an empty, transparent frame that takes the pointer for the rail
// frame, which is wider and never takes it itself, so that the chat beside the rail is left alone. There
// are two: one exactly over the rail (its URL's hash begins with `rail`), and one exactly over the card
// while that has bookmark rows (`card`). Each pointer event goes straight to the rail frame
// (rail/frame.js) over a port of the sheet's own, with its place in the sheet: the page has no part in
// it and may be blocked.
// A press moves no focus here, so the keyboard stays with ChatGPT's page, which gives the focus to the
// pressed tick. The page may ask whether every press has been sent (`ask`; rail/owner.js).
// The card's sheet scrolls in place of the card's list of rows (`rows`: its box, its full height and
// where it is), so that the wheel, a finger and the scrollbar work on it as they do on any list.
// A file dragged over a sheet is not dropped there, which would open it.
ButterRailHello((port) => {
  const root = document.documentElement,
    card = location.hash.startsWith('#card'),
    rows = document.getElementById('rows');
  document.getElementById('ticks').hidden = card;
  const send = (type) => (e) => {
    const at = performance.timeOrigin + e.timeStamp;
    port.postMessage({ type, x: e.clientX, y: e.clientY, at, button: e.button });
  };
  root.addEventListener('pointerenter', send('enter'));
  root.addEventListener('pointerleave', send('leave'));
  addEventListener('pointermove', send('move'));
  for (const type of ButterRailInput.POINTER)
    addEventListener(type, (e) => port.postMessage({ input: ButterRailInput.pack(e) }));
  addEventListener('mousedown', (e) => {
    e.preventDefault();
    send('press')(e);
  });
  addEventListener('mouseup', send('release'));
  addEventListener('click', send('click'));
  for (const type of ['dragover', 'drop']) addEventListener(type, (e) => e.preventDefault());
  rows.addEventListener('scroll', () => port.postMessage({ type: 'scroll', top: rows.scrollTop }));
  const hear = {
    ping: ({ n }) => port.postMessage({ type: 'pong', n }), // the page asks, through the rail frame
    ask: ({ n }) => port.postMessage({ type: 'answer', n }), // after every press so far
    cursor: ({ cursor }) => (root.style.cursor = cursor),
    rows({ box, full, top }) {
      rows.hidden = !box;
      if (!box) return;
      for (const side of ['left', 'top', 'width', 'height']) rows.style[side] = `${box[side]}px`;
      rows.firstElementChild.style.height = `${full}px`;
      if (Math.abs(rows.scrollTop - top) >= 1) rows.scrollTop = top;
    },
  };
  port.onmessage = ({ data }) => hear[data.type]?.(data);
});
