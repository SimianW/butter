// A chat for driving the jump (extension/rail/jump.js) directly: a fake model that records the
// journey status it is told, a fake turn tracker over planted turns, a recording trip and a manual
// clock for frames and timers. The chat: a scroller 900 px tall; question i's turn starts at
// 100 + gap * i and mounts while it is within 2000 px of the scroll position, as ChatGPT's window of
// turns does. `reduced`: the reader prefers reduced motion. test/rail-jump.test.mjs and
// test/rail-jump-slide.test.mjs use it.
import fs from 'node:fs';
import vm from 'node:vm';
import { FakeElement, fakeEvents, fakeObservers } from './rail-dom.mjs';

const read = (f) => fs.readFileSync(new URL(`../../extension/rail/${f}`, import.meta.url), 'utf8');

export function setup({ count = 5, gap = 100, hasPrev = false, reduced = false } = {}) {
  let now = 10_000,
    nextId = 1;
  const frames = new Map(),
    timers = new Map();
  const { ResizeObserver, resize } = fakeObservers();
  const setTimeout = (callback, ms) => {
    const id = nextId++;
    timers.set(id, { callback, at: now + ms });
    return id;
  };
  const ctx = vm.createContext({
    ...fakeEvents(),
    ResizeObserver,
    matchMedia: () => ({ matches: reduced }),
    performance: { now: () => now },
    requestAnimationFrame(callback) {
      const id = nextId++;
      frames.set(id, callback);
      return id;
    },
    setTimeout,
  });
  for (const f of ['../shared/leave-gesture.js', 'readiness.js', 'landing.js', 'jump.js'])
    vm.runInContext(read(f), ctx, { filename: `rail/${f}` });

  // The scroller and its turns.
  const scroller = new FakeElement();
  Object.assign(scroller, {
    scrollTop: 0,
    scrollHeight: 100 + gap * count + 2000,
    clientHeight: 900,
    getBoundingClientRect: () => ({ top: 0 }),
    scrollTo({ top }) {
      this.scrollTop = top;
    },
  });
  // Each turn's question bubble records the flashes it gets, by question id, in `flashes`.
  const flashes = [];
  const turn = (id, top) => {
    const el = new FakeElement('article'),
      bubble = new FakeElement();
    el.setAttribute('data-turn-key', id);
    el.top = top;
    el.getBoundingClientRect = () => ({ top: el.top - scroller.scrollTop });
    el.querySelector = (s) => (s === '[data-user-message-bubble]' ? bubble : null);
    // `above`: what ChatGPT shows over the bubble (a date), px.
    bubble.getBoundingClientRect = () => ({ top: el.top + (el.above ?? 0) - scroller.scrollTop });
    bubble.setAttribute = (name) => name === 'data-butter-flash' && flashes.push(id);
    scroller.append(el);
    return el;
  };
  const els = new Map();
  for (let i = 0; i < count; i++) els.set(`q${i}`, turn(`q${i}`, 100 + gap * i));
  const blocked = new Set(); // ids that never mount
  const mountedEl = (id) => {
    const el = els.get(id);
    return el && !blocked.has(id) && Math.abs(el.top - scroller.scrollTop) < 2000 ? el : null;
  };

  // The model: the questions, earlier history and the bookmark marks; the journey status it is
  // told, in order, in `log`.
  const log = [];
  const st = { flying: false, pinned: false, busy: null, wait: null, active: null };
  const model = {
    items: [...els.keys()].map((id) => ({ id, q: id })),
    hasPrev,
    marksSynced: true,
    placedAt: null, // the question the earlier bookmark is under, once the marks are synced
    get qs() {
      return this.items.filter((x) => x.q != null);
    },
    get flying() {
      return st.flying;
    },
    get pinned() {
      return st.pinned;
    },
    get busy() {
      return st.busy;
    },
    get activeId() {
      return st.active;
    },
    index(id) {
      const i = this.qs.findIndex((x) => x.id === id);
      return i < 0 ? null : i;
    },
    journey(s) {
      log.push(JSON.stringify(s));
      Object.assign(st, s);
    },
    setActive(id) {
      log.push(`active ${id}`);
      const moved = st.active !== id;
      st.active = id;
      return moved;
    },
    synced() {
      return this.marksSynced;
    },
    placed() {
      return this.marksSynced ? this.placedAt : null;
    },
    marks: new Map(),
    mark(id) {
      return this.marks.get(id);
    },
  };

  const turns = {
    get scroller() {
      return scroller;
    },
    el: mountedEl,
    onScreen: () =>
      [...els.keys()].filter((id) => {
        const top = mountedEl(id)?.getBoundingClientRect().top;
        return top >= 0 && top < 900;
      }),
    each(fn) {
      for (const id of els.keys()) if (mountedEl(id)) fn(els.get(id));
    },
    measure(seen) {
      let a = Infinity,
        b = -1;
      model.qs.forEach((x, j) => {
        if (!mountedEl(x.id)) return;
        seen.add(x.id);
        a = Math.min(a, j);
        b = Math.max(b, j);
      });
      return [a, b];
    },
    estimate: (i) => els.get(model.qs[i].id)?.top ?? 0,
    retarget: () => {},
    leaving: () => {},
  };

  // The trip, recording each call and the time it came; it departs and redirects in 140 ms. `shows`:
  // what each was told to show. `asked`: whether a question is drawn, which takes `restMs` to stop.
  const trips = [],
    shows = [];
  const trip = {
    tok: null,
    asked: false,
    restMs: 0,
    met: [], // where the real question stood each time the trip was told, px below the chat's top
    meet(turn) {
      const bubble = turn?.querySelector('[data-user-message-bubble]');
      if (bubble) this.met.push(bubble.getBoundingClientRect().top);
    },
    // `restMs` from the first time it is asked.
    rest() {
      const left = this.restMs && (this.restAt ??= now + this.restMs) - now;
      return left > 0 ? new Promise((r) => setTimeout(r, left)) : Promise.resolve();
    },
    get active() {
      return this.tok != null;
    },
    take(tok) {
      trips.push(['take', tok, now]);
      if (this.tok == null) return false;
      this.tok = tok;
      return true;
    },
    depart(turn, m, tok, what) {
      shows.push(what);
      trips.push(['depart', tok, now, m]);
      this.tok = tok;
      return new Promise((r) => setTimeout(r, 140));
    },
    redirect(m, tok, what) {
      shows.push(what);
      trips.push(['redirect', tok, now, m]);
      this.tok = tok;
      return new Promise((r) => setTimeout(r, 140));
    },
    arrive(lead) {
      trips.push(['arrive', this.tok, now, lead]);
      this.tok = null;
      return Promise.resolve();
    },
    end(tok) {
      trips.push(['end', tok, now]);
      if (tok === undefined || tok === this.tok) this.tok = null;
    },
  };
  let built = true; // the trip once the rail is built
  const views = [];
  const view = {
    kick: () => views.push('kick'),
    busy: () => views.push('busy'),
    wait: (on) => views.push(`wait ${on}`),
    found: (i, keyboard) => views.push(`found ${i} ${keyboard}`),
  };
  const jump = ctx.ButterRailJump(model, turns, () => (built ? trip : null), view);

  // One frame `ms` after the last: due timers, then frames, then every promise continuation.
  const step = async (ms = 16) => {
    now += ms;
    for (const [id, t] of [...timers].sort((a, b) => a[1].at - b[1].at))
      if (t.at <= now) {
        timers.delete(id);
        t.callback();
      }
    const due = [...frames.values()];
    frames.clear();
    for (const callback of due) callback(now);
    await new Promise((r) => setImmediate(r));
  };
  // Steps until `done()` or `ms` have passed.
  const run = async (ms, done = () => false, frame = 16) => {
    for (const end = now + ms; now < end && !done(); ) await step(frame);
  };
  return {
    jump,
    model,
    st,
    log,
    views,
    turns,
    trip,
    trips,
    shows,
    of: (kind) => trips.filter((t) => t[0] === kind),
    scroller,
    els,
    turn,
    flashes,
    blocked,
    resize,
    step,
    run,
    // An earlier trip leaves the paging band and comes back to the top for the next page.
    async paging() {
      await run(2000, () => scroller.scrollTop === 240 + 32);
      await run(2000, () => scroller.scrollTop === 0);
    },
    unbuilt: () => (built = false),
    now: () => now,
    pending: () => frames.size + timers.size,
  };
}
