// The pointer sheet (rail/sheet.html): an empty, transparent frame exactly over the rail, that takes the pointer
// during a jump for the rail frame, which is wider and never takes it itself, so that the chat beside the rail is
// left alone. Each pointer event goes straight to the rail frame (rail/frame.js) over a port of the sheet's own,
// with its place in the sheet: the page has no part in it and may be blocked.
// A press moves no focus here, so the keyboard stays with ChatGPT's page, which gives the focus to the
// pressed tick. The page may ask whether every press has been sent (`ask`; rail/owner.js).
// A file dragged over the sheet is not dropped there, which would open it.
ButterRailHello((port) => {
  const root = document.documentElement;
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
  addEventListener(
    'wheel',
    ({ timeStamp, clientX: x, clientY: y, deltaY, deltaMode, ctrlKey }) =>
      port.postMessage({
        ...{ type: 'wheel', x, y, at: performance.timeOrigin + timeStamp },
        ...{ deltaY, deltaMode, ctrlKey },
      }),
    { passive: true },
  );
  addEventListener('click', send('click'));
  for (const type of ['dragover', 'drop']) addEventListener(type, (e) => e.preventDefault());
  const hear = {
    ping: ({ n }) => port.postMessage({ type: 'pong', n }), // the page asks, through the rail frame
    ask: ({ n }) => port.postMessage({ type: 'answer', n }), // after every press so far
  };
  port.onmessage = ({ data }) => hear[data.type]?.(data);
});
