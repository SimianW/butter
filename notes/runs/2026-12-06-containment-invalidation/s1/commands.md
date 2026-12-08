# Issue #202 stage 1 command log

All run timestamps are UTC. Commands ran from `/home/simon/Dev/butter`. Private URLs in harness output are redacted.

## Prepare and verify the variants

[script body of 105 lines omitted; the raw copy stays in the local capture]

Setup output and CSS diffs follow.

    + git status --porcelain=v1 --branch --untracked-files=all
    ## main...origin/main
    + git log -1 --oneline
    ca05c88 Merge pull request #208 from SimianW/eval/text-ablation-harness
    + git log -1 --oneline origin/main
    ca05c88 Merge pull request #208 from SimianW/eval/text-ablation-harness
    + git ls-remote origin refs/heads/main
    + gh issue view 202 --repo SimianW/butter

    + mkdir /home/simon/snap/chromium/common/issue-202-s1
    + mkdir /home/simon/snap/chromium/common/issue-202-s1/base
    + git archive origin/main extension
    + mkdir /home/simon/snap/chromium/common/issue-202-s1/v-nocss
    + git archive origin/main extension
    + mkdir /home/simon/snap/chromium/common/issue-202-s1/v-nocv
    + git archive origin/main extension
    + mkdir /home/simon/snap/chromium/common/issue-202-s1/v-nonot
    + git archive origin/main extension
    + python3 - /home/simon/snap/chromium/common/issue-202-s1
    Files /home/simon/snap/chromium/common/issue-202-s1/base/extension/stream/containment.css and /home/simon/snap/chromium/common/issue-202-s1/v-nocss/extension/stream/containment.css differ
    + test 1 -eq 1
    + test 1 -eq 1
    Files /home/simon/snap/chromium/common/issue-202-s1/base/extension/stream/containment.css and /home/simon/snap/chromium/common/issue-202-s1/v-nocv/extension/stream/containment.css differ
    + test 1 -eq 1

    + test 1 -eq 1
    Files /home/simon/snap/chromium/common/issue-202-s1/base/extension/stream/containment.css and /home/simon/snap/chromium/common/issue-202-s1/v-nonot/extension/stream/containment.css differ
    + test 1 -eq 1
    + test 1 -eq 1
    + node - /home/simon/snap/chromium/common/issue-202-s1
    Chromium 157.0.8103.50
    base cssRules.length = 9
    v-nocss cssRules.length = 0
    v-nocv cssRules.length = 4
    v-nonot cssRules.length = 8
    PASS stylesheet variants and manifest injection 0.1.0-alpha.23

## Sequence driver

[script body of 96 lines omitted; the raw copy stays in the local capture]

## Acquire outer lab and perf lock at 2026-12-06T06:16:31Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s1 --wait 1800 --perf --needs-fixture hunt18 
    exit=0 at 2026-12-06T06:29:31Z

## N-1 at 2026-12-06T06:29:31Z

    1800s left; need 200s plus 120s for cleanup; run 1/10.
    timeout --kill-after=4s 1675s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=N-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/N-1 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/N-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 54, first-chunk 797, first-content 2551, terminal-chunk 105053, eof 107415, in-progress-gone 105599, completion-end 110599; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1865 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8396 ms, forced 1342.2 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 572.5 ms at -546.2 ms after in-progress-gone, style+layout 200 ms (forced 200, lifecycle 0), layouts 1 dirty 711/59290
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-1: 0 FAILs, run 191 s, output in the run directory N-1
    exit=0 wall=191s tee_exit=0 log_exit=0 at 2026-12-06T06:32:42Z

## X-1 at 2026-12-06T06:32:42Z

    1609s left; need 200s plus 120s for cleanup; run 2/10.
    timeout --kill-after=4s 1484s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=X-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/X-1 EXT=/home/simon/snap/chromium/common/issue-202-s1/base/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/X-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 767, first-content 2556, terminal-chunk 105065, eof 107411, in-progress-gone 106658, completion-end 111658; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1847 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8450.4 ms, forced 2029.6 ms, Butter CPU self 16.3 ms incl 105.6 ms
    REPORT window completion longest task: 1618.6 ms at -1592.5 ms after in-progress-gone, style+layout 1233.8 ms (forced 1233.8, lifecycle 0), layouts 1 dirty 705/59302
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY X-1: 0 FAILs, run 198 s, output in the run directory X-1
    exit=0 wall=198s tee_exit=0 log_exit=0 at 2026-12-06T06:36:00Z

## Vcss-1 at 2026-12-06T06:36:00Z

    1411s left; need 200s plus 120s for cleanup; run 3/10.
    timeout --kill-after=4s 1286s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=Vcss-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/Vcss-1 EXT=/home/simon/snap/chromium/common/issue-202-s1/v-nocss/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/Vcss-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 53, first-chunk 778, first-content 2555, terminal-chunk 105105, eof 107414, in-progress-gone 105682, completion-end 110683; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1964 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8419.6 ms, forced 1278.1 ms, Butter CPU self 15.8 ms incl 114.3 ms
    REPORT window completion longest task: 602 ms at -577.2 ms after in-progress-gone, style+layout 191 ms (forced 191, lifecycle 0), layouts 1 dirty 703/59306
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Vcss-1: 0 FAILs, run 194 s, output in the run directory Vcss-1
    exit=0 wall=194s tee_exit=0 log_exit=0 at 2026-12-06T06:39:14Z

