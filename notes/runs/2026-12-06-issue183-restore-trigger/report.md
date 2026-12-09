# Are stored long-chat layouts restored on today's ChatGPT, and does the fix restore them without hiding them behind the veil? — 2026-12-06 (#183)

Lab run on the live page, lab 2 (account 2), fixture `math12`, Butter `0.1.0-alpha.23`. Script: [`stored-layout-check.mjs`](../2026-11-24-veil-acceptance/final/stage-L/stored-layout-check.mjs) from the #177 final stage L, unchanged, run from the lab machine's main checkout with `EXT=` an extension built by `git archive <sha> extension`. Fix branch: `t3/restore-stored-chat-layouts` (PR #216). Lab 1 was not usable: its fixtures open the ChatGPT home page (#217).

## Question

#183: with Remember long-chat layouts on, are stored layouts restored after a reload without the harness's forced `clientWidth` read (`TRIGGER`), on `main` and on the fix? Does a restored block stay out of the stream veil (no answer block at opacity 0, no restored block veiled)?

## Result

1. **`main` does not restore.** Run A (`1ca7216`, no `TRIGGER`) read back 10 stored rows and restored 0 turns. Run B (the same with `TRIGGER=1`) also restored 0: the forced reads found no entry (`no-entry` 222, `not-removed` 600), because stored rows reach the cache only through the scrollbar preview's `prepare()`.
2. **ChatGPT no longer makes the read the old hook waited for.** Run C (no extension, a read probe over 60 scroll steps) counted 0 such reads. On user bubbles it counted `ResizeObserver.observe` 6, `getComputedStyle` 5 and `scrollHeight` 5.
3. **The first fix restored, but behind the veil.** Run D (`16b9998`) passed `stored-layout-restored` (3 turns, 1,143 blocks) and failed `stored-layout-none-opacity0` (811 blocks at opacity 0) and `stored-layout-cv-not-veiled` (841 veiled): a restored block is skipped before it ever renders, so the veil hid it, and the height watch got no report when it rendered. The Chromium test `test/stream-veil-restored-chromium.test.mjs` then showed a find, selection, focus or jump drawing such a block blank for a frame.
4. **The final fix passes.** Runs D2 and D3 (`87ad32c`) each restored 3 turns and 1,143 blocks with no forced read, with 0 answer blocks at opacity 0 and 0 veiled in all 350 reload samples, and put the settings back.

| Run | Build | `TRIGGER` | Rows before reload | Restored turns / blocks | Restore misses | Most blocks at opacity 0 | Most inline-cv blocks veiled | Exit |
|---|---|---|---:|---:|---|---:|---:|---:|
| A | `main` `1ca7216` | no | 10 | 0 / 0 | none | 0 | 0 | 1 |
| B | `main` `1ca7216` | yes | 10 | 0 / 0 | `no-entry` 222, `not-removed` 600 | 0 | 0 | 1 |
| D | fix `16b9998` | no | 6 | 3 / 1,143 | `math-pending` 4 | 811 | 841 | 1 |
| D2 | fix `87ad32c` | no | 10 | 3 / 1,143 | `math-pending` 3 | 0 | 0 | 0 |
| D3 | fix `87ad32c` | no | 10 | 3 / 1,143 | `math-pending` 4 | 0 | 0 | 0 |

In D2 and D3 the first restore was sampled at 5,123 ms and 4,889 ms after the reload, with 0 new measurements and 0 writes by then; `data-butter-off` was absent throughout.

## Verdict lines

- A, B: `FAIL stored-layout-restored`, `PASS stored-layout-none-opacity0`, `PASS stored-layout-cv-not-veiled`, `PASS stored-layout-opts-put-back`, `SUMMARY FAIL (1 FAIL)`.
- C: `PASS layout-read-probe-coverage`, `SUMMARY PASS (0 FAIL)`.
- D: `PASS stored-layout-restored`, `FAIL stored-layout-none-opacity0`, `FAIL stored-layout-cv-not-veiled`, `PASS stored-layout-opts-put-back`, `SUMMARY FAIL (2 FAIL)`.
- D2, D3: four `PASS`, `SUMMARY PASS (0 FAIL)`.

## What ran

```sh
B=~/.local/share/chatgpt-lab/bin
LAB=$($B/lab-lock acquire --lab 2 --owner issue183-repro --wait 7200 --needs-fixture math12)
CHECK=notes/runs/2026-11-24-veil-acceptance/final/stage-L/stored-layout-check.mjs
env -u TRIGGER LAB_OWNER=issue183-repro LAB_ID=2 FIXTURE=math12 EXT=<main build> OUT=A.json node $CHECK
env LAB_OWNER=issue183-repro LAB_ID=2 FIXTURE=math12 EXT=<main build> TRIGGER=1 OUT=B.json node $CHECK
env -u EXT LAB_OWNER=issue183-repro LAB_ID=2 FIXTURE=math12 OUT=C.json node layout-read-probe.mjs
env -u TRIGGER LAB_OWNER=issue183-repro LAB_ID=2 FIXTURE=math12 EXT=<fix build> OUT=D.json node $CHECK
# second lock, D2 and D3 on 87ad32c, the same command
$B/lab-restore --lab 2 --owner issue183-repro    # ok:true both times
$B/lab-lock release --lab 2 --owner issue183-repro
```

A, B, C and D ran under one lock (843 s), D2 and D3 under a second (529 s). No ChatGPT message was sent.

## Caveats

- One fixture, one account, two runs on the final build. The restored count is 3 turns of the fixture's long answers; the `math-pending` misses are turns whose math had not rendered yet at that sample, retried on their next change.
- The read probe (`layout-read-probe.mjs`) and the raw JSON stay on the lab machine (`~/scratch/issue183/`); they are not in the repo. The probe timestamps observer delivery and can count calls on detached subtrees.
- `rendered veiled` (`stream-veil-verdicts.mjs`) cannot see a one-frame blank; that case is covered by the Chromium test, not by these runs.
