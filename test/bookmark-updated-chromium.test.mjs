// A ChatGPT tab left open while Butter is updated, in the real extension: its old content script still
// draws the bookmark button but can no longer store anything. A click says so and offers to reload the
// page, after which the button saves. The popup over that tab says to reload too.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { launchRail, pause, skip } from './helpers/rail-frame-page.mjs';

/* global chrome, document -- run in the page, in the extension's worker and in chrome://extensions */

test(
  'a save in a tab from before an update says to reload, and saves after it',
  { skip },
  async () => {
    const { open } = await launchRail(after);
    const t = await open();
    const card = () =>
      t.page.evaluate(() => {
        const el = document
          .querySelector('chatgpt-butter-bookmark-notice')
          ?.shadowRoot.querySelector('.card');
        if (!el?.checkVisibility()) return null;
        const reload = el.querySelector('[data-notice="reload"]')?.getBoundingClientRect();
        return {
          title: el.querySelector('b').textContent,
          hint: el.querySelector('.ex').textContent,
          reload: reload && { x: reload.x + reload.width / 2, y: reload.y + reload.height / 2 },
        };
      });
    const save = async () => {
      await t.scrollTo(4);
      await (await t.bookmark(4, 3)).click();
      for (let i = 0; i < 50 && !(await card()); i++) await pause(100);
      await pause(300); // the card has stopped moving, so its button is where it says
      return card();
    };

    // An unpacked extension comes back from a reload only in developer mode.
    const extensions = await t.page.context().newPage();
    await extensions.goto('chrome://extensions');
    await extensions.evaluate(() =>
      chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true }),
    );
    await extensions.close();
    const back = t.page.context().waitForEvent('serviceworker');
    await t.worker.evaluate(() => chrome.runtime.reload()).catch(() => {});
    await back;

    // The popup in a tab of its own, which has it look at the ChatGPT tab as if it were opened there.
    const popup = await t.page.context().newPage();
    await popup.addInitScript(() => {
      const query = chrome.tabs.query.bind(chrome.tabs);
      chrome.tabs.query = async () => {
        const tabs = await query({});
        return tabs.filter((tab) => tab.url?.startsWith('https://') === !globalThis.elsewhere);
      };
    });
    await popup.goto(new URL('/popup/popup.html', t.worker.url()).href);
    const says = (text) =>
      popup.waitForFunction(
        (text) => document.querySelector('#d-master')?.textContent === text,
        text,
      );
    await says('Reload this page');
    await popup.evaluate(() => (globalThis.elsewhere = true));
    await says('Open a ChatGPT chat to start');
    await popup.evaluate(() => (globalThis.elsewhere = false));
    await says('Reload this page');
    await t.page.bringToFront();

    const failed = await save();
    assert.equal(failed?.title, 'Bookmark not saved');
    assert.equal(failed.hint, 'Butter was updated. Reload this page first.');
    await Promise.all([
      t.page.waitForEvent('load'),
      t.page.mouse.click(failed.reload.x, failed.reload.y),
    ]);
    await t.wait(() =>
      document.querySelector('chatgpt-butter-nav')?.shadowRoot.querySelector('.tick'),
    );
    assert.equal((await save())?.title, 'Bookmark saved');
    await says('Working in this chat');
  },
);
