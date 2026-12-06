# Issue #202 Stage 4A command log

Times are UTC. Private URLs in lab output are redacted.
    bash /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/run-sequence.sh 

## Setup at 2026-12-06T09:53:32Z

    cd /home/simon/Dev/butter 
    exit=0
    pwd 
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    git status --porcelain=v1 --untracked-files=all 
    exit=0
    exit=1

## Final verification at 2026-12-06T09:53:32Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    git status --porcelain=v1 --untracked-files=all 
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-status.after 
    exit=0
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-files.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-files.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Corrected setup and measurement sequence at 2026-12-06T09:53:40Z

    bash /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/run-sequence.sh 

## Setup at 2026-12-06T09:53:40Z

    cd /home/simon/Dev/butter 
    exit=0
    pwd 
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    git status --porcelain=v1 --untracked-files=all 
    exit=0
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    gh issue view 202 --repo SimianW/butter 

    exit=0
    git fetch origin 
    exit=0
    git rev-parse origin/t3/disable-containment-css-when-off 
    d4cace386e83912025e6bbb2738ef0d420f76f97
    exit=0
    git rev-parse origin/main 
    f742d9cb8db02dae6861563779b02d2b429e6f5c
    exit=0
    mkdir /home/simon/snap/chromium/common/issue-202-s4a 
    exit=0
    mkdir /home/simon/snap/chromium/common/issue-202-s4a/fix /home/simon/snap/chromium/common/issue-202-s4a/main 
    exit=0
    archive and extraction exit=0
    archive and extraction exit=0
    exit=0
    exit=0

## Acquire outer lab and perf lock at 2026-12-06T09:53:41Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s4a --wait 7200 --perf --needs-fixture hunt18 
    exit=0

## Harness checkout at acquisition at 2026-12-06T09:53:41Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## N-1 at 2026-12-06T09:53:41Z

    1800s left; need 200s plus 120s for cleanup; run 1/10.
    timeout --kill-after=4s 1675s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=N-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/N-1 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/N-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 48, first-chunk 746, first-content 2547, terminal-chunk 105033, eof 107408, in-progress-gone 105556, completion-end 110557; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1845 tasks, >=200/500/1000/2000 ms 2/1/0/0, task 8396.8 ms, forced 1202.9 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 548.3 ms at -523.5 ms after in-progress-gone, style+layout 193.9 ms (forced 193.9, lifecycle 0), layouts 1 dirty 711/59290
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-1: 0 FAILs, run 190 s, output in the run directory N-1
    exit=0 wall=190s tee_exit=0 log_exit=0 at 2026-12-06T09:56:51Z

## Xf-1 at 2026-12-06T09:56:51Z

    1610s left; need 200s plus 120s for cleanup; run 2/10.
    timeout --kill-after=4s 1485s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=Xf-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Xf-1 EXT=/home/simon/snap/chromium/common/issue-202-s4a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Xf-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 764, first-content 2559, terminal-chunk 105072, eof 107411, in-progress-gone 105621, completion-end 110621; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1944 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8436.4 ms, forced 1506.2 ms, Butter CPU self 19.5 ms incl 124.9 ms
    REPORT window completion longest task: 574.2 ms at -548.3 ms after in-progress-gone, style+layout 191.6 ms (forced 191.6, lifecycle 0), layouts 1 dirty 703/59306
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Xf-1: 0 FAILs, run 194 s, output in the run directory Xf-1
    exit=0 wall=194s tee_exit=0 log_exit=0 at 2026-12-06T10:00:05Z

## Mf-1 at 2026-12-06T10:00:05Z

    1416s left; need 200s plus 120s for cleanup; run 3/10.
    timeout --kill-after=4s 1291s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=Mf-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Mf-1 EXT=/home/simon/snap/chromium/common/issue-202-s4a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Mf-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 48, first-chunk 769, first-content 2551, terminal-chunk 105097, eof 107409, in-progress-gone 105656, completion-end 110656; replay: local answers 7, denied in page 52 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2050 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8420.2 ms, forced 1144.7 ms, Butter CPU self 27.8 ms incl 174.5 ms
    REPORT window completion longest task: 583.5 ms at -558.9 ms after in-progress-gone, style+layout 197.3 ms (forced 197.3, lifecycle 0), layouts 1 dirty 710/59343
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Mf-1: 0 FAILs, run 212 s, output in the run directory Mf-1
    exit=0 wall=212s tee_exit=0 log_exit=0 at 2026-12-06T10:03:37Z

## Af-1 at 2026-12-06T10:03:37Z

    1204s left; need 212s plus 120s for cleanup; run 4/10.
    timeout --kill-after=4s 1079s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=Af-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Af-1 EXT=/home/simon/snap/chromium/common/issue-202-s4a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Af-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 48, first-chunk 761, first-content 2550, terminal-chunk 105038, eof 107409, in-progress-gone 105508, completion-end 110509; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2852 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8508.6 ms, forced 2126.6 ms, Butter CPU self 23.5 ms incl 2137.3 ms
    REPORT window completion longest task: 500.7 ms at -470.2 ms after in-progress-gone, style+layout 107.9 ms (forced 107.9, lifecycle 0), layouts 2 dirty 493/26915
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Af-1: 0 FAILs, run 207 s, output in the run directory Af-1
    exit=0 wall=207s tee_exit=0 log_exit=0 at 2026-12-06T10:07:04Z

