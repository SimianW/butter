// The extension's frames over the fake DOM (test/helpers/rail-dom.mjs), for test/helpers/rail-boot.mjs:
// an `iframe` the page makes gets a script context of its own, which runs the scripts of the extension
// page it loads (rail/frame.html, rail/sheet.html) once `load()` is called; `chrome.tabs` reaches the
// page's content script and `postMessage` the frame, as in Chrome. Only structured clones cross a
// port. A message arrives at once, so that a test can look at the rail right after what it does; what
// happens while messages are on their way is tested in Chromium (test/rail-frame-chromium.test.mjs).
import fs from 'node:fs';
import vm from 'node:vm';
import { FakeElement } from './rail-dom.mjs';

const EXTENSION = 'chrome-extension://butter';
const read = (f) => fs.readFileSync(new URL(`../../extension/${f}`, import.meta.url), 'utf8');
// The scripts of an extension page, in its order.
const scriptsOf = (file) =>
  [...read(file).matchAll(/<script src="([^"]+)">/g)]
    .map(([, src]) => new URL(src, `file:///${file}`).pathname.slice(1))
    .map((f) => [f, read(f)]);
const PAGES = Object.fromEntries(
  ['rail/frame.html', 'rail/sheet.html'].map((file) => [file, scriptsOf(file)]),
);

// As Chrome's: an extension URL has an origin (node says `null` for a scheme it doesn't know).
export class ChromeURL extends URL {
  get origin() {
    return `${this.protocol}//${this.host}`;
  }
}

// `queueMicrotask` of the fake contexts: a task ends with the outermost message handled, or when the
// test looks at the rail or lets a frame pass (`drain`).
const tasks = [];
let depth = 0;
export const microtask = (f) => tasks.push(f);
export const drain = () => {
  if (depth) return;
  while (tasks.length) tasks.shift()();
};
const deliver = (take, message) => {
  depth++;
  try {
    take(message);
  } finally {
    depth--;
  }
  drain();
};

export class FakeMessageChannel {
  constructor() {
    const end = () => ({
      waiting: [],
      addEventListener() {},
      postMessage(data) {
        const message = { data: structuredClone(data) };
        if (this.other.take) deliver(this.other.take, message);
        else this.other.waiting.push(message);
      },
      set onmessage(take) {
        this.take = take;
        for (const message of this.waiting.splice(0)) deliver(take, message);
      },
    });
    this.port1 = end();
    this.port2 = end();
    this.port1.other = this.port2;
    this.port2.other = this.port1;
  }
}

// `globals`: what every script context has. Returns the page's `iframe` maker, its `chrome`, and
// `load()`, which loads the frames made since and says how many. A loaded frame element has `document` and `window`.
export function fakeFrames(globals) {
  const listeners = new Set(), // the content script's chrome.runtime.onConnect
    page = {}, // the page's window, as its frames see it
    due = [];
  const soon = (value) => ({ then: (f) => soon(f(value)), catch: () => soon(value) });
  const chrome = {
    runtime: {
      getURL: (path) => `${EXTENSION}/${path}`,
      onConnect: {
        addListener: (f) => listeners.add(f),
        removeListener: (f) => listeners.delete(f),
      },
    },
  };
  const load = () => {
    const now = due.splice(0);
    now.forEach((f) => f());
    return now.length;
  };
  const iframe = () => {
    const el = new FakeElement('iframe');
    el.document = new FakeElement();
    el.window = new FakeElement();
    el.document.createElement = (tag) => new FakeElement(tag);
    el.document.body = new FakeElement('body');
    const byId = new Map(); // a sheet's own two elements
    el.document.getElementById = (id) => {
      if (!byId.has(id)) byId.set(id, new FakeElement()).get(id).append(new FakeElement());
      return byId.get(id);
    };
    el.document.documentElement = new FakeElement('html');
    el.contentWindow = {
      postMessage: (data, origin, ports) => {
        if (origin === EXTENSION) el.window.emit('message', { data, ports, source: page });
      },
    };
    due.push(() => {
      const { pathname, hash } = new URL(el.src);
      const ctx = vm.createContext({
        ...globals,
        document: el.document,
        parent: page,
        location: { hash },
        crypto: { randomUUID: () => `token ${hash}` },
        addEventListener: el.window.addEventListener.bind(el.window),
        removeEventListener: el.window.removeEventListener.bind(el.window),
        innerWidth: 440,
        chrome: {
          runtime: { id: 'butter' },
          tabs: {
            getCurrent: () => soon({ id: 1 }),
            connect: (tab, { name }) => {
              const heard = [],
                connection = {
                  name,
                  onMessage: { addListener: (f) => heard.push(f) },
                  onDisconnect: { addListener() {} },
                };
              for (const f of [...listeners]) f(connection);
              return {
                postMessage: (m) => heard.forEach((f) => f(m, connection)),
                onDisconnect: { addListener() {} },
              };
            },
          },
        },
      });
      for (const [filename, source] of PAGES[pathname.slice(1)])
        vm.runInContext(source, ctx, { filename });
    });
    return el;
  };
  return { chrome, iframe, load };
}

// Where the view of the rail whose host in the page is `host` is drawn: the host in its frame, or
// `host` itself when it has none.
export const viewOf = (host) => {
  const frame = host?.shadowRoot?.children.find((el) => el.className === 'frame');
  return frame ? frame.document.body.children[0] : host;
};
// The pointer sheet over that rail, or over its bookmark card (`card`): its element, with `document` and `window`.
export const sheetOf = (host, over = 'rail') =>
  host.shadowRoot.children.find((el) => el.className === `sheet over-${over}`);
// How far that rail sits from the window's right edge, in px: the frame's edge, and the rail's in it.
export const insetOf = (host) => {
  const frame = host.shadowRoot.children.find((el) => el.className === 'frame');
  return parseFloat(frame?.style.right ?? 0) + parseFloat(viewOf(host).style['--r']);
};
