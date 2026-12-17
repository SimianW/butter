// Shared, pure settings normalization and probe classification. No browser APIs here.
(() => {
  const keys = ['container', 'throttle', 'rail', 'bookmark'];
  // Every switch is on unless stored false.
  const normalize = (value) => ({
    ...value,
    enabled: value?.enabled !== false,
    opts: {
      ...value?.opts,
      ...Object.fromEntries(keys.map((k) => [k, value?.opts?.[k] !== false])),
    },
    lang: value?.lang === 'zh' ? 'zh' : 'en',
  });
  const classify = (facts = {}, value) => {
    const settings = normalize(value);
    return Object.fromEntries(
      keys.map((k) => {
        const f = facts[k] || {};
        return [
          k,
          !settings.enabled || !settings.opts[k]
            ? 'off'
            : f.engaged
              ? 'ok'
              : f.exercised && f.failed
                ? 'fail'
                : 'idle',
        ];
      }),
    );
  };
  // The switch groups, in the popup's order.
  const groups = {
    rail: ['rail'],
    bookmarks: ['bookmark'],
    streaming: ['container', 'throttle'],
  };
  const groupOn = (value, group) => groups[group].every((k) => normalize(value).opts[k]);
  // Bookmarks show on the page only while Butter, the question rail and Bookmarks are all on.
  // Off hides them; the saved ones are kept.
  const bookmarksOn = (value) => {
    const s = normalize(value);
    return s.enabled && s.opts.rail && s.opts.bookmark;
  };
  const toggleGroup = (value, group) => {
    const next = normalize(value),
      on = !groupOn(value, group);
    for (const key of groups[group]) next.opts[key] = on;
    return next;
  };
  // Once per install, from the service worker's install event: `value` is the stored settings,
  // `reason` the event's. Returns the settings to write, or undefined to write nothing.
  // It deletes the settings of removed features and keeps every other key: Remember long-chat
  // layouts' consent and switch (since defaults version 3), Smoother scrolling's two switches
  // (version 4), Smoother streaming's content-visibility switch `cv` (version 5) and Ask in branch's
  // switch `branch` (version 6). It runs on the first update to this version, the marker making it
  // run once, and on any install: Chrome can report a reinstall over kept settings as an install
  // (an unpacked folder changed between browser starts). The rail and Bookmarks are not touched: v0.1.0-alpha.22 and earlier (no marker) read
  // them on unless stored false, as now; builds of main stamped 1 (#164) read them on only when
  // stored true, so one with nothing stored now reads them on (test builds only, accepted).
  const DEFAULTS_VERSION = 6;
  const retiredOpts = ['layout', 'older', 'seek', 'cv', 'branch'];
  const migrate = (value, reason) => {
    if (reason !== 'install' && (reason !== 'update' || value?.defaultsVersion >= DEFAULTS_VERSION))
      return undefined;
    const next = { ...value, defaultsVersion: DEFAULTS_VERSION };
    delete next.layoutConsent;
    if (value?.opts) {
      next.opts = { ...value.opts };
      for (const key of retiredOpts) delete next.opts[key];
    }
    return next;
  };
  // The keys beside `butter` that only Remember long-chat layouts read: an install or update
  // deletes them.
  const retiredKeys = ['butterLayoutCleared', 'butterLayoutMigrated'];
  // Keep evidence per failed feature inside each group. An unrelated success cannot erase it.
  const updateFailures = (previous = {}, states = {}) => {
    const next = {};
    for (const [group, members] of Object.entries(groups)) {
      const failed = { ...previous[group] };
      for (const key of members) {
        if (states[key] === 'fail') failed[key] = true;
        else if (states[key] === 'ok') delete failed[key];
      }
      if (Object.keys(failed).length) next[group] = failed;
    }
    return next;
  };
  const masterState = (value, connected) =>
    !normalize(value).enabled ? 'paused' : connected ? 'ok' : 'away';
  globalThis.ButterStatus = {
    keys,
    groups,
    normalize,
    classify,
    groupOn,
    bookmarksOn,
    toggleGroup,
    migrate,
    retiredKeys,
    updateFailures,
    masterState,
  };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterStatus;
})();
