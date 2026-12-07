# Stream-blocking command log

Times are UTC. Early read-only steps were batched and are grouped by the first recorded timestamp after the batch. Output excerpts omit unrelated worktree names, tool boilerplate and captured page identifiers. The statistical output is reproduced in full in [report.md](report.md).

`C` is `~/.local/share/chatgpt-lab/captures/2026-12-06-placeholder-34`, `D` is the stream-blocking report directory under `$C/tree2` and `B` is `~/.local/share/chatgpt-lab/bin`.

### By 2026-12-07T00:31:29Z · Read the instructions and locate the captures

```sh
cat ~/.agents/machine.md
cat ~/.agents/skills/diagnosing-bugs/SKILL.md
git status --short
git branch --show-current
git worktree list
git rev-parse --show-toplevel
git -C ~/Dev/butter status --short
git -C ~/Dev/butter branch --show-current
cat docs/bugfix.md docs/agents/seams.md lab/README.md notes/runs/README.md
git show origin/lab/131-placeholder-34-acceptance:notes/runs/2026-12-06-placeholder-34/report.md
git ls-tree -r --name-only origin/lab/131-placeholder-34-acceptance notes/runs/2026-12-06-placeholder-34
rg --files --hidden "$C"
rg -n 'slow stretch|Stage [57]|stage [57]|vmstat|pidstat' notes/runs/2026-11-30-placeholder-height/report.md
```

The initial worktree printed `chore/placeholder-34-stream-blocking`. The separate harness checkout printed `main`. Both statuses were empty. The acceptance summary printed 1626.7 ms (main), 1899.8 ms (34 px) and 10536.7 ms (native) for median stream blocking. The inventory included all seven reader JSONs and raw logs. The earlier triage reported 200–250 ms frames at 86–91 s and a separate stage 7 stretch on the baseline at 65–75 s.

### By 2026-12-07T00:32:53Z · Inspect capture schema, probe code and history

```sh
rg -n 'LoAF|long-animation-frame|renderStart|styleAndLayoutStart|streamBlocking|VEILPROBE|Enter|OUT=' lab/harness/stream-replay-live.mjs
rg -n 'LoAF|placeholder|blocking' GLOSSARY.md
rg --files -g '*adr*' -g '*ADR*' docs notes
sed -n '155,188p' notes/runs/2026-11-30-placeholder-height/report.md
rg -n -i 'cpu|sampling|vmstat|pidstat|/proc/' notes/runs/2026-11-30-placeholder-height/stage-7-slow-stretch/{summary.md,commands.md}
rg -n 'styleAndLayoutStart|lafDetail|streamBlocking|pubIntervals|marks\.send|mark\(' lab/harness/stream-{replay*,*probe*}.mjs
rg -n 'streamBlocking|lafDetail' "$C/report.py"
sed -n '1,200p' lab/harness/stream-laf-probe.mjs
sed -n '1,190p' lab/harness/stream-laf-report.mjs
rg -n 'Veil|skipped|contentvisibilityautostatechange|function .*Veil|on.*visibility' lab/harness/stream-{veil,reader}-probe.mjs
sed -n '74,97p' lab/harness/stream-reader-probe.mjs
sed -n '252,264p' notes/runs/2026-11-30-placeholder-height/stage-7-slow-stretch/summary.md
rg -n 'reader|EXT=|VEILPROBE|PROBE=' "$C/run.sh"
rg -n 'privacy|rg |grep' "$C"/{finalize.sh,publish.sh,tree/notes/runs/2026-12-06-placeholder-34/commands.md}
GIT_OPTIONAL_LOCKS=0 git -C ~/Dev/butter status --short
git -C ~/Dev/butter branch --show-current
git -C ~/Dev/butter rev-parse HEAD
git -C ~/Dev/butter rev-parse origin/lab/131-placeholder-34-acceptance
```

```text
main
f742d9cb8db02dae6861563779b02d2b429e6f5c
886234d580637fe650fe33173b5b4854acbc5797
```

Read-only `python3 -` probes used `json.loads` on the seven reader captures. Printed keys and lengths from `lafDetail` and `stream`, counted frame-duration bins and summed blocking by start-time window. Joined completion timing to the matching frame, aggregated script categories, checked for rounded boundary durations and scanned acceptance captures for nearby slow frames. Key output follows.

```text
lafDetail keys: marks frames top30 hist histByPhase buckets sums totals
Frame fields: s d b script render frameCb afterComplete scripts
Script fields: invokerType invoker fn src s d forced pause
All seven completion records matched a frame spanning inProgressGone.
The only frame below 50 ms was 49.9 ms on native, with 0 ms blocking.
main: 155 / 142 / 143 stream LoAFs
fixed34: 157 / 155 / 153 stream LoAFs
native: 451 stream LoAFs
```

The reader probe uses a `WeakSet` that adds or removes each event target when skip state changes. The prior lock workflow sampled host CPU and process names once a second. The prior privacy pattern is stored in the `patterns` assignment in `$C/publish.sh`.

### 2026-12-07T00:33:36Z · Calculate and cross-check the report

```sh
mkdir -p "$D"
python3 "$C/stream-blocking-analysis.py" "$C" > "$C/stream-blocking-tables.md"
cat "$C/stream-blocking-tables.md"
```

```text
analysis exit=0
Mean delta 230.7 ms
By duration band: +93.0, +121.8, +15.9 ms
70–80 s and 90–110 s windows: +181.5 ms
Median blocking without completion frame: 1114.7 vs 1367.9 ms
Consecutive ≥200 ms LoAF pairs separated by less than 100 ms after the first second and before completion: 0 across the same captures.
```

At 00:33:55Z, assembled `$D/report.md` from the generated tables and the verdict, method and limits. `wc -l "$D/report.md"` returned `90`.

### 2026-12-07T00:34:02Z · Fetch the delivery parent

```sh
git fetch origin
git rev-parse origin/lab/131-placeholder-34-acceptance
```

```text
git fetch origin exit=0
886234d580637fe650fe33173b5b4854acbc5797
```

### 2026-12-07T00:34:06Z and 00:34:09Z · Read lock status

Ran `"$B/lab-lock" status` and piped it to a privacy-preserving JSON projection. The initial decoder read the output as one JSON document and returned `JSONDecodeError: Extra data: line 2 column 1 (char 41)`. Decoding each line individually gave this output.

```text
{"lab": 1}
{"lab": 2}
{"lab": "perf"}
ph131-blk present: False
lock status projection exit=0
```

The lab browser and lock were unused for this analysis.

### Delivery

The publication uses the temporary-index command sequence from the brief. The output of creating and pushing this commit, the final remote SHA, diff stat, checkout status and final lock status are recorded in the local delivery log. The commit and push output depend on this file's contents and are recorded after staging.

### 2026-12-07T00:34:46Z · Privacy scan

Ran `python3 "$C/stream-blocking-privacy.py" "$C" "$D"`. Reused the pattern from the acceptance delivery script and scanned both deliverables with `grep -rnE "$pattern" "$D"`. Output: `Acceptance privacy grep exit 1 (no matches)`.
