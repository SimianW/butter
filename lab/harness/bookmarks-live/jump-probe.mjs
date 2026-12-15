// The jump probe: records clicks, keys and the rail and bookmark functions a jump calls, into
// `summary.jumpEvidence[label]`.
// Butter's bookmark work runs in these two scripts: the page side and the bookmark session.
const BOOKMARK_SCRIPTS = ['/bookmarks/content.js', '/bookmarks/session.js'];
const isBookmarkScript = (url) => BOOKMARK_SCRIPTS.some((name) => url.endsWith(name));
export function liveJumpProbe({ page, cdp, record, targetBox }) {
  const { summary } = record;
  async function beginJumpProbe() {
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
    await page.evaluate(() => {
      const root = document.querySelector('chatgpt-butter-nav').shadowRoot;
      window.__jumpProbe = { clicks: [], keys: [] };
      if (window.__jumpProbeInstalled) return;
      window.__jumpProbeInstalled = true;
      root.addEventListener(
        'click',
        (e) => {
          const el = e.composedPath()[0];
          __jumpProbe.clicks.push({
            control: el.closest('.go') ? 'go' : el.closest('.tick, .more') ? 'mark' : 'other',
            trusted: e.isTrusted,
            detail: e.detail,
          });
        },
        { capture: true },
      );
      root.addEventListener(
        'keydown',
        (e) => {
          if (['Enter', 'ArrowLeft'].includes(e.key))
            __jumpProbe.keys.push({ key: e.key, control: e.target.matches('.tick, .more') ? 'mark' : 'other', trusted: e.isTrusted });
        },
        { capture: true },
      );
    });
  }
  async function endJumpProbe(label) {
    const coverage = (await cdp.send('Profiler.takePreciseCoverage')).result;
    await cdp.send('Profiler.stopPreciseCoverage');
    const calls = {};
    for (const script of coverage) {
      const kind = isBookmarkScript(script.url) ? 'bookmark' : /\/rail\/(rail|jump)\.js$/.test(script.url) ? 'rail' : null;
      if (!kind) continue;
      for (const f of script.functions)
        if (['locate', 'jump', 'jumpTo', 'earlierJump', 'landOff', 'targetTop', 'glide'].includes(f.functionName))
          calls[`${kind}.${f.functionName}`] = (calls[`${kind}.${f.functionName}`] || 0) + (f.ranges[0]?.count || 0);
    }
    const result = {
      ...(await page.evaluate(() => window.__jumpProbe)),
      calls,
      paragraph: await targetBox(0),
      selection: await targetBox(1),
    };
    summary.jumpEvidence ||= {};
    summary.jumpEvidence[label] = result;
    record.info(`jump ${label}`, result);
  }
  return { beginJumpProbe, endJumpProbe };
}
