// ---- A ready run and ChatGPT's disclaimer row: once Butter's question is sent in the branch, the
// working card goes and Butter draws nothing in its place. ChatGPT's own disclaimer row shows,
// uncovered (a click at its centre reaches it), before the reply starts and after, also when the
// send click first mounts an empty placeholder reply. Every frame from the send to 1 s after the
// reply showed is watched for a line of Butter's.
import assert from 'node:assert/strict';
import { HOST, inShadow, lineLook, sentInBranch } from '../driver.mjs';

// Counts the frames in which Butter's layer holds a line, until `lineWatchEnd` is set.
const watchLine = (page) =>
  page.evaluate((host) => {
    window.lineFrames = 0;
    const tick = () => {
      if (document.querySelector(host)?.shadowRoot?.querySelector('.line')) lineFrames++;
      if (!window.lineWatchEnd) requestAnimationFrame(tick);
    };
    tick();
  }, HOST);

// The disclaimer row as the reader sees it: present, laid out, opaque, and what its centre hits.
const disclaimer = async (page, at) => {
  const look = await lineLook(page);
  const shown = await page.evaluate(() => {
    const el = document.querySelector('.disclaimer > div');
    const r = el?.getBoundingClientRect();
    return { text: el?.textContent, height: r?.height, opacity: el && getComputedStyle(el.parentElement).opacity };
  });
  assert.equal(shown.text, 'ChatGPT can make mistakes. Check important info.', `${at}: disclaimer text`);
  assert.ok(shown.height > 0 && shown.opacity === '1', `${at}: disclaimer laid out ${JSON.stringify(shown)}`);
  assert.equal(look.hit, 'disclaimer', `${at}: the disclaimer's centre is not covered (hit ${look.hit})`);
  assert.equal(look.line, null, `${at}: no line`);
};

export default {
  name: 'reply',
  description: "A ready run draws no line: ChatGPT's disclaimer row shows uncovered before and after the reply starts (also after an empty placeholder reply), and no line appears in any frame",
  async run({ open, ask, capture, log, pass }) {
    for (const held of [false, true]) {
      const label = held ? 'placeholder' : 'reply';
      const page = await open();
      const dest = await ask(page, { fixture: 'reply=1500' + (held ? '&placeholder' : '') });
      await inShadow(dest, '.card').waitFor(); // the card stays until the send, so no frame is missed
      await watchLine(dest);
      await sentInBranch(dest);
      assert.equal(await dest.evaluate(() => fixture.replied), undefined, `${label}: no reply yet`);
      if (held)
        assert.ok(
          await dest.evaluate(() => !!document.querySelector('[data-turn-key^="t-sent-"] .a')),
          'placeholder: the empty reply is mounted',
        );
      await dest.waitForTimeout(250);
      await disclaimer(dest, `${label}: sent, before the reply`);
      if (!held) await capture(dest, 'ready-before-reply', 1280, 'light');
      await dest.waitForFunction(() => fixture.replied);
      await dest.waitForTimeout(1_000);
      await disclaimer(dest, `${label}: after the reply started`);
      const frames = await dest.evaluate(() => ((window.lineWatchEnd = true), lineFrames));
      assert.equal(frames, 0, `${label}: frames with a line of Butter's`);
      assert.equal(await inShadow(dest, '.line').count(), 0, `${label}: no line at the end`);
      if (!held) await capture(dest, 'ready-after-reply', 1280, 'light');
      log(`INFO ${label}: no line from the send to 1 s after the reply`);
      await dest.close();
      await page.close();
    }
    pass("ready run: no line; ChatGPT's disclaimer row uncovered before and after the reply starts");
  },
};
