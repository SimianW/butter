# Issue #202 Stage 2A command log

Commands ran from `/home/simon/Dev/butter`. Times are UTC. Private URLs in run output are redacted.

## Setup

    + git status --porcelain=v1 --branch --untracked-files=all
    ## main...origin/main
    + test main = main
    + git log -1 --oneline
    ca05c88 Merge pull request #208 from SimianW/eval/text-ablation-harness
    + git log -1 --oneline origin/main
    ca05c88 Merge pull request #208 from SimianW/eval/text-ablation-harness
    + git ls-remote origin refs/heads/main refs/heads/t3/disable-containment-css-when-off
    + gh issue view 202 --repo SimianW/butter

    + test 373e3a987940b34260eae59f1e14ef880917e7ac = 373e3a987940b34260eae59f1e14ef880917e7ac
    + git rev-parse origin/t3/disable-containment-css-when-off origin/main
    373e3a987940b34260eae59f1e14ef880917e7ac
    ca05c88c755962c1db7194b54857717c51cf175e
    + mkdir /home/simon/snap/chromium/common/issue-202-s2a
    + mkdir /home/simon/snap/chromium/common/issue-202-s2a/fix /home/simon/snap/chromium/common/issue-202-s2a/main
    + git archive origin/t3/disable-containment-css-when-off extension
    + git archive origin/main extension
    + fix_count=7
    + test 7 -ge 6

## Sequence driver

[script body of 97 lines omitted; the raw copy stays in the local capture]

## Acquire outer lab and perf lock at 2026-12-06T07:25:26Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s2a --wait 3600 --perf --needs-fixture hunt18 
    lab-lock: no lab free within 3600.0s (lab 2: ph131-acc; perf: ph131-acc)

    exit=75 at 2026-12-06T08:25:26Z

## Final verification at 2026-12-06T08:25:26Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": true, "owner": "ph131-acc"}
    {"lab": "perf", "held": true, "owner": "ph131-acc"}
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/git-status.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Resume setup

    + git status --porcelain=v1 --branch --untracked-files=all
    ## main...origin/main
    + test main = main
    + git log -1 --oneline
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    + git diff ca05c88 f742d9c --stat -- lab/harness/long-frame-analyze.mjs lab/harness/long-frame-live.mjs lab/harness/long-frame-page.mjs lab/harness/long-frame-phases.mjs lab/harness/long-frame-replay.mjs lab/harness/long-frame-trace-model.mjs lab/harness/long-frame-trace.mjs lab/harness/runner
    + test -d /home/simon/snap/chromium/common/issue-202-s2a/main/extension
    + fix_count=7
    + test 7 -ge 6

## Resume sequence driver

[script body of 104 lines omitted; the raw copy stays in the local capture]

## Acquire outer lab and perf lock at 2026-12-06T08:26:11Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s2a --wait 7200 --perf --needs-fixture hunt18 

## Rebuild fix and main archives before the first run

    + git fetch origin
    + git log -1 --oneline
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    + fix_commit=4ee6612c1cd3d1070dc1018467c927beaf835646
    + main_commit=f742d9cb8db02dae6861563779b02d2b429e6f5c
    + git merge-base --is-ancestor f742d9c f742d9cb8db02dae6861563779b02d2b429e6f5c
    + git merge-base --is-ancestor f742d9cb8db02dae6861563779b02d2b429e6f5c 4ee6612c1cd3d1070dc1018467c927beaf835646
    + git diff --stat f742d9cb8db02dae6861563779b02d2b429e6f5c 4ee6612c1cd3d1070dc1018467c927beaf835646 -- extension
    + git diff --stat ca05c88 HEAD -- lab/harness/long-frame-analyze.mjs lab/harness/long-frame-live.mjs lab/harness/long-frame-page.mjs lab/harness/long-frame-phases.mjs lab/harness/long-frame-replay.mjs lab/harness/long-frame-trace-model.mjs lab/harness/long-frame-trace.mjs lab/harness/runner
    + mkdir /home/simon/snap/chromium/common/issue-202-s2a.rebuild.y5j1lWBf/fix /home/simon/snap/chromium/common/issue-202-s2a.rebuild.y5j1lWBf/main
    + git archive origin/t3/disable-containment-css-when-off extension
    + git archive origin/main extension
    + test 7 -ge 6
    + test 'bash /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/resume-sequence.sh' = 'bash /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/resume-sequence.sh'
    + /home/simon/.local/share/chatgpt-lab/bin/lab-lock status
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": true, "owner": "ph131-acc"}
    {"lab": "perf", "held": true, "owner": "ph131-acc"}
    + test '!' -e /home/simon/snap/chromium/common/issue-202-s2a.before-4ee6612
    exit=0 at 2026-12-06T08:53:46Z

