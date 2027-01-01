// The rail's DOM adapter (extension/rail/rail.js) over a fake DOM: jump cancellation, and wiring
// that needs elements (the dots' fade-out, keyboard focus, the card's grace and Escape). What the
// rail shows is tested through its model (test/rail-model and rail-card .test.mjs); its modules
// through their own interfaces (test/rail-turns, rail-trip, rail-jump and rail-card-dom
// .test.mjs). test/helpers/rail-boot.mjs boots it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FakeElement } from './helpers/rail-dom.mjs';
import { conversation, setup } from './helpers/rail-boot.mjs';
import { insetOf } from './helpers/rail-frames.mjs';

for (const cancel of ['wheel', 'keyboard', 'send', 'new click']) {
  test(`${cancel} invalidates a pending jump before it can settle or pin its old target`, async () => {
    const nav = setup();
    const click = (index) =>
      nav.inPage.select('.rail').emit('click', { detail: 0, target: nav.inPage.ticks()[index] });
    click(2); // close mounted turn: waits for scrollend, then settles and follows
    assert.equal(nav.scroller.scrollTop, nav.turns[2].top - 64);
    if (cancel === 'wheel') nav.scroller.emit('wheel');
    else if (cancel === 'keyboard')
      nav.window.emit('keydown', { key: 'PageDown', target: nav.scroller });
    else if (cancel === 'send')
      nav.send({
        type: 'send',
        conv: conversation,
        parent: 'q4',
        item: { id: 'new', q: 'New question' },
      });
    else click(4);
    nav.turns[2].top = 800;
    nav.scroller.scrollTop = 700; // user's scroll, or the newer jump's position
    nav.scroller.emit('scrollend');
    // Drain the async glide/steady continuations without using wall-clock timers.
    for (let i = 0; i < 80; i++) {
      nav.frame();
      await Promise.resolve();
    }
    const expected = cancel === 'new click' ? nav.turns[4].top - 64 : 700;
    assert.equal(nav.scroller.scrollTop, expected);
    nav.turns[2].top += 200;
    nav.resize(nav.turns[2]); // a stale follow observer must not re-align the cancelled target
    assert.equal(nav.scroller.scrollTop, expected);
    if (cancel === 'new click') {
      nav.turns[4].top += 100;
      nav.resize(nav.turns[4]);
      assert.equal(
        nav.scroller.scrollTop,
        nav.turns[4].top - 64,
        'only the newest jump stays pinned',
      );
    }
  });
}

test("a scroll key aimed at the rail itself doesn't cancel a pending jump", async () => {
  const nav = setup();
  nav.inPage.select('.rail').emit('click', { detail: 0, target: nav.inPage.ticks()[2] });
  assert.equal(nav.scroller.scrollTop, nav.turns[2].top - 64);
  nav.window.emit('keydown', { key: 'ArrowDown', target: nav.pageHost }); // the rail's own arrows
  nav.turns[2].top = 800; // the target moves before the glide ends
  nav.scroller.scrollTop = 700;
  nav.scroller.emit('scrollend');
  for (let i = 0; i < 80; i++) {
    nav.frame();
    await Promise.resolve();
  }
  assert.equal(nav.scroller.scrollTop, 800 - 64, 'the jump goes on and settles on its target');
});

