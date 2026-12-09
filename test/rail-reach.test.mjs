// Reach (extension/rail/reach.js) driven directly over the fake DOM in test/helpers/rail-dom.mjs:
// a chat of `total` questions whose turn i sits `gap` px below turn i - 1, of which the newest are
// loaded; a virtualizer that mounts the loaded turns within 1500 px of the scroll position when the
// page renders (`render()`); ChatGPT's paging, which asks for the previous page each time the chat
// enters the paging band from below (`requests`) and prepends it when it arrives (`deliver()`: the
// fetch hook reports at once, React commits at the next render); a fake model (the questions and
// earlier history) and a fake turn tracker (its scroller and its estimates, which `off` can put
// wrong until a retarget); a manual clock. The last two tests run Reach through the whole rail
// (test/helpers/rail-boot.mjs): a jump it cancels, and the rail switched off or not showing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { FakeElement, fakeEvents } from './helpers/rail-dom.mjs';
import { setup as boot } from './helpers/rail-boot.mjs';

const read = (f) => fs.readFileSync(new URL(`../extension/${f}`, import.meta.url), 'utf8');
const PAGE_AT = 240; // ChatGPT's paging band: within ~230 px of the top

function setup({ total = 10, loaded = 0, gap = 1000, at = 'bottom', tracked = true } = {}) {
  let now = 10_000,
    first = loaded, // index of the oldest loaded question
    top = 0;
  const document = new FakeElement();
  const ctx = vm.createContext({
    ...fakeEvents(),
    document,
    performance: { now: () => now },
  });
  for (const f of ['shared/leave-gesture.js', 'rail/reach.js'])
    vm.runInContext(read(f), ctx, { filename: f });

  const writes = []; // every scrollTop the page was given, in order
  let requests = 0;
  const scroller = new FakeElement('main');
  Object.assign(scroller, {
    className: 'thread-scroll-container',
    clientHeight: 900,
    offsetWidth: 1000,
    getBoundingClientRect: () => ({ top: 0, right: 1000, height: 900 }),
  });
  Object.defineProperty(scroller, 'scrollHeight', {
    get: () => 100 + gap * (total - first) + 900,
  });
  const clamp = (v) => Math.max(0, Math.min(scroller.scrollHeight - 900, v));
  Object.defineProperty(scroller, 'scrollTop', {
    get: () => top,
    set(v) {
      const from = top;
      top = clamp(v);
      writes.push(top);
      if (model.hasPrev && from >= PAGE_AT && top < PAGE_AT) requests++;
    },
  });
  document.append(scroller);

  const topOf = (i) => 100 + gap * (i - first);
  const els = Array.from({ length: total }, (_, i) => {
    const el = new FakeElement('article');
    el.setAttribute('data-turn-key', `q${i}`);
    el.isConnected = false;
    return el;
  });
  const blocked = new Set(); // ids that never mount
  let arrived = 0; // questions of an arrived page React has not committed yet
  // The virtualizer renders the window of turns around the scroll position, after committing an
  // arrived page: it goes in above, and ChatGPT keeps the view where it was, so the chat's scroll
  // position grows by its height.
  const render = () => {
    first -= arrived;
    top += arrived * gap;
    arrived = 0;
    els.forEach((el, i) => {
      const inWindow = i >= first && !blocked.has(`q${i}`) && Math.abs(topOf(i) - top) < 1500;
      if (inWindow && !el.isConnected) {
        el.isConnected = true;
        scroller.append(el);
      } else if (!inWindow && el.isConnected) {
        el.remove();
        el.isConnected = false;
      }
    });
  };

  const question = (i) => ({ id: `q${i}`, q: `Question ${i}` });
  const model = {
    conv: 'conv-a', // the conversation open, as the rail's sync() sets it
    items: Array.from({ length: total - first }, (_, k) => question(first + k)),
    hasPrev: first > 0,
    get qs() {
      return this.items.filter((x) => x.q != null);
    },
    index(id) {
      const i = this.qs.findIndex((x) => x.id === id);
      return i < 0 ? null : i;
    },
  };
  const off = new Map(); // question id -> how far off the tracker's estimate is, until a retarget
  const turns = {
    get scroller() {
      return tracked ? scroller : null;
    },
    measure: () => [Infinity, -1],
    estimate: (i) => topOf(Number(model.qs[i].id.slice(1))) + (off.get(model.qs[i].id) ?? 0),
    retarget(i) {
      off.delete(model.qs[i].id);
      return [Infinity, -1];
    },
  };
  let cancels = 0,
    syncs = 0;
  const reach = ctx.ButterRailReach(model, turns, {
    cancel: () => cancels++,
    sync: () => syncs++,
  });

  top = at === 'bottom' ? clamp(Infinity) : at;
  render();
  return {
    reach,
    model,
    scroller,
    document,
    els,
    blocked,
    off,
    writes,
    render,
    topOf,
    requests: () => requests,
    cancels: () => cancels,
    syncs: () => syncs,
    advance: (ms) => (now += ms),
    // A page of `n` earlier questions arrives: the model has it at once, the page at the next render.
    deliver(n = 2) {
      const from = first - arrived - n;
      arrived += n;
      model.items = Array.from({ length: total - from }, (_, k) => question(from + k));
      model.hasPrev = from > 0;
    },
  };
}

