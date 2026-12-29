// The keyboard after a press on the rail, with the real extension in Chromium
// (test/helpers/rail-frame-page.mjs): as in a page without frames, a click focuses the tick, so the next
// key is the rail's and never the composer's, also while the page or the frames' process is blocked; a
// letter goes on to the composer through the page's own type-to-focus. The focus is the page's own
// (extension/rail/keys.js), and it decides who has the pointer (extension/rail/owner.js;
// test/rail-frame-stall-chromium.test.mjs). The tables of keys hold for a build
// without frames too: EXTENSION=<dir>.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { railEval } from '../lab/harness/driver/rail.mjs';
import { launchRail, mark, pause, sideChat, skip } from './helpers/rail-frame-page.mjs';

/* global window, parent, document, getComputedStyle, getSelection, navigator -- run in the page */

const deferred = [];
let rail;
before(async () => {
  if (!skip) rail = await launchRail((f) => deferred.push(f));
});
after(async () => {
  for (const f of deferred.reverse()) await f();
});

const Q = (n) => new RegExp(`^Fixture question ${n} `);
async function open(options) {
  const t = await rail.open(options);
  const ticks = (await t.rail()).ticks;
  const click = async (i, ms = 200) => {
    await t.page.mouse.click(ticks[i].x, ticks[i].y);
    await pause(ms);
  };
  const press = async (key, ms = 120) => {
    await t.page.keyboard.press(key);
    await pause(ms);
  };
  return { ...t, ticks, click, press, label: async () => (await t.focused())?.label ?? null };
}
async function draft(t, text = 'draft') {
  await t.page.click('#composer');
  await t.page.keyboard.type(text);
}

test(
  'Enter right after a click, and with the page blocked, jumps again and does not send the draft',
  { skip },
  async () => {
    for (let k = 0; k < 3; k++) {
      const t = await open();
      await draft(t);
      // The pointer is there first: DevTools does not tell the page of its coming, as real input does.
      await t.page.mouse.move(t.ticks[4].x, t.ticks[4].y);
      await pause(100);
      await t.click(4, k * 5);
      await t.press('Enter', 300);
      assert.deepEqual(
        [(await t.state()).sent, (await t.state()).typed],
        [0, 'draft'],
        `${k * 5} ms after`,
      );
      await t.page.click('#composer');
      const { x, y } = t.ticks[7];
      await t.page.mouse.move(x, y);
      await pause(150);
      const blocked = t.freeze(1400);
      await pause(150);
      t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
      t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
      await pause(400);
      const key = t.page.keyboard.press('Enter');
      await blocked;
      await key;
      await pause(1800);
      assert.deepEqual(
        [(await t.state()).sent, (await t.state()).typed],
        [0, 'draft'],
        `blocked, ${k}`,
      );
      assert.ok(Math.abs((await t.questionTop(7)) - 64) <= 3, 'and the click jumped');
    }
  },
);

test(
  'a click takes the focus to its tick, without the keyboard’s ring; the rail’s keys go on from there',
  { skip },
  async () => {
    const t = await open();
    const ring = () =>
      railEval(t.page, () => {
        const root = document.querySelector('chatgpt-butter-nav').shadowRoot,
          at = root.querySelector('.ring') ?? root.activeElement ?? root.querySelector('.tick');
        return getComputedStyle(at).outlineStyle;
      });
    await draft(t);
    await t.click(3);
    assert.match(await t.label(), Q(4));
    assert.equal(await ring(), 'none');
    await t.press('ArrowDown');
    assert.match(await t.label(), Q(5));
    assert.equal(await ring(), 'solid');
    await t.click(8, 1800);
    assert.match(await t.label(), Q(9), 'the last clicked tick, not the one the arrows left');
    assert.equal(await ring(), 'none');
    await t.press('Enter', 1500);
    assert.ok(Math.abs((await t.questionTop(8)) - 64) <= 3, 'Enter stays on question 9');
    assert.equal((await t.state()).sent, 0);
  },
);

test('Tab after a click on the first or last tick leaves the rail', { skip }, async () => {
  const t = await open();
  await t.page.evaluate(() =>
    document.body.append(Object.assign(document.createElement('button'), { id: 'next' })),
  );
  await t.click(11);
  await t.press('Tab');
  assert.equal((await t.state()).active, 'next');
  await t.click(0);
  await t.press('Shift+Tab');
  assert.equal((await t.state()).active, 'composer');
  await t.click(5);
  await t.press('Tab');
  assert.match(await t.label(), Q(7));
});