test('a wheel, Escape or too narrow a window during a trip ends it at once: the chat shows, nothing else does', () => {
  for (const stop of [
    (nav) => nav.scroller.emit('wheel'),
    // With the focus on the page, in the composer or on the rail itself.
    (nav) => nav.window.emit('keydown', { key: 'Escape', target: nav.document.body }),
    (nav) => nav.window.emit('keydown', { key: 'Escape', target: nav.pageHost }),
    // The window gets too narrow for the rail, whose host holds the trip's layers.
    (nav) => {
      nav.scroller.getBoundingClientRect = () => ({
        top: 0,
        bottom: 900,
        left: 0,
        right: 520,
        width: 520,
      });
      nav.resize(nav.scroller, 520);
    },
  ]) {
    const nav = setup({ count: 40, nested: true });
    nav.inPage.select('.rail').emit('click', { detail: 0, target: nav.inPage.ticks()[35] }); // far: a trip
    const warp = nav.select('.warp'),
      content = nav.scroller.children[0];
    const json = (x) => JSON.stringify(x.keyframes);
    assert.equal(content.name, 'content');
    assert.ok(nav.ticks()[35].classList.contains('busy'), 'its tick blinks');
    const [fadeOut] = content.animations;
    assert.equal(json(fadeOut), '[{"opacity":1},{"opacity":0}]');
    stop(nav);
    nav.frame(); // the page tells the view at most once per frame
    assert.equal(nav.ticks()[35].classList.contains('busy'), false);
    assert.equal(fadeOut.cancelled, true);
    assert.equal(content.animations.length, 1, 'no fade back: it shows at once');
    assert.equal(warp.style.visibility, 'hidden');
  }
});

// The adapter applies what the model returns: CSS values, names, the three dots, the card's
// looks, the dots' looks, and each wave frame's tick styles.
test('the rail draws the model: host CSS, tick names, the three dots hidden, card and dot looks, wave frames', () => {
  const nav = setup({ count: 4 });
  nav.setMarks({ q1: [true], q2: [false] });
  const st = nav.host.style;
  assert.deepEqual([st['--y'], st['--pitch'], insetOf(nav.pageHost)], ['368px', '14px', 212]);
  const label = nav.ticks()[1].getAttribute('aria-label');
  assert.equal(label, 'Question 1 · Bookmark: Bookmark 0 (answer changed)');
  assert.equal(nav.select('.more').hidden, true);
  assert.deepEqual(
    nav.dots().map((d) => d.stale),
    [true, false],
  ); // q1 all stale: hollow
  nav.point('enter');
  nav.point('move', 5, 368 + 10 + 1.5 * 14); // tick 1's centre
  nav.frame();
  const bar = nav.ticks()[1].firstChild;
  assert.deepEqual([bar.style.transform, bar.style.opacity], ['scale(1.375, 1.140)', '0.540']);
  const looks = () => {
    const page = nav.inPage.select('.card'),
      seen = nav.host.shadowRoot.querySelector('.card');
    return [page.inert, page.classList.contains('qb'), seen === page || seen.style.visibility];
  };
  const framed = nav.host !== nav.pageHost;
  assert.deepEqual(looks(), [false, true, framed ? 'hidden' : true], 'its rows are the page’s');
  nav.point('move', 5, 368 + 10 + 0.5 * 14); // tick 0: no bookmarks
  assert.deepEqual(looks(), [true, false, framed ? '' : true], 'a plain card is the frame’s');
});

// The card's place is kept on `.cardpos`: custom properties inherit, so one written on the host
// makes Chrome restyle every tick and bar.
test("moving the pointer between ticks, or refilling the card, leaves the host's style alone", () => {
  const nav = setup({ count: 4, hasPrev: true });
  nav.setMarks({ '-1': [false], q1: [false, false] });
  const { style } = nav.pageHost,
    top = parseFloat(nav.host.style['--y']) + 10,
    first = top + 16, // the three dots' row is above the first tick
    place = () => nav.select('.cardpos').style['--cy'];
  const writes = [],
    set = style.setProperty;
  style.setProperty = function (name, value) {
    writes.push(name);
    set.call(this, name, value);
  };
  const before = { ...style };
  const move = (clientY) => {
    nav.point('move', 5, clientY);
    nav.flush();
  };
  nav.point('enter');
  move(top + 2);
  assert.equal(nav.select('.meta').textContent, 'Bookmark · earlier question');
  const places = [];
  for (const i of [0, 2, 3]) {
    move(first + (i + 0.5) * 14);
    assert.equal(nav.select('.text').textContent, `Question ${i}`);
    places.push(place());
  }
  move(first + 1.5 * 14);
  nav.setMarks({ q1: [false] }); // the open bookmark card is refilled
  assert.equal(nav.select('.bmc').querySelectorAll('.go').length, 1);
  assert.deepEqual(writes, []);
  assert.deepEqual({ ...style }, before);
  assert.deepEqual(
    places,
    [0, 2, 3].map((i) => `${first + (i + 0.5) * 14}px`),
    'the card follows the ticks',
  );
});

