// ---- The unsure line and ChatGPT's disclaimer (on the composer's top edge, as live): ChatGPT's
// Send button stays disabled past Butter's 3 s wait, so the question is typed but not sent. The
// line takes the disclaimer's row, covering it with the page's background and its type; × brings
// the disclaimer back. With no disclaimer, the line sits in its own row 8 px above the composer.
// A sent question draws no line: `reply`.
import assert from 'node:assert/strict';
import { assertCovers, HOST, inShadow, lineGeometry, lineLook } from '../driver.mjs';

const UNSURE = 'Not sent: couldn’t confirm this is a new branch.';

export default {
  name: 'lines',
  description: "The unsure line covers ChatGPT's disclaimer (1280/390 px, light/dark): opaque, its type, centred, --err icon, × brings it back; without a disclaimer, 8 px above the composer; the user's own send removes it",
  async run({ open, ask, capture, log, pass }) {
    for (const theme of ['light', 'dark'])
      for (const width of [1280, 390]) {
        const at = `unsure ${width}px ${theme}`;
        const page = await open(`theme=${theme}`, width);
        const dest = await ask(page, { width, fixture: 'senddelay=60000' });
        await inShadow(dest, '.line.unsure').waitFor({ timeout: 30_000 });
        await dest.waitForTimeout(250);
        assertCovers(await lineGeometry(dest), at);
        const look = await lineLook(dest);
        const l = look.line;
        assert.equal(look.hit, 'butter', `${at}: the disclaimer's centre hits Butter's line`);
        assert.ok(l.row, `${at}: row mode`);
        assert.equal(l.background, look.pageBackground, `${at}: opaque page background`);
        assert.equal(l.fontSize, look.disclaimer.fontSize, `${at}: disclaimer's font size`);
        assert.equal(l.lineHeight, look.disclaimer.lineHeight, `${at}: disclaimer's line height`);
        assert.equal(l.color, look.disclaimer.color, `${at}: --fg2, the fixture's disclaimer colour`);
        assert.deepEqual([l.iconSize, l.xSize, l.gap], [14, 20, '6px'], `${at}: icon, × and gap`);
        assert.equal(l.text, UNSURE, `${at}: text`);
        assert.equal(l.title, l.text, `${at}: full text as title`);
        assert.ok(l.oneRow, `${at}: one row`);
        assert.ok(Math.abs(l.offCentre) <= 1, `${at}: icon, text and × centred ${l.offCentre}`);
        const err = await dest.evaluate((host) => {
          const probe = document.createElement('i');
          probe.style.color = getComputedStyle(document.querySelector(host).shadowRoot.querySelector('.line')).getPropertyValue('--err');
          document.body.append(probe);
          const c = getComputedStyle(probe).color;
          probe.remove();
          return c;
        }, HOST);
        assert.equal(l.icon, err, `${at}: --err icon`);
        assert.equal(await dest.evaluate(() => fixture.sent.length), 0, `${at}: nothing sent`);
        await capture(dest, 'line-unsure', width, theme);
        log(`INFO ${at}: ${JSON.stringify({ ...l, err: undefined })}${l.truncated ? ' (truncated)' : ''}`);
        // × removes the line; the disclaimer is visible again.
        await inShadow(dest, '.line .xs').click();
        assert.equal(await inShadow(dest, '.line').count(), 0, `${at}: × removes the line`);
        assert.equal((await lineLook(dest)).hit, 'disclaimer', `${at}: disclaimer visible again`);
        if (theme === 'dark') await capture(dest, `line-closed`, width, theme);
        await dest.close();
        await page.close();
      }
    {
      const page = await open('nodisclaimer=1');
      const dest = await ask(page, { fixture: 'senddelay=60000' });
      await inShadow(dest, '.line.unsure').waitFor({ timeout: 30_000 });
      await dest.waitForTimeout(250);
      const g = await lineGeometry(dest);
      assert.equal(g.disclaimer, null);
      assert.equal(Math.round(g.composer.top - g.line.bottom), 8, 'no disclaimer: line 8 px above composer');
      const fallback = await inShadow(dest, '.line').evaluate((el) => ({
        row: el.classList.contains('row'),
        fontSize: getComputedStyle(el).fontSize,
        left: el.getBoundingClientRect().left,
        width: el.getBoundingClientRect().width,
      }));
      assert.deepEqual(
        fallback,
        { row: false, fontSize: '13.5px', left: g.composer.left, width: g.composer.width },
        "no disclaimer: own row spanning the composer, today's font size",
      );
      await capture(dest, 'line-unsure-nodisclaimer', 1280, 'light');
      // The user sends the question Butter typed (Enter in the composer): the line goes at once.
      await dest.locator('.ProseMirror').click();
      await dest.keyboard.press('End');
      await dest.keyboard.press('Enter');
      assert.equal(await inShadow(dest, '.line').count(), 0, "the user's own send removes the line");
      await dest.close();
      await page.close();
    }
    {
      // The same by a click: Send enables after Butter's 3 s wait has ended in unsure, and the
      // user clicks it.
      const page = await open();
      const dest = await ask(page, { fixture: 'senddelay=6000' });
      await inShadow(dest, '.line.unsure').waitFor({ timeout: 30_000 });
      assert.equal(await dest.evaluate(() => fixture.sent.length), 0, 'click: nothing sent by Butter');
      await dest.locator('.send:not(.stop):enabled').click({ timeout: 15_000 });
      assert.equal(await dest.evaluate(() => fixture.sent.length), 1, "click: the user's send went out");
      assert.equal(await inShadow(dest, '.line').count(), 0, "the user's click on Send removes the line");
      await dest.close();
      await page.close();
    }
    pass("unsure line covers the disclaimer at 1280/390 light/dark, opaque, its type, × brings it back; 8 px above the composer without one, gone on the user's own send (Enter, and a click on Send)");
  },
};