test(
  'typing on a focused tick goes to the composer whole: spaces and Backspace too',
  { skip },
  async () => {
    const t = await open();
    await t.click(4, 1500);
    const top = await t.questionTop(4);
    await t.page.keyboard.type('a b c');
    await pause(300);
    assert.deepEqual([(await t.state()).typed, (await t.state()).active], ['a b c', 'composer']);
    // The same while the page is blocked, where nothing can move the focus until it is free.
    await t.press('Enter');
    assert.equal((await t.state()).sent, 1, 'the composer has the keyboard');
    await t.click(4, 1500);
    await t.press('ArrowDown');
    const blocked = t.freeze(1400);
    await pause(200);
    const typing = (async () => {
      await t.page.keyboard.type(' d e');
      await t.page.keyboard.press('Backspace');
      await t.page.keyboard.type('f');
      await t.page.keyboard.press('Enter');
    })();
    await blocked;
    await typing;
    await pause(1500);
    const s = await t.state();
    // With frames that Enter is dropped, as a press may have come first (extension/rail/owner.js); the next sends.
    assert.deepEqual([s.typed, s.active, s.sent], ['a b c d f', 'composer', t.framed ? 1 : 2]);
    if (t.framed) await t.press('Enter');
    assert.equal((await t.state()).sent, 2);
    assert.notEqual(top, null);
  },
);

test(
  'Space presses the focused tick when the page does not take it for text',
  { skip },
  async () => {
    const t = await open();
    await t.page.evaluate(() => document.querySelector('#composer').remove());
    await t.click(2, 1500);
    await t.press('ArrowDown');
    await t.press('Space', 2000);
    assert.ok(Math.abs((await t.questionTop(3)) - 64) <= 3);
    assert.match(await t.label(), Q(4));
  },
);

test('a key the page has no use for leaves the rail its keys', { skip }, async () => {
  const t = await open();
  await draft(t);
  await t.click(4);
  await t.press('Backspace');
  await t.press('F2');
  await t.press('ArrowUp');
  assert.match(await t.label(), Q(4));
  assert.equal((await t.state()).typed, 'draft');
});

test(
  'keys struck while the page is blocked, right after the click: the draft is safe, the rail goes on',
  { skip },
  async () => {
    const t = await open();
    await draft(t);
    const { x, y } = t.ticks[4];
    await t.page.mouse.move(x, y);
    await pause(150);
    const blocked = t.freeze(1000);
    await pause(150);
    t.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
    t.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
    await pause(150);
    const keys = t.page.keyboard.press('Backspace');
    await blocked;
    await keys;
    await pause(500);
    await t.press('ArrowDown');
    assert.match(await t.label(), Q(6));
    assert.deepEqual([(await t.state()).typed, (await t.state()).sent], ['draft', 0]);
    await t.page.keyboard.type('x');
    await pause(200);
    assert.deepEqual([(await t.state()).typed, (await t.state()).active], ['draftx', 'composer']);
  },
);

// Strikes `keys` one after another while the page is blocked, 140 ms apart, each with its modifier held
// (`Shift+ArrowLeft`), without waiting for the page.
const CODES = {
  Enter: 13,
  Tab: 9,
  Escape: 27,
  Backspace: 8,
  F2: 113,
  Home: 36,
  End: 35,
  ArrowLeft: 37,
  ArrowRight: 39,
  ArrowDown: 40,
};
async function blockedKeys(t, keys) {
  const cdp = await t.page.context().newCDPSession(t.page);
  const blocked = t.freeze(250 + 140 * keys.length + 200);
  await pause(150);
  for (const struck of keys) {
    const [key, held] = struck.split('+').reverse(),
      modifiers = { Shift: 8, Control: 2 }[held] ?? 0,
      letter = key.length === 1;
    const event = {
      key,
      modifiers,
      code: letter ? `Key${key.toUpperCase()}` : key,
      windowsVirtualKeyCode: CODES[key] ?? key.toUpperCase().charCodeAt(0),
    };
    const text = letter && !modifiers ? key : key === 'Enter' ? '\r' : '';
    void cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...event, text });
    void cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
    await pause(140);
  }
  await blocked;
  await pause(500);
}

test(
  'Escape and the like leave the rail its keys while the page is blocked',
  { skip },
  async () => {
    for (const [keys, label, cls] of [
      [['Escape', 'ArrowDown'], 8, 'tick'],
      [['Escape', 'Tab'], 8, 'tick'],
      [['F2', 'ArrowDown'], 8, 'tick'],
      [['Escape', 'ArrowDown', 'Enter'], 8, 'tick'],
      [['Escape', 'ArrowLeft'], null, 'go'],
    ]) {
      const t = await open({ store: [mark(6, 0), mark(6, 2)], dots: 1 });
      await t.click(6, 450);
      await blockedKeys(t, keys);
      const f = await t.focused();
      assert.equal(f?.cls.split(' ')[0], cls, keys.join());
      if (label) assert.match(f.label, Q(label), keys.join());
    }
  },
);

test(
  'caret keys and undo between letters typed while the page is blocked do what they do',
  { skip },
  async () => {
    for (const [keys, typed, empty] of [
      [['a', 'b', 'ArrowLeft', 'c'], 'draftacb'],
      [['a', 'b', 'Home', 'c'], 'cdraftab'],
      [['a', 'Home', 'ArrowRight', 'c', 'End', 'd'], 'dcraftad'],
      [['a', 'b', 'Shift+ArrowLeft', 'c'], 'draftac'],
      [['a', 'b', 'Control+z', 'c'], 'c', true],
    ]) {
      const t = await open();
      if (empty) await t.page.click('#composer');
      else await draft(t);
      await t.click(3, 350);
      await blockedKeys(t, keys);
      assert.equal((await t.state()).typed, typed, keys.join());
    }
  },
);

