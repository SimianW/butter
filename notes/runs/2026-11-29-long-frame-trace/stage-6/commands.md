# Stage 6 command log

All times UTC.

## Run options at 2026-11-30T06:28:45Z

    X_OPTS={"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    PHASES=completion

## Verify pinned build and variants at 2026-11-30T06:28:45Z

    D=~/snap/chromium/common/long-frame-195
    for v in v-nocss v-nomain v-noiso; do diff -rq "$D/extension" "$D/$v/extension"; done
    python3 - <<'E'
    import json,os
    D=os.path.expanduser('~/snap/chromium/common/long-frame-195')
    for v in ('extension','v-nocss/extension','v-nomain/extension','v-noiso/extension'):
        m=json.load(open(f'{D}/{v}/manifest.json'))
        print(v, [(c.get('world','ISOLATED'), len(c.get('js',[])), c.get('css')) for c in m['content_scripts']], m['version_name'], os.path.getsize(f'{D}/{v}/stream/containment.css'))
    E
    Files /home/simon/snap/chromium/common/long-frame-195/extension/stream/containment.css and /home/simon/snap/chromium/common/long-frame-195/v-nocss/extension/stream/containment.css differ
    Files /home/simon/snap/chromium/common/long-frame-195/extension/manifest.json and /home/simon/snap/chromium/common/long-frame-195/v-nomain/extension/manifest.json differ
    Files /home/simon/snap/chromium/common/long-frame-195/extension/manifest.json and /home/simon/snap/chromium/common/long-frame-195/v-noiso/extension/manifest.json differ
    extension [('ISOLATED', 35, ['stream/containment.css']), ('MAIN', 17, None)] 0.1.0-alpha.23 8333
    v-nocss/extension [('ISOLATED', 35, ['stream/containment.css']), ('MAIN', 17, None)] 0.1.0-alpha.23 78
    v-nomain/extension [('ISOLATED', 35, ['stream/containment.css'])] 0.1.0-alpha.23 8333
    v-noiso/extension [('ISOLATED', 0, ['stream/containment.css']), ('MAIN', 17, None)] 0.1.0-alpha.23 8333
    exit=0 at 2026-11-30T06:28:45Z

## Acquire attempt 1 at 2026-11-30T06:28:45Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab 2 --owner lf195-s6 --wait 1800 --perf --needs-fixture hunt18 
    2
    exit=0 at 2026-11-30T06:42:13Z

## V-css at 2026-11-30T06:42:13Z

    Budget before start: 1800 seconds left, 230 seconds for the longest run, 120 seconds reserved for restore and release, 0/10 runs used.
    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css.pipe 
    exit=0 at 2026-11-30T06:42:13Z
    setsid timeout --foreground --kill-after=4s 1675s env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s6 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/v-nocss/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion LABEL=V-css OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css.pipe using tee /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css.raw.log.
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1574 tasks, >=200/500/1000/2000 ms 15/1/0/0, task 8572.3 ms, forced 2728.7 ms, Butter CPU self 11.7 ms incl 52.3 ms (91379 samples)
    REPORT window completion longest task: 790.6 ms at -730.6 ms after in-progress-gone, style+layout 255.9 ms (forced 255.9, lifecycle 0), layouts 2 dirty 847/60493, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":255.9}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":255.9,"count":4}, roots [{"node":"#document","ms":231.7}], Butter self 4.7 incl 23.3 ms [{"fn":"MutationObserver.observe.childList@butter:seek/layout-cache-main.js","ms":2},{"fn":"MutationObserver.observe.childList@butter:stream/offscreen.js","ms":1.9},{"fn":"release@butter:seek/layout-cache-main.js","ms":0.3}]
    REPORT window stream-late: 1921 tasks, >=200/500/1000/2000 ms 39/1/1/0, task 19165.5 ms, forced 5516.8 ms, Butter CPU self 17.2 ms incl 90.3 ms (136775 samples)
    REPORT window stream-late longest task: 1020.1 ms at -27231.6 ms after in-progress-gone, style+layout 345.6 ms (forced 345.6, lifecycle 0), layouts 4 dirty 189/53436, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":345.6}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":345.6,"count":8}, roots [{"node":"#document","ms":270.8}], Butter self 1.3 incl 6.6 ms [{"fn":"requestAnimationFrame@butter:stream/throttle-main.js","ms":0.9},{"fn":"cancelAnimationFrame@butter:stream/throttle-main.js","ms":0.3},{"fn":"scan@butter:stream/offscreen.js","ms":0.1}]
    REPORT sampler completion (clock): 1428 frames, longest rAF gap 2883.2 ms, LoAF 538 blocking 62768.2 ms, longest {"d":2882.6,"scripts":[{"invokerType":"event-listener","invoker":"#document.onanimationiteration","fn":"kn","src":"chatgpt:226913.99983a135b.js","d":2754,"forced":0},{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"chatgpt:681678.2cc0ada22c.js","d":122.3,"forced":52.1}]}
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30129.3: 2882.6 (TRACER START) #document.onanimationiteration chatgpt:226913.99983a135b.js forced 0 | -27233.9: 1196.4 TimerHandler:setTimeout other forced 343.9 | -730.9: 964.1 TimerHandler:setTimeout other forced 255.2 | -105950.6: 810.4 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 501.9 | -2302.8: 624.1 TimerHandler:setTimeout other forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY V-css: 0 FAILs, run 182 s, output in the run directory V-css
    exit=0 wall=183s PASS=14 at 2026-11-30T06:45:16Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css.pipe 
    exit=0 at 2026-11-30T06:45:16Z

