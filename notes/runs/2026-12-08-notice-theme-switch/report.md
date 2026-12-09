# Bookmark notice theme switch on live ChatGPT

The bookmark notice stayed light when ChatGPT switched to Dark on `main`. On the PR build, the
same mounted notice followed both Dark and Light in place. This meets the live verification
condition for `Closes #221` in [the bugfix workflow](../../../docs/bugfix.md#4-review-and-ship).

| Build | Revision |
|---|---|
| `origin/main` | `1ca72166927eb011f9dee60102268d3578e67707` |
| PR #226 | `86aecb19bd22f782d6462ae07740626bbc2a29e7` |

Both report Butter 0.1.0-alpha.23. The comparison used fixture `ats12` on Lab 2 in Chromium
157.0.8103.50. The send guard stayed on and the harness sent no messages. It loaded a fresh copy of
each unpacked build, saved one bookmark through the selection pill, and kept the expanded
first-save notice open while operating ChatGPT's Settings → Appearance. The harness used Space
on each theme radio and closed Settings after each measurement.

## Recordings

| Before | After |
|---|---|
| ![Main's light notice stays light against the dark page](before.gif) | ![The PR's notice changes with the page](after.gif) |

Each GIF is 384 × 216 px and 8.00 s, with 80 frames. The crop leaves enough of ChatGPT's background
to show the switch while excluding the browser chrome, sidebar and the bottom strip of the initial
capture. The bookmark excerpt was hidden for recording. Every published frame was inspected for
account names, chat titles, URLs and chat text.

## Live observations

Both picks changed `data-theme`, `data-accent-source` and `data-appearance-preset` on
`<html>` in all four comparison runs. `data-appearance-mode` remained `light`, and the observer
recorded no `class` or `style` mutations in the measurement windows. All eight checks sampled
the same mounted, visible notice about one second after the pick. The notice never auto-hid.
On `main`, `notice-light` passed because the notice had stayed light through Dark.

## Verdicts

The PR set and cleared `data-dark` after 41 ms and 44 ms on the first run, and after
43 ms and 41 ms on the repeat. The clock starts at the theme radio's keydown.

### lab1-attempt

```text
HARNESS ERROR (open fixture): locator.waitFor: Timeout 30000ms exceeded.
SUMMARY notice-theme-switch: 0 FAILs
PROCESS EXIT 2
```

[Full output](lab1-attempt.log)

### lab2-click-attempt

```text
HARNESS ERROR (pick Dark in ChatGPT Appearance): locator.click: Timeout 10000ms exceeded.
PASS bookmark-removed
PASS theme-restored
SUMMARY notice-theme-switch: 0 FAILs
PROCESS EXIT 2
```

[Full output](lab2-click-attempt.log)

### before-1

```text
FAIL notice-dark: the same host: true; ChatGPT data-theme: dark; notice data-dark: false
PASS notice-light
PASS bookmark-removed
PASS theme-restored
SUMMARY notice-theme-switch: 1 FAIL
PROCESS EXIT 1
```

[Full output](before-1.log)

### after-1

```text
PASS notice-dark
PASS notice-light
PASS bookmark-removed
PASS theme-restored
SUMMARY notice-theme-switch: 0 FAILs
PROCESS EXIT 0
```

[Full output](after-1.log)

### before-2

```text
FAIL notice-dark: the same host: true; ChatGPT data-theme: dark; notice data-dark: false
PASS notice-light
PASS bookmark-removed
PASS theme-restored
SUMMARY notice-theme-switch: 1 FAIL
PROCESS EXIT 1
```

[Full output](before-2.log)

### after-2

```text
PASS notice-dark
PASS notice-light
PASS bookmark-removed
PASS theme-restored
SUMMARY notice-theme-switch: 0 FAILs
PROCESS EXIT 0
```

[Full output](after-2.log)

## Off-script attempts

- Lab 1, selected by the unrestricted lock, timed out before the fixture's turns rendered. Restore
  put back the default build and left the composer empty but exited 3 after landing at ChatGPT's
  home screen. The lock was released.
- A separate Lab 2 setup attempt reached Appearance, then timed out clicking the Dark radio card.
  Undo, theme restore, lab restore and lock release succeeded. For the comparison, the harness used
  the settings radios' keyboard activation and suppressed Chromium's recovery popup.
- The four comparison runs held a single Lab 2 lock. Each removed its bookmark via Undo and
  restored the original light theme, including the cookie and `localStorage.theme`, before
  the final lab restore and release.

[Commands and observed output](commands.md)
