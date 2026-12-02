"""Tables for report.md, from the sanitized run summaries in this folder (stage-*/<label>.summary.json).

    python3 notes/runs/2026-11-29-long-frame-trace/tables.py --write

`--write` writes tables.md and puts the conclusion lines into report.md between its
`conclusions:begin` and `conclusions:end` markers; without it the tables go to stdout.

Every number comes from a summary that long-frame-analyze.mjs wrote; nothing is typed in by hand.
"""
import contextlib
import glob
import io
import json
import os
import statistics
import sys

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


def rng(v):
    v = [round(x) for x in v]
    return f"{min(v)}–{max(v)} ms" if len(set(v)) > 1 else f"{v[0]} ms"


def group(s):
    """Which comparison a run belongs to: none, the stylesheet variant, cv on, or cv off."""
    if s["_arm"] == "none":
        return "none"
    if s["_arm"] == "V-css":
        return "no stylesheet"
    e = (s.get("options") or {}).get("effective") or {}
    return "cv on" if e.get("enabled") and (e.get("opts") or {}).get("cv") else "cv off"


def rail_on(s):
    e = (s.get("options") or {}).get("effective") or {}
    return bool(e.get("enabled") and (e.get("opts") or {}).get("rail"))


def butter_tasks(s, own=True, only=None, skip=None):
    """A run's tasks of 200 ms or more with forced work under Butter's code (the analyzer lists them
    for every task of a window, not only the five longest). own=True: Butter's own; False: the
    page's read inside a Butter hook (whose cost that is stays open)."""
    return [(w, t) for w, x in s["_wins"].items() for t in x.get("butterTasks", []) if t["own"] == own and (only is None or w == only) and w != skip]


def conclusions(runs, clock):
    """The measurement's conclusions as REPORT lines (lab/README.md: a measurement never fails a run).

    Longer = above the no-extension maximum by more than the margin: the largest of 250 ms, 20% of
    that maximum, and the no-extension repeat spread. Traced runs with the clock sampler only.
    """
    out = []

    def longest(w, g, pick=lambda t: t["durMs"]):
        return [pick(s["_wins"][w]["tasks"][0]) for s in clock if group(s) == g and w in s["_wins"] and s["_wins"][w]["tasks"] and not (w.startswith("sweep") and s["label"] in SKIP_SWEEP)]

    def judge(w, g, label):
        n, b = longest(w, "none"), longest(w, g)
        margin = max(250, 0.2 * max(n), max(n) - min(n))
        over = max(b) - max(n)
        verdict = "LONGER in every run" if min(b) - max(n) > margin else "LONGER in some runs" if over > margin else "not over the margin"
        by = f"at most {round(over)} ms over" if over > 0 else "none over"
        return f"{label}: longest task {rng(b)} in {len(b)} runs; no extension {rng(n)} in {len(n)} runs; margin {round(margin)} ms, {by}: {verdict}"

    out.append(judge("completion", "cv on", "completion, cv on (defaults, every option on, one other option off)"))
    out.append(judge("completion", "cv off", "completion, cv off (also Smoother streaming off and the master switch off)"))
    f_off, f_none, f_css = (longest("completion", g, lambda t: t["forcedMs"]) for g in ("cv off", "none", "no stylesheet"))
    out.append(f"completion, cv off: forced style and layout in that task {rng(f_off)} against {rng(f_none)} with no extension; with the injected stylesheet emptied (master switch off) the task is {rng(longest('completion', 'no stylesheet'))} and its forced part {rng(f_css)} in {len(f_css)} runs")
    for w in ("sweep-up", "sweep-down", "reload-nav", "reload-ready"):
        for g in ("cv on", "cv off"):
            out.append(judge(w, g, f"{w}, {g}"))
    over2 = {g: sorted({s["_wins"]["sweep-up"]["counts"]["2000"] for s in clock if group(s) == g and "sweep-up" in s["_wins"] and s["label"] not in SKIP_SWEEP}) for g in ("none", "cv on", "cv off")}
    out.append(f"sweep-up: tasks of 2000 ms or more per leg: {over2['none']} with no extension, {over2['cv on']} with cv on, {over2['cv off']} with cv off")
    traced = [s for s in runs if "reload-nav" in s["_wins"]]
    for g in ("cv on", "cv off"):
        rs = [s for s in traced if group(s) == g and rail_on(s)]
        hit = [s for s in rs if butter_tasks(s, only="reload-nav")]
        ts = [t for s in rs for _, t in butter_tasks(s, only="reload-nav")]
        out.append(f"reload-nav, {g}, the rail on: a task that Butter's own code forces (dark in rail/rail.js, on visibilitychange) in {len(hit)} of {len(rs)} runs: {rng([t['durMs'] for t in ts])}, forced {rng([t['butterForcedMs'] for t in ts])}, {min(t['styleElements'] for t in ts)}–{max(t['styleElements'] for t in ts)} elements restyled")
    rest = [s for s in traced if not rail_on(s)]
    out.append(f"reload-nav, the rail off, the master switch off or no extension: {sum(len(butter_tasks(s, only='reload-nav')) for s in rest)} such tasks in {len(rest)} runs")
    out.append(f"every other window of every run: {sum(len(butter_tasks(s, skip='reload-nav')) for s in runs)} tasks of 200 ms or more with 10 ms or more of style or layout forced by Butter's own code, or 50 ms or more of its script time (every task of a window is checked)")
    thru = [(s["label"], w, t) for s in runs for w, t in butter_tasks(s, own=False)]
    out.append(f"layout forced inside Butter's clientWidth hook, by the page's read (seek/layout-cache-main.js:711; the hook can restore turns' content-visibility just before the read, so whether Butter adds to it is NOT established): {len(thru)} tasks of 200 ms or more with 10 ms or more forced there" + (f", at most {round(max(t['butterForcedMs'] for _, _, t in thru))} ms, in {', '.join(sorted({f'{lab} {w}' for lab, w, _ in thru}))} (the pilot's whole-chat sweep, which has no no-extension run)" if thru else ""))
    d_runs = [s for s in clock if "sweep-up" in s["_wins"] and s["label"] not in SKIP_SWEEP]
    d_all = all((s["_wins"]["sweep-up"]["tasks"][0].get("callback") or {}).get("fn") == "D" for s in d_runs)
    out.append(f"hunt signature, sweep: the longest task of the sweep up is ChatGPT's callback D of 226913.*.js in {'every one' if d_all else 'not all'} of {len(d_runs)} runs, forced {rng(longest('sweep-up', 'none', lambda t: t['forcedMs']) + longest('sweep-up', 'cv on', lambda t: t['forcedMs']) + longest('sweep-up', 'cv off', lambda t: t['forcedMs']))}: reproduced with and without Butter")
    rr = [(s["label"], s["_wins"]["reload-ready"]["tasks"][0]) for s in clock if "reload-ready" in s["_wins"]]
    forced = [t for _, t in rr if t["forcedMs"] >= 1000]
    life = [(lab, t) for lab, t in rr if t["forcedMs"] < 1000]
    out.append(f"hunt signature, reload: after the page is ready the longest task is a forced layout in ChatGPT's code in {len(forced)} of {len(rr)} runs ({rng([t['forcedMs'] for t in forced])} forced) and a layout in the rendering steps in the other {len(life)} ({rng([t['lifecycleMs'] for _, t in life])} lifecycle: {', '.join(lab for lab, _ in life)})")
    near = {g: [max([t["d"] for t in s["samplers"]["completion"]["top"] if t["atMs"] is not None and -8000 <= t["atMs"] <= 5000] or [0]) for s in runs if group(s) == g and "completion" in (s.get("samplers") or {})] for g in ("none", "cv on", "cv off")}
    out.append(f"hunt signature, completion: not reproduced at 2000 ms. Longest frame from 8 s before the answer completes to 5 s after: {rng(near['none'])} with no extension ({len(near['none'])} runs), {rng(near['cv on'])} with cv on ({len(near['cv on'])}), {rng(near['cv off'])} with cv off ({len(near['cv off'])})")
    blk = {}
    for s in runs:
        x = (s.get("samplers") or {}).get("completion")
        if x and s["label"] != "A-1":  # the pilot's sampler started 12 s before completion, not at Enter
            mode = {"clock": "traced", "clock untraced": "untraced", "layout": "traced, layout reads in the sampler", "layout untraced": "untraced, layout reads in the sampler"}[s["_mode"]]
            blk.setdefault(("no extension" if group(s) == "none" else "every option on or defaults" if s["_arm"] in ("all-on", "off:layout,older,seek") else None, mode), []).append(x["loafBlockingMs"])
    for (g, mode), v in sorted((k, v) for k, v in blk.items() if k[0]):
        span = f"{min(v) / 1000:.1f}–{max(v) / 1000:.1f} s in {len(v)} runs" if len(v) > 1 else f"{v[0] / 1000:.1f} s in 1 run"
        out.append(f"stream, {g}, {mode}: long-animation-frame blocking from Enter to 5 s after completion {span} (the tracer's start frame left out)")
    return out


