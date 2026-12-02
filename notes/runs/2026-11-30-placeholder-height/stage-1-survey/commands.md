# Stage 1 command log

`LAB=$(~/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner ph131-survey --wait 1800)`

UTC start 2026-11-30T01:33:47+00:00, end 2026-11-30T01:34:38+00:00, exit 0.

```text
2
```

`LAB_ID=2 LAB_OWNER=ph131-survey EXT= FIXTURES=ats12 LABEL=ph131-ats12 node lab/harness/block-heights-live.mjs`

UTC start 2026-11-30T01:34:38+00:00, end 2026-11-30T01:35:31+00:00, exit 0.

```text
REPORT ats12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT ats12: blocks 746, wide blocks 8; katex 215 pre 0 table 8
REPORT ats12: block height mean 38.8 median 26.0 p10 26.0 p90 56.5
REPORT ats12: most common heights 26px 49.2%, 56.22px 16.9%, 28px 7.1%, 26.22px 5.6%, 1px 3.6%
REPORT ats12: root width min 768.0 median 768.0 max 768.0
PASS collected ats12
REPORT wrote ~/.local/share/chatgpt-lab/captures/block-heights/ph131-ats12.json
```

`python3 /tmp/tmp.qFhPukctII/surveys.py verify ph131-ats12`

UTC start 2026-11-30T01:35:48+00:00, end 2026-11-30T01:35:48+00:00, exit 0.

```text
ph131-ats12 ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12: schema validated, 132145 bytes
```

`LAB_ID=2 LAB_OWNER=ph131-survey node /tmp/tmp.qFhPukctII/progress.mjs`

UTC start 2026-11-30T01:43:23Z, end 2026-11-30T01:43:23Z, exit 0.

```text
math12 {"y":89576,"h":349638,"vh":912,"mounted":1,"probe":"object"}
```

`LAB_ID=2 LAB_OWNER=ph131-survey node /tmp/tmp.qFhPukctII/progress.mjs`

UTC start 2026-11-30T01:44:23Z, end 2026-11-30T01:44:23Z, exit 0.

```text
math12 {"y":0,"h":349774,"vh":912,"mounted":1,"probe":"object"}
```

`LAB_ID=2 LAB_OWNER=ph131-survey node /tmp/tmp.qFhPukctII/progress.mjs`

UTC start 2026-11-30T01:45:09Z, end 2026-11-30T01:45:09Z, exit 0.

```text
demo-en12 {"y":31390,"h":132406,"vh":912,"mounted":2,"probe":"object"}
```

`LAB_ID=2 LAB_OWNER=ph131-survey EXT= FIXTURES=math9,math12,demo-en12 LABEL=ph131-rest node lab/harness/block-heights-live.mjs`

UTC start 2026-11-30T01:35:52+00:00, end 2026-11-30T01:46:15+00:00, exit 0.

```text
REPORT math9: turns listed 9 collected 9; answer roots 9 (hidden 0, turns with none 0)
REPORT math9: blocks 5610, wide blocks 22; katex 2066 pre 0 table 22
REPORT math9: block height mean 41.6 median 26.2 p10 26.0 p90 71.6
REPORT math9: most common heights 26px 44.1%, 56.22px 15.1%, 1px 4.9%, 26.22px 4.8%, 28px 3.7%
REPORT math9: root width min 768.0 median 768.0 max 768.0
PASS collected math9
REPORT math12: 10 turns missing after the sweep down, wheeling back up
REPORT math12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT math12: blocks 6453, wide blocks 31; katex 2350 pre 0 table 31
REPORT math12: block height mean 42.3 median 26.2 p10 26.0 p90 75.7
REPORT math12: most common heights 26px 44.9%, 56.22px 13.0%, 26.22px 4.7%, 1px 4.7%, 28px 4.3%
REPORT math12: root width min 768.0 median 768.0 max 768.0
PASS collected math12
REPORT demo-en12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT demo-en12: blocks 2324, wide blocks 21; katex 725 pre 0 table 21
REPORT demo-en12: block height mean 42.2 median 26.2 p10 26.0 p90 78.5
REPORT demo-en12: most common heights 26px 39.6%, 56.22px 9.8%, 26.22px 8.3%, 28px 6.1%, 52px 4.6%
REPORT demo-en12: root width min 768.0 median 768.0 max 768.0
PASS collected demo-en12
REPORT wrote ~/.local/share/chatgpt-lab/captures/block-heights/ph131-rest.json
```