## V-main at 2026-11-30T06:45:16Z

    Budget before start: 1617 seconds left, 183 seconds for the longest run, 120 seconds reserved for restore and release, 1/10 runs used.
    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-main.pipe 
    exit=0 at 2026-11-30T06:45:16Z
    setsid timeout --foreground --kill-after=4s 1492s env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s6 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/v-nomain/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion LABEL=V-main OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-main node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-main.pipe using tee /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-main.raw.log.
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1434 tasks, >=200/500/1000/2000 ms 15/1/1/0, task 8530.3 ms, forced 3043 ms, Butter CPU self 2.7 ms incl 4.8 ms (89717 samples)
    REPORT window completion longest task: 1702.5 ms at -1642.5 ms after in-progress-gone, style+layout 1108.3 ms (forced 1108.3, lifecycle 0), layouts 2 dirty 847/60493, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":1108.3}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1108.3,"count":4}, roots [{"node":"#document","ms":1096.5}], Butter self 1.8 incl 2.5 ms [{"fn":"MutationObserver.observe.childList@butter:stream/offscreen.js","ms":1.6},{"fn":"scan@butter:stream/offscreen.js","ms":0.2}]
    REPORT window stream-late: 2022 tasks, >=200/500/1000/2000 ms 42/1/1/0, task 20497.6 ms, forced 6369.2 ms, Butter CPU self 2.6 ms incl 4.2 ms (146505 samples)
    REPORT window stream-late longest task: 1039.3 ms at -28338.8 ms after in-progress-gone, style+layout 352.9 ms (forced 352.9, lifecycle 0), layouts 4 dirty 189/53436, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":352.9}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":352.9,"count":8}, roots [{"node":"#document","ms":274}], Butter self 0 incl 0 ms []
    REPORT sampler completion (clock): 1389 frames, longest rAF gap 2733.2 ms, LoAF 536 blocking 64486.2 ms, longest {"d":2728.1,"scripts":[{"invokerType":"event-listener","invoker":"#document.onanimationstart","fn":"kn","src":"chatgpt:226913.99983a135b.js","d":2636.3,"forced":0},{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"chatgpt:681678.2cc0ada22c.js","d":89.1,"forced":0.5}]}
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31349.9: 2728.1 (TRACER START) #document.onanimationstart chatgpt:226913.99983a135b.js forced 0 | -1643.1: 1877.9 TimerHandler:setTimeout other forced 1107.7 | -28339.1: 1200.1 TimerHandler:setTimeout other forced 351.3 | -38490.4: 843.3 TimerHandler:setTimeout chatgpt:7078.e9c1adaf84.js forced 0 | -106872.4: 831.7 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 521.8
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY V-main: 0 FAILs, run 192 s, output in the run directory V-main
    exit=0 wall=191s PASS=14 at 2026-11-30T06:48:27Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-main.pipe 
    exit=0 at 2026-11-30T06:48:27Z

