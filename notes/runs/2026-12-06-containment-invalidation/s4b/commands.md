# Issue #202 live lab verification, stage 4b

## Issue and build setup at 2026-12-06T09:54:02Z

    gh issue view 202 --repo SimianW/butter 

    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    git rev-parse origin/t3/disable-containment-css-when-off origin/main 
    d4cace386e83912025e6bbb2738ef0d420f76f97
    f742d9cb8db02dae6861563779b02d2b429e6f5c
    exit=0
    mkdir -p /home/simon/snap/chromium/common/issue-202-s4b/fix /home/simon/snap/chromium/common/issue-202-s4b/main 
    exit=0
    archive pipeline exit=0
    archive pipeline exit=0
    exit=0
    exit=0
    node --version 
    exit=0

## Acquire outer lab and perf lock at 2026-12-06T09:54:03Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s4b --wait 7200 --perf --needs-fixture hunt18 
    exit=0 at 2026-12-06T10:20:51Z

## Harness checkout and fixture availability at 2026-12-06T10:20:51Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    jq -ce --arg lab 2 ..\ \|\ objects\ \|\ select\(\(.id\ \|\ tostring\)\ ==\ \$lab\ and\ has\(\"fixtures\"\)\)\ \|\ \{id\,\ available:\ \(.fixtures\ \|\ keys\)\}\ \|\ select\(.available\ \|\ \(index\(\"hunt18\"\)\ \!=\ null\ and\ index\(\"math9\"\)\ \!=\ null\)\) /home/simon/.local/share/chatgpt-lab/labs.json 
    exit=0