## Harness checkout at acquisition at 2026-12-06T08:53:46Z

    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    git diff ca05c88 HEAD --stat -- lab/harness/long-frame-analyze.mjs lab/harness/long-frame-live.mjs lab/harness/long-frame-page.mjs lab/harness/long-frame-phases.mjs lab/harness/long-frame-replay.mjs lab/harness/long-frame-trace-model.mjs lab/harness/long-frame-trace.mjs lab/harness/runner 
    exit=0

## N-1 at 2026-12-06T08:53:46Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1800s left; need 200s plus 120s for cleanup; run 1/10.
    timeout --kill-after=4s 1675s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=N-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/N-1 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/N-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 769, first-content 2549, terminal-chunk 105063, eof 107410, in-progress-gone 105606, completion-end 110606; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1891 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8387.3 ms, forced 1265.6 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 567.6 ms at -542.4 ms after in-progress-gone, style+layout 213.4 ms (forced 213.4, lifecycle 0), layouts 1 dirty 720/59272
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-1: 0 FAILs, run 190 s, output in the run directory N-1
    exit=0 wall=190s tee_exit=0 log_exit=0 at 2026-12-06T08:56:56Z

## Xf-1 at 2026-12-06T08:56:56Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1610s left; need 200s plus 120s for cleanup; run 2/10.
    timeout --kill-after=4s 1485s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=Xf-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Xf-1 EXT=/home/simon/snap/chromium/common/issue-202-s2a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Xf-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 52, first-chunk 782, first-content 2559, terminal-chunk 105085, eof 107412, in-progress-gone 106652, completion-end 111653; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1855 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8432.3 ms, forced 1837.7 ms, Butter CPU self 14.1 ms incl 105 ms
    REPORT window completion longest task: 1593.3 ms at -1567.9 ms after in-progress-gone, style+layout 1228.6 ms (forced 1228.6, lifecycle 0), layouts 1 dirty 708/59296
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Xf-1: 0 FAILs, run 195 s, output in the run directory Xf-1
    exit=0 wall=196s tee_exit=0 log_exit=0 at 2026-12-06T09:00:12Z

## Mf-1 at 2026-12-06T09:00:12Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1414s left; need 200s plus 120s for cleanup; run 3/10.
    timeout --kill-after=4s 1289s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=Mf-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Mf-1 EXT=/home/simon/snap/chromium/common/issue-202-s2a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Mf-1.raw.log 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":false,"cv":false,"layout":true,"older":true,"rail":true,"seek":true,"throttle":false},"layoutConsent":"granted"}; off 

