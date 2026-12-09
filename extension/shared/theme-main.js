// MAIN world, before seek/preview-main.js. The MAIN world's copy of shared/theme.js
// (`ButterTheme`), for the seek preview's dark or light (#247): a file loads in one world only
// (test/seek-ui.test.mjs), so this is the other copy, and test/theme.test.js keeps its code
// identical to theme.js's below this header. The order and why are in theme.js.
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
