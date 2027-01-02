// The popup at startup and in use (popup/popup.js over test/helpers/popup-fixture.cjs): rows and
// copy in both languages, the language with none stored, the header and footer, nothing shown or
// saved before settings load, the master card's line, fault text in place of a row's description,
// the paused state and the shortcuts strip. Unit seam over a fake DOM; what needs a real one
// (focus, labels, fit) is in test/popup-chromium.test.mjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const { popup, rows, descriptions, tick } = require('./helpers/popup-fixture.cjs');

test('a stale startup session read cannot bring back a failure that was already cleared', async () => {
  const f = popup();
  f.changed({ butterFailures: { newValue: {} } }, 'session');
  f.finish({ butter: {} }, { butterFailures: { rail: { rail: true } } });
  await tick();
  assert.deepEqual(f.read('failures'), {});
  assert.doesNotMatch(f.html(), /class="row bad"|Not working right now/);
});

test('rows are labels wrapping their switches, features first and streaming last, in both languages', async () => {
  const f = popup();
  f.finish({ butter: {} }, {});
  await tick();
  assert.deepEqual(rows(f.html()), [
    {
      key: 'rail',
      name: 'Question rail',
      description: 'Click a question on the right to jump',
      on: true,
    },
    {
      key: 'bookmarks',
      name: 'Bookmarks',
      description: 'Select text to save a spot in an answer',
      on: true,
    },
    {
      key: 'streaming',
      name: 'Smoother streaming',
      description: 'Less lag while long answers stream',
      on: true,
    },
  ]);
  // No Experimental row or page any more.
  assert.doesNotMatch(f.html(), /exp-row|data-go|class="back"/);
  f.changed(
    {
      butter: {
        newValue: {
          lang: 'zh',
          opts: { rail: false },
        },
      },
    },
    'local',
  );
  assert.deepEqual(rows(f.html()), [
    {
      key: 'rail',
      name: '问题导航条',
      description: '右侧列出你问过的问题，点一下就跳过去',
      on: false,
    },
    { key: 'bookmarks', name: '书签', description: '需要先打开问题导航条', on: true },
    {
      key: 'streaming',
      name: '回答生成时更顺',
      description: '长回答输出时少卡一些',
      on: true,
    },
  ]);
});

