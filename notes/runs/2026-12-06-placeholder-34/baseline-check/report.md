**(A) The slow baseline reproduced with the stock harness.** Main recorded 28,496.2 ms of stream blocking. All six observed ChatGPT script hashes match stream-cause, including five that changed since acceptance. The exact cause of the added rendering work remains unresolved.

**(B) skipped: baseline not restored.**

## Stream measurements

The historical groups show median [min–max]. The ≥100 ms column shows frame counts with their blocking milliseconds. The ResizeObserver column shows forced style/layout milliseconds with the number of ChatGPT script attributions with nonzero forced time.

| Run or reference | Stream blocking (ms) | Stream LoAFs | Median style/layout to end (ms) | Frames ≥100 ms (blocking ms) | ChatGPT ResizeObserver forced ms (entries) |
| --- | --- | --- | --- | --- | --- |
| Acceptance main (3) | 1,626.7 [1,587.6–1,767.5] | 143 [142–155] | 31.4 [31.3–31.6] | 18 (1,167.1) | 136.5 (9) |
| Stream-cause main (3 streams free of flagged load) | 28,521.6 [28,340.4–28,711.4] | 349 [348–351] | 97.9 [97.9–99.4] | 226 (25,851.5) | 640.4 (9) |
| [Baseline check main](a-main.log) | 28,496.2 | 354 | 95.35 | 228 (25,822.6) | 650.7 (10) |
| Acceptance native | 10,536.7 | 451 | 6.4 | 93 (6,354.4) | 166.5 (15) |
| [Baseline check native](a-native.log) | 75,623.0 | 272 | 94.35 | 237 (75,594.5) | 4,335.4 (11) |

Native also slowed, from 10,536.7 to 75,623.0 ms of blocking, with zero flagged host-load samples. Its frame count moved from 451 to 272, and median style/layout-to-end from 6.4 to 94.35 ms.

## Environment comparison

| Check | Acceptance | Baseline check |
| --- | --- | --- |
| Browser version | Version absent from replay logs. The Chromium snap symlink predates both rounds. | Chromium 157.0.8103.50 (snap revision 3593). The revision symlink dates to November 19. |
| Lab, profile and launch | Lab 2. Restore recorded zero extra flags. Launcher and lab config predate both rounds. | Lab 2, display `:98`, same configured profile, no extra lab flags. Requested window 1,600 × 1,000 px. The running browser also exposes `--disable-features=TFLiteLanguageDetectionEnabled`, which the historical logs did not enumerate. |
| Viewport | Scrollable area 1,258 × 912 px from the capture. Device pixel ratio absent. | Scrollable area 1,258 × 912 px. Browser window 1,599 × 999 px, page viewport 1,599 × 912 px, device pixel ratio 1. |
| Extensions | One unpacked Butter copy per extension run and no extension in the native reference. | Same launch setup. Main reported only its pinned unpacked Butter copy. The native replay used empty `EXT`. |
| GPU and compositing | Lab documentation records software rendering. No per-run GPU snapshot. | CDP reports ANGLE with Mesa llvmpipe. GPU compositing and rasterization are both `disabled_software`. |
| ChatGPT frontend | Full build ID absent. Asset hashes below come from LoAF script attribution. | Build ID absent. All six main asset hashes match stream-cause. Five changed since acceptance. |

The table compares shared numeric asset IDs. A changed filename hash indicates a different delivered script asset. Attribution covers the scripts Chromium exposed during LoAFs.

| Asset ID | Acceptance main | Stream-cause main | Baseline check main | Baseline check native |
| --- | --- | --- | --- | --- |
| 344106 | 909707258c | d6c464252a | d6c464252a | d6c464252a |
| 403331 | 40d111fdca | 40d111fdca | 40d111fdca | 40d111fdca |
| 405789 | 348612fad8 | c3fb1282ac | c3fb1282ac | c3fb1282ac |
| 841255 | 19d87090ab | 041551f0b7 | 041551f0b7 | 041551f0b7 |
| 878089 | c2282cae36 | 4554b95553 | 4554b95553 | 4554b95553 |
| 903884 | cef0de3217 | f651e584c6 | f651e584c6 | f651e584c6 |

## Method and checks

- Took lab 2 and the perf lock once as `ph131-base`. Only lab 2 supplies `ats12`, so the lock command included `--needs-fixture ats12` as in acceptance. Ran the stock checkout harness from `main` at `1ca7216`. The entire `lab/harness/` subtree matches `ca05c88`. The pinned extension directories differ in one CSS declaration (`auto 120px` → `auto 34px`), and both CSS files match their source commits.
- Used the acceptance reader command with `READER=heights,wheel,drag`, `VEILPROBE=1` and `OPTS={"rail":true,"bookmark":true}` for main. The native command used empty `EXT` and no `OPTS`. Both used the same local recording. The extra stream-cause document-start probe was absent.
- Summed full recorded `blockingDuration` for LoAFs that started before `in_progress` disappeared. Style/layout-to-end measures an elapsed frame phase and can include work beyond style/layout. Forced style/layout totals sum the exposed ChatGPT `ResizeObserverCallback` script entries.
- Ran the stream-cause host sampler separately. Main had two flagged one-second stream samples, roughly 71 and 89 seconds after Enter. Its first 70 seconds had about 10.3 s of blocking, already over six times the full acceptance main median. The earlier stream-cause runs without stream flags also recorded 28.3–28.7 s. [Load summary](load-summary.md)
- Checked replay-hook self-test, local replay completion, zero conversation POST escapes, and unchanged server turn count after reload in each log. Both had five turns before and after. The native harness reported one veil assertion failure, `veil-none-rendered`, as in the acceptance native run. Its timeout wrapper returned 124 when it resumed after the child exited.
- Extended the native replay's outer watchdog after the stream, during reader measurements. This let the original replay reach its reload and turn-count checks. Restored the lab, released its lock and the perf lock, and checked lock status. [Timestamped commands and output](commands.md)

## What was not established

- The old frontend was unavailable as a control. The asset changes establish a frontend difference across sessions. They do not isolate specific frontend, browser, host or profile behavior as the cause.
- One main and one native replay characterize this session and fixture. This session supplies no fresh 34 px comparison at the fast acceptance baseline.