## R-fix-all at 2026-12-06T10:20:51Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    timeout --kill-after=2s 15s env LAB_ID=2 LAB_EXTENSIONS=/home/simon/snap/chromium/common/issue-202-s4b/fix/extension LAB_FLAGS= /home/simon/.local/share/chatgpt-lab/bin/lab restart-browser 
    chromium: stopped
    chromium: started (pid 2228758)
    exit=0
    timeout --kill-after=2s 20s env LAB_ID=2 BUTTER_REPLAY_SETTINGS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/replay-settings.mjs seed /home/simon/snap/chromium/common/issue-202-s4b/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-settings.before.json 
    REPORT complete replay settings seeded and verified: {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    exit=0
    timeout --kill-after=4s 1671s env -u FIXTURE -u REC -u NOSEND LAB_ID=2 LAB_OWNER=issue202-s4b EXT=/home/simon/snap/chromium/common/issue-202-s4b/fix/extension OPTS=\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\} LABEL=R-fix-all PHASES=stream OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all.json node lab/harness/stream-replay-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all.raw.log 
    REPORT storage before the run: sha256 33951a9e58920994, local keys [butter,butterLayoutMigrated], sync keys [], opts {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}; OPTS {"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}
    REPORT build 0.1.0-alpha.23 (fix), fixture math9, 357 chunks over 107 s
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off null, fetch hook outermost false, rAF hook outermost false
    PASS replay-hook
    REPORT replay: started true, chunks 357/357, done true, local answers [/backend-api/conversation/init, /backend-api/sentinel/chat-requirements/prepare, /backend-api/f/conversation/prepare, /__replay_selftest, /backend-api/sentinel/chat-requirements/prepare, /backend-api/f/conversation/prepare], denied in page 44: ["POST /ces/v1/rgstr","POST /ces/v1/telemetry/intake","POST /v1/initialize","POST /backend-api/ads-ma
    PASS replay-streams
    PASS in-progress
    PASS cv-blocks
    PASS seen-marks
    PASS throttle-matched
    PASS stream-no-jump
    PASS rail-new-tick
    PASS rail-new-tick-lit
    REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 122 samples (most 0); 0 after the window
    PASS veil-none-rendered
    REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.3 ms of style and layout (frame 495 ms at 105033.2 ms)
    PASS veil-effective
    PASS no-escape
    PASS server-unchanged
    REPORT OPTS put back: sha256 33951a9e58920994, same as before true, opts {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}
    SUMMARY R-fix-all: 0 FAILs
    exit=0 wall=212s tee_exit=0 log_exit=0
    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/verify-replay.py /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all.json /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all.raw.log \{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\} 
    Verified stored switch values: {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off null, fetch hook outermost false, rAF hook outermost false
    exit=0

## Restore original replay preferences at 2026-12-06T10:24:27Z

    timeout --kill-after=2s 10s env LAB_ID=2 node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/replay-settings.mjs restore /home/simon/snap/chromium/common/issue-202-s4b/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-settings.before.json 
    REPORT removed the migration marker created by replay layout consent
    REPORT replay settings restored: sha256 b141befa2bc99003, same as before true
    exit=0

## Af-2 at 2026-12-06T10:24:28Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    timeout --kill-after=4s 1458s env -u REC LAB_ID=2 LAB_OWNER=issue202-s4b FIXTURE=hunt18 PHASES=completion LABEL=Af-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/Af-2 EXT=/home/simon/snap/chromium/common/issue-202-s4b/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/Af-2.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off ""
    REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 685951 of 686863 (fromEnd 0), 15757 nodes, data-butter-off null, rail true
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 58, first-chunk 800, first-content 2562, terminal-chunk 105032, eof 107435, in-progress-gone 105478, completion-end 110478; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2855 tasks, >=200/500/1000/2000 ms 1/0/0/0, task 8221.5 ms, forced 2092.6 ms, Butter CPU self 27.1 ms incl 2097.9 ms
    REPORT window completion longest task: 476.5 ms at -446.1 ms after in-progress-gone, style+layout 107.3 ms (forced 107.3, lifecycle 0), layouts 2 dirty 492/26915
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Af-2: 0 FAILs, run 205 s, output in the run directory Af-2
    exit=0 wall=205s tee_exit=0 log_exit=0

## Am-2 at 2026-12-06T10:27:53Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    timeout --kill-after=4s 1253s env -u REC LAB_ID=2 LAB_OWNER=issue202-s4b FIXTURE=hunt18 PHASES=completion LABEL=Am-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/Am-2 EXT=/home/simon/snap/chromium/common/issue-202-s4b/main/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/Am-2.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off ""
    REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 685975 of 686887 (fromEnd 0), 15757 nodes, data-butter-off null, rail true
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 47, first-chunk 769, first-content 2549, terminal-chunk 105020, eof 107417, in-progress-gone 105622, completion-end 110622; replay: local answers 7, denied in page 52 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2817 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8470.3 ms, forced 2311.6 ms, Butter CPU self 26.7 ms incl 2176.5 ms
    REPORT window completion longest task: 632 ms at -601.2 ms after in-progress-gone, style+layout 258.9 ms (forced 258.9, lifecycle 0), layouts 2 dirty 492/26915
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Am-2: 0 FAILs, run 216 s, output in the run directory Am-2
    exit=0 wall=215s tee_exit=0 log_exit=0

## R-fix-all-2 at 2026-12-06T10:31:28Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    timeout --kill-after=2s 15s env LAB_ID=2 LAB_EXTENSIONS=/home/simon/snap/chromium/common/issue-202-s4b/fix/extension LAB_FLAGS= /home/simon/.local/share/chatgpt-lab/bin/lab restart-browser 
    chromium: stopped
    chromium: started (pid 2252056)
    exit=0
    timeout --kill-after=2s 20s env LAB_ID=2 BUTTER_REPLAY_SETTINGS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/replay-settings.mjs seed /home/simon/snap/chromium/common/issue-202-s4b/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-2-settings.before.json 
    REPORT complete replay settings seeded and verified: {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    exit=0
    timeout --kill-after=4s 1034s env -u FIXTURE -u REC -u NOSEND LAB_ID=2 LAB_OWNER=issue202-s4b EXT=/home/simon/snap/chromium/common/issue-202-s4b/fix/extension OPTS=\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\} LABEL=R-fix-all-2 PHASES=stream OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-2.json node lab/harness/stream-replay-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-2.raw.log 
    REPORT storage before the run: sha256 33951a9e58920994, local keys [butter,butterLayoutMigrated], sync keys [], opts {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}; OPTS {"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}
    REPORT build 0.1.0-alpha.23 (fix), fixture math9, 357 chunks over 107 s
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off null, fetch hook outermost false, rAF hook outermost false
    PASS replay-hook
    REPORT replay: started true, chunks 357/357, done true, local answers [/backend-api/conversation/init, /backend-api/sentinel/chat-requirements/prepare, /backend-api/f/conversation/prepare, /__replay_selftest, /backend-api/sentinel/chat-requirements/prepare, /backend-api/f/conversation/prepare], denied in page 44: ["POST /v1/initialize","POST /ces/v1/rgstr","POST /ces/v1/telemetry/intake","POST /backend-api/ads-ma
    PASS replay-streams
    PASS in-progress
    PASS cv-blocks
    PASS seen-marks
    PASS throttle-matched
    PASS stream-no-jump
    PASS rail-new-tick
    PASS rail-new-tick-lit
    REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 121 samples (most 0); 0 after the window
    PASS veil-none-rendered
    REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.3 ms of style and layout (frame 489.7 ms at 105027.5 ms)
    PASS veil-effective
    PASS no-escape
    PASS server-unchanged
    REPORT OPTS put back: sha256 33951a9e58920994, same as before true, opts {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}
    SUMMARY R-fix-all-2: 0 FAILs
    exit=0 wall=212s tee_exit=0 log_exit=0
    python3 /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/verify-replay.py /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-2.json /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-2.raw.log \{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\} 
    Verified stored switch values: {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off null, fetch hook outermost false, rAF hook outermost false
    exit=0

## Restore original replay preferences at 2026-12-06T10:35:04Z

    timeout --kill-after=2s 10s env LAB_ID=2 node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/replay-settings.mjs restore /home/simon/snap/chromium/common/issue-202-s4b/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/R-fix-all-2-settings.before.json 
    REPORT removed the migration marker created by replay layout consent
    REPORT replay settings restored: sha256 b141befa2bc99003, same as before true
    exit=0

## Restore and release at 2026-12-06T10:35:05Z

    timeout --kill-after=4s 100s /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner issue202-s4b 
    chromium: stopped
    chromium: started (pid 2260360)
    restored {"lab":2,"restarted":true,"url":"<REDACTED_URL>","composer":"","pages":["<REDACTED_URL>"],"browser":{"pid":2260360,"extensions":[],"flags":[]},"at":"2026-12-06T10:35:15.649Z","ok":true}
    exit=0
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner issue202-s4b 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0
    Lock held for 864s of the 1800s budget.

## Final verification at 2026-12-06T10:35:15Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4b/git-status.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