test('the header shows version_name as written and the footer links GitHub and the privacy policy for the language', async () => {
  const f = popup();
  f.finish({ butter: {} }, {});
  await tick();
  const links = (html) =>
    [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(([, href, text]) => ({
      href,
      text,
    }));
  assert.deepEqual(links(f.html()), [
    {
      href: 'https://github.com/SimianW/butter/blob/main/CHANGELOG.md',
      text: '0.1.0-alpha.10',
    },
    { href: 'https://github.com/SimianW/butter', text: 'GitHub' },
    { href: 'https://github.com/SimianW/butter/blob/main/PRIVACY.md', text: 'Privacy policy' },
  ]);
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.deepEqual(links(f.html()).slice(1), [
    { href: 'https://github.com/SimianW/butter', text: 'GitHub' },
    { href: 'https://github.com/SimianW/butter/blob/main/PRIVACY.zh-CN.md', text: '隐私政策' },
  ]);
  // The language switch sits in the footer, after the links.
  assert.match(f.html(), /PRIVACY\.zh-CN\.md"[^>]*>隐私政策<\/a>.*data-lang="zh".*data-lang="en"/s);
});

test('the Bookmarks switch writes only the bookmark setting', async () => {
  const f = popup();
  f.finish({ butter: { opts: { rail: false } } }, {});
  await tick();
  f.toggle('bookmarks');
  await tick();
  assert.equal(f.saved.at(-1).butter.opts.bookmark, false);
  assert.equal(f.saved.at(-1).butter.opts.rail, false);
  assert.equal(f.saved.at(-1).butter.opts.throttle, true);
  f.toggle('bookmarks');
  await tick();
  assert.equal(f.saved.at(-1).butter.opts.bookmark, true);
});

test('switch and language clicks before the startup settings read are ignored, so they cannot save defaults', async () => {
  const f = popup();
  const stored = {
    defaultsVersion: 2,
    opts: { rail: false, future: true },
  };
  f.toggle('bookmarks');
  f.toggle('master');
  f.language('zh');
  await tick();
  assert.deepEqual(f.saved, [], 'nothing is saved before the settings are read');
  f.finish({ butter: stored }, {});
  await tick();
  assert.deepEqual(rows(f.html())[0], {
    key: 'rail',
    name: 'Question rail',
    description: 'Click a question on the right to jump',
    on: false,
  });
  f.toggle('bookmarks');
  await tick();
  const { butter } = f.saved.at(-1);
  assert.equal(f.saved.length, 1);
  assert.equal(butter.defaultsVersion, 2);
  assert.deepEqual(
    [butter.opts.rail, butter.opts.future, butter.opts.bookmark],
    [false, true, false],
  );
  assert.equal(butter.enabled, true);
  assert.equal(butter.lang, 'en');
});

test('nothing shows before the settings are read, so a paused Butter never shows as on', async () => {
  const f = popup();
  f.changed({ butterFailures: { newValue: {} } }, 'session');
  await tick();
  assert.equal(f.html(), undefined);
  f.finish({ butter: { enabled: false } }, {});
  await tick();
  assert.match(f.html(), /Paused\. ChatGPT runs as is\./);
});

test('with no language stored the popup follows Chrome, and opening it stores nothing', async () => {
  const shown = async (uiLanguage, butter) => {
    const f = popup({}, { uiLanguage });
    f.finish({ butter }, {});
    await tick();
    assert.deepEqual(f.saved, []);
    return rows(f.html())[0].name;
  };
  assert.equal(await shown('zh-CN', undefined), '问题导航条');
  assert.equal(await shown('zh-TW', { enabled: true }), '问题导航条');
  assert.equal(await shown('de', undefined), 'Question rail');
  assert.equal(await shown('zh-CN', { lang: 'en' }), 'Question rail');
  assert.equal(await shown('en-US', { lang: 'zh' }), '问题导航条');
});

const keys = [
  { name: '_execute_action', shortcut: 'Alt+B' },
  { name: 'bookmark', shortcut: 'Alt+Shift+M' },
  { name: 'new-chat', shortcut: '⌥⇧O' },
];
const strip = (html) =>
  html
    .match(/<div class="keys">(.*?)<\/div>/)[1]
    .replace(/<[^>]+>/g, '|')
    .split('|')
    .map((x) => x.trim())
    .filter(Boolean);

test("the shortcuts strip shows Chrome's keys as Chrome writes them, and Change opens its page", async () => {
  const f = popup({}, { commands: keys });
  f.finish({ butter: {} }, {});
  await tick();
  assert.deepEqual(strip(f.html()), ['Bookmark', 'Alt+Shift+M', 'New chat', '⌥⇧O', 'Change']);
  f.changeKeys();
  assert.deepEqual(f.opened, ['chrome://extensions/shortcuts']);
  assert.deepEqual(f.saved, []);
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.deepEqual(strip(f.html()), ['加书签', 'Alt+Shift+M', '新聊天', '⌥⇧O', '修改']);
});

test('a command with no key says so in the strip, and with no keys at all the button says Set', async () => {
  const shown = async (commands, lang) => {
    const f = popup({}, { commands });
    f.finish({ butter: { lang } }, {});
    await tick();
    return strip(f.html());
  };
  const [, bookmark, newChat] = keys;
  const unset = { ...newChat, shortcut: '' };
  const none = [{ ...bookmark, shortcut: '' }, unset];
  assert.deepEqual(await shown([bookmark, unset]), [
    ...['Bookmark', 'Alt+Shift+M', 'New chat', 'not set', 'Change'],
  ]);
  assert.deepEqual(await shown(none), ['Bookmark', 'not set', 'New chat', 'not set', 'Set']);
  assert.deepEqual(await shown(none, 'zh'), ['加书签', '未设置', '新聊天', '未设置', '设置']);
});

test('the strip stays while a feature is faulted', async () => {
  const f = popup({}, { commands: keys });
  f.finish({ butter: {} }, { butterFailures: { rail: { rail: true } } });
  await tick();
  assert.deepEqual(strip(f.html()), ['Bookmark', 'Alt+Shift+M', 'New chat', '⌥⇧O', 'Change']);
});

const faultEn = 'Not working right now. Reload the chat, or report it.';
const faultZh = '暂时不可用。请刷新对话，或反馈问题。';
const faulted = (html) =>
  [...html.matchAll(/<label class="row bad"[^>]*>(?:(?!<\/label>).)*?data-switch="(\w+)"/g)].map(
    ([, key]) => key,
  );

test('a recorded failure replaces its row description with the fault text, in place of a warning card or chip', async () => {
  const f = popup();
  f.finish({ butter: {} }, { butterFailures: { rail: { rail: true } } });
  await tick();
  assert.deepEqual(faulted(f.html()), ['rail']);
  assert.equal(descriptions(f.html()).rail, faultEn);
  assert.equal(descriptions(f.html()).streaming, 'Less lag while long answers stream');
  // The description is a live region, so the fault text is announced when it appears, and it
  // describes its switch.
  assert.match(f.html(), /<span id="d-rail" role="status">Not working right now\./);
  assert.match(f.html(), /<button [^>]*aria-describedby="d-rail" data-switch="rail"/);
  assert.match(f.html(), /href="https:\/\/github\.com\/SimianW\/butter\/issues">report it<\/a>/);
  assert.doesNotMatch(f.html(), /class="(?:warn|chip|warning-slot)"|<b>/);
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.equal(descriptions(f.html()).rail, faultZh);
  // Turning the group off clears its fault display.
  f.changed({ butter: { newValue: { opts: { rail: false } } } }, 'local');
  assert.deepEqual(faulted(f.html()), []);
  assert.equal(descriptions(f.html()).rail, 'Click a question on the right to jump');
});

test('with two broken groups each row shows the same fault text', async () => {
  const f = popup();
  f.finish(
    { butter: {} },
    { butterFailures: { rail: { rail: true }, bookmarks: { bookmark: true } } },
  );
  await tick();
  assert.deepEqual(faulted(f.html()), ['rail', 'bookmarks']);
  assert.equal(descriptions(f.html()).rail, faultEn);
  assert.equal(descriptions(f.html()).bookmarks, faultEn);
  assert.equal(descriptions(f.html()).streaming, 'Less lag while long answers stream');
  f.changed({ butter: { newValue: { lang: 'zh', opts: { bookmark: false } } } }, 'local');
  assert.deepEqual(faulted(f.html()), ['rail']);
  assert.equal(descriptions(f.html()).rail, faultZh);
});

test('paused marks the features card paused, keeps every switch as set, and shows no faults', async () => {
  const f = popup();
  f.finish(
    { butter: { enabled: false, opts: { bookmark: false } } },
    { butterFailures: { rail: { rail: true } } },
  );
  await tick();
  const cards = [...f.html().matchAll(/<div class="card( [^"]*)?">/g)].map(([, c]) =>
    (c || '').trim(),
  );
  assert.deepEqual(cards, ['paused']);
  assert.deepEqual(
    rows(f.html()).map(({ key, on }) => [key, on]),
    [
      ['rail', true],
      ['bookmarks', false],
      ['streaming', true],
    ],
  );
  assert.deepEqual(faulted(f.html()), []);
  assert.doesNotMatch(f.html(), /class="card dim"/);
  f.toggle('master');
  await tick();
  assert.equal(f.saved.at(-1).butter.enabled, true);
  assert.match(f.html(), /<div class="card ?">/);
  assert.deepEqual(faulted(f.html()), ['rail']);
});

test('the Smoother streaming row never shows the fault text; the other rows keep theirs', async () => {
  const f = popup();
  f.finish({ butter: {} }, { butterFailures: { streaming: { throttle: true } } });
  await tick();
  assert.deepEqual(faulted(f.html()), []);
  assert.equal(descriptions(f.html()).streaming, 'Less lag while long answers stream');
  f.changed(
    { butterFailures: { newValue: { streaming: { container: true }, rail: { rail: true } } } },
    'session',
  );
  assert.deepEqual(faulted(f.html()), ['rail']);
  assert.equal(descriptions(f.html()).rail, faultEn, 'one fault on show: the full text');
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.equal(descriptions(f.html()).streaming, '长回答输出时少卡一些');
});
