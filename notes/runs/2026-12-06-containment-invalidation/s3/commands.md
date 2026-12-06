# Issue #202 stage 3 command log

Commands ran from /home/simon/Dev/butter. Times are UTC. Private URLs are redacted.
Command forms were read from stage 1, 2a and 2b commands.md. The option helpers and page settings were checked in the harness checkout.

## Build, diff, and parse the stylesheet variants

[script body of 119 lines omitted; the raw copy stays in the local capture]

    + git status --porcelain=v1 --branch --untracked-files=all
    ## main...origin/main
    + test main = main
    + git log -1 --oneline
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    + gh issue view 202 --repo SimianW/butter

    + test 4ee6612c1cd3d1070dc1018467c927beaf835646 = 4ee6612c1cd3d1070dc1018467c927beaf835646
    + git log -1 --oneline 4ee6612c1cd3d1070dc1018467c927beaf835646
    4ee6612 Merge remote-tracking branch 'origin/main' into t3/disable-containment-css-when-off
    + mkdir /home/simon/snap/chromium/common/issue-202-s3
    + mkdir /home/simon/snap/chromium/common/issue-202-s3/fix
    + git archive 4ee6612c1cd3d1070dc1018467c927beaf835646 extension
    + mkdir /home/simon/snap/chromium/common/issue-202-s3/v-noprog
    + git archive 4ee6612c1cd3d1070dc1018467c927beaf835646 extension
    + mkdir /home/simon/snap/chromium/common/issue-202-s3/v-no120
    + git archive 4ee6612c1cd3d1070dc1018467c927beaf835646 extension
    + python3 - /home/simon/snap/chromium/common/issue-202-s3
    Removed exactly two in-progress selectors and exactly one 120px rule in their respective copies.
    Files /home/simon/snap/chromium/common/issue-202-s3/fix/extension/stream/containment.css and /home/simon/snap/chromium/common/issue-202-s3/v-noprog/extension/stream/containment.css differ
    + test 1 -eq 1
    + test 1 -eq 1
    Files /home/simon/snap/chromium/common/issue-202-s3/fix/extension/stream/containment.css and /home/simon/snap/chromium/common/issue-202-s3/v-no120/extension/stream/containment.css differ
    + test 1 -eq 1
    + test 1 -eq 1
    + node - /home/simon/snap/chromium/common/issue-202-s3
    Chromium 157.0.8103.50
    fix cssRules.length = 9
    v-noprog cssRules.length = 9
    v-no120 cssRules.length = 8
    PASS stylesheet variants and manifest injection 0.1.0-alpha.23

## Sequence driver

[script body of 159 lines omitted; the raw copy stays in the local capture]

## Temporary preferences helper for R-fix-all

[script body of 53 lines omitted; the raw copy stays in the local capture]

## Acquire outer lab and perf lock at 2026-12-06T09:25:17Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s3 --wait 7200 --perf --needs-fixture hunt18 
    exit=0 at 2026-12-06T09:25:17Z

## Harness checkout at acquisition at 2026-12-06T09:25:17Z

    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Vp-1 at 2026-12-06T09:25:17Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1800s left; need 200s plus 120s for cleanup; run 1/10.
    timeout --kill-after=4s 1675s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s3 FIXTURE=hunt18 PHASES=completion LABEL=Vp-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/Vp-1 EXT=/home/simon/snap/chromium/common/issue-202-s3/v-noprog/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/Vp-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":false,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off "con
    REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 703804 of 704716 (fromEnd 0), 15750 nodes, data-butter-off "container cv throttle older rail seek layout branch bookmark", rail false
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 782, first-content 2555, terminal-chunk 105094, eof 107411, in-progress-gone 105637, completion-end 110638; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1920 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8435.5 ms, forced 1189.8 ms, Butter CPU self 16.5 ms incl 112.2 ms
    REPORT window completion longest task: 569.6 ms at -543.6 ms after in-progress-gone, style+layout 190 ms (forced 190, lifecycle 0), layouts 1 dirty 710/59292
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Vp-1: 0 FAILs, run 194 s, output in the run directory Vp-1
    exit=0 wall=194s tee_exit=0 log_exit=0 at 2026-12-06T09:28:31Z

