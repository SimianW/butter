// Rail frame and pointer sheet (pages of the extension): the hand-over of their ports
// (`ButterRailHello`). The frame makes a token and sends it, with its slot (the URL's hash), to the
// tab's content script over a connection of the extension's own (chrome.tabs), which page scripts can't
// hear; the content script (rail/frames.js) returns the token to its own frame with the ports. Any
// other message is ignored, so a page script can neither give the frame a port of its own nor get one
// of Butter's. The connection stays open: its end tells the content script that the frame may be gone.
(() => {
  function ButterRailHello(take) {
    const token = crypto.randomUUID();
    const listen = (e) => {
      if (e.source !== parent || e.data?.token !== token) return;
      removeEventListener('message', listen);
      take(...e.ports);
    };
    addEventListener('message', listen);
    chrome.tabs
      .getCurrent()
      .then((tab) =>
        chrome.tabs
          .connect(tab.id, { name: 'butter-rail', frameId: 0 })
          .postMessage({ slot: location.hash.slice(1), token }),
      )
      .catch(() => {}); // no content script here: a frame of the page's own making
  }
  globalThis.ButterRailHello = ButterRailHello;
})();
