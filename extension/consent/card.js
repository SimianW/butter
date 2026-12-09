// ISOLATED world. The shell for Butter's cards on the page: today only the bookmark notification
// (bookmarks/notice.js; the layout consent card that also used it was removed in #158). One look,
// palette, font, width and themes; each caller fills in its own copy and buttons.
// The card sits top right (#77, #161): 12 px below ChatGPT's 52 px header and 8 px left of the rail; it
// slides 16 px in from the right while it fades in, and under reduced motion only fades.
(() => {
  // The rail uses z-index 20: keep its ticks and hover card above this non-modal notification.
  const CSS = `

:host { all: initial; position: fixed; top: 64px; right: var(--note-right, 60px); width: 300px; z-index: 19; color-scheme: light; --body: 'ButterConsentNunito', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif; }
:host([hidden]) { display: none !important; }
.card { --card: #fffdf6; --ink: #1b170f; --ink-2: #5c5240; --line: rgb(27 23 15 / .16); --butter: #fbe07a; --butter-deep: #f2c23a; --track: #e3dac3;
box-sizing: border-box; padding: 14px 16px; border: 1.5px solid var(--line); border-radius: 16px; background: var(--card); color: var(--ink); box-shadow: 0 12px 28px rgb(0 0 0 / .14), 0 1px 2px rgb(0 0 0 / .08); font-family: var(--body); opacity: 0; transform: translateX(16px); transition: opacity 200ms ease-out, transform 200ms ease-out; }
:host([data-visible]) .card { opacity: 1; transform: none; }
:host([data-leaving]) .card { opacity: 0; transform: none; transition: opacity 160ms ease-out; }
:host([data-dark]) { color-scheme: dark; }
:host([data-dark]) .card { --card: #26211b; --ink: #ece3cf; --ink-2: #b3a78e; --line: rgb(236 227 207 / .14); --butter: #e3c766; --butter-deep: #c9a53f; --track: #3a3328; box-shadow: 0 12px 28px rgb(0 0 0 / .45), 0 1px 2px rgb(0 0 0 / .3); }
.d { font-size: 12px; font-weight: 500; color: var(--ink-2); line-height: 1.5; margin: 8px 0 0; }
a { color: var(--ink); font-weight: 700; text-decoration: underline; text-decoration-color: var(--butter-deep); text-decoration-thickness: 2px; text-underline-offset: 2px; }
.btns { display: flex; gap: 6px; justify-content: flex-end; margin-top: 12px; }
button { font: 700 12px var(--body); padding: 6px 14px; border: 0; border-radius: 999px; background: transparent; color: var(--ink-2); cursor: pointer; }
button:hover { background: var(--track); }
button.yes { background: var(--butter); color: #1b170f; }
button:focus-visible, a:focus-visible { outline: 3px solid var(--butter-deep); outline-offset: 3px; }
@media (width < 760px) { :host { left: 16px; right: 16px; width: calc(100% - 32px); } }
@media (prefers-reduced-motion: reduce) {
  .card { transform: none; transition: opacity 200ms ease-out; }
  :host([data-leaving]) .card { transition: opacity 160ms ease-out; } }
`;
  let font;
  // `tag` names the host element; `onClick(event)` gets every click inside the card; `css` is
  // added to its stylesheet.
  function ButterCard(tag, onClick, { css = '' } = {}) {
    let host,
      shadow,
      hideTimer,
      showing = false;
    // ChatGPT's theme, read from <html>'s attributes only, so no mutation forces a style recalc
    // (#221). data-theme comes first: ChatGPT's in-place switch changes it while
    // data-appearance-mode keeps its old value until a reload.
    const dark = () => {
      const root = document.documentElement;
      const named = [
        root.getAttribute('data-theme'),
        root.getAttribute('data-appearance-mode'),
        root.classList.contains('dark') ? 'dark' : root.classList.contains('light') ? 'light' : '',
      ].find((v) => v === 'dark' || v === 'light');
      host?.toggleAttribute(
        'data-dark',
        (named ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) ===
          'dark',
      );
    };
    const position = () => {
      if (!host || host.hidden) return;
      // 8 px left of the rail (rail/rail.js: its right inset and width).
      const rail = globalThis.ButterRail;
      host.style.setProperty(
        '--note-right',
        `${(rail?.inset?.() ?? 0) + (rail?.WIDTH ?? 52) + 8}px`,
      );
    };
    function mount() {
      host = document.createElement(tag);
      host.hidden = true;
      shadow = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      // Chromium does not register @font-face rules inside a shadow stylesheet. Register the
      // bundled face in the document font set, under a private name, for shadow-only use.
      if (!font) {
        font = new FontFace(
          'ButterConsentNunito',
          `url("${chrome.runtime.getURL('popup/fonts/nunito-latin.woff2')}")`,
          { weight: '200 900' },
        );
        document.fonts.add(font);
        font.load().catch(() => {});
      }
      style.textContent = CSS + css;
      shadow.append(style);
      const card = document.createElement('section');
      card.className = 'card';
      // A notification is announced politely and never takes focus.
      card.setAttribute('role', 'status');
      shadow.append(card);
      shadow.addEventListener('click', onClick);
      document.documentElement.append(host);
      new MutationObserver(dark).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'data-appearance-mode'],
      });
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () =>
        setTimeout(dark, 50),
      );
      addEventListener('resize', position);
      dark();
    }
    const self = {
      get showing() {
        return showing;
      },
      get host() {
        if (!host) mount();
        return host;
      },
      position,
      // The privacy policy link in `lang`, as the first-save card shows it.
      policy: (lang, link) =>
        `<a href="https://github.com/SimianW/butter/blob/main/PRIVACY${lang === 'zh' ? '.zh-CN' : ''}.md" target="_blank" rel="noopener noreferrer">${link}</a>`,
      // Replace the card's content with static `markup`, every time; returns the card element so
      // the caller sets page text (an excerpt) as textContent.
      set(lang, markup) {
        if (!host) mount();
        const card = shadow.querySelector('.card');
        card.lang = lang === 'zh' ? 'zh-CN' : 'en';
        card.innerHTML = markup;
        return card;
      },
      show() {
        if (showing) return;
        clearTimeout(hideTimer);
        showing = true;
        host.hidden = false;
        host.inert = false;
        host.removeAttribute('data-leaving');
        position();
        requestAnimationFrame(() => {
          if (showing) host.setAttribute('data-visible', '');
        });
      },
      hide(animate) {
        if (!host || !showing) return;
        showing = false;
        host.removeAttribute('data-visible');
        host.toggleAttribute('data-leaving', animate);
        // Disable controls immediately while retaining the fade; no invisible keyboard targets.
        host.inert = true;
        const finish = () => {
          host.hidden = true;
          host.removeAttribute('data-leaving');
        };
        if (animate) hideTimer = setTimeout(finish, 160);
        else finish();
      },
    };
    return self;
  }
  globalThis.ButterCard = ButterCard;
})();
