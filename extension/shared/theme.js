// ISOLATED world, before every script that draws Butter's own UI. The page's theme
// (`ButterTheme`): one check for the rail, the cards, the selection pill, Ask in branch's UI, the
// bookmark wash and the dev toast. The MAIN world loads its copy, shared/theme-main.js, for the
// seek preview (#247): a file loads in one world only (test/seek-ui.test.mjs), and
// test/theme.test.js keeps the copy's code identical to this file's. It reads <html>'s attributes
// only, so no call forces a style or layout recalc (#201; a computed color-scheme did, in an
// observer, while a long chat unloaded). `data-theme` comes first: ChatGPT's in-place theme switch
// changes it while `data-appearance-mode` keeps its old value until a reload (#221, #225); then
// `data-appearance-mode`, then a `dark` or `light` class, then the OS preference.
(() => {
  // What an observer of the theme watches on <html>.
  const ATTRIBUTES = ['class', 'data-theme', 'data-appearance-mode'];
  const dark = () => {
    const root = document.documentElement;
    const named = [
      root.getAttribute('data-theme'),
      root.getAttribute('data-appearance-mode'),
      root.classList.contains('dark') ? 'dark' : root.classList.contains('light') ? 'light' : '',
    ].find((v) => v === 'dark' || v === 'light');
    return (
      (named ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
    );
  };
  globalThis.ButterTheme = { ATTRIBUTES, dark };
})();
