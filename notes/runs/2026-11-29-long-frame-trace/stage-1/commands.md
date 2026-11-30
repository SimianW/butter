# Stage 1 lab commands

All timestamps are UTC. `B` is the lab's bin directory, `C` is the private capture directory,
and `R` is this directory. The controller sets `remaining` to the seconds left before the
two-minute restore reserve. It records each harness process's exit and tails the privacy-checked
run log. It checks the raw log for either safety failure every 250 ms and stops on a match.
### Acquire requested at 2026-11-30T01:52:13Z
    $B/lab-lock acquire --lab 2 --owner lf195-s1 --wait 1800 --perf --needs-fixture hunt18
    2
    exit=0 at 2026-11-30T01:53:18Z
### smoke-N at 2026-11-30T01:53:18Z
    timeout --kill-after=8s "${remaining}s" env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s1 FIXTURE=hunt18 EXT= LABEL=smoke-N PHASES=reload TRACE=1 SAMPLER=clock OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s1/smoke-N node lab/harness/long-frame-live.mjs >"$C/smoke-N.raw.log" 2>&1
    Raw output was filtered and/or masked before saving the repo log.
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases reload, trace 1, sampler clock
    REPORT extension-build: not judged (no extension)
    HARNESS ERROR: locator.waitFor: Timeout 60000ms exceeded.
    Call log:
      - waiting for locator('.thread-scroll-container:visible [data-turn-key]').first()
    REPORT options-put-back: not judged (no extension)
    SUMMARY smoke-N: 0 FAILs, run 69 s, output in the run directory smoke-N
    exit=2 wall=69s PASS=2 at 2026-11-30T01:54:27Z

### Setup probe at 2026-11-30T01:55:22Z
    node "$C/probe.mjs"
    {"status":200,"fixturePath":true,"responses":[[2,200]],"dom":{"counts":{".thread-scroll-container":1,"[data-turn-key]":3,"[data-message-id]":0,"#prompt-textarea":0,"[data-composer-markdown]":1,"[contenteditable=true]":1,".thread-scroll-container [data-turn-key]":3},"couldNotLoad":false,"signIn":false,"cf":false}}
    {"contextSession":200,"hasToken":true,"contextConversation":200,"shape":{"mapping":true,"current":true,"nodes":105}}
    exit=0

### Markup probe at 2026-11-30T01:56:38Z
    timeout 35s node "$C/markup.mjs"
    {"recent":[{"role":"assistant","type":"text","hidden":false},{"role":"assistant","type":"reasoning_recap","hidden":false},{"role":"user","type":"text","hidden":false},{"role":"assistant","type":"text","hidden":false},{"role":"assistant","type":"reasoning_recap","hidden":false},{"role":"user","type":"text","hidden":false},{"role":"assistant","type":"text","hidden":false},{"role":"assistant","type":"reasoning_recap","hidden":false},{"role":"assistant","type":"thoughts","hidden":false},{"role":"tool","type":"text","hidden":false}]}
    {"probeError":"TypeError"}
    exit=2
### smoke-N-2 at 2026-11-30T01:56:56Z
    timeout --kill-after=8s "${remaining}s" env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s1 FIXTURE=hunt18 EXT= LABEL=smoke-N-2 PHASES=reload TRACE=1 SAMPLER=clock OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s1/smoke-N-2 node lab/harness/long-frame-live.mjs >"$C/smoke-N-2.raw.log" 2>&1
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases reload, trace 1, sampler clock
    REPORT extension-build: not judged (no extension)
    HARNESS ERROR: page.evaluate: Target crashed 
    REPORT options-put-back: not judged (no extension)
    SUMMARY smoke-N-2: 0 FAILs, run 82 s, output in the run directory smoke-N-2
    exit=2 wall=82s PASS=2 at 2026-11-30T01:58:18Z

### Chromium crash check at 2026-11-30T01:58:35Z
    rg -i "crash|FATAL|out of memory|oom|segv|devtools" "$B/../run2/log/chromium.log"
    DevTools listening on <url>
    [3181878:3181878:1129/205703.275381:ERROR:gpu/command_buffer/service/context_group.cc:140] ContextResult::kFatalFailure: WebGL1 blocklisted
    [1129/205810.769564:ERROR:third_party/crashpad/crashpad/util/linux/ptracer.cc:607] ptrace: Input/output error (5)
    [1129/205810.770490:ERROR:third_party/crashpad/crashpad/util/linux/ptracer.cc:607] ptrace: Input/output error (5)
    [1129/205810.770643:ERROR:third_party/crashpad/crashpad/util/linux/ptracer.cc:607] ptrace: Input/output error (5)
    [1129/205810.770688:ERROR:third_party/crashpad/crashpad/util/linux/ptracer.cc:607] ptrace: Input/output error (5)
    [1129/205810.794886:ERROR:third_party/crashpad/crashpad/snapshot/elf/elf_dynamic_array_reader.h:64] tag not found