## N-1 at 2026-12-06T09:28:31Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1606s left; need 200s plus 120s for cleanup; run 2/10.
    timeout --kill-after=4s 1481s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s3 FIXTURE=hunt18 PHASES=completion LABEL=N-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/N-1 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/N-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    REPORT extension-build: not judged (no extension)
    REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 703804 of 704716 (fromEnd 0), 15750 nodes, data-butter-off null, rail false
    REPORT effective-options: not judged (no extension)
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 771, first-content 2549, terminal-chunk 105104, eof 107411, in-progress-gone 105649, completion-end 110649; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1838 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8366.3 ms, forced 1209.4 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 574.5 ms at -544.6 ms after in-progress-gone, style+layout 201.8 ms (forced 201.8, lifecycle 0), layouts 1 dirty 717/59278
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-1: 0 FAILs, run 190 s, output in the run directory N-1
    exit=0 wall=189s tee_exit=0 log_exit=0 at 2026-12-06T09:31:40Z

## V120-1 at 2026-12-06T09:31:40Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1417s left; need 200s plus 120s for cleanup; run 3/10.
    timeout --kill-after=4s 1292s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s3 FIXTURE=hunt18 PHASES=completion LABEL=V120-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/V120-1 EXT=/home/simon/snap/chromium/common/issue-202-s3/v-no120/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/V120-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":false,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off "con
    REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 703804 of 704716 (fromEnd 0), 15750 nodes, data-butter-off "container cv throttle older rail seek layout branch bookmark", rail false
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 51, first-chunk 775, first-content 2555, terminal-chunk 105065, eof 107412, in-progress-gone 106825, completion-end 111825; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1854 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8455.6 ms, forced 2419.3 ms, Butter CPU self 15.3 ms incl 107.6 ms
    REPORT window completion longest task: 1785 ms at -1760.1 ms after in-progress-gone, style+layout 1382.1 ms (forced 1382.1, lifecycle 0), layouts 1 dirty 714/59284
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY V120-1: 0 FAILs, run 195 s, output in the run directory V120-1
    exit=0 wall=195s tee_exit=0 log_exit=0 at 2026-12-06T09:34:55Z

## Vp-2 at 2026-12-06T09:34:55Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1222s left; need 200s plus 120s for cleanup; run 4/10.
    timeout --kill-after=4s 1097s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s3 FIXTURE=hunt18 PHASES=completion LABEL=Vp-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/Vp-2 EXT=/home/simon/snap/chromium/common/issue-202-s3/v-noprog/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/Vp-2.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":false,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off "con
    REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 703804 of 704716 (fromEnd 0), 15750 nodes, data-butter-off "container cv throttle older rail seek layout branch bookmark", rail false
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 757, first-content 2554, terminal-chunk 105050, eof 107410, in-progress-gone 105589, completion-end 110590; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2001 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8358.2 ms, forced 1081.4 ms, Butter CPU self 16.2 ms incl 110.1 ms
    REPORT window completion longest task: 565.4 ms at -539.9 ms after in-progress-gone, style+layout 192.2 ms (forced 192.2, lifecycle 0), layouts 1 dirty 716/59280
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Vp-2: 0 FAILs, run 193 s, output in the run directory Vp-2
    exit=0 wall=193s tee_exit=0 log_exit=0 at 2026-12-06T09:38:08Z

## Xf-1 at 2026-12-06T09:38:08Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1029s left; need 200s plus 120s for cleanup; run 5/10.
    timeout --kill-after=4s 904s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s3 FIXTURE=hunt18 PHASES=completion LABEL=Xf-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/Xf-1 EXT=/home/simon/snap/chromium/common/issue-202-s3/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/Xf-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":false,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":false,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off "con
    REPORT fixture prepared: 18 turns, history rounds 8 (stable true), mounted [17], scrollTop 703804 of 704716 (fromEnd 0), 15750 nodes, data-butter-off "container cv throttle older rail seek layout branch bookmark", rail false
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 840, first-content 2562, terminal-chunk 105057, eof 107411, in-progress-gone 106712, completion-end 111712; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1846 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8447.5 ms, forced 2333.5 ms, Butter CPU self 16.1 ms incl 102.4 ms
    REPORT window completion longest task: 1681.3 ms at -1655 ms after in-progress-gone, style+layout 1277.7 ms (forced 1277.7, lifecycle 0), layouts 1 dirty 718/59276
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Xf-1: 0 FAILs, run 195 s, output in the run directory Xf-1
    exit=0 wall=195s tee_exit=0 log_exit=0 at 2026-12-06T09:41:23Z

