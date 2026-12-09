# Placeholder variants (#131)

With Butter, a long streamed answer is far taller once it finishes than it is natively: most of
its answer blocks are skipped before they ever render (`data-butter-unrendered`), and each kept
the placeholder from `contain-intrinsic-size: auto 120px` (`extension/stream/containment.css`)
until it came into view, before the fix. These patches are the candidate fixes, kept as `git diff` patches against
`extension/` so they follow the current code; `leave` (today's build, no patch) is the control.
The fix took the fixed variant's 34 px, so `leave` now builds 34 px too and `fixed` differs from it
only with `--px`; the patches are rebased onto that rule.

- `fixed.patch`: changes only `containment.css`. The answer-block rule's value becomes
  `auto 34px` (it was `auto 120px` before the fix); the turn rule (`auto 1500px`) stays. The value sizes the block's content box, so a
  display-math block (32 px of padding) is held at 66 px. 34 px is 1.5 to 3 px above the best fixed
  values in the survey of 45 real answers (31 to 32.5 px), and no surveyed block has that content
  height: the veil's height watch (`offscreen.js`, `sized`) takes a plain block as rendered when its
  height is 0.5 px or more off the placeholder (read from computed style), so a block whose real
  content height is within 0.5 px of it is not unveiled by the watch and waits for the state-change
  event (32 and 32.5 px match about 2% of real blocks). See the collision table of
  `harness/placeholder-sim.mjs` and
  [stage 1](https://github.com/SimianW/butter/blob/b32cdf2985fe6f09f000fd8942aaa0ad8bc78b38/notes/runs/2026-11-30-placeholder-height/stage-1-survey/sim2-summary.md).
  Stage 3 ran this patch at 42.5 px (`--px 42.5`), the first estimate.
- `adaptive.patch`: `containment.css` reads the placeholder from `var(--butter-ph, 120px)`.
  `offscreen.js` sets `--butter-ph` on an answer root (the block's parent) the first time one of
  its blocks is skipped before it ever rendered in a streaming turn, just before that block is
  veiled. The value is the mean border-box height of the root's blocks that have rendered, when at
  least 8 have: rounded to one decimal, moved off an integer by 0.5, and clamped to 24..240. It is
  set once per root and never changed. The height watch reads the placeholder from computed style,
  so a later change would not unveil the veiled blocks, but it would resize every one of them.
  (The earlier reason, that a change would unveil them all and take the completion frame from about
  670 ms back to about 1.9 s, held for the watch that took a block's first report as its placeholder.)

## Building

```sh
node lab/harness/placeholder-variants.mjs <leave|fixed|adaptive> ~/snap/chromium/common/<dir> [--px <N>]
```

This copies `extension/` to `<dir>/butter`, applies the patch (`leave` applies none) and appends
`+ph.<name>` to the manifest's `version_name` (`+ph.fixed34`, `+ph.adaptive`), so
`chrome://extensions` shows which build is loaded. `--px` sets the fixed variant's value instead
of the patch's. When a patch does not apply, or leaves a file it names unchanged, the script exits
1 and builds nothing, so a variant is never silently the unpatched build; an earlier build in
that folder stays as it was. Update the patch when that happens.

The lab's Chromium is a snap and cannot read hidden folders or `/tmp`: put builds under
`~/snap/chromium/common/`, then load one with `EXT=~/snap/chromium/common/<dir>/butter`.

`node lab/harness/placeholder-variants-dry.mjs` checks all three builds headless on a synthetic
stream, with no ChatGPT and no lab lock. Run it after changing a patch.
