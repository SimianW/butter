# Veil height watch, stage A commands (#188)

The builds were archived from branch `t3/fix-veil-first-frame-blank`'s worktree and unpacked on the
live-lab host. The replay ran from the lab host's `~/Dev/butter` checkout on `main` at `ca05c88`.
Both checkouts had the same `lab/harness` tree. All timestamps are UTC on 2026-12-06.

`B` is `~/.local/share/chatgpt-lab/bin`, `C` is `~/.local/share/chatgpt-lab/captures/veil-188`, and
`D` is `~/snap/chromium/common/veil-188` on the lab host. The raw logs, JSON, and exact sequence and
extraction scripts are in `C`.

## Builds

Streamed `git archive ca05c88 extension` and `git archive 7c5c0a9 extension` over SSH to
`tar -x -C "$D/$build"` on the lab host. Renamed each extracted `extension` directory to `butter`,
ran `node --check "$D/$build/butter/stream/offscreen.js"`, and appended the corresponding
`+veil188.ship` or `+veil188.fix` suffix to the manifest's `version_name`.

From the worktree, `git rev-parse --short origin/main` returned `ca05c88` and
`git rev-parse --short HEAD` returned `7c5c0a9`. On the lab host, `node --version` returned
`v24.17.0`, and `node -p 'require("playwright/package.json").version'` returned `1.65.0`.
`git rev-parse HEAD:lab/harness` returned `fc15e81452c1e652449ca76783a437bd618ce7f8` in both checkouts.

```text
ship (ca05c88) node --check exit=0, version_name=0.1.0-alpha.23+veil188.ship
fix (7c5c0a9) node --check exit=0, version_name=0.1.0-alpha.23+veil188.fix
Files ship/butter/manifest.json and fix/butter/manifest.json differ
Files ship/butter/stream/offscreen.js and fix/butter/stream/offscreen.js differ
diff -rq exit=1
Manifest comparison without version_name exit=0
```

The comparisons ran from `D`.

```bash
diff -rq ship/butter fix/butter
diff -u <(jq -S 'del(.version_name)' ship/butter/manifest.json) \
  <(jq -S 'del(.version_name)' fix/butter/manifest.json)
```

## Lock and replay sequence

```bash
bash -n "$C/seq.sh" && (set -o pipefail; bash "$C/seq.sh" 2>&1 | tee "$C/sequence.log")
```

The driver acquired one lab 2 lock and one performance lock for the sequence.

```bash
LAB=$("$B/lab-lock" acquire --lab 2 --needs-fixture ats12 --owner veil-188-A --wait 1800 --perf)
```

It alternated ship and fix for three pairs with the following invocation.

```bash
env LAB_ID="$LAB" LAB_OWNER=veil-188-A EXT="$D/$build/butter" LABEL="$name" FIXTURE=ats12 \
  OUT="$C/$name.json" PHASES=stream 'OPTS={"rail":true,"bookmark":true}' \
  node lab/harness/stream-replay-live.mjs > "$C/$name.raw.log" 2>&1
```

The driver followed the veil5 stage A timeouts. It admitted runs before 1,550 seconds under lock
and below the 10-run ceiling. It capped the running harness at 1,780 seconds under lock with a
five-second kill grace and checked for `FAIL no-escape` or `FAIL server-unchanged` before continuing.
The harness kept its send guard active. The driver used an exit trap for cleanup.

```bash
"$B/lab-restore" --lab "$LAB" --owner veil-188-A
"$B/lab-lock" release --lab "$LAB" --owner veil-188-A
"$B/lab-lock" status
```

## Execution output

The sequence command exited 0.

