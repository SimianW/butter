"""Tables for report.md, from the sanitized run summaries in this folder (stage-*/<label>.summary.json).

    python3 notes/runs/2026-11-29-long-frame-trace/tables.py > notes/runs/2026-11-29-long-frame-trace/tables.md

Every number comes from a summary that long-frame-analyze.mjs wrote; nothing is typed in by hand.
"""
import glob
import json
import os
import statistics

HERE = os.path.dirname(os.path.abspath(__file__))
WINDOWS = ["stream-late", "completion", "sweep-up", "sweep-down", "reload-nav", "reload-ready"]
SAMPLERS = ["completion", "sweep-up", "sweep-down", "reload"]
# Arm names, by the options a run had off.
ARMS = {
    "none": "N, no extension",
    "all-on": "A, every option on",
    "off:layout,older,seek": "D, a new install's defaults",
    "off:cv": "C, `cv` off",
    "off:older,seek": "S, Smoother scrolling off",
    "off:layout": "L, layout memory off",
    "off:throttle": "T, `throttle` off",
    "off:container": "K, `container` off",
    "off:container,cv,throttle": "M, Smoother streaming off",
    "off:container,cv,rail,throttle": "MR, Smoother streaming and the rail off",
    "off:container,cv,older,seek,throttle": "MS, Smoother streaming and Smoother scrolling off",
    "off:bookmark,branch,container,cv,throttle": "MB, Smoother streaming, Ask in branch and Bookmarks off",
    "disabled": "X, master switch off",
    "V-css": "V-css, master switch off, no stylesheet",
    "V-main": "V-main, master switch off, no page-world scripts",
    "V-iso": "V-iso, master switch off, no isolated-world scripts",
}
ORDER = list(ARMS)
# Left out of the phase tables: the reload-only smoke run counts for reload only (it has nothing
# else), and the pilot's A-1 swept the whole chat with a trace that filled up.
SKIP_SWEEP = {"A-1"}


def load():
    runs = []
    for f in sorted(glob.glob(os.path.join(HERE, "stage-*", "*.summary.json"))):
        s = json.load(open(f))
        arm = s["arm"].replace("butter 0.1.0-alpha.23 ", "")
        # Stage 6's variants are the same build with one injected part removed: an arm each, by label.
        arm = next((v for v in ("V-css", "V-main", "V-iso") if s["label"].startswith(v)), arm)
        s["_arm"], s["_stage"] = arm, os.path.basename(os.path.dirname(f))
        s["_wins"] = {w["name"]: w for g in s["segments"].values() for w in g["windows"] if not w.get("missing")}
        s["_mode"] = ("layout" if s.get("sampler") == "layout" else "clock") + (" untraced" if s.get("trace") == "0" else "")
        runs.append(s)
    return sorted(runs, key=lambda s: (s["_stage"], s["label"]))


def med(v):
    return round(statistics.median(v), 1) if v else None


def fmt(v):
    return ", ".join(f"{x:g}" for x in v)


def cb(t):
    c = t.get("callback") or {}
    if not c.get("event"):
        return "none (rendering)"
    return f"{c['event']}{' ' + c['type'] if c.get('type') else ''} `{c.get('fn')}` {c.get('src') or ''}".strip()


