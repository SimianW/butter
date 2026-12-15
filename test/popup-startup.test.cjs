// The popup at startup and in use (popup/popup.js over test/helpers/popup-fixture.cjs): rows and
// copy in both languages, the header and footer, consent, clicks before settings load, fault text
// in place of a row's description, and the paused state. Unit seam over a fake DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const { popup, rows, descriptions, tick } = require('./helpers/popup-fixture.cjs');

test('a stale startup session read cannot bring back a failure that was already cleared', async () => {
  const f = popup();
  f.changed({ butterFailures: { newValue: {} } }, 'session');
  f.finish({ butter: {} }, { butterFailures: { rail: { rail: true } } });
  await tick();
  assert.deepEqual(f.read('failures'), {});
  assert.doesNotMatch(f.html(), /class="row bad"|Unavailable for now/);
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
      description: 'Select text, mark the spot to jump back',
      on: true,
    },
    {
      key: 'branch',
      name: 'Ask in branch',
      description: 'Select text, ask about it in a new branch',
      on: true,
    },
    {
      key: 'streaming',
      name: 'Smoother streaming',
      description: 'Less lag in long answers. Best effort.',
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
          opts: { branch: false, rail: false },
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
    { key: 'branch', name: '在分支中问', description: '选中文字，在新分支里提问', on: false },
    {
      key: 'streaming',
      name: '回答生成时更顺',
      description: '长回答输出时少卡一些，尽力而为',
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

test('the branch switch writes only the branch setting', async () => {
  const f = popup();
  f.finish({ butter: { opts: { rail: false } } }, {});
  await tick();
  f.toggle('branch');
  await tick();
  assert.equal(f.saved.at(-1).butter.opts.branch, false);
  assert.equal(f.saved.at(-1).butter.opts.rail, false);
  assert.equal(f.saved.at(-1).butter.opts.throttle, true);
  f.toggle('branch');
  await tick();
  assert.equal(f.saved.at(-1).butter.opts.branch, true);
});

test('switch and language clicks before the startup settings read are ignored, so they cannot save defaults', async () => {
  const f = popup();
  const stored = {
    defaultsVersion: 2,
    opts: { rail: false, future: true },
  };
  f.toggle('branch');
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
  f.toggle('branch');
  await tick();
  const { butter } = f.saved.at(-1);
  assert.equal(f.saved.length, 1);
  assert.equal(butter.defaultsVersion, 2);
  assert.deepEqual(
    [butter.opts.rail, butter.opts.future, butter.opts.branch],
    [false, true, false],
  );
  assert.equal(butter.enabled, true);
  assert.equal(butter.lang, 'en');
});

const faultEn =
  'Unavailable for now. ChatGPT may have changed its page; Butter resumes on its own.';
const faultZh = '暂时不可用。ChatGPT 可能更新了页面，恢复后 Butter 会自动继续。';
const faulted = (html) =>
  [...html.matchAll(/<label class="row bad"[^>]*>(?:(?!<\/label>).)*?data-switch="(\w+)"/g)].map(
    ([, key]) => key,
  );

test('a recorded failure replaces its row description with the fault text, in place of a warning card or chip', async () => {
  const f = popup();
  f.finish({ butter: {} }, { butterFailures: { branch: { branch: true } } });
  await tick();
  assert.deepEqual(faulted(f.html()), ['branch']);
  assert.equal(descriptions(f.html()).branch, faultEn);
  assert.equal(descriptions(f.html()).streaming, 'Less lag in long answers. Best effort.');
  // The description is a live region, so the fault text is announced when it appears.
  assert.match(f.html(), /<div class="d" role="status">Unavailable for now\./);
  assert.doesNotMatch(f.html(), /class="(?:warn|chip|warning-slot)"|<b>/);
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.equal(descriptions(f.html()).branch, faultZh);
  // Turning the group off clears its fault display.
  f.changed({ butter: { newValue: { opts: { branch: false } } } }, 'local');
  assert.deepEqual(faulted(f.html()), []);
  assert.equal(descriptions(f.html()).branch, 'Select text, ask about it in a new branch');
});

test('with two or more broken groups, each faulted row shows the short one-line fault text', async () => {
  const f = popup();
  f.finish({ butter: {} }, { butterFailures: { rail: { rail: true }, branch: { branch: true } } });
  await tick();
  assert.deepEqual(faulted(f.html()), ['rail', 'branch']);
  assert.equal(descriptions(f.html()).rail, 'Unavailable; resumes on its own.');
  assert.equal(descriptions(f.html()).branch, 'Unavailable; resumes on its own.');
  assert.equal(descriptions(f.html()).streaming, 'Less lag in long answers. Best effort.');
  assert.match(f.html(), /<div class="d" role="status">Unavailable; resumes/);
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.equal(descriptions(f.html()).rail, '暂时不可用，Butter 会自动恢复。');
  assert.equal(descriptions(f.html()).branch, '暂时不可用，Butter 会自动恢复。');
  // Back to one broken group: its row shows the full text again.
  f.changed({ butter: { newValue: { lang: 'zh', opts: { rail: false } } } }, 'local');
  assert.deepEqual(faulted(f.html()), ['branch']);
  assert.equal(descriptions(f.html()).branch, faultZh);
});

test('paused marks the features card paused, keeps every switch as set, and shows no faults', async () => {
  const f = popup();
  f.finish(
    { butter: { enabled: false, opts: { rail: false } } },
    { butterFailures: { branch: { branch: true } } },
  );
  await tick();
  const cards = [...f.html().matchAll(/<div class="card( [^"]*)?">/g)].map(([, c]) =>
    (c || '').trim(),
  );
  assert.deepEqual(cards, ['paused']);
  assert.deepEqual(
    rows(f.html()).map(({ key, on }) => [key, on]),
    [
      ['rail', false],
      ['bookmarks', true],
      ['branch', true],
      ['streaming', true],
    ],
  );
  assert.deepEqual(faulted(f.html()), []);
  assert.doesNotMatch(f.html(), /class="card dim"/);
  f.toggle('master');
  await tick();
  assert.equal(f.saved.at(-1).butter.enabled, true);
  assert.match(f.html(), /<div class="card ?">/);
  assert.deepEqual(faulted(f.html()), ['branch']);
});

test('the Smoother streaming row never shows the fault text; the other rows keep theirs', async () => {
  const f = popup();
  f.finish({ butter: {} }, { butterFailures: { streaming: { throttle: true } } });
  await tick();
  assert.deepEqual(faulted(f.html()), []);
  assert.equal(descriptions(f.html()).streaming, 'Less lag in long answers. Best effort.');
  f.changed(
    { butterFailures: { newValue: { streaming: { container: true }, rail: { rail: true } } } },
    'session',
  );
  assert.deepEqual(faulted(f.html()), ['rail']);
  assert.equal(descriptions(f.html()).rail, faultEn, 'one fault on show: the full text');
  f.changed({ butter: { newValue: { lang: 'zh' } } }, 'local');
  assert.equal(descriptions(f.html()).streaming, '长回答输出时少卡一些，尽力而为');
});