`LAB_ID=2 LAB_OWNER=ph131-survey EXT= FIXTURES=ats12 LABEL=ph131-ats12-b node lab/harness/block-heights-live.mjs`

UTC start 2026-11-30T01:47:00+00:00, end 2026-11-30T01:47:51+00:00, exit 0.

```text
REPORT ats12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT ats12: blocks 746, wide blocks 8; katex 215 pre 0 table 8
REPORT ats12: block height mean 38.8 median 26.0 p10 26.0 p90 56.5
REPORT ats12: most common heights 26px 49.2%, 56.22px 16.9%, 28px 7.1%, 26.22px 5.6%, 1px 3.6%
REPORT ats12: root width min 768.0 median 768.0 max 768.0
PASS collected ats12
REPORT wrote ~/.local/share/chatgpt-lab/captures/block-heights/ph131-ats12-b.json
```

`python3 /tmp/tmp.qFhPukctII/surveys.py repeat ph131-ats12 ph131-ats12-b`

UTC start 2026-11-30T01:48:09+00:00, end 2026-11-30T01:48:09+00:00, exit 0.

```text
ph131-ats12 ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12: schema validated, 132145 bytes
ph131-ats12-b ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12-b: schema validated, 132147 bytes
Shared turn ordinals 12. First only 0. Repeat only 0. Shared turns with different root counts 0. Shared turns with different block counts 0.

First run 754 blocks. Repeat 754 blocks. Matched by turn, root and block index 754. First only 0. Repeat only 0. Different tags 0. Identical heights 754. Heights within 1 px 754. Heights more than 1 px apart 0. Maximum difference 0 px.
```

`LAB_ID=2 LAB_OWNER=ph131-survey node /tmp/tmp.qFhPukctII/progress.mjs`

UTC start 2026-11-30T01:52:59Z, end 2026-11-30T01:52:59Z, exit 0.

```text
math9 {"y":300844,"h":301756,"vh":912,"mounted":2,"probe":"object"}
```

`LAB_ID=2 LAB_OWNER=ph131-survey EXT= FIXTURES=ats12,math9 LABEL=ph131-narrow WIDTH=1000 node lab/harness/block-heights-live.mjs`

UTC start 2026-11-30T01:48:13+00:00, end 2026-11-30T01:52:59+00:00, exit 0.

```text
REPORT viewport narrowed to 1000x912
REPORT ats12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT ats12: blocks 746, wide blocks 8; katex 215 pre 0 table 8
REPORT ats12: block height mean 40.4 median 26.2 p10 26.0 p90 60.3
REPORT ats12: most common heights 26px 45.3%, 56.22px 16.9%, 28px 7.0%, 52px 6.2%, 26.22px 4.7%
REPORT ats12: root width min 599.0 median 599.0 max 599.0
PASS collected ats12
REPORT math9: turns listed 9 collected 9; answer roots 9 (hidden 0, turns with none 0)
REPORT math9: blocks 5610, wide blocks 22; katex 2066 pre 0 table 22
REPORT math9: block height mean 42.0 median 26.2 p10 26.0 p90 71.8
REPORT math9: most common heights 26px 43.3%, 56.22px 15.1%, 1px 4.9%, 26.22px 4.6%, 28px 3.7%
REPORT math9: root width min 599.0 median 599.0 max 599.0
PASS collected math9
REPORT wrote ~/.local/share/chatgpt-lab/captures/block-heights/ph131-narrow.json
```

`~/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner ph131-survey`