// Adapter wiring: the model's dots drawn, the fade-out's timer, the host hidden with the rail off.
test("a question's last bookmark deleted: its dot fades out over 160 ms; with the rail off, none", () => {
  const nav = setup({ count: 4 });
  nav.setMarks({ q1: [false] });
  nav.flush();
  assert.deepEqual(nav.dots(), [
    { q: 1, right: 16, center: 10 + 1.5 * 14, d: 4, hidden: 'true', stale: false, faint: false },
  ]);
  nav.setMarks({});
  nav.frame();
  const [gone] = nav.select('.marks').children;
  assert.ok(gone.classList.contains('gone'), 'fading');
  nav.advanceClock(160);
  nav.runTimers();
  assert.equal(nav.dots().length, 0);
  // The rail off (Butter paused turns it off too): the page script sends no bookmarks, and the
  // rail's host is hidden.
  nav.setMarks({ q2: [false] });
  nav.document.documentElement.setAttribute('data-butter-off', 'rail');
  nav.document.emit('butter-settings');
  nav.setMarks({});
  nav.advanceClock(160);
  nav.runTimers();
  nav.flush();
  assert.equal(nav.dots().length, 0);
  assert.equal(nav.pageHost.style.display, 'none');
});

test('keyboard: ArrowLeft on the three dots enters their card; ArrowRight and Escape return; ArrowDown goes to the first tick', () => {
  const nav = setup({ count: 3, hasPrev: true });
  nav.setMarks({ '-1': [false, false], q0: [false] });
  const { select } = nav.inPage;
  const more = select('.more'),
    ticks = nav.inPage.ticks(),
    key = (el, k, target) => el.emit('keydown', { key: k, target, preventDefault() {} });
  key(select('.rail'), 'ArrowDown', more);
  assert.equal(FakeElement.focused, ticks[0], 'no stop between the three dots and the first tick');
  key(select('.rail'), 'ArrowUp', ticks[0]);
  assert.equal(FakeElement.focused, more);
  key(select('.rail'), 'ArrowLeft', more);
  const card = select('.card');
  assert.equal(card, nav.select('.card'), 'the one the reader sees');
  assert.ok(card.classList.contains('show'));
  assert.equal(card.getAttribute('aria-label'), 'Earlier questions · 2 bookmarks');
  const go = select('.bmc').querySelectorAll('.go');
  assert.equal(FakeElement.focused, go[0], 'the first row');
  key(card, 'ArrowDown', go[0]);
  assert.equal(FakeElement.focused, go[1]);
  key(card, 'ArrowRight', go[1]);
  assert.equal(FakeElement.focused, more);
  key(select('.rail'), 'ArrowLeft', more);
  key(card, 'Escape', select('.bmc').querySelectorAll('.go')[0]);
  assert.equal(FakeElement.focused, more);
});

test("a left bookmark card goes after 200 ms unless the pointer comes back; Escape puts the dots' away", () => {
  const nav = setup({ count: 3, hasPrev: true });
  nav.setMarks({ '-1': [false], q1: [false] });
  const rail = nav.select('.rail'),
    shows = () => nav.select('.card').classList.contains('show'),
    onto = (y) => nav.point('move', 5, y),
    wait = (ms) => (nav.advanceClock(ms), nav.runTimers());
  nav.point('enter');
  onto(361 + 10 + 16 + 1.5 * 14); // tick 1
  nav.frame(); // the page has seen where the card is
  nav.point('leave');
  wait(150);
  nav.point('enter');
  wait(100);
  assert.ok(shows(), 'the pointer came back');
  nav.point('leave');
  wait(200);
  assert.deepEqual([shows(), rail.classList.contains('hot')], [false, false]);
  nav.point('enter');
  onto(361 + 10 + 8); // the three dots
  nav.frame();
  assert.ok(shows());
  nav.window.emit('keydown', { key: 'Escape' }, 'capture');
  assert.equal(shows(), false);
});

