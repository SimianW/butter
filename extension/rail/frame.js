// The rail frame (rail/frame.html): a transparent frame of the extension over the right edge of the
// chat, in which the rail's view (rail/view.js) runs away from ChatGPT's page. It gets two ports from the
// content script (rail/hello.js): the page half's, which is the view's, and the pointer sheet's (rail/sheet.js),
// whose events it hands to the view: the frame itself never takes the pointer, nor the focus (rail/keys.js).
// `input` carries presses to the page (rail/input.js).
ButterRailHello((port, sheet) => {
  // ms an answer to `ask` waits: Chrome may still be bringing the sheet a press from before it.
  const MARGIN = 8;
  const host = document.createElement('chatgpt-butter-nav'),
    root = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  const ports = {
    postMessage: (m) => port.postMessage(m),
    set onmessage(hear) {
      port.onmessage = (e) => {
        const { type, n } = e.data;
        if (type === 'ask') setTimeout(() => sheet.postMessage({ type, n }), MARGIN);
        else hear(e);
      };
    },
  };
  const view = ButterRailView({
    host,
    root,
    port: ports,
    framed: true,
    alive: ({ n }) => sheet.postMessage({ type: 'ping', n }),
  });

  // The pointer, from the sheet. A press goes on to the page as well, at its place there.
  sheet.onmessage = ({ data }) => {
    if (data.type === 'answer') port.postMessage(data);
    else if (data.type === 'pong')
      port.postMessage({ ...data, at: performance.timeOrigin + performance.now() });
    else if (data.input) {
      const { left, top } = view.corner(),
        event = { ...data.input };
      event.clientX += left;
      event.clientY += top;
      port.postMessage({ type: 'input', event });
    } else view.pointer.onRail(data);
  };
});
