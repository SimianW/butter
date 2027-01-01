// The scripts lab fixtures inject for the rail (lab/harness/rail-scripts.mjs): every isolated-world
// script under rail/ in manifest order, after the rail's dependencies outside it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAIL_SCRIPTS, railScripts } from '../lab/harness/rail-scripts.mjs';

test("the rail's scripts follow the manifest, a new rail/ script included", () => {
  assert.deepEqual(RAIL_SCRIPTS, [
    'shared/theme.js',
    'bookmarks/model.js',
    'rail/conversations.js',
    'rail/wave.js',
    'rail/grid.js',
    'rail/window.js',
    'rail/card-state.js',
    'rail/model.js',
    'shared/leave-gesture.js',
    'rail/turns.js',
    'rail/rows.js',
    'rail/look.js',
    'rail/trip.js',
    'rail/readiness.js',
    'rail/landing.js',
    'rail/jump.js',
    'rail/style.js',
    'rail/card.js',
    'rail/keys.js',
    'rail/pointer.js',
    'rail/view.js',
    'rail/input.js',
    'rail/owner.js',
    'rail/frames.js',
    'rail/link.js',
    'rail/rail.js',
  ]);
  const manifest = {
    content_scripts: [
      { js: ['shared/status.js', 'bookmarks/model.js', 'rail/wave.js'] },
      { world: 'MAIN', js: ['rail/main-only.js'] },
      {
        js: [
          'rail/extra.js',
          'rail/model.js',
          'shared/leave-gesture.js',
          'rail/rail.js',
          'selection/pill.js',
        ],
      },
    ],
  };
  assert.deepEqual(railScripts(manifest), [
    'bookmarks/model.js',
    'rail/wave.js',
    'rail/extra.js',
    'rail/model.js',
    'shared/leave-gesture.js',
    'rail/rail.js',
  ]);
  // A manifest from before the leave gesture (#171) and the theme check (#201), with the seek card's
  // text, still reads, for historical baselines.
  const older = {
    content_scripts: [{ js: ['seek/seek-meta.js', 'bookmarks/model.js', 'rail/rail.js'] }],
  };
  assert.deepEqual(railScripts(older), ['seek/seek-meta.js', 'bookmarks/model.js', 'rail/rail.js']);
  assert.throws(() => railScripts({ content_scripts: [{ js: ['rail/rail.js', 'rail/x.js'] }] }));
});