test("the last earlier page hides the three dots: their hint card goes; a tick's card stays", () => {
  for (const [stop, stays] of [
    [(nav) => nav.inPage.select('.more'), false], // the plain hint, no bookmarks
    [(nav) => nav.inPage.ticks()[1], true],
  ]) {
    const nav = setup({ count: 3, hasPrev: true });
    const shows = () => nav.select('.card').classList.contains('show');
    nav.inPage.select('.rail').emit('focusin', { target: stop(nav) });
    assert.ok(shows());
    nav.send({ type: 'page', conv: conversation, before: 'q0', hasPrev: false, items: [] });
    nav.frame();
    assert.deepEqual([nav.select('.more').hidden, shows()], [true, stays]);
  }
});

// The jump (rail/jump.js) through the rail: the turn tracker's mounts reach its pin, and card rows
// start bookmark and earlier jumps whose busy dots the rail draws.
test('a remounted target stays pinned: the turn tracker hands new turns to the jump', async () => {
  const nav = setup();
  nav.inPage.select('.rail').emit('click', { detail: 0, target: nav.inPage.ticks()[2] });
  nav.scroller.emit('scrollend');
  for (let i = 0; i < 80; i++) {
    nav.frame();
    await Promise.resolve();
  }
  const el = new FakeElement('article');
  el.setAttribute('data-turn-key', 'q2');
  el.top = 500;
  el.getBoundingClientRect = () => ({ top: el.top - nav.scroller.scrollTop });
  nav.turns[2].remove();
  nav.scroller.append(el);
  nav.mount(el);
  nav.resize(el);
  assert.equal(nav.scroller.scrollTop, 500 - 64);
});

// The rail's side of the card: a leftward move keeps it within its height (`spans`), and the page's
// Escape before the rail exists.
test("heading left to a bookmark card: within the card's height it stays; outside, the tick's card shows", () => {
  const nav = setup({ count: 4 });
  nav.setMarks({ q1: [false] });
  const y = (j) => 368 + 10 + (j + 0.5) * 14, // tick j's centre
    text = () => nav.select('.text').textContent;
  nav.inPage.select('.card').getBoundingClientRect = () => ({ top: y(1) - 20, bottom: y(2) + 1 });
  nav.point('enter');
  nav.point('move', 30, y(1));
  nav.frame(); // the page has made room for the card's clicks
  assert.equal(text(), 'Question 1');
  nav.point('move', 20, y(2)); // left, within the card's span
  assert.equal(text(), 'Question 1', 'the bookmark card stays');
  nav.point('move', 10, y(3)); // left, below it
  assert.equal(text(), 'Question 3');
});

test("the page's Escape before the rail is built does nothing", () => {
  const nav = setup({ count: 1, width: 559 });
  assert.equal(nav.host, undefined, 'a chat narrower than 560 px: no rail');
  assert.doesNotThrow(() => nav.window.emit('keydown', { key: 'Escape' }, 'capture'));
});