test('a mounted turn: the step returns it and moves nothing', () => {
  const chat = setup();
  const r = chat.reach('q9');
  assert.equal(chat.cancels(), 1, 'a jump in progress is cancelled');
  assert.equal(r.step(), chat.els[9]);
  assert.equal(r.step(), chat.els[9]);
  assert.deepEqual(chat.writes, []);
  assert.equal(r.progress, 1, 'the target mounting is progress, once');
  assert.ok(chat.syncs() >= 2, 'each step checks which conversation is open first');
});

test("a known question not mounted: the step scrolls to the tracker's estimate, then returns its turn", () => {
  const chat = setup();
  const r = chat.reach('q2');
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, chat.topOf(2) - 64, "at the estimate's landing spot");
  assert.equal(r.progress, 0);
  assert.equal(r.step(), 'pending', 'ChatGPT has not rendered it yet');
  assert.equal(chat.writes.length, 2, 'the leave gesture step and the one write');
  chat.render();
  assert.equal(r.step(), chat.els[2]);
  assert.equal(r.progress, 1);
});

test('a miss at the estimate: after a moment the step retargets and scrolls again', () => {
  const chat = setup();
  chat.off.set('q2', 3000); // the records put q2 3000 px too low
  const r = chat.reach('q2');
  assert.equal(r.step(), 'pending');
  const missed = chat.scroller.scrollTop;
  assert.equal(missed, chat.topOf(2) + 3000 - 64);
  chat.render();
  chat.advance(400);
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, missed, 'not yet: ChatGPT gets 500 ms to mount it');
  chat.advance(100);
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, chat.topOf(2) - 64, 'moved toward the re-measured spot');
  chat.render();
  assert.equal(r.step(), chat.els[2]);
});

test('an unknown question with earlier history: one page at a time, each committed before the next', () => {
  const chat = setup({ total: 20, loaded: 10, gap: 500 });
  const r = chat.reach('q3');
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, PAGE_AT + 32, 'out of the paging band first');
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, PAGE_AT + 32, 'and stays out a moment');
  chat.advance(50);
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, 0, 'then into it at the top');
  assert.equal(chat.requests(), 1);
  for (let k = 0; k < 20; k++) {
    chat.advance(100);
    assert.equal(r.step(), 'pending');
  }
  assert.equal(chat.requests(), 1, 'no second page while the first has not arrived');
  assert.equal(chat.scroller.scrollTop, 0);
  chat.deliver(2); // the fetch hook reports; React has not committed the page
  for (let k = 0; k < 5; k++) {
    chat.advance(100);
    assert.equal(r.step(), 'pending');
  }
  assert.equal(r.progress, 1, 'a page arrived');
  assert.equal(chat.requests(), 1, 'nor before it has committed');
  assert.equal(chat.scroller.scrollTop, 0, 'held at the top while it commits');
  chat.render();
  // The rest, until the target is known and mounts: every page waits for the last.
  let result;
  for (let k = 0; k < 200 && typeof result !== 'object'; k++) {
    chat.advance(50);
    const pending = chat.requests();
    result = r.step();
    if (chat.requests() > pending) {
      chat.advance(100);
      r.step();
      assert.equal(chat.requests(), pending + 1);
      chat.deliver(2);
      chat.render();
    }
    if (typeof result !== 'object') chat.render();
  }
  assert.equal(result, chat.els[3]);
  assert.equal(chat.requests(), 4, 'q10 back to q2: four pages of two');
  assert.equal(r.progress, 5, 'four pages and the mount');
});

test('a reach paging one conversation, after a switch to another: missing, and nothing scrolled', () => {
  const chat = setup({ total: 20, loaded: 10 });
  const r = chat.reach('q3');
  assert.equal(r.step(), 'pending');
  assert.equal(chat.scroller.scrollTop, PAGE_AT + 32, 'a page in flight: out of the band');
  chat.model.conv = 'conv-b'; // the user opens another chat; its scroller is the visible one now
  const writes = chat.writes.length;
  chat.advance(50); // when the page would go back into the band at the top
  assert.equal(r.step(), 'missing');
  assert.equal(chat.scroller.scrollTop, PAGE_AT + 32, "the other chat's scroller is left alone");
  assert.equal(chat.writes.length, writes);
  assert.equal(chat.requests(), 0, "the other chat's history isn't asked for");
  chat.model.conv = 'conv-a';
  chat.advance(100);
  assert.equal(r.step(), 'missing', 'and stays missing');
  assert.equal(chat.writes.length, writes);
});