## R-fix-all at 2026-12-06T09:41:23Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    timeout --kill-after=2s 15s env LAB_ID=2 BUTTER_REPLAY_SETTINGS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/replay-settings.mjs seed /home/simon/snap/chromium/common/issue-202-s3/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/R-fix-all-settings.before.json 
    REPORT complete replay settings seeded and verified: {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    exit=0
    timeout --kill-after=4s 708s env -u FIXTURE -u REC LAB_ID=2 LAB_OWNER=issue202-s3 EXT=/home/simon/snap/chromium/common/issue-202-s3/fix/extension OPTS=\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\} LABEL=R-fix-all PHASES=stream OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/R-fix-all.json node lab/harness/stream-replay-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/R-fix-all.raw.log 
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
    REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 122 samples (most 0); 0 after the window
    PASS veil-none-rendered
    REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.3 ms of style and layout (frame 606.9 ms at 105047.8 ms)
    PASS veil-effective
    PASS no-escape
    PASS server-unchanged
    REPORT OPTS put back: sha256 33951a9e58920994, same as before true, opts {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}
    SUMMARY R-fix-all: 0 FAILs
    exit=0 wall=212s tee_exit=0 log_exit=0 at 2026-12-06T09:44:56Z
    python3 - /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/R-fix-all.json /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/R-fix-all.raw.log \{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\} 
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off null, fetch hook outermost false, rAF hook outermost false

## Restore original replay preferences at 2026-12-06T09:44:56Z

    timeout --kill-after=2s 10s env LAB_ID=2 node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/replay-settings.mjs restore /home/simon/snap/chromium/common/issue-202-s3/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/R-fix-all-settings.before.json 
    REPORT removed the migration marker created by replay layout consent
    REPORT replay settings restored: sha256 b141befa2bc99003, same as before true
    exit=0

## Restore and release at 2026-12-06T09:44:57Z

    timeout --kill-after=4s 105s /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner issue202-s3 
    chromium: stopped
    chromium: started (pid 2150373)
    restored {"lab":2,"restarted":true,"url":"<REDACTED_URL>","composer":"","pages":["<REDACTED_URL>"],"browser":{"pid":2150373,"extensions":[],"flags":[]},"at":"2026-12-06T09:45:07.591Z","ok":true}
    exit=0
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner issue202-s3 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0

## Final verification at 2026-12-06T09:45:07Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/git-status.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Cleanup helper adjustment

Granting layout consent added butterLayoutMigrated to the fix build. The pre-seed fingerprint listed butter as the only local key. During replay, the restore helper was updated to remove only a marker created during the run.

    node --check /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s3/replay-settings.mjs
    exit=0

    +        if (removed) console.log('REPORT removed the migration marker created by replay layout consent');
           console.log(`REPORT replay settings restored: sha256 ${saved.before.sha256}, same as before true`);

## Verified measurements

[script body of 62 lines omitted; the raw copy stays in the local capture]

| Arm | Run | Longest completion task (ms) | Offset (ms) | Forced (ms) | Layouts | Dirty/total | Exit |
|---|---|---:|---:|---:|---:|---:|---:|
| v-noprog, master off | Vp-1 | 569.6 | -543.6 | 190.0 | 1 | 710/59292 | 0 |
| No extension | N-1 | 574.5 | -544.6 | 201.8 | 1 | 717/59278 | 0 |
| v-no120, master off | V120-1 | 1785.0 | -1760.1 | 1382.1 | 1 | 714/59284 | 0 |
| v-noprog, master off | Vp-2 | 565.4 | -539.9 | 192.2 | 1 | 716/59280 | 0 |
| fix, master off | Xf-1 | 1681.3 | -1655.0 | 1277.7 | 1 | 718/59276 | 0 |
Vp-1: task ends 26.0 ms after mark; Layout 167.8 ms; UpdateLayoutTree 22.1 ms
N-1: task ends 29.9 ms after mark; Layout 178.0 ms; UpdateLayoutTree 23.8 ms
V120-1: task ends 24.9 ms after mark; Layout 1369.4 ms; UpdateLayoutTree 12.7 ms
Vp-2: task ends 25.5 ms after mark; Layout 170.2 ms; UpdateLayoutTree 21.9 ms
Xf-1: task ends 26.3 ms after mark; Layout 1266.4 ms; UpdateLayoutTree 11.2 ms
FAIL lines
None
R-fix-all: exit 0, wall 212 s
REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off null, fetch hook outermost false, rAF hook outermost false
PASS replay-hook
PASS replay-streams
PASS in-progress
PASS cv-blocks
PASS seen-marks
PASS throttle-matched
PASS stream-no-jump
PASS rail-new-tick
PASS rail-new-tick-lit
PASS veil-none-rendered
PASS veil-effective
PASS no-escape
PASS server-unchanged
Stored switch values: {"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}

    git status --porcelain=v1 --branch --untracked-files=all
    ## main...origin/main