test(
  'Enter after other keys on a blocked page does what it does without frames',
  { skip },
  async () => {
    for (const [keys, sent, typed] of [
      [['a', 'Enter'], 1, 'drafta'],
      [['a', 'Tab', 'Enter'], 0, 'drafta'],
      [['a', 'Shift+Tab', 'Enter'], 0, 'drafta'],
      [['a', ' ', 'b', 'Control+Backspace', 'Enter'], 1, 'drafta '],
      [['ArrowDown', 'Enter'], 0, 'draft'],
    ]) {
      const t = await open();
      await draft(t);
      await t.click(3, 350);
      await blockedKeys(t, keys);
      const s = await t.state();
      // The price of the frames: struck while the page was blocked, with the pointer on the rail, an Enter that
      // sends is dropped, as a press may have come first.
      assert.deepEqual([s.sent, s.typed], [t.framed ? 0 : sent, typed], keys.join());
      if (t.framed && sent) await t.press('Enter');
      assert.equal((await t.state()).sent, sent, 'the next one sends');
    }
  },
);

test('a paste on a focused tick is the page’s, as any other', { skip }, async () => {
  const t = await open();
  await t.context.grantPermissions(['clipboard-read', 'clipboard-write'], {
    origin: 'https://chatgpt.com',
  });
  await t.page.evaluate(() => {
    globalThis.pasted = [];
    document.addEventListener('paste', (e) =>
      globalThis.pasted.push(e.clipboardData.getData('text'), e.isTrusted),
    );
    return navigator.clipboard.writeText('from the clipboard');
  });
  await t.click(4);
  await t.press('Control+v');
  assert.deepEqual(await t.page.evaluate(() => globalThis.pasted), ['from the clipboard', true]);
});

test('two rails: the arrows go on in the one clicked last', { skip }, async () => {
  const t = await open();
  await t.page.evaluate(sideChat);
  await pause(1600);
  const at = (side) =>
    railEval(
      t.page,
      (side) => {
        const r = document
          .querySelector(`chatgpt-butter-nav${side && parent === window ? '[data-side-chat]' : ''}`)
          .shadowRoot.querySelectorAll('.tick')[1];
        const { right, top, height } = r.getBoundingClientRect();
        return { x: right - 6, y: top + height / 2 };
      },
      side,
      { side },
    );
  const label = (side) =>
    t.page.evaluate(
      (side) =>
        [...document.querySelectorAll('chatgpt-butter-nav')]
          .find((host) => host.hasAttribute('data-side-chat') === side)
          .shadowRoot.activeElement?.getAttribute('aria-label'),
      side,
    );
  for (const side of [false, true]) {
    const { x, y } = await at(side);
    await t.page.mouse.move(400, 100);
    await t.page.mouse.click(x, y);
    await pause(700);
  }
  await t.press('ArrowDown', 300);
  assert.equal(await label(true), 'Side 2');
  assert.ok(!(await label(false)));
});

test(
  'a selection in the chat stays through a click on a tick, and Ctrl+C still copies it',
  { skip },
  async () => {
    const t = await open();
    const text = await t.page.evaluate(() => {
      getSelection().selectAllChildren(document.querySelector('[data-markdown-text-style] p'));
      return getSelection().toString();
    });
    await t.context.grantPermissions(['clipboard-read', 'clipboard-write'], {
      origin: 'https://chatgpt.com',
    });
    await t.click(1, 400);
    assert.equal((await t.state()).selected, text);
    await t.press('Control+c', 300);
    await t.page.click('#composer');
    assert.equal(await t.page.evaluate(() => navigator.clipboard.readText()), text);
  },
);

test(
  'a click on a bookmark row is the row’s alone: nothing under the card hears of it',
  { skip },
  async () => {
    const t = await open({ store: [mark(4, 2)], dots: 1 });
    await t.page.evaluate(() => {
      const under = Object.assign(document.createElement('button'), { id: 'under' });
      under.style.cssText =
        'position:fixed;right:60px;top:200px;width:350px;height:500px;z-index:10';
      document.body.append(under);
      globalThis.heard = [];
      for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
        document.addEventListener(
          type,
          (e) => globalThis.heard.push(`${type} ${e.target.id || e.target.localName}`),
          true,
        );
    });
    await t.hoverTick(4);
    const { rows } = await t.ontoRow(0);
    await t.page.evaluate(() => globalThis.heard.splice(0));
    await t.page.mouse.click(rows[0].x - 40, rows[0].y);
    await pause(400);
    assert.deepEqual(
      await t.page.evaluate(() => globalThis.heard),
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].map(
        (x) => `${x} chatgpt-butter-nav`,
      ),
    );
    await pause(2000);
    assert.ok(Math.abs((await t.block(4, 2)).fromTop - 64) <= 3, 'and the row jumped');
  },
);
