// ---- Evidence shots of the approved bottom-edge panels (mockups/branch-remove-bottom-line.html),
// light, 1280 px, each cropped as the mockup frames it: `a-after` (a sent question: ChatGPT's
// disclaimer row as it is), `a-unsure` (not sent: the unsure line in that row), `b-after-bare`
// (the question box at rest, no foot) and `b-reason` (a blocked pop-up: the foot with the reason).
// Files are `<panel id>-1280-light.png` with their evidenceShot sidecars.
import assert from 'node:assert/strict';
import { blocker, chipOf, foot, HOST, inShadow, select, sentInBranch, settle } from '../driver.mjs';

// The union of the page elements `page` matches by `css` and the Butter elements by `shadow`, in
// CSS px, for evidenceShot's target.
const region = (page, css = [], shadow = []) =>
  page.evaluate(
    ({ host, css, shadow }) => {
      const root = document.querySelector(host)?.shadowRoot;
      const rects = [
        ...css.map((s) => document.querySelector(s)),
        ...shadow.map((s) => root?.querySelector(s)),
      ].map((el) => el.getBoundingClientRect());
      const left = Math.min(...rects.map((r) => r.left)),
        top = Math.min(...rects.map((r) => r.top)),
        right = Math.max(...rects.map((r) => r.right)),
        bottom = Math.max(...rects.map((r) => r.bottom));
      return { x: left, y: top, width: right - left, height: bottom - top };
    },
    { host: HOST, css, shadow },
  );
// From the latest reply's text to the composer, with the disclaimer row between.
const BOTTOM = ['#latest', '.disclaimer > div', '.composer'];
// The paragraph holding the quote, and the question box.
const BOX = [['#para'], ['.qpop']];

export default {
  name: 'panels',
  description: 'Evidence shots of the panels a-after, a-unsure, b-after-bare and b-reason, light, 1280 px',
  async run({ open, ask, context, capture, pass }) {
    {
      const page = await open();
      const dest = await ask(page);
      await sentInBranch(dest);
      await dest.waitForTimeout(300);
      assert.equal(await inShadow(dest, '.line').count(), 0, 'a-after: no line');
      await capture(dest, 'a-after', 1280, 'light', { target: await region(dest, BOTTOM), margin: 24 });
      await dest.close();
      await page.close();
    }
    {
      const page = await open();
      const dest = await ask(page, { fixture: 'senddelay=60000' });
      await inShadow(dest, '.line.unsure').waitFor({ timeout: 30_000 });
      await dest.waitForTimeout(300);
      await capture(dest, 'a-unsure', 1280, 'light', { target: await region(dest, BOTTOM), margin: 24 });
      await dest.close();
      await page.close();
    }
    {
      const page = await open();
      await select(page);
      await chipOf(page).waitFor();
      await settle(page);
      await chipOf(page).click();
      await inShadow(page, '.qpop').waitFor();
      await settle(page);
      assert.equal((await foot(page)).shown, false, 'b-after-bare: no foot');
      await capture(page, 'b-after-bare', 1280, 'light', { target: await region(page, ...BOX), margin: 24 });
      await inShadow(page, 'textarea').fill('Why does it count as RAG rather than training?');
      const block = await blocker(context, page);
      await block(true);
      await inShadow(page, 'textarea').press('Enter');
      await inShadow(page, '.foot').waitFor();
      await settle(page);
      await capture(page, 'b-reason', 1280, 'light', { target: await region(page, ...BOX), margin: 24 });
      await block(false);
      await block.detach();
      await page.close();
    }
    pass('panel shots: a-after, a-unsure, b-after-bare, b-reason');
  },
};