## Verify archived stylesheet bytes

    + git rev-parse 4ee6612:extension/stream/containment.css f742d9c:extension/stream/containment.css
    3637290350099aac7ad5b3ad5cc93f0c2e05fdff
    aee6f2605717f3c4c0ae31dc9931680dd0ec14f4
    + git hash-object /home/simon/snap/chromium/common/issue-202-s2a/fix/extension/stream/containment.css /home/simon/snap/chromium/common/issue-202-s2a/main/extension/stream/containment.css
    3637290350099aac7ad5b3ad5cc93f0c2e05fdff
    aee6f2605717f3c4c0ae31dc9931680dd0ec14f4
    + rg -c data-butter-dil-root /home/simon/snap/chromium/common/issue-202-s2a/fix/extension/stream/containment.css
    REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 703817 of 704729 (fromEnd 0), 15757 nodes, data-butter-off "container cv throttle", rail true
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 50, first-chunk 790, first-content 2557, terminal-chunk 105066, eof 107410, in-progress-gone 106668, completion-end 111668; replay: local answers 7, denied in page 53 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 17769 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8801.3 ms, forced 2088.3 ms, Butter CPU self 27 ms incl 158.6 ms
    REPORT window completion longest task: 1626.6 ms at -1601.7 ms after in-progress-gone, style+layout 1253.1 ms (forced 1253.1, lifecycle 0), layouts 1 dirty 713/59337
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Mf-1: 0 FAILs, run 214 s, output in the run directory Mf-1
    exit=0 wall=213s tee_exit=0 log_exit=0 at 2026-12-06T09:03:45Z

## Af-1 at 2026-12-06T09:03:45Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    1201s left; need 213s plus 120s for cleanup; run 4/10.
    timeout --kill-after=4s 1076s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=Af-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Af-1 EXT=/home/simon/snap/chromium/common/issue-202-s2a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Af-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 48, first-chunk 779, first-content 2547, terminal-chunk 105025, eof 107411, in-progress-gone 105701, completion-end 110701; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 3286 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8731.1 ms, forced 2307.7 ms, Butter CPU self 22.9 ms incl 2140.3 ms
    REPORT window completion longest task: 705.9 ms at -675.8 ms after in-progress-gone, style+layout 290 ms (forced 290, lifecycle 0), layouts 2 dirty 493/26915
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Af-1: 0 FAILs, run 206 s, output in the run directory Af-1
    exit=0 wall=206s tee_exit=0 log_exit=0 at 2026-12-06T09:07:11Z

## Am-1 at 2026-12-06T09:07:11Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    995s left; need 213s plus 120s for cleanup; run 5/10.
    timeout --kill-after=4s 870s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=Am-1 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Am-1 EXT=/home/simon/snap/chromium/common/issue-202-s2a/main/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Am-1.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 47, first-chunk 765, first-content 2546, terminal-chunk 105021, eof 107416, in-progress-gone 105625, completion-end 110625; replay: local answers 7, denied in page 52 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2934 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8529.1 ms, forced 2348.1 ms, Butter CPU self 23.6 ms incl 2207.4 ms
    REPORT window completion longest task: 635.3 ms at -604.4 ms after in-progress-gone, style+layout 262.1 ms (forced 262.1, lifecycle 0), layouts 2 dirty 493/26915
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Am-1: 0 FAILs, run 216 s, output in the run directory Am-1
    exit=0 wall=216s tee_exit=0 log_exit=0 at 2026-12-06T09:10:47Z

## N-2 at 2026-12-06T09:10:47Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    779s left; need 216s plus 120s for cleanup; run 6/10.
    timeout --kill-after=4s 654s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=N-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/N-2 EXT= node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/N-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 54, first-chunk 771, first-content 2553, terminal-chunk 105052, eof 107415, in-progress-gone 105627, completion-end 110627; replay: local answers 7, denied in page 49 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    REPORT window completion: 1808 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8434.5 ms, forced 1373 ms, Butter CPU self 0 ms incl 0 ms
    REPORT window completion longest task: 606 ms at -575.8 ms after in-progress-gone, style+layout 201.9 ms (forced 201.9, lifecycle 0), layouts 1 dirty 715/59282
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY N-2: 0 FAILs, run 190 s, output in the run directory N-2
    exit=0 wall=190s tee_exit=0 log_exit=0 at 2026-12-06T09:13:57Z

