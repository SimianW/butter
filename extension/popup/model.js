// Pure popup formatting and confirmation state. No browser APIs.
(() => {
  // Any non-zero size under 1 KB reads "1 KB": the line never claims nothing is saved.
  const formatSize = (bytes) =>
    bytes >= 100_000
      ? `${(bytes / 1_000_000).toFixed(1)} MB`
      : `${bytes > 0 ? Math.max(1, Math.round(bytes / 1000)) : 0} KB`;
  // Bookmarks: "12 saved, about 4 KB".
  const formatBookmarks = ({ count = 0, bytes = 0 } = {}, lang = 'en') =>
    lang === 'zh'
      ? `已保存 ${count} 个，约 ${formatSize(bytes)}`
      : `${count} saved, about ${formatSize(bytes)}`;
  // The same bookmarks while the question rail is off, which hides them.
  const formatHidden = (count, lang = 'en') =>
    lang === 'zh' ? `${count} 个，导航条关闭时隐藏` : `${count} hidden while rail is off`;
  // The bookmarks row's Clear question, for `n` bookmarks.
  const confirmQuestion = (n, lang = 'en') =>
    lang === 'zh' ? `清除 ${n} 个书签？` : `Clear ${n} bookmark${n === 1 ? '' : 's'}?`;
  // What a storage row shows, in priority order: the question while it asks; "Cleared" for 2 s
  // after a clear; what it waits for (`waits`: the feature this row's feature needs is broken);
  // "Unavailable" when usage can't be read or the clear failed; the saved line and Clear; what it
  // needs; else the description. `needs` names the switch this row's feature needs while that
  // switch is off: what is saved is then hidden, and with nothing saved the row names the switch.
  const storageLine = ({
    clear = 'idle',
    available = true,
    count = 0,
    needs = '',
    waits = false,
  }) =>
    clear === 'confirm' || clear === 'clearing'
      ? 'confirm'
      : clear === 'done'
        ? 'cleared'
        : waits
          ? 'waits'
          : !available || clear === 'error'
            ? 'unavailable'
            : count > 0
              ? needs
                ? 'hidden'
                : 'saved'
              : needs
                ? 'needs'
                : 'description';
  // The manifest's version_name as written, for example 0.1.0-alpha.15.
  const versionLabel = (version) => version;
  // One machine per storage row.
  const clearFlow = (state, event) =>
    ({
      idle: { ask: 'confirm' },
      confirm: { cancel: 'idle', confirm: 'clearing' },
      clearing: { success: 'done', error: 'error' },
      done: { timeout: 'idle' },
      error: { ask: 'confirm' },
    })[state]?.[event] ?? state;
  // Retry the identical request: a new id on retry would clear what was saved since.
  async function storeRequest(send, request) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await send(request);
        if (!result || result.error) throw new Error(result?.error || 'storage');
        return result;
      } catch (error) {
        if (attempt === 2) throw error;
      }
    }
  }
  globalThis.ButterPopup = {
    formatBookmarks,
    formatHidden,
    confirmQuestion,
    storageLine,
    versionLabel,
    clearFlow,
    storeRequest,
  };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterPopup;
})();