test('one question: a rail once it holds a bookmark, one tick and its dot; the arrows keep focus on it; its card lists the bookmark; a click jumps', () => {
  const nav = setup({ count: 1, hasPrev: true });
  nav.send({ type: 'page', conv: conversation, before: 'q0', hasPrev: false, items: [] });
  nav.flush();
  assert.equal(nav.pageHost.getAttribute('data-on'), null, 'nowhere else to go');
  nav.setMarks({ q0: [false] });
  nav.flush();
  assert.equal(nav.host.getAttribute('data-on'), '', 'the rail shows');
  assert.equal(nav.ticks().length, 1);
  assert.equal(nav.select('.more').hidden, true);
  assert.equal(nav.host.style['--y'], '389px');
  assert.deepEqual(
    nav.dots().map(({ q, center, d }) => [q, center, d]),
    [[0, 17, 4]],
  );
  const { select, ticks } = nav.inPage;
  const rail = select('.rail'),
    [tick] = ticks(),
    key = (el, k, target) => el.emit('keydown', { key: k, target, preventDefault() {} });
  tick.focus();
  rail.emit('focusin', { target: tick });
  nav.frame(); // the page has made room for the card's clicks
  assert.equal(nav.select('.meta').textContent, '1 / 1');
  for (const k of ['ArrowDown', 'ArrowUp']) {
    assert.doesNotThrow(() => key(rail, k, tick));
    assert.equal(FakeElement.focused, tick, `${k} stays on the only tick`);
  }
  key(rail, 'ArrowLeft', tick);
  const card = select('.card');
  nav.frame();
  assert.ok(nav.select('.card').classList.contains('show'));
  assert.equal(card.getAttribute('aria-label'), 'Bookmark · question 1 of 1');
  const [go] = select('.bmc').querySelectorAll('.go');
  assert.equal(FakeElement.focused, go, 'its one row');
  key(card, 'ArrowRight', go);
  assert.equal(FakeElement.focused, tick);
  rail.emit('click', { detail: 0, target: tick });
  assert.equal(nav.scroller.scrollTop, nav.turns[0].top - 64, 'the jump to the question');
  nav.setMarks({});
  nav.flush();
  assert.equal(nav.pageHost.getAttribute('data-on'), null, 'gone with its last bookmark');
});

test("card rows jump: a tick's bookmark lands on it; the dots' bookmark blinks the dots until stopped", () => {
  const nav = setup({ count: 5, hasPrev: true });
  nav.setMarks({ '-1': [false], q3: [false, false] });
  const { select, ticks } = nav.inPage;
  const rail = select('.rail'),
    more = select('.more'),
    key = (el, k, target) => el.emit('keydown', { key: k, target, preventDefault() {} }),
    row = (k = 0) => select('.bmc').querySelectorAll('.go')[k];
  key(rail, 'ArrowLeft', ticks()[3]);
  row(1).emit('click', { detail: 0 });
  assert.equal(nav.scroller.scrollTop, 400 - 64 + 40, "a glide onto the second's text, 40 px in");
  assert.equal(FakeElement.focused, ticks()[3]);
  key(rail, 'ArrowLeft', more);
  row().emit('click', { detail: 0 });
  nav.frame();
  assert.ok(nav.select('.more').classList.contains('busy'), 'the dots blink while pages load');
  assert.equal(nav.select('.bmc').querySelectorAll('.wspin').length, 1, 'its row spins');
  nav.scroller.emit('wheel');
  nav.frame();
  assert.equal(nav.select('.more').classList.contains('busy'), false);
  assert.equal(nav.select('.bmc').querySelectorAll('.wspin').length, 0);
});