def main():
    runs = load()
    clock = [s for s in runs if s["_mode"] == "clock"]
    print("# Tables for the long-frame trace report\n")
    print("Written by `tables.py` from the summaries in `stage-*/`. Times are ms.\n")

    print("## Runs\n")
    print("| Stage | Run | Arm | Sampler | Run time (s) | Verdicts |")
    print("|---|---|---|---|---:|---|")
    for s in runs:
        v = s.get("verdicts") or []
        bad = [x["check"] for x in v if not x["ok"]]
        print(f"| {s['_stage'][-1]} | `{s['label']}` | {ARMS.get(s['_arm'], s['_arm'])} | {s['_mode']} | {round((s.get('runMs') or 0) / 1000)} | {len(v) - len(bad)} PASS{', FAIL ' + ', '.join(bad) if bad else ''} |")

    print("\n## Longest task per phase and arm (traced runs, clock sampler)\n")
    print("Each cell lists every repeat. Forced = style and layout forced from script inside that task.\n")
    print("| Phase | Arm | Runs | Longest task | Median | Forced in it | Tasks ≥ 500 / 1000 / 2000 ms, per run | All forced in the window |")
    print("|---|---|---|---|---:|---|---|---|")
    for w in WINDOWS:
        for arm in ORDER:
            rs = [s for s in clock if s["_arm"] == arm and w in s["_wins"] and not (w.startswith("sweep") and s["label"] in SKIP_SWEEP) and s["_wins"][w]["tasks"]]
            if not rs:
                continue
            ws = [s["_wins"][w] for s in rs]
            longest = [x["tasks"][0]["durMs"] for x in ws]
            print(f"| {w} | {ARMS[arm]} | {', '.join('`' + s['label'] + '`' for s in rs)} | {fmt(longest)} | {med(longest):g} | {fmt([x['tasks'][0]['forcedMs'] for x in ws])} | {'; '.join('/'.join(str(x['counts'][k]) for k in ('500', '1000', '2000')) for x in ws)} | {fmt([round(x['totalForcedMs']) for x in ws])} |")

    print("\n## What the longest task is (first clock run of each arm)\n")
    print("| Phase | Arm | Run | Start after the key mark | Task | Forced / lifecycle | Layouts: dirty / total objects | Style: elements | Enclosing callback | Top forced stack | Butter CPU self in it |")
    print("|---|---|---|---:|---:|---|---|---:|---|---|---:|")
    for w in WINDOWS:
        for arm in ORDER:
            rs = [s for s in clock if s["_arm"] == arm and w in s["_wins"] and not (w.startswith("sweep") and s["label"] in SKIP_SWEEP) and s["_wins"][w]["tasks"]]
            if not rs:
                continue
            s = rs[0]
            t = s["_wins"][w]["tasks"][0]
            st = t["forcedStacks"][0]["stack"] if t["forcedStacks"] else "none"
            print(f"| {w} | {ARMS[arm].split(',')[0]} | `{s['label']}` | {t['startMs']:g} | {t['durMs']:g} | {t['forcedMs']:g} / {t['lifecycleMs']:g} | {t['layout']['dirtyObjects']} / {t['layout']['totalObjects']} | {t['style']['elementCount']} | {cb(t)} | `{st}` | {t['butterSelfMs']:g} |")

    print("\n## The five longest tasks of the sweep up\n")
    print("| Arm | Run | Tasks (start: duration, forced; objects dirty/total) |")
    print("|---|---|---|")
    for arm in ORDER:
        for s in clock:
            if s["_arm"] != arm or "sweep-up" not in s["_wins"] or s["label"] in SKIP_SWEEP:
                continue
            ts = s["_wins"]["sweep-up"]["tasks"][:5]
            print(f"| {ARMS[arm].split(',')[0]} | `{s['label']}` | {' · '.join(f'{round(t['startMs'])}: {t['durMs']:g}, {t['forcedMs']:g}; {t['layout']['dirtyObjects']}/{t['layout']['totalObjects']}' for t in ts)} |")

    print("\n## Tasks of 200 ms or more that Butter's own code encloses or forces\n")
    print("| Run | Arm | Phase | Start | Task | Forced | Callback | Top forced stack | Style: elements |")
    print("|---|---|---|---:|---:|---:|---|---|---:|")
    n = 0
    for s in runs:
        for w, x in s["_wins"].items():
            for t in x["tasks"]:
                if t["durMs"] >= 200 and "butter:" in json.dumps([t.get("callback"), t["forcedStacks"][:1]]):
                    n += 1
                    st = t["forcedStacks"][0]["stack"] if t["forcedStacks"] else "none"
                    print(f"| `{s['label']}` | {ARMS.get(s['_arm'], s['_arm']).split(',')[0]} | {w} | {t['startMs']:g} | {t['durMs']:g} | {t['forcedMs']:g} | {cb(t)} | `{st}` | {t['style']['elementCount']} |")
    if not n:
        print("| none | | | | | | | | |")

    print("\n## Butter's own script time (V8 CPU profile, self time in `butter:` sources, both worlds)\n")
    print("| Run | Arm | " + " | ".join(WINDOWS) + " | Top functions over the run |")
    print("|---|---|" + "---:|" * len(WINDOWS) + "---|")
    for s in runs:
        if s["_arm"] == "none" or not s["_wins"]:
            continue
        fns = {}
        for x in s["_wins"].values():
            for f in x["cpu"].get("butterFns", []):
                fns[f["fn"]] = fns.get(f["fn"], 0) + f["ms"]
        top = ", ".join(f"`{k.replace('butter:', '')}` {round(v)}" for k, v in sorted(fns.items(), key=lambda kv: -kv[1])[:4])
        print(f"| `{s['label']}` | {ARMS.get(s['_arm'], s['_arm']).split(',')[0]} | " + " | ".join(f"{s['_wins'][w]['cpu']['selfMs'].get('butter', 0):g}" if w in s["_wins"] else "" for w in WINDOWS) + f" | {top} |")

    print("\n## The page sampler (every run, traced or not)\n")
    print("Longest frame = the longest long-animation-frame entry outside the tracer's start stall. Blocking = the sum of the entries' blocking time.\n")
    print("| Run | Arm | Mode | " + " | ".join(f"{w}: longest frame / frames ≥ 2000 ms / blocking" for w in SAMPLERS) + " |")
    print("|---|---|---|" + "---|" * len(SAMPLERS))
    for s in runs:
        cells = []
        for w in SAMPLERS:
            x = (s.get("samplers") or {}).get(w)
            if not x or (w.startswith("sweep") and s["label"] in SKIP_SWEEP):
                cells.append("")
                continue
            over = sum(1 for t in x["top"] if t["d"] >= 2000 and not t.get("tracerStart"))
            cells.append(f"{x['longestScoredMs']:g} / {over}{'+' if over == 5 else ''} / {round(x['loafBlockingMs'])}")
        print(f"| `{s['label']}` | {ARMS.get(s['_arm'], s['_arm']).split(',')[0]} | {s['_mode']} | " + " | ".join(cells) + " |")

    print("\n## Fixture and reload facts\n")
    print("| Run | Arm | Turns, scrollHeight when prepared | Sweep entry scrollHeight | Up leg: notches, px above its start | Reload: ready after start | Turns after reload |")
    print("|---|---|---|---:|---|---:|---:|")
    for s in runs:
        fs = (s.get("fixtureState") or [{}])[0]
        sw = s.get("sweep") or {}
        e, up = sw.get("entry") or {}, sw.get("up") or {}
        reach = f"{up.get('dispatches')}, {e['scrollTop'] - up['end']['scrollTop']}" if up.get("end") and e.get("scrollTop") is not None else ""
        rn = s["_wins"].get("reload-nav")
        print(f"| `{s['label']}` | {ARMS.get(s['_arm'], s['_arm']).split(',')[0]} | {fs.get('turns')}, {fs.get('scrollHeight')} | {e.get('scrollHeight', '')} | {reach} | {round(rn['toMs']) if rn else ''} | {((s.get('reload') or {}).get('after') or {}).get('turns', '')} |")


main()
