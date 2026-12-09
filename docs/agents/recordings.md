# Recordings

A recording is a GIF that shows a behaviour happening on the page. A harness script makes it, so
the same steps run again on another build. Two cases need one.

## A bug claim

Before you tell the user that you found or reproduced a bug they can see, record the bug happening
and show them the GIF. Without a recording the claim is "not reproduced": say that, and say what
you have instead (the user's capture, a red test).

## A PR with a visible change

A new feature, a changed look, or a fixed bug the user could see. The PR body's Evidence section
shows the same steps on both builds:

```markdown
| Before (`main` at `<sha>`) | After (`<sha>`) |
|---|---|
| ![before](https://raw.githubusercontent.com/SimianW/butter/<asset-sha>/<date>-<slug>/before.gif) | ![after](https://raw.githubusercontent.com/SimianW/butter/<asset-sha>/<date>-<slug>/after.gif) |
```

For a bug fix, `before.gif` is the bug claim's recording. For a new feature, it shows the page
without the feature. A PR with nothing to see writes `No visible change` in Evidence.

Done when: both GIFs play in the PR's preview and show the same steps.

## Making and uploading one

Record at the first seam in [seams.md](seams.md) that shows the behaviour. On the live lab, copy
`lab/harness/rail-demo.mjs` and its `CROP`, and load a fixture chat from the lab's README.

Convert to a GIF of at most 10 s, 800 px wide and 3 MB. When the behaviour needs longer, save the
`.mp4` beside it and link it under the GIF.

Never commit recordings, screenshots, logs, or other lab run data to a code PR or `main`. Upload
the finished GIFs/MP4s/screenshots to the orphan `pr-assets` branch with
`scripts/upload-pr-asset.py`:

```sh
python3 scripts/upload-pr-asset.py --slug <date>-<slug> before.gif after.gif
```

The script commits the files to `origin/pr-assets` without touching your worktree or PR diff and
prints one permanent `raw.githubusercontent.com` URL per file, pinned to the asset commit SHA.

## Privacy

This repo is public. Watch each GIF before you upload it: it shows no account name, chat title,
URL or real chat text. The user's own screen recordings and bug files stay out of the repo and the
PR; describe them in words.