// An earlier trip from the dots' card finds its bookmark under a question that just loaded: the
// card goes away, held until the pointer comes back (a pointer trip), or focus moves to the
// bookmark's tick (a keyboard trip). A card the pointer moved to meanwhile stays, not held.
for (const mode of ['pointer', 'keyboard', 'moved']) {
  const keyboard = mode === 'keyboard';
  test(`an earlier ${keyboard ? 'keyboard' : 'pointer'} trip that finds its bookmark ${mode === 'moved' ? "leaves another tick's card shown" : `puts the dots' card away${keyboard ? ' and focuses its tick' : ', held'}`}`, async () => {
    const nav = setup({ count: 3, hasPrev: true });
    nav.setMarks({ '-1': [false, false] }, nav.rev());
    // The reader's events are the page's; what there is to see is the frame's.
    const card = nav.select('.card'),
      focus = (i) => nav.inPage.select('.rail').emit('focusin', { target: nav.inPage.ticks()[i] }),
      onto = (y) => nav.point('move', 5, y);
    if (keyboard)
      nav.inPage.select('.rail').emit('keydown', {
        ...{ key: 'ArrowLeft', target: nav.inPage.select('.more') },
        preventDefault() {},
      });
    else {
      nav.point('enter');
      onto(parseFloat(nav.host.style['--y']) + 10 + 8); // the three dots
      nav.frame();
      nav.point('leave');
      nav.inPage.select('.card').emit('pointerenter');
    }
    nav.inPage
      .select('.bmc')
      .querySelectorAll('.go')[0]
      .emit('click', { detail: keyboard ? 0 : 1 });
    const until = async (done) => {
      for (let i = 0; i < 300 && !done(); i++) {
        nav.frame();
        nav.runTimers();
        await new Promise((r) => setImmediate(r));
      }
      assert.ok(done());
    };
    await until(() => nav.scroller.scrollTop === 240 + 32); // leaves the paging band
    await until(() => nav.scroller.scrollTop === 0); // and asks for the page
    nav.send({
      type: 'page',
      conv: conversation,
      before: 'q0',
      hasPrev: true, // the other bookmark stays on the dots
      items: [{ id: 'p0', q: 'Earlier' }],
    });
    const el = new FakeElement('article');
    el.setAttribute('data-turn-key', 'p0');
    el.top = 0;
    el.getBoundingClientRect = () => ({ top: el.top - nav.scroller.scrollTop });
    nav.scroller.prepend(el);
    nav.mount(el);
    await until(() => nav.ticks().length === 4); // rendered: the marks can follow its revision
    assert.ok(card.classList.contains('show'), "the dots' card stays while pages load");
    if (mode === 'moved') {
      nav.point('enter');
      onto(parseFloat(nav.host.style['--y']) + 10 + 16 + 1.5 * 14); // another tick's card
    }
    nav.setMarks(
      { '-1': [{ key: '-1-1', stale: false }], p0: [{ key: '-1-0', stale: false }] },
      nav.rev(),
    );
    if (mode === 'moved') {
      await until(() => !nav.select('.more').classList.contains('busy')); // found: the wait ended
      assert.ok(card.classList.contains('show'), "tick 1's card stays");
      focus(2);
      assert.equal(nav.select('.text').textContent, 'Question 1', 'not held: the next card shows');
      return;
    }
    await until(() => !card.classList.contains('show'));
    if (keyboard) assert.equal(FakeElement.focused, nav.inPage.ticks()[0]);
    focus(1); // held: no card until the pointer comes back
    assert.equal(card.classList.contains('show'), keyboard);
  });
}

// 2026-11-18 seek landing, bug B: ChatGPT's settings switch the theme without a reload. The
// attribute that matters is data-theme (the rail observes it); its class stays "chatgpt-theme",
// and data-appearance-preset, which also changes, is not observed.
test("the rail follows a switch of ChatGPT's theme without a reload", () => {
  const nav = setup();
  assert.equal(nav.host.hasAttribute('data-dark'), false);
  nav.theme({ 'data-theme': 'dark' }, 'dark');
  assert.equal(nav.host.hasAttribute('data-dark'), true, 'dark after the switch to dark');
  nav.frame();
  nav.theme({ 'data-theme': 'light' }, 'light');
  assert.equal(nav.host.hasAttribute('data-dark'), false, 'light after the switch back');
});

// #201: the observer on <html> ran getComputedStyle, which forces a full-document style recalc
// while a long chat unloads. The theme is read from <html>'s attributes alone.
test("the rail reads the theme without <html>'s computed style, and does not watch `style`", () => {
  const nav = setup();
  nav.theme({ 'data-theme': 'dark' }, 'light');
  assert.equal(
    nav.host.hasAttribute('data-dark'),
    true,
    'data-theme decides, not the computed scheme',
  );
  nav.frame();
  nav.theme({ 'data-theme': 'light' }, 'dark');
  assert.equal(nav.host.hasAttribute('data-dark'), false);
  assert.equal(nav.rootStyleReads(), 0, 'no computed style of <html> was read');
  nav.theme({ style: 'color-scheme: dark' }, 'dark');
  assert.equal(nav.host.hasAttribute('data-dark'), false, 'an inline style change is not observed');
});