UTC start 2026-11-30T01:53:11+00:00, end 2026-11-30T01:53:17+00:00, exit 0.

```text
restored {"lab":2,"restarted":false,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3156659,"extensions":[],"flags":[]},"at":"2026-11-30T01:53:17.831Z","ok":true}
```

`~/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner ph131-survey`

UTC start 2026-11-30T01:53:17+00:00, end 2026-11-30T01:53:17+00:00, exit 0.

```text
{"lab": 2, "lab_released": true, "perf_released": false}
```

`~/.local/share/chatgpt-lab/bin/lab-lock status`

UTC start 2026-11-30T01:53:17+00:00, end 2026-11-30T01:53:17+00:00, exit 0.

```text
{"lab": 1, "held": false, "owner": null}
{"lab": 2, "held": false, "owner": null}
{"lab": "perf", "held": false, "owner": null}
```

`python3 /tmp/tmp.qFhPukctII/surveys.py copy ph131-ats12 ph131-rest ph131-ats12-b ph131-narrow`

UTC start 2026-11-30T01:53:21Z, end 2026-11-30T01:53:21Z, exit 0.

```text
ph131-ats12 ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12: schema validated, 132145 bytes, copied
ph131-rest math9: heights 20..400 px 5334/5610; zero-height blocks 2; distinct heights 284; zero-height roots 0; root widths [768]
ph131-rest math12: heights 20..400 px 6143/6453; zero-height blocks 5; distinct heights 299; zero-height roots 0; root widths [768]
ph131-rest demo-en12: heights 20..400 px 2221/2324; zero-height blocks 1; distinct heights 191; zero-height roots 0; root widths [768]
ph131-rest: schema validated, 2493438 bytes, kept in local captures (600 kB limit)
ph131-ats12-b ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12-b: schema validated, 132147 bytes, copied
ph131-narrow ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 58; zero-height roots 0; root widths [599]
ph131-narrow math9: heights 20..400 px 5334/5610; zero-height blocks 2; distinct heights 286; zero-height roots 0; root widths [599]
ph131-narrow: schema validated, 1102356 bytes, kept in local captures (600 kB limit)
```

`C=~/.local/share/chatgpt-lab/captures/block-heights && RENDERED_PX=1500 OUT=$C/sim-1500.json node lab/harness/placeholder-sim.mjs $C/ph131-ats12.json $C/ph131-rest.json > $C/sim-1500.log`

UTC start 2026-11-30T01:53:21+00:00, end 2026-11-30T01:53:22+00:00, exit 0.

Stdout in [sim-1500.log](sim-1500.log).

`C=~/.local/share/chatgpt-lab/captures/block-heights && RENDERED_PX=2700 OUT=$C/sim-2700.json node lab/harness/placeholder-sim.mjs $C/ph131-ats12.json $C/ph131-rest.json > $C/sim-2700.log`

UTC start 2026-11-30T01:53:22+00:00, end 2026-11-30T01:53:23+00:00, exit 0.

Stdout in [sim-2700.log](sim-2700.log).

`C=~/.local/share/chatgpt-lab/captures/block-heights && RENDERED_PX=4000 OUT=$C/sim-4000.json node lab/harness/placeholder-sim.mjs $C/ph131-ats12.json $C/ph131-rest.json > $C/sim-4000.log`

UTC start 2026-11-30T01:53:23+00:00, end 2026-11-30T01:53:24+00:00, exit 0.

Stdout in [sim-4000.log](sim-4000.log).

`C=~/.local/share/chatgpt-lab/captures/block-heights && RENDERED_PX=1500 OUT=$C/sim-narrow-1500.json node lab/harness/placeholder-sim.mjs $C/ph131-narrow.json > $C/sim-narrow-1500.log`

UTC start 2026-11-30T01:53:24+00:00, end 2026-11-30T01:53:24+00:00, exit 0.

Stdout in [sim-narrow-1500.log](sim-narrow-1500.log).