## V-iso at 2026-11-30T06:48:27Z

    Budget before start: 1426 seconds left, 191 seconds for the longest run, 120 seconds reserved for restore and release, 2/10 runs used.
    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-iso.pipe 
    exit=0 at 2026-11-30T06:48:27Z
    setsid timeout --foreground --kill-after=4s 1301s env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s6 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/v-noiso/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion LABEL=V-iso OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-iso node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-iso.pipe using tee /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-iso.raw.log.
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2093 tasks, >=200/500/1000/2000 ms 2/1/1/0, task 7720.5 ms, forced 1366.3 ms, Butter CPU self 28.3 ms incl 120.3 ms (89330 samples)
    REPORT window completion longest task: 1620 ms at -1560.3 ms after in-progress-gone, style+layout 1073.4 ms (forced 1073.4, lifecycle 0), layouts 3 dirty 500/60495, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":1073.4}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1073.4,"count":5}, roots [{"node":"#document","ms":1062}], Butter self 5 incl 24 ms [{"fn":"MutationObserver.observe.childList@butter:seek/layout-cache-main.js","ms":2.9},{"fn":"watch@butter:seek/layout-cache-main.js","ms":0.8},{"fn":"register@butter:seek/layout-cache-main.js","ms":0.6}]
    REPORT window stream-late: 4017 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 17949.5 ms, forced 1325.8 ms, Butter CPU self 24.4 ms incl 136.2 ms (145859 samples)
    REPORT window stream-late longest task: 769.2 ms at -28929.4 ms after in-progress-gone, style+layout 108.3 ms (forced 108.3, lifecycle 0), layouts 4 dirty 205/24757, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":108.3}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":108.3,"count":8}, roots [{"node":"#document","ms":37.1}], Butter self 2 incl 6 ms [{"fn":"requestAnimationFrame@butter:stream/throttle-main.js","ms":1.5},{"fn":"cancelAnimationFrame@butter:stream/throttle-main.js","ms":0.5}]
    REPORT sampler completion (clock): 3856 frames, longest rAF gap 2716.6 ms, LoAF 510 blocking 26476.9 ms, longest {"d":2715.5,"scripts":[{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"other","d":2714,"forced":0}]}
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31649.8: 2715.5 (TRACER START) FrameRequestCallback other forced 0 | -1560.3: 1744.4 TimerHandler:setTimeout other forced 1072.7 | -28931.3: 890 TimerHandler:setTimeout other forced 106.7 | -106699.7: 784 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 500.5 | -3067.7: 460.6 TimerHandler:setTimeout other forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY V-iso: 1 FAIL, run 205 s, output in the run directory V-iso
    All FAIL and setup error lines:
    FAIL effective-options: the page's data-butter-off is null, the stored options make "container cv throttle older rail seek layout branch bookmark"
    exit=1 wall=205s PASS=13 at 2026-11-30T06:51:52Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-iso.pipe 
    exit=0 at 2026-11-30T06:51:52Z

