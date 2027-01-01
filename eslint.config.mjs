// Undefined names, unused names and file length (max-lines, counting blank lines and comments).
// Formatting is Prettier's job.
import globals from 'globals';

export const maxLines = 500;

// Prefer splitting a file along a seam to raising its cap.
export const maxLinesCaps = {};

const rules = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
};

export default [
  // lab/harness/ is linted for file length only. Every git-ignored folder is ignored here too
  // (test/check-scope.test.mjs), and so is .claude/, which holds agent worktrees, each a full copy
  // of the repo.
  {
    ignores: [
      'lab/*',
      '!lab/harness/',
      'lab/harness/scratch/',
      'lab/harness/results/',
      'lab/harness/recordings/',
      'lab/harness/logs/',
      '**/mockups/',
      '**/__pycache__/',
      '.claude/',
      'node_modules/',
      '**/dist/',
      'design/',
      'docs/diagnostics/',
    ],
  },
  {
    files: ['extension/**/*.js'],
    ignores: ['extension/storage/worker.js', 'extension/dev/worker.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, chrome: 'readonly' },
    },
    rules,
  },
  // The service worker gets worker globals instead of window globals.
  {
    files: ['extension/storage/worker.js', 'extension/dev/worker.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.serviceworker, chrome: 'readonly' },
    },
    rules,
  },

  // Content scripts, popup and worker are classic scripts: a later script reads a global that an
  // earlier one (in manifest.json, popup.html or importScripts order) defines.
  {
    files: [
      'extension/shared/settings.js',
      'extension/bookmarks/notice.js',
      'extension/popup/popup.js',
      'extension/storage/worker.js',
    ],
    languageOptions: { globals: { ButterStatus: 'readonly' } }, // defined in shared/status.js
  },
  {
    files: [
      'extension/consent/card.js',
      'extension/rail/rail.js',
      'extension/selection/pill.js',
      'extension/bookmarks/marker.js',
      'extension/dev/toast.js',
    ],
    languageOptions: { globals: { ButterTheme: 'readonly' } }, // defined in shared/theme.js
  },
  {
    files: ['extension/bookmarks/notice.js'],
    languageOptions: { globals: { ButterCard: 'readonly' } }, // defined in consent/card.js
  },
  {
    files: ['extension/rail/rail.js'],
    languageOptions: {
      globals: {
        ButterRailModel: 'readonly', // defined in rail/model.js
        ButterRailTurns: 'readonly', // rail/turns.js
        ButterRailTrip: 'readonly', // rail/trip.js
        ButterRailJump: 'readonly', // rail/jump.js
        ButterRailLook: 'readonly', // rail/look.js
        ButterRailLanding: 'readonly', // rail/landing.js
        ButterRailStyle: 'readonly', // rail/style.js
        ButterRailFrames: 'readonly', // rail/frames.js
        ButterRailLink: 'readonly', // rail/link.js
      },
    },
  },
  {
    // The rail's view and where it runs: content scripts before rail/rail.js, and the pages
    // rail/frame.html and rail/sheet.html, each of which loads what it reads.
    files: [
      'extension/rail/view.js',
      'extension/rail/frames.js',
      'extension/rail/frame.js',
      'extension/rail/sheet.js',
    ],
    languageOptions: {
      globals: {
        ButterRailModel: 'readonly', // rail/model.js
        ButterRailStyle: 'readonly', // rail/style.js
        ButterRailCard: 'readonly', // rail/card.js
        ButterRailView: 'readonly', // rail/view.js
        ButterRailOwner: 'readonly', // rail/owner.js
        ButterRailPointer: 'readonly', // rail/pointer.js
        ButterRailInput: 'readonly', // rail/input.js
        ButterRailKeys: 'readonly', // rail/keys.js
        ButterRailHello: 'readonly', // rail/hello.js
      },
    },
  },
  {
    // The rail model, its card's state, the turn tracker, the jump, the rail's style and its card fall back to their
    // dependencies under node.
    files: [
      'extension/rail/model.js',
      'extension/rail/card-state.js',
      'extension/rail/turns.js',
      'extension/rail/jump.js',
      'extension/rail/style.js',
      'extension/rail/card.js',
    ],
    languageOptions: { globals: { require: 'readonly' } },
  },
  {
    files: ['extension/bookmarks/content.js'],
    languageOptions: {
      globals: {
        ButterBookmarks: 'readonly', // defined in bookmarks/model.js
        ButterParagraph: 'readonly', // defined in bookmarks/paragraph.js
        ButterBookmarkMarker: 'readonly', // defined in bookmarks/marker.js
      },
    },
  },
  {
    files: ['extension/bookmarks/content.js'],
    languageOptions: {
      globals: {
        ButterBookmarkStore: 'readonly', // defined in bookmarks/client.js
        ButterBookmarkSession: 'readonly', // defined in bookmarks/session.js
      },
    },
  },
  {
    files: ['extension/bookmarks/session.js'],
    languageOptions: { globals: { require: 'readonly' } }, // falls back to model.js under node
  },
  {
    files: ['extension/bookmarks/content.js'],
    languageOptions: { globals: { ButterPill: 'readonly' } }, // defined in selection/pill.js
  },
  {
    files: ['extension/bookmarks/content.js', 'extension/bookmarks/marker.js'],
    languageOptions: { globals: { ButterPageReader: 'readonly' } }, // defined in page/reader.js
  },
  {
    // Command keys (commands/keys.js): content scripts after it in manifest order, and the worker
    // side, which storage/worker.js loads after it.
    files: ['extension/bookmarks/content.js', 'extension/commands/worker.js'],
    languageOptions: { globals: { ButterCommandKeys: 'readonly' } },
  },
  {
    // Loaded by storage/worker.js, which defines the database, its requests and the queue.
    files: ['extension/bookmarks/worker.js'],
    languageOptions: {
      globals: {
        ...globals.serviceworker,
        ButterBookmarks: 'readonly',
        database: 'readonly',
        request: 'readonly',
        serial: 'readonly',
      },
    },
  },
  {
    files: ['extension/popup/popup.js'],
    languageOptions: { globals: { ButterPopup: 'readonly' } }, // defined in popup/model.js
  },
  {
    // New chat (#163): after page/reader.js, commands/keys.js and new-chat/logic.js.
    files: ['extension/new-chat/content.js'],
    languageOptions: {
      globals: {
        ButterNewChat: 'readonly', // new-chat/logic.js
        ButterPageReader: 'readonly', // page/reader.js
        ButterCommandKeys: 'readonly', // commands/keys.js
      },
    },
  },
  {
    // Fall back to allowlist.js under node.
    files: ['extension/dev/sources.js', 'extension/dev/recorder.js'],
    languageOptions: { globals: { require: 'readonly' } },
  },
  {
    // Dev build only (extension/dev/, left out of the store package).
    files: ['extension/dev/recorder-main.js', 'extension/dev/worker.js', 'extension/dev/toast.js'],
    languageOptions: {
      globals: {
        ButterDevRecorder: 'readonly', // dev/recorder.js
        ButterDevSources: 'readonly', // dev/sources.js
        ButterStatus: 'readonly', // shared/status.js
      },
    },
  },
  // Files that also export themselves for node --test, behind a `typeof module` check.
  {
    files: [
      'extension/popup/model.js',
      'extension/shared/status.js',
      'extension/shared/leave-gesture.js',
      'extension/new-chat/logic.js',
      'extension/history/question-text.js',
      'extension/bookmarks/model.js',
      'extension/bookmarks/session.js',
      'extension/rail/conversations.js',
      'extension/rail/wave.js',
      'extension/rail/grid.js',
      'extension/rail/window.js',
      'extension/rail/card-state.js',
      'extension/rail/model.js',
      'extension/rail/turns.js',
      'extension/rail/rows.js',
      'extension/rail/look.js',
      'extension/rail/trip.js',
      'extension/rail/readiness.js',
      'extension/rail/landing.js',
      'extension/rail/jump.js',
      'extension/rail/style.js',
      'extension/rail/card.js',
      'extension/rail/link.js',
      'extension/page/reader.js',
      'extension/dev/allowlist.js',
      'extension/dev/recorder.js',
      'extension/dev/sources.js',
      'extension/dev/rail-trace.js',
      'extension/storage/legacy-cleanup.js',
    ],
    languageOptions: { globals: { module: 'readonly' } },
  },

  {
    files: ['test/**/*.{js,mjs,cjs}'],
    languageOptions: { globals: { ...globals.node } },
    rules,
  },
  // Every linted file stays at or under maxLines, except the capped files, which may only shrink.
  { files: ['**/*.{js,mjs,cjs}'], rules: { 'max-lines': ['error', { max: maxLines }] } },
  ...Object.entries(maxLinesCaps).map(([file, max]) => ({
    files: [file],
    rules: { 'max-lines': ['error', { max }] },
  })),
];
