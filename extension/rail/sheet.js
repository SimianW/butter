// The pointer sheet (rail/sheet.html): an empty, transparent frame exactly over the rail that takes the
// pointer for it, so that the rail frame, which is wider, leaves the chat beside the rail alone. Each
// pointer event goes straight to the rail frame (rail/frame.js) over a port of their own, with its
// place in the rail's box: the page has no part in it and may be blocked. A press never takes the
// keyboard from ChatGPT's composer or clears a selection. A file dragged over the rail is not
// dropped here, which would open it.
ButterRailHello((port) => {
  const root = document.documentElement;
  const send = (type) => (e) => {
    const at = performance.timeOrigin + e.timeStamp;
    port.postMessage({ type, x: e.clientX, y: e.clientY, at });
  };
  root.addEventListener('pointerenter', send('enter'));
  root.addEventListener('pointerleave', send('leave'));
  addEventListener('pointermove', send('move'));
  addEventListener('click', send('click'));
  addEventListener('mousedown', (e) => e.preventDefault());
  for (const type of ButterRailInput.POINTER)
    addEventListener(type, (e) => port.postMessage({ input: ButterRailInput.pack(e) }));
  for (const type of ['dragover', 'drop']) addEventListener(type, (e) => e.preventDefault());
});
