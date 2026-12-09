# Extension layout storage

Decision date: 2026-11-03. Use extension-origin IndexedDB in an MV3 service worker,
with a small ISOLATED-world event/runtime bridge. Keep one MAIN-world layout cache module.

## Backend and permissions

- [`chrome.storage.local`](https://developer.chrome.com/docs/extensions/reference/api/storage#storage_areas)
  has a 10 MB quota (5 MB through Chrome 113), measured by JSON values plus keys. A guaranteed
  50 MB cache therefore needs `unlimitedStorage` if that backend is used.
- [Storage and cookies](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies#persistence)
  says extension web storage otherwise has normal quotas and can be evicted. `unlimitedStorage`
  exempts both extension and web storage from quota restrictions and eviction. IndexedDB is
  [available in service workers](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies#access_in_service_workers),
  so no offscreen document or additional host permission is needed.
- Chrome's official [permissions and warning list](https://developer.chrome.com/docs/extensions/reference/permissions-list#unlimitedStorage)
  lists `unlimitedStorage` without a warning. Entries that produce warnings explicitly show
  “Warning displayed”; this one does not. It grants quota exemptions for `chrome.storage.local`,
  IndexedDB, Cache Storage and OPFS. It adds no install/update permission warning.
- [Permission warning guidelines](https://developer.chrome.com/docs/extensions/develop/concepts/permission-warnings)
  says adding a permission **that triggers a warning** disables an extension until accepted.
  Since `unlimitedStorage` has no warning, adding it alone does not trigger that disablement.
  This conclusion follows the current MV3 reference and warning list, not the obsolete Chrome Apps
  offline-storage article. Unpacked lab validation does not simulate a Web Store update.

The choice is about the data shape. The measured 12-turn fixture contains roughly 350 KB per
layout after compact encoding; 50 MB holds roughly 140 such layouts and over 1,600
per-turn rows, or more shorter conversations. IndexedDB gives an account/conversation index and transactional per-record updates,
TTL deletion and LRU eviction. A `chrome.storage.local` design would also work, including direct
content-script access and popup `getBytesInUse()`, but needs either a separately synchronized row
index or an all-keys scan and coordinated non-transactional deletes/puts to enforce a global cap.
The indexed, transactional row model is a better fit here. Popup access without a chat tab is
available with both backends and is not a reason for choosing IndexedDB.

A content script's `indexedDB` is the site's origin, including from the ISOLATED world, so every
layout read and write goes through the service worker.
IndexedDB has no fixed 10 MB ceiling: 50 MB can fit without `unlimitedStorage`, but its normal
quota and eviction behavior are not a guarantee. The warning-free permission avoids those
quota/eviction heuristics.

Losing the worker's globals cannot lose layout data or clear fencing. OS disk exhaustion can still
reject writes; warm preview keeps working.

Web Store review justification: “Butter uses unlimitedStorage to cache up to 50 MB of local,
account-partitioned layout geometry for smooth seeking in long ChatGPT conversations; it stores
no chat text and enforces its own 30-day expiry and 50 MB limit.”

## Threat model

Account partitioning prevents accidental mixing between accounts in one browser profile.
It is not a defense against script running on chatgpt.com, which already controls the signed-in
account; account hashes are not authentication. Requests from the page are therefore untrusted.

## Data and loading

Each row is self-contained, so rows can be updated and expired or evicted independently. The last
64 clear ids are deduplicated durably, a window sized for a client's immediate retries of a lost
response, so such a retry does not delete layouts written after the original clear. The runtime
contract is in the [runtime API](runtime-api.md#layout-storage-api); the persisted fields and
retention in [the data inventory](layout-storage-data.md).

## Closing and reopening

The ISOLATED bridge (`storage/layout-bridge.js`) is open only while Butter is on (not paused),
Remember long-chat layouts is granted and Smoother scrolling is on. Closed, the page loads and
writes no saved layouts and nothing reaches the worker; the worker does not look at Butter's
master switch or at Smoother scrolling, so it keeps what is saved, to use again on reopening.

The MAIN-world store retires its setup on a close, a Clear and an account change, which aborts a
setup still running. After a reopen or a Clear it asks for the open chat's texts again
(`butter-layout-texts-request`, also sent when the account first becomes known), and
`seek/preview-texts-main.js` answers from its cache of the conversation data. That cache is emptied
on an account change and on a page write, so the store keeps no texts of its own to replay and
none cross either.
