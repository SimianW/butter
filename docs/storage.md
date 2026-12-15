# Persisted data inventory

This is a factual implementation inventory, not a replacement privacy policy. The exact fields
are the allowlist in `bookmarks/model.js` (`ButterBookmarks.clean`), which rebuilds every row
before it is written or returned.

No raw account id, auth token or cookie is persisted: accounts, conversations and messages are
stored as SHA-256 hashes. The only chat text persisted is a bookmark's excerpt: at most the first
three rendered lines, capped at 240 characters, of what the user bookmarked. All processing and
storage remain on the device; Butter has no network sender. Preview and source text live only in
page memory.

## Extension-origin IndexedDB: `butter-layouts-v1`

The service worker (`storage/worker.js`) alone opens this database; content scripts reach it
through runtime messages, as their own IndexedDB would be chatgpt.com's origin. Uninstalling
Butter removes it; clearing chatgpt.com's site data does not. The `unlimitedStorage` permission,
which Chrome shows no warning for, exempts it from quota eviction, so bookmarks are not lost under
disk pressure.

The name is from the saved layouts it held until database version 3, whose upgrade deleted them:
the `geometry` store and the layouts' keys in `state`. Version 3 has two stores: `bookmarks`, and
`state`, which holds the last 64 bookmark Clear request ids (`bookmarkClears`), so that a retried
Clear does not delete bookmarks saved after the first one went through.

## Object store `bookmarks` (database version 2)

Written only when the user bookmarks a paragraph, and deleted only by the user (× on a rail card,
Undo on its "Bookmark saved" notification, or the popup's bookmark Clear, which empties the store
for every account) or by uninstalling. Bookmarks do not expire and have no byte cap; the Bookmarks
switch hides bookmarks and stops new ones but deletes nothing.
