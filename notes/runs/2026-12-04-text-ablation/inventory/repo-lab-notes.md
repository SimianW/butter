# Lab and notes claim inventory

Baseline `3dc4738`, shared by `HEAD` and `origin/main`. The inventory uses committed source line numbers. Host lab details were checked against the installed CLI and library files. Live behavior is included as historical evidence where the source records it.

## Context and estimated size

| File | Source bytes | What loads it | RESTATES | ENFORCEABLE | JUDGMENT | PREFERENCE | STALE | DUPLICATE | Record bytes | Estimated bytes left |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `lab/README.md` | 42,942 | On-demand. AGENTS.md:51 invokes it before lab runs. docs/bugfix.md:11,18 and docs/agents/seams.md:18 link the lock and live harness instructions. | 179 | 17 | 30 | 0 | 5 | 8 | 1,732 | 5,873 |
| `notes/runs/README.md` | 58,830 | On-demand. AGENTS.md:56–57 and lab/README.md:5 invoke it when curating lab results. It also serves as the historical run index. | 4 | 3 | 107 | 0 | 0 | 1 | 58,082 | 58,550 |
| `notes/diagnostics/README.md` | 54,262 | On-demand. docs/bugfix.md:6 links it for attached bug files and docs/development.md:118 for dev-build format. Testers can follow the capture instructions directly. | 218 | 2 | 56 | 2 | 4 | 0 | 3,696 | 12,531 |
| `notes/review.md` | 40,246 | On-demand. docs/development.md:46 lists it as a historical review and docs/REPORT.md:297 links it from the original benchmark report. | 0 | 12 | 157 | 0 | 0 | 0 | 14,368 | 40,246 |

Byte estimates assign source lines and adjacent continuations to the nearest claim start within a paragraph. For a shared start line, they split the bytes evenly among its claims. Headings, separators and otherwise unassigned whitespace remain. Record bytes include whole historical index rows and proportional shares of mixed passages. The residual removes RESTATES, STALE, DUPLICATE and fully checked claims once each. It retains claims whose checks cover only part of the rule. Dates and observations scoped to a named build are historical.

## Checks to build

Costs are rough lines of code for the new check and its fixture or wrapper as needed. Existing coverage is shown where it verifies part of the behavior. Some browser proposals come from the historical review checklist and retain that scope.

| Check | Coverage today | Est. LOC | Claims | Claim locations | Assertion |
| --- | --- | ---: | ---: | --- | --- |
| Lab session | partly | 105 | 6 | `lab/README.md:21`, `lab/README.md:22`, `lab/README.md:42`, `lab/README.md:46`, `lab/README.md:47`, `lab/README.md:48` | Lab sequence runner and fake-CLI test that acquire once, propagate LAB_ID and LAB_OWNER, and restore then release on success, failure and timeout. Self-locking cleanup exists in lab/harness/rail-jump-live.mjs:301-312. |
| Lab budget | no | 115 | 4 | `lab/README.md:40` ×2, `lab/README.md:41`, `lab/README.md:42` | Delegate runner and fake-clock integration test that stop after the lower brief limit, ten invocations or thirty minutes, counting time after lock acquisition only. |
| Curation privacy | partly | 95 | 3 | `notes/runs/README.md:2` ×3 | Diff-scoped archive artifact scan for raw capture locations or extensions, UUID and credential signatures and private endpoints, plus seeded chat-text fixture checks. .gitignore:3-8 covers several legacy capture paths and test/dev-sources.test.js has ‘no question or answer text, TeX, IDs or URLs from the page reach the file’ for dev output only. |
| Lock preflight | partly | 65 | 3 | `lab/README.md:16`, `lab/README.md:20` ×2 | Lab CLI and agent hook that require explicit acquisition and --wait, apply the 1,800 s default and require --perf for timing. The host CLI already supports these flags (~/.local/share/chatgpt-lab/bin/lab-lock:18-35). |
| Clipboard fixture | no | 100 | 2 | `notes/review.md:183`, `notes/review.md:219` | Headed fixture test that selects across contained turns, includes math, pastes into a plain-text target and checks text and toolbar geometry. |
| Find navigation | partly | 55 | 2 | `notes/review.md:182`, `notes/review.md:219` | Browser fixture extending test/stream-findbar-before-paint-chromium.test.mjs:106 (‘find, then scrollIntoView …’) with repeated next/previous matches and target-alignment assertions. |
| Rich geometry | partly | 110 | 2 | `notes/review.md:185`, `notes/review.md:218` | Chromium fixture checking panel clearance, rich block boundaries and sticky geometry at narrow/wide widths and first activation. lab/harness/qa.mjs:36-39 probes wide-block geometry. |
| Cold navigation | partly | 105 | 1 | `notes/review.md:217` | Chromium matrix for cold jumps, keyboard requests and resize or zoom, asserting final alignment, anchor stability and blank bands. test/rail-jump-end-pin.test.mjs:83 (‘a jump from the chat end to question … lands on it and stays there’) and test/chat-anchoring.test.mjs:72 cover narrower cases. |
| Evidence policy | partly | 45 | 1 | `lab/README.md:64` | Diff-scoped harness lint and fixture test that retained evidence PNGs use evidenceShot and include its sidecar. test/evidence-shot.test.mjs has ‘under browser zoom the clip is in pre-zoom pixels and the shot comes out at the device scale’ for clip geometry. |
| Matcher profiling | partly | 50 | 1 | `notes/review.md:222` | Extend stream audit with total, inspected and matching request counts for known fixtures and fail when the fixture loses its expected matches. lab/harness/stream-replay-live.mjs:14-32 already checks matcher activity for its replay. |
| Math numbering | no | 60 | 1 | `notes/review.md:218` | Chromium fixture that reads rendered automatic equation numbers and explicit tags across separate answer blocks and turns. |
| Paired demo | partly | 20 | 1 | `lab/README.md:81` | Demo input test requiring both stock and Butter videos plus metadata for the comparison. lab/make-demo.py:3-4,205-207 already reads those inputs. |
| Paired hunt | partly | 45 | 1 | `lab/README.md:103` | Session preflight and fake-peer test that create a unique empty barrier directory and launch both peers together. lab/harness/hunt-live.mjs:145-173 already rejects stale markers and times out. |
| Print fixture | no | 120 | 1 | `notes/review.md:221` | Headless print regression comparing cold and warmed PDF text, generated equation labels, wide-block clipping and pagination. |
| Scheduler compatibility | no | 110 | 1 | `notes/review.md:222` | Node VM and Chromium compatibility fixtures that install paired scheduler wrappers and clock mocks before the hook, then assert cancellation and timestamp behavior. |
| Stream lifecycle | partly | 135 | 1 | `notes/review.md:220` | Extend the replay harness with stop, regeneration, route switching, stream replacement and visibility transitions; assert final text, no stale frame, and no pending partial answer. lab/harness/stream-replay-live.mjs:14-32 checks completion and stream mechanics already. |
| Verdict contract | partly | 75 | 1 | `lab/README.md:38` | Diff-scoped CI test for edited verdict-producing harnesses that exercise a shared verdict writer and require FAIL to exit nonzero. test/harness-runner.test.mjs has ‘a scenario that throws fails the run, lands in the summary, and the next one still runs’ for runner callers. |

