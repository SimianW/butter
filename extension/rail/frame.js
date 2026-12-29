// The rail frame (rail/frame.html): a transparent frame of the extension over the right edge of the
// chat, in which the rail's view (rail/view.js) runs away from ChatGPT's page. It gets three ports from the
// content script (rail/hello.js): the page half's, which is the view's, and one for each pointer sheet
// (rail/sheet.js), over the rail and over its bookmark card, whose events it hands to the view: the
// frame itself never takes the pointer, nor the focus (rail/keys.js). `input` carries presses to the
// page (rail/input.js).
ButterRailHello((port, rail, card) => {
  // ms an answer to `ask` waits: Chrome may still be bringing the sheet a press from before the key.
  const MARGIN = 20;
  const host = document.createElement('chatgpt-butter-nav'),
    root = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  const sheets = { rail, card };
  let quiet = new Set(), // the sheets that have not answered the page's last ping
    asked = 0; // its number
  const ports = {
    postMessage: (m) => port.postMessage(m),
    set onmessage(hear) {
      port.onmessage = (e) => {
        const { type, n } = e.data;
        if (type === 'ask') setTimeout(() => rail.postMessage({ type, n }), MARGIN);
        else hear(e);
      };
    },
  };
  const view = ButterRailView({
    host,
    root,
    port: ports,
    alive({ n }) {
      asked = n;
      quiet = new Set(Object.keys(sheets));
      for (const sheet of Object.values(sheets)) sheet.postMessage({ type: 'ping', n });
    },
    overCard: ButterRailOverCard(root, card),
  });

  // The pointer, from the sheets. A press goes on to the page as well, at its place there.
  const from = (name, on) => {
    sheets[name].onmessage = ({ data }) => {
      if (data.type === 'answer') port.postMessage(data);
      else if (data.type === 'pong') {
        if (data.n !== asked || !quiet.delete(name) || quiet.size) return;
        port.postMessage({ ...data, at: performance.timeOrigin + performance.now() });
      } else if (data.input) {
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
});
