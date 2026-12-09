# Notice theme switch commands

Run from the worktree. The lab harness takes the extension directory as its source and
copies it to a temporary location that Snap Chromium can read.

```sh
mkdir -p /tmp/butter-main-221
git archive origin/main extension | tar -x -C /tmp/butter-main-221
git rev-parse origin/main HEAD
node --check lab/harness/notice-theme-switch-live.mjs
```

The archive and syntax check printed nothing and exited 0. The revisions were

```text
1ca72166927eb011f9dee60102268d3578e67707
86aecb19bd22f782d6462ae07740626bbc2a29e7
```

## First lab attempt

```sh
B=~/.local/share/chatgpt-lab/bin
LAB=$("$B/lab-lock" acquire --lab auto --owner fix221 --wait 1800)
LAB_OWNER=fix221 LAB_ID="$LAB" EXT=/tmp/butter-main-221/extension \
  VIDEO="$PWD/lab/harness/recordings/notice-theme-221/before-1.mp4" \
  node lab/harness/notice-theme-switch-live.mjs
"$B/lab-restore" --lab "$LAB" --owner fix221
"$B/lab-lock" release --lab "$LAB" --owner fix221
```

The lock returned `1`. The harness timed out waiting for the fixture's chat turns and exited 2.
[Harness output](lab1-attempt.log)

The restore restarted Chromium with the lab's default extension and flags, left one ChatGPT
tab and an empty composer, and returned exit 3 because the tab ended at ChatGPT's landing page
instead of the configured home chat. The release returned exit 0 and printed

```json
{"lab": 1, "lab_released": true, "perf_released": false}
```

## Appearance click attempt

```sh
LAB=$("$B/lab-lock" acquire --lab auto --owner fix221 --wait 1800 --needs-fixture ats12)
LAB_OWNER=fix221 LAB_ID="$LAB" FIXTURE=ats12 EXT=/tmp/butter-main-221/extension \
  VIDEO="$PWD/lab/harness/recordings/notice-theme-221/before-1.mp4" \
  node lab/harness/notice-theme-switch-live.mjs
"$B/lab-restore" --lab "$LAB" --owner fix221
"$B/lab-lock" release --lab "$LAB" --owner fix221
```

The lock returned `2` after 467 s. The harness reached ChatGPT Appearance, timed out trying
to click the Dark radio's parent, then undid the save and restored the theme. The capture also
showed Chromium's crash-recovery popup overlapping the notice.
[Harness output](lab2-click-attempt.log)

Lab restore exited 0. The release exited 0 and printed

```json
{"lab": 2, "lab_released": true, "perf_released": false}
```

## Repository checks

```sh
npm run check
```

The worktree already had `node_modules`. Formatting and ESLint passed, followed by

```text
ℹ tests 1240
ℹ suites 0
ℹ pass 1240
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 193606.985696
Ran 235 tests in 19.737s

OK
OK: 0.1.0-alpha.23 / 0.1.0.23; manifest, READMEs, and changelog agree.
NPM CHECK EXIT 0
```

## Comparison under one lock

```sh
raw="$PWD/lab/harness/recordings/notice-theme-221"
out="$PWD/notes/runs/2026-12-08-notice-theme-switch"
LAB=$("$B/lab-lock" acquire --lab auto --owner fix221 --wait 1800 --needs-fixture ats12)
for run in before-1 after-1 before-2 after-2; do
  case "$run" in
    before-*) ext=/tmp/butter-main-221/extension ;;
    after-*) ext="$PWD/extension" ;;
  esac
  video=
  if [[ "$run" == *-1 ]]; then video="$raw/$run.mp4"; fi
  LAB_OWNER=fix221 LAB_ID="$LAB" FIXTURE=ats12 EXT="$ext" VIDEO="$video" \
    node lab/harness/notice-theme-switch-live.mjs
done
"$B/lab-restore" --lab "$LAB" --owner fix221
"$B/lab-lock" release --lab "$LAB" --owner fix221
```

The lock returned `2` after 1592 s. The wrapper logged each process's exit code.
[Before 1](before-1.log) · [After 1](after-1.log) · [Before 2](before-2.log) · [After 2](after-2.log)

```text
LAB RESTORE EXIT 0
{"lab": 2, "lab_released": true, "perf_released": false}
LOCK RELEASE EXIT 0
```

## GIFs

```sh
for build in before after; do
  ffmpeg -hide_banner -loglevel error -y -i "$raw/$build-1.mp4" \
    -filter_complex_threads 1 \
    -filter_complex 'crop=384:216:0:0,fps=10,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a' \
    "$out/$build.gif"
  stat --format='%n %s bytes' "$out/$build.gif"
done
```

FFmpeg exited 0 on both. Frame inspection found 80 frames and 8.00 s in each GIF.

```text
notes/runs/2026-12-08-notice-theme-switch/before.gif 84371 bytes
notes/runs/2026-12-08-notice-theme-switch/after.gif 244199 bytes
```