def main():
    runs = load()
    clock = [s for s in runs if s["_mode"] == "clock"]
    print("# Tables for the long-frame trace report\n")
    print("Written by `tables.py` from the summaries in `stage-*/`. Times are ms.\n")

    print("## Conclusions\n")
    print("Computed here from the summaries, in the shape of the lab's `REPORT` lines.\n")
    print("```text")
    for line in conclusions(runs, clock):
        print(f"REPORT {line}")
    print("```\n")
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

    print("\n## Tasks of 200 ms or more with forced work under Butter's code\n")
    print("Every task of a window is checked, not only the five longest: 10 ms or more of style or layout forced under a Butter frame, or 50 ms or more of Butter's script time. \"Through a wrapper\" is the page's read inside a Butter getter hook: the stack says who read, not who dirtied the layout.\n")
    print("| Run | Arm | Phase | Start | Task | Forced under Butter's code | Butter script time | Whose | Event | Stack | Style: elements |")
    print("|---|---|---|---:|---:|---:|---:|---|---|---|---:|")
    n = 0
    for s in runs:
        for own in (True, False):
            for w, t in butter_tasks(s, own=own):
                n += 1
                print(f"| `{s['label']}` | {ARMS.get(s['_arm'], s['_arm']).split(',')[0]} | {w} | {t['startMs']:g} | {t['durMs']:g} | {t['butterForcedMs']:g} | {t['butterSelfMs']:g} | {'Butter' if own else 'through a wrapper'} | {t['event'] or ''} | `{t['stack']}` | {t['styleElements']} |")
    if not n:
        print("| none | | | | | | | | | | |")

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


if "--write" in sys.argv:
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        main()
    open(os.path.join(HERE, "tables.md"), "w").write(buf.getvalue())
    lines = [l for l in buf.getvalue().splitlines() if l.startswith("REPORT ")]
    path = os.path.join(HERE, "report.md")
    text = open(path).read()
    a, b = "<!-- conclusions:begin -->", "<!-- conclusions:end -->"
    head, rest = text.split(a)
    tail = rest.split(b)[1]
    open(path, "w").write(head + a + "\n```text\n" + "\n".join(lines) + "\n```\n" + b + tail)
else:
    main()