## Am-1 at 2026-12-06T10:07:04Z

    997s left; need 212s plus 120s for cleanup; run 5/10.
    timeout --kill-after=4s 872s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=Am-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Am-1 EXT=/home/simon/snap/chromium/common/issue-202-s4a/main/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Am-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off ""
    REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 685816 of 686728 (fromEnd 0), 15757 nodes, data-butter-off null, rail true
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 58, first-chunk 786, first-content 2557, terminal-chunk 105053, eof 107421, in-progress-gone 105652, completion-end 110653; replay: local answers 7, denied in page 53 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2869 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8414.7 ms, forced 2255.6 ms, Butter CPU self 25.3 ms incl 2123.5 ms
    REPORT window completion longest task: 629 ms at -599.1 ms after in-progress-gone, style+layout 256.7 ms (forced 256.7, lifecycle 0), layouts 2 dirty 490/26915
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Am-1: 0 FAILs, run 219 s, output in the run directory Am-1
    exit=0 wall=219s tee_exit=0 log_exit=0 at 2026-12-06T10:10:43Z

## N-2 at 2026-12-06T10:10:43Z

    778s left; need 219s plus 120s for cleanup; run 6/10.
    timeout --kill-after=4s 653s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=N-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/N-2 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/N-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 52, first-chunk 767, first-content 2551, terminal-chunk 105086, eof 107413, in-progress-gone 105630, completion-end 110630; replay: local answers 7, denied in page 50 ["POST /ces/v1/rgstr","POST /v1/initialize","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1880 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8395.4 ms, forced 1404.9 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 574.2 ms at -544.1 ms after in-progress-gone, style+layout 198.7 ms (forced 198.7, lifecycle 0), layouts 1 dirty 707/59298
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-2: 0 FAILs, run 191 s, output in the run directory N-2
    exit=0 wall=191s tee_exit=0 log_exit=0 at 2026-12-06T10:13:54Z

## Xf-2 at 2026-12-06T10:13:54Z

    587s left; need 219s plus 120s for cleanup; run 7/10.
    timeout --kill-after=4s 462s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=Xf-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Xf-2 EXT=/home/simon/snap/chromium/common/issue-202-s4a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Xf-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 768, first-content 2555, terminal-chunk 105042, eof 107409, in-progress-gone 105591, completion-end 110591; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1987 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8416.5 ms, forced 1201.8 ms, Butter CPU self 18.8 ms incl 120.2 ms
    REPORT window completion longest task: 575.3 ms at -549.5 ms after in-progress-gone, style+layout 191.6 ms (forced 191.6, lifecycle 0), layouts 1 dirty 711/59290
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Xf-2: 0 FAILs, run 194 s, output in the run directory Xf-2
    exit=0 wall=194s tee_exit=0 log_exit=0 at 2026-12-06T10:17:08Z

## Mf-2 at 2026-12-06T10:17:08Z

    393s left; need 219s plus 120s for cleanup; run 8/10.
    timeout --kill-after=4s 268s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s4a FIXTURE=hunt18 PHASES=completion LABEL=Mf-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Mf-2 EXT=/home/simon/snap/chromium/common/issue-202-s4a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/Mf-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 796, first-content 2550, terminal-chunk 105087, eof 107410, in-progress-gone 105646, completion-end 110646; replay: local answers 7, denied in page 53 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2020 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8459.9 ms, forced 941.5 ms, Butter CPU self 31 ms incl 164.8 ms
    REPORT window completion longest task: 584.7 ms at -559.5 ms after in-progress-gone, style+layout 195.7 ms (forced 195.7, lifecycle 0), layouts 1 dirty 711/59341
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Mf-2: 0 FAILs, run 212 s, output in the run directory Mf-2
    exit=0 wall=212s tee_exit=0 log_exit=0 at 2026-12-06T10:20:40Z

## Restore and release at 2026-12-06T10:20:40Z

    timeout --kill-after=4s 105s /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner issue202-s4a 
    chromium: stopped
    chromium: started (pid 2228019)
    restored {"lab":2,"restarted":true,"url":"<REDACTED_URL>","composer":"","pages":["<REDACTED_URL>"],"browser":{"pid":2228019,"extensions":[],"flags":[]},"at":"2026-12-06T10:20:51.147Z","ok":true}
    exit=0
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner issue202-s4a 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0

## Final verification at 2026-12-06T10:20:51Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    git status --porcelain=v1 --untracked-files=all 
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-status.after 
    exit=0
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-files.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s4a/git-files.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Verified measurements

| Arm | Run | Build commit | Longest completion task (ms) | Offset (ms) | Forced (ms) | Layouts | Dirty/total | Exit |
|---|---|---|---:|---:|---:|---:|---:|---:|
| No extension | N-1 | — | 548.3 | -523.5 | 193.9 | 1 | 711/59290 | 0 |
| Fix, master off | Xf-1 | d4cace3 | 574.2 | -548.3 | 191.6 | 1 | 703/59306 | 0 |
| Fix, Smoother streaming off | Mf-1 | d4cace3 | 583.5 | -558.9 | 197.3 | 1 | 710/59343 | 0 |
| Fix, all on | Af-1 | d4cace3 | 500.7 | -470.2 | 107.9 | 2 | 493/26915 | 0 |
| Main, all on | Am-1 | f742d9c | 629 | -599.1 | 256.7 | 2 | 490/26915 | 0 |
| No extension | N-2 | — | 574.2 | -544.1 | 198.7 | 1 | 707/59298 | 0 |
| Fix, master off | Xf-2 | d4cace3 | 575.3 | -549.5 | 191.6 | 1 | 711/59290 | 0 |
| Fix, Smoother streaming off | Mf-2 | d4cace3 | 584.7 | -559.5 | 195.7 | 1 | 711/59341 | 0 |

Offsets are relative to in-progress-gone.
PASS verdicts: 146.
FAIL lines: none.