## X-2 at 2026-11-30T06:51:52Z

    Budget before start: 1221 seconds left, 205 seconds for the longest run, 120 seconds reserved for restore and release, 3/10 runs used.
    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/X-2.pipe 
    exit=0 at 2026-11-30T06:51:52Z
    setsid timeout --foreground --kill-after=4s 1096s env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s6 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion LABEL=X-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/X-2 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/X-2.pipe using tee /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/X-2.raw.log.
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1493 tasks, >=200/500/1000/2000 ms 18/1/1/0, task 8702.2 ms, forced 3298.1 ms, Butter CPU self 12.4 ms incl 51.4 ms (89858 samples)
    REPORT window completion longest task: 1639.3 ms at -1577.7 ms after in-progress-gone, style+layout 1080.5 ms (forced 1080.5, lifecycle 0), layouts 2 dirty 847/60493, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":1080.5}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":1080.5,"count":4}, roots [{"node":"#document","ms":1068.3}], Butter self 5 incl 25 ms [{"fn":"MutationObserver.observe.childList@butter:seek/layout-cache-main.js","ms":2.8},{"fn":"MutationObserver.observe.childList@butter:stream/offscreen.js","ms":1.4},{"fn":"release@butter:seek/layout-cache-main.js","ms":0.3}]
    REPORT window stream-late: 2010 tasks, >=200/500/1000/2000 ms 32/1/1/0, task 19618.8 ms, forced 5862.7 ms, Butter CPU self 17.3 ms incl 87.6 ms (139874 samples)
    REPORT window stream-late longest task: 1375.2 ms at -27690.8 ms after in-progress-gone, style+layout 452.8 ms (forced 452.8, lifecycle 0), layouts 4 dirty 189/53357, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":452.8}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":452.8,"count":8}, roots [{"node":"#document","ms":352.1}], Butter self 1.8 incl 6.7 ms [{"fn":"cancelAnimationFrame@butter:stream/throttle-main.js","ms":1},{"fn":"requestAnimationFrame@butter:stream/throttle-main.js","ms":0.8}]
    REPORT sampler completion (clock): 1354 frames, longest rAF gap 3366.5 ms, LoAF 495 blocking 66654.7 ms, longest {"d":3347.2,"scripts":[{"invokerType":"event-listener","invoker":"#document.onanimationend","fn":"kn","src":"chatgpt:226913.99983a135b.js","d":3214.4,"forced":0},{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"chatgpt:681678.2cc0ada22c.js","d":126,"forced":53.9}]}
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -31055.2: 3347.2 (TRACER START) #document.onanimationend chatgpt:226913.99983a135b.js forced 0 | -1578.2: 1825.9 TimerHandler:setTimeout other forced 1079.7 | -27693.5: 1646.6 TimerHandler:setTimeout other forced 450.7 | -70826: 853.3 TimerHandler:setTimeout chatgpt:7078.e9c1adaf84.js forced 0 | -106839: 837 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 523.9
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY X-2: 0 FAILs, run 191 s, output in the run directory X-2
    exit=0 wall=191s PASS=14 at 2026-11-30T06:55:03Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/X-2.pipe 
    exit=0 at 2026-11-30T06:55:03Z

