# Runtime API

The extension's internal contracts: the runtime messages to the service worker. Layout storage,
bookmarks and command-key requests carry `version: 1`, and another version gets that API's
protocol error; the Ask in branch, dev-build and popup status record (`butter-status-record`)
messages carry no version. Each worker file's header comment holds the rest of its behaviour.

## Layout storage API

Runtime messages to `storage/layout-worker.js`, never page events; an external extension cannot
call them.

| Request `type` | Additional fields | Successful response |
|---|---|---|
| `butter-layout-usage` | None | `{ conversations, bytes }` |
| `butter-layout-clear` | `requestId`: random UUID, reused on retry | `{ conversations: 0, bytes: 0 }` for that operation |
| `butter-layout-load` | `account`, `conv`: SHA-256 hashes | `{ generation, records }` for that partition |
| `butter-layout-put` | Same hashes, `generation` from load, compact `records` | `{ conversations, bytes }`; `{}` when an old generation is fenced |

Failures return `{ error: 'layout-storage' }` (retry the same request, the same clear `requestId`
included, up to three times, then show an unavailable state) or `{ error: 'layout-protocol' }`.

## Bookmarks store API

Runtime messages from content scripts to `bookmarks/worker.js`. Ids are SHA-256 hex, as layouts
hash them; the stored fields are in
[layout-storage-data.md](layout-storage-data.md#object-store-bookmarks-database-version-2).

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

Chrome suggests keys for at most four commands per extension: the store build has three and the
dev build four, so a fifth command needs its key planned (one without a suggested key, or one fewer
elsewhere). An update assigns a new command's suggested key as an install does, unless the reader
changed it or another extension holds the key.

How the keys were chosen:

- **Alt+Shift+M** (bookmark) is in neither Chrome's accelerator table nor ChatGPT's documented
  shortcuts. Alt+Shift+B, the dev build's key, is Chrome's own bookmarks-bar key on Windows and
  Linux.
- **Alt+Shift+Q** (Ask in branch), checked 2026-11-16: Chromium's accelerator table binds Alt+Shift
  with A, B, C, D, I, N, P, R, T, W, X and Z on Windows and Linux and no letter on a Mac. Only
  third-party lists of ChatGPT shortcuts could be read, none with Alt+Shift, so a live run checked
  it (2026-11-23): with Butter's command assigned, Chrome takes the chord before the page sees it;
  with no extension, ChatGPT's page prevents the keydown's default and the selection is gone about
  800 ms later. A reader who removes Butter's key gets that behaviour.
- **Alt+Shift+O** (new chat), checked 2026-11-23: free in Chromium's table (Chrome's Ctrl+Shift+O,
  the bookmark manager, is overridden by ChatGPT's own new chat). Unbound, it does nothing with the
  composer focused and types an "O" through ChatGPT's type-to-focus handler otherwise; a Chrome
  command takes it before the page sees it.

## Ask in branch handoff API

Runtime messages from content scripts to `branch/worker.js`, serialized on one queue, which prunes
expired rows before each request.

| Request `type` | Fields | Response |
|---|---|---|
| `butter-branch-put` | `id` (UUID), `job: { original, quote, question, target, answer? }`; `target` is the turn key of the selected reply's turn and `answer`, when present, the selected answer's message id, each a non-empty string of at most 200 characters | `{ ok: true }`, or `{ error: 'invalid' }` when the sender's tab doesn't show `original` or a field is missing or malformed |
| `butter-branch-claim` | `id` | `{ job }` once; then `{ missing: true }`, which is also what a row older than 60 s usually gets, as the prune has removed it; `{ error: 'sender' }` from the original tab or another conversation (the row is deleted either way) |

## Popup settings and status

Exercised feature failures are kept in `chrome.storage.session`, so a browser shutdown clears them.

## Dev card

The dev card's save button and New round go to the dev worker as `butter-dev-save` (with the
active `tabId`) and `butter-dev-new-round` runtime messages, which only the extension's own pages
may send.
