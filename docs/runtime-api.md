# Runtime API

The extension's internal contracts: the runtime messages to the service worker. Bookmarks and
command-key requests carry `version: 1`, and another version gets that API's
protocol error; the dev-build and popup status record (`butter-status-record`) messages carry no
version. Each worker file's header comment holds the rest of its behaviour.

## Bookmarks store API

Runtime messages from content scripts to `bookmarks/worker.js`. Ids are SHA-256 hex; the stored
fields are in [storage.md](storage.md#object-store-bookmarks).

| Request `type` | Fields | Response |
|---|---|---|
| `butter-bookmark-list` | `account`, `conv` | `{ bookmarks }` for that conversation |
| `butter-bookmark-create` | `bookmark` | `{ bookmark, created }`; the same paragraph and range returns the existing one with `created: false` |
| `butter-bookmark-delete` | `account`, `conv`, `key` | `{ deleted }` |
| `butter-bookmark-usage` | None | `{ count, bytes }` over the whole store |
| `butter-bookmark-clear` | `requestId`: random UUID, reused on retry | `{ count: 0, bytes: 0 }`; a retried id clears nothing again and returns the current usage |

Errors: `bookmark-identity` (unknown or raw ids), `bookmark-protocol` (a malformed bookmark or
another version), `bookmark-storage` (retry the same request up to three times) and
`bookmark-sender` (usage or clear from a content script).

## Command keys

Butter's Chrome commands are the closed list `ButterCommandKeys.COMMANDS` in `commands/keys.js`.
The worker side, `commands/worker.js`, and the page side speak two messages:

| Message `type` | Direction and fields | Response |
|---|---|---|
| `butter-command` | Worker → the tab the key was pressed in: `command` (a listed name) | None; a tab with no content script (not ChatGPT) rejects it, which the worker ignores |
| `butter-command-key` | Page → worker: `command` | `{ shortcut }`: the key Chrome reports for that command, `''` when it has none or is not listed; another protocol version gets `{ error: 'command-protocol' }`, another extension no answer |

Chrome suggests keys for at most four commands per extension: the store build has two and the dev
build three, so a fifth command needs its key planned (one without a suggested key, or one fewer
elsewhere). An update assigns a new command's suggested key as an install does, unless the reader
changed it or another extension holds the key.

How the keys were chosen:

- **Alt+Shift+M** (bookmark) is in neither Chrome's accelerator table nor ChatGPT's documented
  shortcuts. Alt+Shift+B, the dev build's key, is Chrome's own bookmarks-bar key on Windows and
  Linux.
- **Alt+Shift+O** (new chat), checked 2026-11-23: free in Chromium's table (Chrome's Ctrl+Shift+O,
  the bookmark manager, is overridden by ChatGPT's own new chat). Unbound, it does nothing with the
  composer focused and types an "O" through ChatGPT's type-to-focus handler otherwise; a Chrome
  command takes it before the page sees it.

## Popup settings and status

Exercised feature failures are kept in `chrome.storage.session`, so a browser shutdown clears them.

## Dev card

The dev card's save button and New round go to the dev worker as `butter-dev-save` (with the
active `tabId`) and `butter-dev-new-round` runtime messages, which only the extension's own pages
may send.