## Xf-2 at 2026-12-06T09:13:57Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    589s left; need 216s plus 120s for cleanup; run 7/10.
    timeout --kill-after=4s 464s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=Xf-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Xf-2 EXT=/home/simon/snap/chromium/common/issue-202-s2a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":false\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Xf-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 49, first-chunk 765, first-content 2551, terminal-chunk 105111, eof 107410, in-progress-gone 106694, completion-end 111695; replay: local answers 7, denied in page 50 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1881 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8407.6 ms, forced 2232.1 ms, Butter CPU self 14 ms incl 104.2 ms
    REPORT window completion longest task: 1609.4 ms at -1583.7 ms after in-progress-gone, style+layout 1227.4 ms (forced 1227.4, lifecycle 0), layouts 1 dirty 715/59282
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Xf-2: 0 FAILs, run 194 s, output in the run directory Xf-2
    exit=0 wall=195s tee_exit=0 log_exit=0 at 2026-12-06T09:17:12Z

## Mf-2 at 2026-12-06T09:17:12Z

    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    394s left; need 216s plus 120s for cleanup; run 8/10.
    timeout --kill-after=4s 269s env -u OPTS LAB_ID=2 LAB_OWNER=issue202-s2a FIXTURE=hunt18 PHASES=completion LABEL=Mf-2 OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Mf-2 EXT=/home/simon/snap/chromium/common/issue-202-s2a/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":false\,\"cv\":false\,\"throttle\":false\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node lab/harness/long-frame-live.mjs 
    tee /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/Mf-2.raw.log 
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
    REPORT completion marks, ms after enter: fetch-match 48, first-chunk 801, first-content 2552, terminal-chunk 105040, eof 107409, in-progress-gone 106731, completion-end 111731; replay: local answers 7, denied in page 54 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 1849 tasks, >=200/500/1000/2000 ms 1/1/1/0, task 8489.9 ms, forced 2262.3 ms, Butter CPU self 25.5 ms incl 156.4 ms
    REPORT window completion longest task: 1717.7 ms at -1690.8 ms after in-progress-gone, style+layout 1315.4 ms (forced 1315.4, lifecycle 0), layouts 1 dirty 704/59355
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Mf-2: 0 FAILs, run 213 s, output in the run directory Mf-2
    exit=0 wall=213s tee_exit=0 log_exit=0 at 2026-12-06T09:20:45Z

## Restore and release at 2026-12-06T09:20:45Z

    timeout --kill-after=4s 105s /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner issue202-s2a 
    chromium: stopped
    chromium: started (pid 2097514)
    restored {"lab":2,"restarted":true,"url":"<REDACTED_URL>","composer":"","pages":["<REDACTED_URL>"],"browser":{"pid":2097514,"extensions":[],"flags":[]},"at":"2026-12-06T09:20:56.085Z","ok":true}
    exit=0
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner issue202-s2a 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0

## Final verification at 2026-12-06T09:20:56Z

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/git-status.resume.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2a/git-status.resume.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Verified measurements

| Arm | Run | Longest completion task (ms) | Offset from in-progress-gone (ms) | Forced (ms) | Layouts | Dirty/total | Exit |
|---|---|---:|---:|---:|---:|---:|---:|
| No extension | N-1 | 567.6 | -542.4 | 213.4 | 1 | 720/59272 | 0 |
| Fix, master off | Xf-1 | 1593.3 | -1567.9 | 1228.6 | 1 | 708/59296 | 0 |
| Fix, Smoother streaming off | Mf-1 | 1626.6 | -1601.7 | 1253.1 | 1 | 713/59337 | 0 |
| Fix, all on | Af-1 | 705.9 | -675.8 | 290 | 2 | 493/26915 | 0 |
| Main, all on | Am-1 | 635.3 | -604.4 | 262.1 | 2 | 493/26915 | 0 |
| No extension | N-2 | 606 | -575.8 | 201.9 | 1 | 715/59282 | 0 |
| Fix, master off | Xf-2 | 1609.4 | -1583.7 | 1227.4 | 1 | 715/59282 | 0 |
| Fix, Smoother streaming off | Mf-2 | 1717.7 | -1690.8 | 1315.4 | 1 | 704/59355 | 0 |

All eight runs exited 0, emitted zero FAIL lines, and passed no-escape and server-unchanged.

R-fix-all was skipped. The eight runs took 1619 s, leaving 181 s before restore and release.
The matching Stage 2B replay took 211 s, so the replay would need an estimated 331 s including the 120 s reserve.