## N-4 at 2026-11-30T06:55:03Z

    Budget before start: 1030 seconds left, 205 seconds for the longest run, 120 seconds reserved for restore and release, 4/10 runs used.
    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/N-4.pipe 
    exit=0 at 2026-11-30T06:55:03Z
    setsid timeout --foreground --kill-after=4s 905s env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s6 FIXTURE=hunt18 EXT= PHASES=completion LABEL=N-4 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/N-4 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/N-4.pipe using tee /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/N-4.raw.log.
    PASS profile-coverage
    REPORT options-put-back: not judged (no extension)
    REPORT window completion: 1503 tasks, >=200/500/1000/2000 ms 18/1/0/0, task 8599.7 ms, forced 2784 ms, Butter CPU self 0 ms incl 0 ms (90907 samples)
    REPORT window completion longest task: 773 ms at -713 ms after in-progress-gone, style+layout 246.8 ms (forced 246.8, lifecycle 0), layouts 2 dirty 847/60493, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":246.8}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":246.8,"count":4}, roots [{"node":"#document","ms":223.3}], Butter self 0 incl 0 ms []
    REPORT window stream-late: 1868 tasks, >=200/500/1000/2000 ms 33/1/0/0, task 19052.2 ms, forced 5681.4 ms, Butter CPU self 0 ms incl 0 ms (135774 samples)
    REPORT window stream-late longest task: 993 ms at -27151.2 ms after in-progress-gone, style+layout 330.4 ms (forced 330.4, lifecycle 0), layouts 4 dirty 189/53357, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":330.4}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":330.4,"count":8}, roots [{"node":"#document","ms":258.1}], Butter self 0 incl 0 ms []
    REPORT sampler completion (clock): 1360 frames, longest rAF gap 2883.2 ms, LoAF 533 blocking 64146.4 ms, longest {"d":2877.9,"scripts":[{"invokerType":"event-listener","invoker":"#document.onanimationend","fn":"kn","src":"chatgpt:226913.99983a135b.js","d":2751.4,"forced":0},{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"chatgpt:681678.2cc0ada22c.js","d":120.2,"forced":51.4}]}
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30044.5: 2877.9 (TRACER START) #document.onanimationend chatgpt:226913.99983a135b.js forced 0 | -27153.7: 1247.4 TimerHandler:setTimeout other forced 329 | -714.4: 945 TimerHandler:setTimeout other forced 246 | -105811.5: 871.8 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 538.5 | -1987.3: 613.4 TimerHandler:setTimeout other forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY N-4: 0 FAILs, run 181 s, output in the run directory N-4
    exit=0 wall=181s PASS=11 at 2026-11-30T06:58:04Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/N-4.pipe 
    exit=0 at 2026-11-30T06:58:04Z

## Repeat selection at 2026-11-30T06:58:04Z

    Variants with forced style+layout below 400 ms: V-css
    Repeat selected: V-css-2

## V-css-2 at 2026-11-30T06:58:04Z

    Budget before start: 849 seconds left, 205 seconds for the longest run, 120 seconds reserved for restore and release, 5/10 runs used.
    mkfifo /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css-2.pipe 
    exit=0 at 2026-11-30T06:58:04Z
    setsid timeout --foreground --kill-after=4s 724s env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s6 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/v-nocss/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} PHASES=completion LABEL=V-css-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css-2 node lab/harness/long-frame-live.mjs 
    Output streamed through /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css-2.pipe using tee /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css-2.raw.log.
    PASS options-put-back
    REPORT window completion: 13212 tasks, >=200/500/1000/2000 ms 18/1/0/0, task 8884.3 ms, forced 2695.6 ms, Butter CPU self 15.8 ms incl 52.6 ms (90517 samples)
    REPORT window completion longest task: 822.1 ms at -762 ms after in-progress-gone, style+layout 257.9 ms (forced 257.9, lifecycle 0), layouts 2 dirty 847/60493, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":257.9}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":257.9,"count":4}, roots [{"node":"#document","ms":233.5}], Butter self 6.1 incl 24.4 ms [{"fn":"MutationObserver.observe.childList@butter:seek/layout-cache-main.js","ms":2.7},{"fn":"MutationObserver.observe.childList@butter:stream/offscreen.js","ms":2.4},{"fn":"watch@butter:seek/layout-cache-main.js","ms":0.3}]
    REPORT window stream-late: tracer start stall, not scored: 2518.8 ms at -30202.9
    REPORT window stream-late: 2028 tasks, >=200/500/1000/2000 ms 37/1/0/0, task 19566.3 ms, forced 5707.6 ms, Butter CPU self 17.7 ms incl 90.5 ms (139249 samples)
    REPORT window stream-late longest task: 991 ms at -27383.6 ms after in-progress-gone, style+layout 336.5 ms (forced 336.5, lifecycle 0), layouts 4 dirty 189/53357, callback {"event":"TimerFire","fn":"(anonymous)","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":336.5}, top forced {"stack":"_@chatgpt:176742.c45c41e31e.js:1:24239 < callback@chatgpt:76629.4fb0f7ea7a.js:17:9867 < aQ@chatgpt:176742.c45c41e31e.js:1:43710 < g2@chatgpt:226913.99983a135b.js:3:145308","ms":336.5,"count":8}, roots [{"node":"#document","ms":259.9}], Butter self 0.5 incl 5.6 ms [{"fn":"requestAnimationFrame@butter:stream/throttle-main.js","ms":0.4},{"fn":"cancelAnimationFrame@butter:stream/throttle-main.js","ms":0.2}]
    REPORT sampler completion (clock): 1393 frames, longest rAF gap 2816.6 ms, LoAF 548 blocking 60851.9 ms, longest {"d":2806.5,"scripts":[{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"chatgpt:681678.2cc0ada22c.js","d":119,"forced":52},{"invokerType":"user-callback","invoker":"FrameRequestCallback","fn":"","src":"chatgpt:87162.395121252a.js","d":17.4,"forced":0},{"invokerType":"user-callback","invoker":"ResizeObserverCallback","fn":"callback","src":"chatgpt:76629.4fb0f7ea7a.js","d":59.1,"forced":56.5}]}
    REPORT sampler completion top frames (ms after in-progress-gone; duration; first script): -30205.6: 2806.5 (TRACER START) FrameRequestCallback chatgpt:681678.2cc0ada22c.js forced 52 | -27384.7: 1306.9 TimerHandler:setTimeout other forced 334.9 | -762.4: 1015.9 TimerHandler:setTimeout other forced 257.1 | -105872.4: 814.3 DIV.onkeydown chatgpt:257798.a9268e300e.js forced 506.1 | -2316.9: 667.8 TimerHandler:setTimeout other forced 0
    REPORT analyze trace-schema completion PASS
    REPORT analyze phase-clock completion PASS
    REPORT analyze renderer-thread completion PASS
    REPORT analyze profile-sample-alignment completion PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY V-css-2: 0 FAILs, run 183 s, output in the run directory V-css-2
    exit=0 wall=184s PASS=14 at 2026-11-30T07:01:08Z
    rm /home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s6/V-css-2.pipe 
    exit=0 at 2026-11-30T07:01:08Z