### smoke-N-3 at 2026-11-30T01:58:59Z
    timeout --kill-after=8s "${remaining}s" env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s1 FIXTURE=hunt18 EXT= LABEL=smoke-N-3 PHASES=reload TRACE=1 SAMPLER=clock OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s1/smoke-N-3 node lab/harness/long-frame-live.mjs >"$C/smoke-N-3.raw.log" 2>&1
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases reload, trace 1, sampler clock
    REPORT extension-build: not judged (no extension)
    REPORT fixture mounted with composer
    HARNESS ERROR: page.evaluate: Target crashed 
    REPORT options-put-back: not judged (no extension)
    SUMMARY smoke-N-3: 0 FAILs, run 88 s, output in the run directory smoke-N-3
    exit=2 wall=88s PASS=2 at 2026-11-30T02:00:28Z

### Fresh-tab readiness probe at 2026-11-30T02:00:54Z
    timeout 75s node "$C/readiness.mjs"
    {"s":0,"initialPages":0}
    {"s":2,"nav":200,"counts":{"get":96,"write":0,"firstPartyWrite":0,"ws":0,"response":{"200":95}}}
    {"s":9,"shape":{"turns":0,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":1257},"counts":{"get":301,"write":7,"firstPartyWrite":7,"ws":2,"response":{"200":298,"302":2}}}
    {"s":55,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":10655},"counts":{"get":1336,"write":10,"firstPartyWrite":10,"ws":5,"response":{"200":1322,"302":2}}}
    {"s":63,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":10923},"counts":{"get":1366,"write":13,"firstPartyWrite":13,"ws":7,"response":{"200":1361,"302":2}}}
    {"s":68,"crash":true,"counts":{"get":1380,"write":16,"firstPartyWrite":16,"ws":12,"response":{"200":1378,"302":2}}}
    {"s":68,"error":"Error","disposition":"crash","counts":{"get":1380,"write":16,"firstPartyWrite":16,"ws":12,"response":{"200":1378,"302":2}}}
    exit=2

### Startup profile at 2026-11-30T02:02:32Z
    timeout 65s node "$C/startup-profile.mjs"
    {"status":200,"navMs":1669}
    {"events":179052,"bytes":4420717,"dataLoss":true,"submitAttempts":0,"profiles":1,"cpuMs":{"native":7172,"other":4,"idle":321,"chatgpt":4144,"gc":223},"top":[["(program)@native [CrRendererMain]",43199],["(anonymous)@chatgpt:176742.c45c41e31e.js [CrRendererMain]",4340],["(idle)@native [CrRendererMain]",1863],["jm@chatgpt:226913.99983a135b.js [CrRendererMain]",1493],["(anonymous)@chatgpt:257798.a9268e300e.js [CrRendererMain]",1278],["(anonymous)@chatgpt:226913.99983a135b.js [CrRendererMain]",1263],["e8@chatgpt:226913.99983a135b.js [CrRendererMain]",1209],["(garbage collector)@native [CrRendererMain]",1130],["hj@chatgpt:226913.99983a135b.js [CrRendererMain]",1098],["(anonymous)@chatgpt:109308.dc62a172fc.js [CrRendererMain]",769],["ht@chatgpt:226913.99983a135b.js [CrRendererMain]",574],["(anonymous)@chatgpt:87162.395121252a.js [CrRendererMain]",431]],"longest":[]}
    exit=0

### Readiness probe with CDP cache and network instrumentation omitted at 2026-11-30T02:03:20Z
    timeout 95s node "$C/cache-readiness.mjs"
    {"s":0,"initialPages":0}
    {"s":1,"nav":200,"counts":{"get":82,"write":0,"firstPartyWrite":0,"submit":0,"types":{"document":1,"stylesheet":1,"image":1,"script":78,"other":1},"ws":0,"response":{"200":75}}}
    {"s":5,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":10730},"counts":{"get":181,"write":7,"firstPartyWrite":7,"submit":0,"types":{"document":1,"stylesheet":13,"image":3,"script":125,"other":2,"fetch":43,"xhr":1},"ws":3,"response":{"200":175,"302":2}}}
    {"s":10,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":97971},"counts":{"get":201,"write":10,"firstPartyWrite":10,"submit":0,"types":{"document":1,"stylesheet":16,"image":3,"script":132,"other":2,"fetch":48,"xhr":1,"font":8},"ws":6,"response":{"200":191,"302":2}}}
    {"s":14,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98739},"counts":{"get":203,"write":13,"firstPartyWrite":13,"submit":0,"types":{"document":1,"stylesheet":16,"image":3,"script":133,"other":2,"fetch":52,"xhr":1,"font":8},"ws":8,"response":{"200":201,"302":2}}}
    {"s":20,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":14,"firstPartyWrite":14,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":53,"xhr":1,"font":8},"ws":8,"response":{"200":249,"302":2}}}
    {"s":24,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":19,"firstPartyWrite":19,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":58,"xhr":1,"font":8},"ws":12,"response":{"200":256,"302":2}}}
    {"s":28,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":20,"firstPartyWrite":20,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":59,"xhr":1,"font":8},"ws":12,"response":{"200":256,"302":2}}}
    {"s":32,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":24,"firstPartyWrite":24,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":63,"xhr":1,"font":8},"ws":12,"response":{"200":256,"302":2}}}
    {"s":36,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":26,"firstPartyWrite":26,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":65,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    {"s":40,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":27,"firstPartyWrite":27,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":66,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    {"s":44,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":27,"firstPartyWrite":27,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":66,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    {"s":48,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":30,"firstPartyWrite":30,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":69,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    {"s":52,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":31,"firstPartyWrite":31,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":70,"xhr":1,"font":8},"ws":20,"response":{"200":256,"302":2}}}
    exit=0

### Readiness probe omitting only Network.enable at 2026-11-30T02:04:25Z
    timeout 77s node "$C/disable-only.mjs"
    {"s":0,"initialPages":0}
    {"s":1,"nav":200,"counts":{"get":82,"write":0,"firstPartyWrite":0,"submit":0,"types":{"document":1,"stylesheet":1,"image":1,"script":78,"other":1},"ws":0,"response":{"200":77}}}
    {"s":5,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":10730},"counts":{"get":182,"write":7,"firstPartyWrite":7,"submit":0,"types":{"document":1,"stylesheet":13,"image":3,"script":125,"other":2,"fetch":44,"xhr":1},"ws":3,"response":{"200":172,"302":2}}}
    {"s":10,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":97971},"counts":{"get":201,"write":11,"firstPartyWrite":11,"submit":0,"types":{"document":1,"stylesheet":16,"image":3,"script":132,"other":2,"fetch":49,"xhr":1,"font":8},"ws":7,"response":{"200":191,"302":2}}}
    {"s":14,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98739},"counts":{"get":203,"write":14,"firstPartyWrite":14,"submit":0,"types":{"document":1,"stylesheet":16,"image":3,"script":133,"other":2,"fetch":53,"xhr":1,"font":8},"ws":11,"response":{"200":201,"302":2}}}

### Live identity markup probe at 2026-11-30T02:04:39Z
    timeout 25s node "$C/markup-live.mjs"
    {"pages":1}
    {"recent":[{"role":"assistant","type":"text","hidden":false},{"role":"assistant","type":"reasoning_recap","hidden":false},{"role":"user","type":"text","hidden":false},{"role":"assistant","type":"text","hidden":false},{"role":"assistant","type":"reasoning_recap","hidden":false},{"role":"user","type":"text","hidden":false},{"role":"assistant","type":"text","hidden":false},{"role":"assistant","type":"reasoning_recap","hidden":false},{"role":"assistant","type":"thoughts","hidden":false},{"role":"tool","type":"text","hidden":false}]}
    {"s":22,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":18,"firstPartyWrite":18,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":57,"xhr":1,"font":8},"ws":12,"response":{"200":256,"302":2}}}
    {"pw":[3,1]}
    {"counts":{".thread-scroll-container":1,"[data-turn-key]":3,"[data-message-id]":0,"[data-message-author-role=assistant]":0,"[data-markdown-text-style=assistant-message]":3,"form [data-composer-markdown][contenteditable=true]":1,"form [contenteditable=true]":1,"[data-talvt-turn-state]":3},"turnAttrs":["data-turn-key"],"insideTurnAttrs":["data-turn-key"],"hits":[["assistant","text",{}],["assistant","reasoning_recap",{}],["user","text",{"data-turn-key":true}],["assistant","text",{}],["assistant","reasoning_recap",{}],["user","text",{"data-turn-key":true}],["assistant","text",{}],["assistant","reasoning_recap",{}],["assistant","thoughts",{}],["tool","text",{}]],"recent":[{"matchKeys":["key","firstServerMessageId","turnKey","layoutReadyTurnKey","exchangeKey","latestUserTurnKey"],"records":1,"hits":0},{"matchKeys":["turnKey","key","firstServerMessageId","layoutReadyTurnKey","exchangeKey","latestUserTurnKey"],"records":1,"hits":0},{"matchKeys":["turnKey","key","firstServerMessageId","layoutReadyTurnKey","exchangeKey","latestUserTurnKey"],"records":1,"hits":0}]}
    {"s":26,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":20,"firstPartyWrite":20,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":59,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    exit=0
    {"s":30,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":21,"firstPartyWrite":21,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":60,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    {"s":34,"shape":{"turns":3,"scrollBox":true,"editor":true,"editorInForm":true,"editorContenteditable":true,"answerIds":0,"elements":98751},"counts":{"get":258,"write":23,"firstPartyWrite":23,"submit":0,"types":{"document":2,"stylesheet":26,"image":3,"script":177,"other":2,"fetch":62,"xhr":1,"font":8},"ws":16,"response":{"200":256,"302":2}}}
    exit=0
### smoke-N-4 at 2026-11-30T02:05:22Z
    timeout --kill-after=8s "${remaining}s" env -u OPTS LAB_ID=2 LAB_OWNER=lf195-s1 FIXTURE=hunt18 EXT= LABEL=smoke-N-4 PHASES=reload TRACE=1 SAMPLER=clock OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s1/smoke-N-4 node lab/harness/long-frame-live.mjs >"$C/smoke-N-4.raw.log" 2>&1
    REPORT window reload-ready longest task: 3383.6 ms at 2215.5 ms after fixture-ready, style+layout 3066.4 ms (forced 3066.4, lifecycle 0), layouts 1 dirty 667/11453, callback {"event":"FunctionCall","fn":"D","src":"chatgpt:226913.99983a135b.js","type":null,"forcedMs":3066.4}, top forced {"stack":"(anonymous)@chatgpt:257798.a9268e300e.js:46:110502 < g2@chatgpt:226913.99983a135b.js:3:145308 < hj@chatgpt:226913.99983a135b.js:3:150390 < hv@chatgpt:226913.99983a135b.js:3:160561","ms":3066.4,"count":2}, roots [{"node":"#document","ms":3052.1}], Butter self 0 incl 0 ms []
    REPORT sampler reload (clock): 393 frames, longest rAF gap 3883.1 ms, LoAF 25 blocking 13004.1 ms, longest {"d":3880.8,"scripts":[{"invokerType":"event-listener","invoker":"MessagePort.onmessage","fn":"D","src":"chatgpt:226913.99983a135b.js","d":3383.4,"forced":3066},{"invokerType":"user-callback","invoker":"ResizeObserverCallback","fn":"callback","src":"chatgpt:76629.4fb0f7ea7a.js","d":114.8,"forced":112.4}]}
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY smoke-N-4: 0 FAILs, run 104 s, output in the run directory smoke-N-4
    exit=0 wall=104s PASS=8 at 2026-11-30T02:07:06Z
### A-1 at 2026-11-30T02:07:16Z
    timeout --kill-after=8s "${remaining}s" env OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LAB_ID=2 LAB_OWNER=lf195-s1 FIXTURE=hunt18 EXT=/home/simon/snap/chromium/common/long-frame-195/extension LABEL=A-1 PHASES=completion\,sweep\,reload TRACE=1 SAMPLER=clock OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-11-29-long-frame-trace/s1/A-1 node lab/harness/long-frame-live.mjs >"$C/A-1.raw.log" 2>&1
    REPORT analyze renderer-thread sweep-down PASS
    REPORT analyze profile-sample-alignment sweep-down FAIL: 572613/572613 samples inside the trace, per window [0]
    REPORT analyze trace-schema reload PASS
    REPORT analyze phase-clock reload PASS
    REPORT analyze renderer-thread reload PASS
    REPORT analyze profile-sample-alignment reload PASS
    REPORT analyze summary-sanitized PASS
    SUMMARY A-1: 3 FAILs, run 643 s, output in the run directory A-1
    exit=1 wall=643s PASS=17 at 2026-11-30T02:17:59Z
Skipped N-1 at 2026-11-30T02:18:06Z: 192s available before restore, previous full run 643s.
### Restore at 2026-11-30T02:18:06Z
    $B/lab-restore --lab 2 --owner lf195-s1
    restore lab 2: restarting browser (now {"pid":3207543,"extensions":["/home/simon/snap/chromium/common/long-frame-195/extension"],"flags":[]}, cdp up, want {"extensions":[],"flags":[]})
    chromium: stopped
    chromium: started (pid 3235484)
    restored {"lab":2,"restarted":true,"url":"<url>","composer":"","pages":["<url>"],"browser":{"pid":3235484,"extensions":[],"flags":[]},"at":"2026-11-30T02:18:16.822Z","ok":true}
    exit=0
    $B/lab-lock release --lab 2 --owner lf195-s1
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0 at 2026-11-30T02:18:16Z
    $B/lab-lock status
    {"lab":1,"held":false,"owner":null}
    {"lab":2,"held":false,"owner":null}
    {"lab":"perf","held":false,"owner":null}

### Checks after release
    npx eslint lab/harness/long-frame-*.mjs
    exit=0
    node --test test/long-frame-trace-model.test.mjs
    ℹ tests 10
    ℹ suites 0
    ℹ pass 10
    ℹ fail 0
    ℹ cancelled 0
    ℹ skipped 0
    ℹ todo 0
    ℹ duration_ms 63.446577
    exit=0
    git diff --check
    exit=0
    python3 "$C/window-metrics.py" smoke-N-4 A-1
    smoke-N-4 102504
     sampler reload {'raf_ms': 3883.1, 'loaf_ms': 3880.8, 'loaf_2000': 3}
     window reload-nav {'raf_ms': 2416.7, 'loaf_ms': 2423.3, 'loaf_2000': 1}
     window reload-ready {'raf_ms': 3883.1, 'loaf_ms': 3880.8, 'loaf_2000': 2}
     fixture 0 {'turns': 18, 'mounted': [17], 'scrollTop': 712609, 'scrollHeight': 713521, 'clientHeight': 912, 'nodes': 15766}
     segments {'reload': {'bytes': 7955011, 'events': 258213}}
    A-1 635883
     sampler completion {'raf_ms': 800.0, 'loaf_ms': 809.2, 'loaf_2000': 0}
     window completion {'raf_ms': 800.0, 'loaf_ms': 809.2, 'loaf_2000': 0}
     sampler sweep-up {'raf_ms': 4183.2, 'loaf_ms': 4191.2, 'loaf_2000': 5}
     window sweep-up {'raf_ms': 4183.2, 'loaf_ms': 4191.2, 'loaf_2000': 5}
     sampler sweep-down {'raf_ms': 4783.1, 'loaf_ms': 4767.9, 'loaf_2000': 4}
     window sweep-down {'raf_ms': 4783.1, 'loaf_ms': 4767.9, 'loaf_2000': 4}
     sampler reload {'raf_ms': 2816.6, 'loaf_ms': 2831.2, 'loaf_2000': 2}
     window reload-nav {'raf_ms': 2633.3, 'loaf_ms': 2622.8, 'loaf_2000': 1}
     window reload-ready {'raf_ms': 2816.6, 'loaf_ms': 2831.2, 'loaf_2000': 2}
     fixture 0 {'turns': 18, 'mounted': [17], 'scrollTop': 694785, 'scrollHeight': 695697, 'clientHeight': 912, 'nodes': 15773}
     segments {'completion': {'bytes': 2747585, 'events': 113952}, 'sweep-up': {'bytes': 16036189, 'events': 645351}, 'sweep-down': {'bytes': 18724315, 'events': 754833}, 'reload': {'bytes': 8081895, 'events': 259334}}
    git status --short
     M lab/harness/long-frame-live.mjs
     M lab/harness/long-frame-page.mjs
     M lab/harness/long-frame-phases.mjs
    ?? notes/runs/2026-11-29-long-frame-trace/
    $B/lab-lock status
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": true, "owner": "ph131-reader"}
    {"lab": "perf", "held": true, "owner": "ph131-reader"}
