# Persisted data inventory

This is a factual implementation inventory, not a replacement privacy policy. The exact fields
are the allowlists in `seek/layout-codec.js` (layouts) and `bookmarks/model.js` (`ButterBookmarks.clean`,
bookmarks), which rebuild every row before it is written or returned.

No raw account id, auth token or cookie is persisted: accounts, conversations and messages are
stored as SHA-256 hashes. The only chat text persisted is a bookmark's excerpt: at most the first
three rendered lines, capped at 240 characters, of what the user bookmarked. All processing and
storage remain on the device; Butter has no network sender. Preview and source text live only in
page memory.

## Extension-origin IndexedDB: `butter-layouts-v1`

The service worker alone opens this database; content scripts reach it through runtime messages,
as their own IndexedDB would be chatgpt.com's origin. Uninstalling Butter removes it; clearing
chatgpt.com's site data does not.

Layout geometry expires 30 days after it was saved, even if recently used, and the least recently
used rows are evicted above 50,000,000 serialized bytes across all accounts. Nothing is read or
written while `butter.layoutConsent` is `pending` or `declined` (switching layouts on in the
popup's Experimental page grants it; `declined` is left from an in-page card removed in #158), and
pending usage reads zero. A Clear deletes every account's layouts but keeps settings and the
bounded control values; while saving stays on, new layouts can save again. Switching layouts off
deletes them and stops saving.

## Object store `bookmarks` (database version 2)

Written only when the user bookmarks a paragraph, and deleted only by the user (× on a rail card, Undo on its "Bookmark saved" notification, or
the popup's bookmark Clear, which empties the store for every account) or by uninstalling.
Bookmarks are independent of the layout setting, `layoutConsent`, expiry, the byte cap, eviction and layout Clear;
the Bookmarks switch hides bookmarks and stops new ones but deletes nothing.