test("a page that doesn't come: after 10 s the step leaves and re-enters the paging band", () => {
  const chat = setup({ total: 20, loaded: 10 });
  const r = chat.reach('q3');
  r.step();
  chat.advance(50);
  r.step();
  assert.equal(chat.requests(), 1);
  chat.advance(9_900);
  r.step();
  assert.equal(chat.requests(), 1);
  chat.advance(100);
  r.step();
  assert.equal(chat.scroller.scrollTop, 0, 'given up on');
  r.step();
  assert.equal(chat.scroller.scrollTop, PAGE_AT + 32, 'out of the band');
  chat.advance(50);
  r.step();
  assert.equal(chat.requests(), 2, 'asked again');
  assert.equal(r.progress, 0);
});

test('an unknown question and no earlier history: missing; an empty last page too', () => {
  const chat = setup();
  assert.equal(chat.reach('gone').step(), 'missing');
  assert.deepEqual(chat.writes, []);

  const last = setup({ total: 4, loaded: 2 });
  const r = last.reach('gone');
  r.step();
  last.advance(50);
  r.step();
  last.model.hasPrev = false; // the page came back empty
  let result;
  for (let k = 0; k < 10 && result !== 'missing'; k++) {
    last.advance(100);
    last.render();
    result = r.step();
  }
  assert.equal(result, 'missing', 'all history loaded and it is not there');
  assert.equal(last.requests(), 1);

  const empty = setup();
  empty.model.items = [];
  assert.equal(empty.reach('q1').step(), 'pending', "the conversation isn't known yet");
});

test("a scroller the tracker hasn't seen (a hidden tab): the turn is read from the visible one", () => {
  const chat = setup({ tracked: false });
  const copy = new FakeElement('main'),
    stale = new FakeElement('article');
  Object.assign(copy, { className: 'thread-scroll-container', offsetWidth: 0 });
  stale.setAttribute('data-turn-key', 'q9');
  copy.append(stale);
  chat.document.prepend(copy); // a hidden copy of the chat, kept in the tab
  assert.equal(chat.reach('q9').step(), chat.els[9]);
});

test("the tracker's scroller hidden before it attaches the visible one: never the hidden copy's turn", () => {
  const nav = boot();
  nav.scroller.offsetWidth = 0; // the tracked chat became a hidden copy; its observer hasn't run
  const visible = new FakeElement('main'),
    shown = new FakeElement('article');
  Object.assign(visible, { className: 'thread-scroll-container', offsetWidth: 1000, scrollTop: 0 });
  shown.setAttribute('data-turn-key', 'q2');
  visible.append(shown);
  nav.document.append(visible);
  assert.equal(nav.reach('q2').step(), shown, "the visible copy's turn");
  // Known but not mounted in the visible scroller: the tracker's estimate is measured in the hidden
  // one, so the step waits rather than scrolling to it.
  const at = nav.scroller.scrollTop;
  assert.equal(nav.reach('q3').step(), 'pending');
  assert.equal(visible.scrollTop, 0, 'the visible scroller stays');
  assert.equal(nav.scroller.scrollTop, at, 'and so does the hidden one');
});

test('starting a reach cancels a jump in progress, and the reach is quiet', () => {
  const nav = boot({ count: 40, nested: true });
  nav.select('.rail').emit('click', { detail: 0, target: nav.ticks()[35] }); // far: a trip
  const warp = nav.select('.warp');
  assert.ok(nav.ticks()[35].classList.contains('busy'));
  const r = nav.reach('q2');
  assert.equal(nav.ticks()[35].classList.contains('busy'), false, 'the jump stopped');
  assert.equal(
    JSON.stringify(warp.animations.at(-1).keyframes),
    '[{"opacity":1},{"opacity":0}]',
    'the trip ends: its placeholder fades out',
  );
  const at = nav.scroller.scrollTop;
  assert.equal(r.step(), nav.turns[2]);
  for (let i = 0; i < 80; i++) nav.frame();
  assert.equal(nav.scroller.scrollTop, at, 'neither the jump nor the reach moves the chat');
  assert.equal(nav.ticks().filter((t) => t.classList.contains('busy')).length, 0, 'no busy tick');
});

for (const how of ['switched off', 'in a narrow window']) {
  test(`with the rail ${how}, the model and the turn tracker still serve a reach`, () => {
    const nav = boot({ hasPrev: false, width: how === 'switched off' ? 1000 : 400 });
    if (how === 'switched off') {
      nav.document.documentElement.setAttribute('data-butter-off', 'rail');
      nav.document.emit('butter-settings');
    }
    assert.equal(nav.reach('q2').step(), nav.turns[2], 'mounted');
    nav.turns[3].remove();
    nav.turns[3].isConnected = false;
    assert.equal(nav.reach('q3').step(), 'pending');
    // The tracker measures the mounted turns and puts q3 between q2 (300 px) and q4 (500 px).
    assert.equal(nav.scroller.scrollTop, 400 - 64, "scrolled to the tracker's estimate");
    assert.equal(nav.reach('gone').step(), 'missing');
  });
}
