# Stage 6 lab commands (#131)

Run from `triage/stream-placeholder-height` at `c742da1`. Times are UTC.
`start` lines record the executed command and `exit` lines record its exit
code. Replay stdout and stderr went to private raw logs. The copies in this
folder retain the harness reports and verdicts after stripping private data.
The harness ran from this worktree with its default read-only `en-t09.json`
fixture. The sequence reserved 240 s to start a replay and 25 s for cleanup.
Each replay also had a timeout bounded by the remaining lock budget.

## Acquire, replay, restore and release

```text
2026-11-30T06:45:48Z start ~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner ph131-s6 --wait 1800 --perf
2
2026-11-30T07:01:18Z exit=0 acquire-1
2026-11-30T07:01:18Z start timeout --kill-after=3s 1772s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-1 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u2-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u2-1.raw.log 2>&1
2026-11-30T07:04:44Z exit=0 leave-u2-1
run_elapsed=206s held_elapsed=206s
2026-11-30T07:04:44Z start timeout --kill-after=3s 1566s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-1 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u2-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u2-1.raw.log 2>&1
2026-11-30T07:08:12Z exit=0 fixed34-u2-1
run_elapsed=208s held_elapsed=414s
2026-11-30T07:08:12Z start timeout --kill-after=3s 1358s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-2 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u2-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u2-2.raw.log 2>&1
2026-11-30T07:11:52Z exit=0 leave-u2-2
run_elapsed=220s held_elapsed=634s
2026-11-30T07:11:52Z start timeout --kill-after=3s 1138s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-2 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u2-2.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u2-2.raw.log 2>&1
2026-11-30T07:15:21Z exit=0 fixed34-u2-2
run_elapsed=209s held_elapsed=843s
2026-11-30T07:15:21Z start timeout --kill-after=3s 929s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u4-1 FIXTURE=ats12 PHASES=stream UX=u4 U4_FINDS=3 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u4-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u4-1.raw.log 2>&1
2026-11-30T07:18:46Z exit=0 leave-u4-1
run_elapsed=205s held_elapsed=1048s
2026-11-30T07:18:46Z start timeout --kill-after=3s 724s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u4-1 FIXTURE=ats12 PHASES=stream UX=u4 U4_FINDS=3 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u4-1.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u4-1.raw.log 2>&1
2026-11-30T07:22:18Z exit=0 fixed34-u4-1
run_elapsed=212s held_elapsed=1260s
2026-11-30T07:22:18Z start timeout --kill-after=3s 512s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/fixed34/butter LABEL=fixed34-u2-3 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u2-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/fixed34-u2-3.raw.log 2>&1
2026-11-30T07:25:45Z exit=0 fixed34-u2-3
run_elapsed=207s held_elapsed=1467s
2026-11-30T07:25:45Z start timeout --kill-after=3s 305s env -u U2_DELAY -u UX_SAMPLE_MS -u U4_DELAY_MS -u READER -u VEILPROBE LAB_ID=2 LAB_OWNER=ph131-s6 EXT=~/snap/chromium/common/ph131/leave/butter LABEL=leave-u2-3 FIXTURE=ats12 PHASES=stream UX=u2 U2_BLOCK=306 OPTS=\{\"rail\":true\,\"bookmark\":true\} OUT=~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u2-3.json node lab/harness/stream-replay-live.mjs > ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/leave-u2-3.raw.log 2>&1
2026-11-30T07:29:09Z exit=0 leave-u2-3
run_elapsed=204s held_elapsed=1671s
2026-11-30T07:29:09Z start ~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-s6
restore lab 2: restarting browser (now {"pid":3978305,"extensions":["~/snap/chromium/common/ph131/leave/butter"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
chromium: stopped
chromium: started (pid 3997086)
restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3997086,"extensions":[],"flags":[]},"at":"2026-11-30T07:29:20.185Z","ok":true}
2026-11-30T07:29:20Z exit=0 restore
2026-11-30T07:29:20Z start ~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-s6
{"lab": 2, "lab_released": true, "perf_released": true}
2026-11-30T07:29:20Z exit=0 release
2026-11-30T07:29:20Z start ~/.local/share/chatgpt-lab/bin/lab-lock status
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
2026-11-30T07:29:20Z exit=0 status
runs=8 held_elapsed=1682s
sequence exit=0
```

## Build and report checks

Each build has the same 83 paths as its source extension. The manifest
JSON differs in the version label. On fixed34 the stylesheet also contains
the 34 px declaration and the lab variant's comment.

```text
2026-11-30T06:47:01Z start python3 ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/verify-builds.py
leave: 83 files against 7f31108, 0.1.0-alpha.23+ph.leave, placeholder 120 px
fixed34: 83 files against c742da1, 0.1.0-alpha.23+ph.fixed34, placeholder 34 px
2026-11-30T06:47:01Z exit=0 verify-builds
```

The jump report uses the Stage C2 `u2.mjs` extractor and compares its blank
counts and durations with the harness's results. The find report reads the
Stage D capture fields, compares the three call durations with the log, and
checks each before-paint line against the harness formatter. Earlier runs
are marked “veil acceptance, 2026-11-26” in the comparison tables.


```text
2026-11-30T07:29:26Z start python3 ~/.local/share/chatgpt-lab/captures/2026-11-30-placeholder-height/stage-6/report.py notes/runs/2026-11-30-placeholder-height/stage-6-jump-find
2026-11-30T07:29:26Z exit=0 report generation and capture cross-checks
```

## Final verification

| Command or check | Exit | Output |
| --- | ---: | --- |
| `grep -rnE` with the stage brief's privacy pattern | 1 | No output |
| `git status --short extension/ lab/` | 0 | No output |
| Compare verdict lists to raw logs and verify restored options, zero escapes and unchanged server entry counts in the captures | 0 | 8/8 exact verdict lists, options restored, no escapes, reloaded entry counts unchanged |