`C=~/.local/share/chatgpt-lab/captures/block-heights && RENDERED_PX=2700 OUT=$C/sim-narrow-2700.json node lab/harness/placeholder-sim.mjs $C/ph131-narrow.json > $C/sim-narrow-2700.log`

UTC start 2026-11-30T01:53:24+00:00, end 2026-11-30T01:53:25+00:00, exit 0.

Stdout in [sim-narrow-2700.log](sim-narrow-2700.log).

`C=~/.local/share/chatgpt-lab/captures/block-heights && RENDERED_PX=4000 OUT=$C/sim-narrow-4000.json node lab/harness/placeholder-sim.mjs $C/ph131-narrow.json > $C/sim-narrow-4000.log`

UTC start 2026-11-30T01:53:25+00:00, end 2026-11-30T01:53:26+00:00, exit 0.

Stdout in [sim-narrow-4000.log](sim-narrow-4000.log).

`python3 /tmp/tmp.qFhPukctII/report.py narrow ph131-ats12 ph131-rest ph131-ats12-b ph131-narrow`

UTC start 2026-11-30T01:53:21Z, end 2026-11-30T01:53:26Z, exit 0.

```text
ph131-ats12 ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12: schema validated, 132145 bytes
ph131-rest math9: heights 20..400 px 5334/5610; zero-height blocks 2; distinct heights 284; zero-height roots 0; root widths [768]
ph131-rest math12: heights 20..400 px 6143/6453; zero-height blocks 5; distinct heights 299; zero-height roots 0; root widths [768]
ph131-rest demo-en12: heights 20..400 px 2221/2324; zero-height blocks 1; distinct heights 191; zero-height roots 0; root widths [768]
ph131-rest: schema validated, 2493438 bytes
ph131-ats12-b ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 53; zero-height roots 0; root widths [768]
ph131-ats12-b: schema validated, 132147 bytes
ph131-narrow ats12: heights 20..400 px 718/746; zero-height blocks 0; distinct heights 58; zero-height roots 0; root widths [599]
ph131-narrow math9: heights 20..400 px 5334/5610; zero-height blocks 2; distinct heights 286; zero-height roots 0; root widths [599]
ph131-narrow: schema validated, 1102356 bytes
REPORT ats12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT math9: turns listed 9 collected 9; answer roots 9 (hidden 0, turns with none 0)
REPORT math12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT demo-en12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT ats12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT ats12: turns listed 12 collected 12; answer roots 12 (hidden 0, turns with none 0)
REPORT math9: turns listed 9 collected 9; answer roots 9 (hidden 0, turns with none 0)
Shared turn ordinals 12. First only 0. Repeat only 0. Shared turns with different root counts 0. Shared turns with different block counts 0.

First run 754 blocks. Repeat 754 blocks. Matched by turn, root and block index 754. First only 0. Repeat only 0. Different tags 0. Identical heights 754. Heights within 1 px 754. Heights more than 1 px apart 0. Maximum difference 0 px.
sim-1500: exit 0; 113 stdout lines
sim-2700: exit 0; 111 stdout lines
sim-4000: exit 0; 108 stdout lines
sim-narrow-1500: exit 0; 64 stdout lines
sim-narrow-2700: exit 0; 62 stdout lines
sim-narrow-4000: exit 0; 60 stdout lines
Wrote summary.md
```

`git status --short extension/`

UTC start 2026-11-30T01:53:26Z, end 2026-11-30T01:53:26Z, exit 0.

No output.

`test -s notes/runs/2026-11-30-placeholder-height/stage-1-survey/summary.md`

UTC start 2026-11-30T01:53:26Z, end 2026-11-30T01:53:26Z, exit 0.

No output.

`grep -rnE "https?://|$HOME|[0-9a-f]{8}-[0-9a-f]{4}-|g-p-[0-9a-f]" notes/runs/2026-11-30-placeholder-height/`

UTC start 2026-11-30T01:53:26Z, end 2026-11-30T01:53:26Z, exit 1.

No output.