The two fully checked enforceable claims are the dev snapshot privacy and capture ordering rules. The archive privacy proposal scans changed artifacts for recognisable signatures. Determining whether arbitrary prose contains private chat text still requires review.

## Stale claims

- `lab/README.md:38` — runner/index.mjs:62 emits ok for passing individual checks, and line 102 uses lowercase pass for a successful scenario.
- `lab/README.md:50` — stream-replay-live.mjs:61-64 and seek-landing-live.mjs:29 require LAB_OWNER and exit without it.
- `lab/README.md:85` — Current fresh installations enable the rail, asserted at test/experimental-defaults.test.js:23-31.
- `lab/README.md:89` — Rail is on for new installs in test/experimental-defaults.test.js:23-31. Replay waits for it at stream-replay-live.mjs:250-257.
- `lab/README.md:110` — make-demo.py:11-12,205,213 default to dist/demo/<lang>/chatgpt-butter-demo-<lang>.{mp4,gif}.
- `notes/diagnostics/README.md:19` — capture-preview-record.js:122,143-151 permits separate ten-second waits for state and load.
- `notes/diagnostics/README.md:185` — README:332 and sources.js:299-343 show persisted variants are omitted.
- `notes/diagnostics/README.md:245` — The listed kinds omit find, emitted at landing-main.js:61 and covered by test/dev-recorder.test.js:402.
- `notes/diagnostics/README.md:332` — capture-preview-record.js:122,143-151 applies a separate ten-second timeout to each of two serial bridge requests.

## Verification

```text
$ git rev-parse --short HEAD
3dc4738
$ git rev-parse --short origin/main
3dc4738
$ python3 scripts/ablation/check_inventory.py notes/runs/2026-12-04-text-ablation/inventory/repo-lab-notes.jsonl lab/README.md notes/runs/README.md notes/diagnostics/README.md notes/review.md
lab/README.md: 226 claims; ENFORCEABLE=17 JUDGMENT=30 RESTATES=179; DUPLICATE=8 STALE=5
notes/diagnostics/README.md: 278 claims; ENFORCEABLE=2 JUDGMENT=56 PREFERENCE=2 RESTATES=218; STALE=4
notes/review.md: 169 claims; ENFORCEABLE=12 JUDGMENT=157
notes/runs/README.md: 114 claims; ENFORCEABLE=3 JUDGMENT=107 RESTATES=4; DUPLICATE=1
787 claims, 0 errors
```