## Vnocv-1 at 2026-12-06T06:39:14Z

    1217s left; need 200s plus 120s for cleanup; run 4/10.
    timeout --kill-after=4s 1092s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=Vnocv-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/Vnocv-1 EXT=/home/simon/snap/chromium/common/issue-202-s1/v-nocv/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/Vnocv-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 762, first-content 2557, terminal-chunk 105134, eof 107410, in-progress-gone 105691, completion-end 110691; replay: local answers 7, denied in page 50 ["POST /ces/v1/rgstr","POST /v1/initialize","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2004 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8395.9 ms, forced 1449.9 ms, Butter CPU self 16.7 ms incl 113.4 ms
    REPORT window completion longest task: 586.4 ms at -556.9 ms after in-progress-gone, style+layout 192.5 ms (forced 192.5, lifecycle 0), layouts 1 dirty 714/59284
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Vnocv-1: 0 FAILs, run 195 s, output in the run directory Vnocv-1
    exit=0 wall=195s tee_exit=0 log_exit=0 at 2026-12-06T06:42:29Z

## M-1 at 2026-12-06T06:42:29Z

    1022s left; need 200s plus 120s for cleanup; run 5/10.
    timeout --kill-after=4s 897s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=M-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/M-1 EXT=/home/simon/snap/chromium/common/issue-202-s1/base/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/M-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false},"layoutConsent":"granted"}; off 
    REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 703817 of 704729 (fromEnd 0), 15757 nodes, data-butter-off "container cv throttle", rail true
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 789, first-content 2552, terminal-chunk 105071, eof 107410, in-progress-gone 106675, completion-end 111675; replay: local answers 7, denied in page 58 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1924 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8469.1 ms, forced 1987.4 ms, Butter CPU self 28.4 ms incl 158.5 ms
    REPORT window completion longest task: 1628.6 ms at -1603.8 ms after in-progress-gone, style+layout 1257.7 ms (forced 1257.7, lifecycle 0), layouts 1 dirty 716/59331
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY M-1: 0 FAILs, run 223 s, output in the run directory M-1
    exit=0 wall=223s tee_exit=0 log_exit=0 at 2026-12-06T06:46:12Z

## Vnonot-1 at 2026-12-06T06:46:12Z

    799s left; need 223s plus 120s for cleanup; run 6/10.
    timeout --kill-after=4s 674s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=Vnonot-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/Vnonot-1 EXT=/home/simon/snap/chromium/common/issue-202-s1/v-nonot/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/Vnonot-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 57, first-chunk 819, first-content 2562, terminal-chunk 105084, eof 107417, in-progress-gone 105635, completion-end 110636; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2001 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8423.2 ms, forced 1265.6 ms, Butter CPU self 17.7 ms incl 111.3 ms
    REPORT window completion longest task: 576.5 ms at -551.6 ms after in-progress-gone, style+layout 191.6 ms (forced 191.6, lifecycle 0), layouts 1 dirty 724/59264
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Vnonot-1: 0 FAILs, run 195 s, output in the run directory Vnonot-1
    exit=0 wall=196s tee_exit=0 log_exit=0 at 2026-12-06T06:49:28Z

## N-2 at 2026-12-06T06:49:28Z

    603s left; need 223s plus 120s for cleanup; run 7/10.
    timeout --kill-after=4s 478s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=N-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/N-2 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/N-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 51, first-chunk 779, first-content 2555, terminal-chunk 105084, eof 107412, in-progress-gone 105706, completion-end 110707; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1891 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8385.4 ms, forced 1414.6 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 658.5 ms at -622.2 ms after in-progress-gone, style+layout 260.7 ms (forced 260.7, lifecycle 0), layouts 1 dirty 709/59294
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-2: 0 FAILs, run 193 s, output in the run directory N-2
    exit=0 wall=193s tee_exit=0 log_exit=0 at 2026-12-06T06:52:41Z

## X-2 at 2026-12-06T06:52:41Z

    410s left; need 223s plus 120s for cleanup; run 8/10.
    timeout --kill-after=4s 285s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s1 FIXTURE=hunt18 PHASES=completion LABEL=X-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/X-2 EXT=/home/simon/snap/chromium/common/issue-202-s1/base/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/X-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 768, first-content 2552, terminal-chunk 105125, eof 107410, in-progress-gone 106866, completion-end 111866; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1783 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8542.8 ms, forced 2031 ms, Butter CPU self 18.5 ms incl 111.6 ms
    REPORT window completion longest task: 1768.3 ms at -1741.4 ms after in-progress-gone, style+layout 1329.9 ms (forced 1329.9, lifecycle 0), layouts 1 dirty 720/59272
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY X-2: 0 FAILs, run 198 s, output in the run directory X-2
    exit=0 wall=198s tee_exit=0 log_exit=0 at 2026-12-06T06:55:59Z

## Restore and release at 2026-12-06T06:55:59Z

    timeout --kill-after=4s 105s /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner issue202-s1 
    chromium: stopped
    chromium: started (pid 1774248)
    restored {"lab":2,"restarted":true,"url":"<REDACTED_URL>","composer":"","pages":["<REDACTED_URL>"],"browser":{"pid":1774248,"extensions":[],"flags":[]},"at":"2026-12-06T06:56:10.384Z","ok":true}
    exit=0
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner issue202-s1 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0

## Final verification at 2026-12-06T06:56:10Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s1/git-status.after 
    exit=0
    git log -1 --oneline 
    ca05c88 Merge pull request #208 from SimianW/eval/text-ablation-harness
    exit=0