```text
acquire start 2026-12-06T06:45:48Z
acquire lab=2 exit=0 at 2026-12-06T06:56:10Z
start ship-ats12-stream-1 at 2026-12-06T06:56:10Z
ship-ats12-stream-1 exit=0 took=207s since-lock=207s at 2026-12-06T06:59:37Z
start fix-ats12-stream-1 at 2026-12-06T06:59:37Z
fix-ats12-stream-1 exit=0 took=207s since-lock=414s at 2026-12-06T07:03:04Z
start ship-ats12-stream-2 at 2026-12-06T07:03:04Z
ship-ats12-stream-2 exit=0 took=206s since-lock=620s at 2026-12-06T07:06:30Z
start fix-ats12-stream-2 at 2026-12-06T07:06:30Z
fix-ats12-stream-2 exit=0 took=206s since-lock=826s at 2026-12-06T07:09:56Z
start ship-ats12-stream-3 at 2026-12-06T07:09:56Z
ship-ats12-stream-3 exit=0 took=205s since-lock=1031s at 2026-12-06T07:13:21Z
start fix-ats12-stream-3 at 2026-12-06T07:13:21Z
fix-ats12-stream-3 exit=0 took=206s since-lock=1237s at 2026-12-06T07:16:47Z
restore exit=0 at 2026-12-06T07:16:57Z
{"lab": 2, "lab_released": true, "perf_released": true}
release exit=0
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
SEQ DONE 2026-12-06T07:16:58Z runs=6 since-lock=1248s
```

`sed -n 's/^restored //p' restore.log | jq -c '{ok,restarted}'` returned
`{"ok":true,"restarted":true}`.

## Extraction and verdict checks

Ran these commands from `C` on the lab host.

```sh
python3 -m py_compile extract.py
python3 -I extract.py
rg --no-heading --sort path --count --include-zero '^FAIL' ./*.raw.log
```

Both Python commands exited 0. The extractor cross-checked the reported completion frame, window
blocking, longest frame, 1 s frame count, veiled count, and forced style and layout against the per-run
JSON. Its measurements and medians are in [summary.md](summary.md). The FAIL scan exited 1 with zero
matches.

```text
./fix-ats12-stream-1.raw.log:0
./fix-ats12-stream-2.raw.log:0
./fix-ats12-stream-3.raw.log:0
./ship-ats12-stream-1.raw.log:0
./ship-ats12-stream-2.raw.log:0
./ship-ats12-stream-3.raw.log:0
```

The harness printed the following `veil-effective` and `SUMMARY` lines. Every run also printed
`PASS veil-effective`, `PASS veil-none-rendered`, `PASS no-escape` and `PASS server-unchanged`.

```text
[ship-ats12-stream-1]
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.5 ms of style and layout (frame 576.8 ms at 105019.5 ms)
SUMMARY ship-ats12-stream-1: 0 FAILs
[fix-ats12-stream-1]
REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.4 ms of style and layout (frame 577.3 ms at 105015 ms)
SUMMARY fix-ats12-stream-1: 0 FAILs
[ship-ats12-stream-2]
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 1.1 ms of style and layout (frame 573.8 ms at 105018.6 ms)
SUMMARY ship-ats12-stream-2: 0 FAILs
[fix-ats12-stream-2]
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 1.2 ms of style and layout (frame 589.9 ms at 105039.2 ms)
SUMMARY fix-ats12-stream-2: 0 FAILs
[ship-ats12-stream-3]
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.3 ms of style and layout (frame 633.6 ms at 105020.6 ms)
SUMMARY ship-ats12-stream-3: 0 FAILs
[fix-ats12-stream-3]
REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.3 ms of style and layout (frame 613.1 ms at 105018.5 ms)
SUMMARY fix-ats12-stream-3: 0 FAILs
```

After the sequence, `git -C ~/Dev/butter branch --show-current` returned `main`.
`git -C ~/Dev/butter rev-parse --short HEAD` still returned `ca05c88` and the harness tree was
`fc15e81452c1e652449ca76783a437bd618ce7f8`.

## Done check

`ls notes/runs/2026-12-06-veil-188-stage-a/` listed both report files.

```text
commands.md
summary.md
```

On the later done check, `"$B/lab-lock" status` showed that another task had acquired lab 2 and
the performance lock.

```text
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": true, "owner": "ph131-acc"}
{"lab": "perf", "held": true, "owner": "ph131-acc"}
```
