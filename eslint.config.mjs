// Undefined names, unused names and file length (max-lines, counting blank lines and comments).
// Formatting is Prettier's job.
import globals from 'globals';

export const maxLines = 500;

// Prefer splitting a file along a seam to raising its cap. A PR that adds or raises a cap needs a
// `- **Cap raised:** `<path>` <old or new> → <cap>: <reason>` item in its body, which
// scripts/check-pr-body.py reads; keep this literal to `'path': N,` entries, used elsewhere only as
// `Object.entries(maxLinesCaps)`, so that script can.
export const maxLinesCaps = {
  'extension/bookmarks/content.js': 549,
  'extension/seek/core-main.js': 570,
  'extension/seek/layout-cache-main.js': 798,
  'extension/seek/preview-main.js': 1142,
  'lab/harness/dev-capture-qa.mjs': 799,
  'lab/harness/popup-qa.mjs': 510,
  'test/dev-sources.test.js': 517,
  'test/height-cache-dom.test.js': 1303,
  'test/layout-storage.test.js': 530,
  'test/seek-landing.test.js': 914,
};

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
    ignores: [
      'extension/storage/layout-worker.js',
      'extension/branch/worker.js',
      'extension/dev/worker.js',
    ],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, chrome: 'readonly' },
    },
    rules,
  },
  // The service worker gets worker globals instead of window globals.
  {
    files: [
      'extension/storage/layout-worker.js',
      'extension/branch/worker.js',
      'extension/dev/worker.js',
    ],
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
      'extension/storage/layout-bridge.js',
      'extension/shared/settings.js',
      'extension/consent/layout-consent.js',
      'extension/bookmarks/notice.js',
      'extension/popup/popup.js',
      'extension/storage/layout-worker.js',
    ],
    languageOptions: { globals: { ButterStatus: 'readonly' } }, // defined in shared/status.js
  },
  {
    files: [
      'extension/consent/card.js',
      'extension/rail/rail.js',
      'extension/branch/ui.js',
      'extension/selection/pill.js',
      'extension/bookmarks/content.js',
      'extension/dev/toast.js',
    ],
    languageOptions: { globals: { ButterTheme: 'readonly' } }, // defined in shared/theme.js
  },
  {
    files: ['extension/consent/layout-consent.js', 'extension/bookmarks/notice.js'],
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
        ButterRailReach: 'readonly', // rail/reach.js
        ButterPreJump: 'readonly', // rail/pre-jump.js
        ButterRailStyle: 'readonly', // rail/style.js
        ButterRailCard: 'readonly', // rail/card.js
      },
    },
  },
  {
    // The rail model, the turn tracker, the jump, Reach, the rail's style and its card fall back to
    // their dependencies under node.
    files: [
      'extension/rail/model.js',
      'extension/rail/turns.js',
      'extension/rail/jump.js',
      'extension/rail/reach.js',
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
        ButterWash: 'readonly', // defined in bookmarks/wash.js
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
    files: ['extension/bookmarks/content.js', 'extension/branch/content.js'],
    languageOptions: { globals: { ButterPill: 'readonly' } }, // defined in selection/pill.js
  },
  {
    files: ['extension/branch/content.js', 'extension/branch/page.js'],
    languageOptions: { globals: { ButterLeaveGesture: 'readonly' } }, // shared/leave-gesture.js
  },
  {
    files: ['extension/branch/page.js'],
    languageOptions: { globals: { ButterRail: 'readonly' } }, // rail/rail.js: its reach
  },
  {
    files: ['extension/bookmarks/content.js', 'extension/branch/*.js'],
    languageOptions: { globals: { ButterPageReader: 'readonly' } }, // defined in page/reader.js
  },
  {
    // Command keys (commands/keys.js): content scripts after it in manifest order, and the worker
    // side, which storage/layout-worker.js loads after it.
    files: [
      'extension/bookmarks/content.js',
      'extension/branch/content.js',
      'extension/commands/worker.js',
    ],
    languageOptions: { globals: { ButterCommandKeys: 'readonly' } },
  },
  {
    // Loaded by storage/layout-worker.js, which defines the database, its requests and the queue.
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
    files: [
      'extension/seek/anchor-main.js',
      'extension/seek/layout-cache-main.js',
      'extension/seek/layout-persistence-main.js',
    ],
    languageOptions: { globals: { __butterLayoutCheck: 'readonly' } }, // defined in seek/layout-check-main.js
  },
  {
    files: ['extension/seek/layout-persistence-main.js', 'extension/storage/layout-worker.js'],
    languageOptions: { globals: { ButterLayoutCodec: 'readonly' } }, // defined in seek/layout-codec.js
  },
  {
    // Ask in branch: classic scripts in manifest order (logic, run, page, ui, content).
    files: ['extension/branch/*.js'],
    ignores: ['extension/branch/logic.js'],
    languageOptions: {
      globals: {
        ButterBranch: 'readonly',
        ButterBranchRun: 'readonly',
        ButterBranchPage: 'readonly', // page.js
        ButterBranchUI: 'readonly', // ui.js
      },
    },
  },
  {
    files: ['extension/branch/run.js'],
    languageOptions: { globals: { require: 'readonly' } }, // falls back to logic.js under node
  },
  {
    // New chat (#163): after page/reader.js, commands/keys.js, branch/page.js and new-chat/logic.js.
    files: ['extension/new-chat/content.js'],
    languageOptions: {
      globals: {
        ButterNewChat: 'readonly', // new-chat/logic.js
        ButterPageReader: 'readonly', // page/reader.js
        ButterBranchPage: 'readonly', // branch/page.js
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
  {
    // The store worker's queue and message handler, which dev/worker.js imports.
    files: ['extension/dev/worker.js'],
    languageOptions: { globals: { serial: 'readonly', handle: 'readonly' } },
  },
  // Files that also export themselves for node --test, behind a `typeof module` check.
  {
    files: [
      'extension/popup/model.js',
      'extension/shared/status.js',
      'extension/shared/leave-gesture.js',
      'extension/shared/leave-gesture-main.js',
      'extension/seek/seek-meta.js',
      'extension/seek/layout-codec.js',
      'extension/seek/layout-check-main.js',
      'extension/seek/core-main.js',
      'extension/branch/logic.js',
      'extension/branch/run.js',
      'extension/new-chat/logic.js',
      'extension/history/question-text.js',
      'extension/bookmarks/model.js',
      'extension/bookmarks/wash.js',
      'extension/bookmarks/session.js',
      'extension/rail/conversations.js',
      'extension/rail/wave.js',
      'extension/rail/grid.js',
      'extension/rail/model.js',
      'extension/rail/turns.js',
      'extension/rail/trip.js',
      'extension/rail/readiness.js',
      'extension/rail/jump.js',
      'extension/rail/reach.js',
      'extension/rail/pre-jump.js',
      'extension/rail/style.js',
      'extension/rail/card.js',
      'extension/page/reader.js',
      'extension/page/reader-main.js',
      'extension/dev/allowlist.js',
      'extension/dev/recorder.js',
      'extension/dev/sources.js',
      'extension/dev/rail-trace.js',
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