## Restore at 2026-11-30T07:01:08Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner lf195-s6 
    restore lab 2: restarting browser (now {"pid":3859577,"extensions":["/home/simon/snap/chromium/common/long-frame-195/v-nocss/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3868687)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3868687,"extensions":[],"flags":[]},"at":"2026-11-30T07:01:18.442Z","ok":true}
    exit=0 at 2026-11-30T07:01:18Z

## Release at 2026-11-30T07:01:18Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner lf195-s6 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T07:01:18Z

## Lock status after stage at 2026-11-30T07:01:18Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0 at 2026-11-30T07:01:18Z

## Publication and privacy scan

    commands.md: pre-mask grep matched 1 line(s), 2 token(s) masked, post-mask grep matched none
    V-css.log: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-css.summary.json: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-main.log: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-main.summary.json: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-iso.log: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-iso.summary.json: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    X-2.log: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    X-2.summary.json: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    N-4.log: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    N-4.summary.json: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-css-2.log: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none
    V-css-2.summary.json: pre-mask grep matched 0 line(s), 0 token(s) masked, post-mask grep matched none

## Done-check

    ls notes/runs/2026-11-29-long-frame-trace/stage-6/
    N-4.log
    N-4.summary.json
    V-css-2.log
    V-css-2.summary.json
    V-css.log
    V-css.summary.json
    V-iso.log
    V-iso.summary.json
    V-main.log
    V-main.summary.json
    X-2.log
    X-2.summary.json
    commands.md
    exit=0

    grep -rnE 'https?://|[0-9a-f]{8}-[0-9a-f]{4}-' notes/runs/2026-11-29-long-frame-trace/
    exit=1

    git status --short
     M notes/runs/2026-11-29-long-frame-trace/tables.py
    ?? notes/runs/2026-11-29-long-frame-trace/stage-6/
    exit=0

## Final lock status at 2026-11-30T07:01:51Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": true, "owner": "ph131-s6"}
    {"lab": "perf", "held": true, "owner": "ph131-s6"}
    exit=0
