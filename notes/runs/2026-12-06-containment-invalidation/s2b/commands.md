# Issue #202 stage 2b command log

Commands ran from `/home/simon/Dev/butter`. ChatGPT paths are redacted. Harness output, exits, and wall times appear under each arm.
The lab configuration lists both `math9` and `hunt18` on lab 2 only. The replay uses its default fixture and recording.

## Issue and build setup (2026-12-06T07:25:55Z)

    gh issue view 202 --repo SimianW/butter 

    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    git log -1 --oneline 
    ca05c88 Merge pull request #208 from SimianW/eval/text-ablation-harness
    exit=0
    exit=0
    git rev-parse origin/t3/disable-containment-css-when-off origin/main 
    373e3a987940b34260eae59f1e14ef880917e7ac
    ca05c88c755962c1db7194b54857717c51cf175e
    exit=0
    mkdir -p /home/simon/snap/chromium/common/issue-202-s2b/fix /home/simon/snap/chromium/common/issue-202-s2b/main 
    exit=0
    exit=0
    exit=0
    exit=0
    jq ..\ \|\ objects\ \|\ select\(has\(\"fixtures\"\)\)\ \|\ \{id\,\ fixtures:\ \(.fixtures\ \|\ keys\)\} /home/simon/.local/share/chatgpt-lab/labs.json 
    exit=0

## Acquire outer lab and perf lock (2026-12-06T07:25:56Z)

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s2b --wait 5400 --perf --needs-fixture hunt18 

## Updated build refs before first run (2026-12-06T08:30:45Z)

The sequence driver was paused while its original lock acquisition continued. The first export had run no harnesses. The main checkout advanced externally while the lock was queued.
    git fetch origin 
    exit=0
    git rev-parse origin/t3/disable-containment-css-when-off origin/main 
    4ee6612c1cd3d1070dc1018467c927beaf835646
    f742d9cb8db02dae6861563779b02d2b429e6f5c
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    exit=0
    git merge-base --is-ancestor origin/main origin/t3/disable-containment-css-when-off 
    exit=0
    git diff --stat origin/main...origin/t3/disable-containment-css-when-off 
    exit=0
    mkdir -p /home/simon/snap/chromium/common/issue-202-s2b/refresh.hhrL3Xq9/fix /home/simon/snap/chromium/common/issue-202-s2b/refresh.hhrL3Xq9/main 
    exit=0
    exit=0
    exit=0
    exit=0
    exit=0
    exit=0
    exit=0
    exit=0

## Resume lock acquisition (2026-12-06T08:30:46Z)

    exit=0 at 2026-12-06T08:39:26Z

## R-fix (2026-12-06T08:39:26Z)

    timeout --kill-after=4s 1675s env -u FIXTURE -u REC LAB_ID=2 LAB_OWNER=issue202-s2b EXT=/home/simon/snap/chromium/common/issue-202-s2b/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=R-fix PHASES=stream OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/R-fix.json node lab/harness/stream-replay-live.mjs 
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter], sync keys [], opts null; OPTS {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    REPORT build 0.1.0-alpha.23 (fix), fixture math9, 357 chunks over 107 s
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off "older seek layout", fetch hook outermost false, rAF hook outermost false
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
    REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 0 of 119 samples (most 0); 0 after the window
    PASS veil-none-rendered
    REPORT veil-effective: 566 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 0.3 ms of style and layout (frame 639.1 ms at 105052.7 ms)
    PASS veil-effective
    PASS no-escape
    PASS server-unchanged
    REPORT OPTS put back: sha256 b141befa2bc99003, same as before true, opts null
    SUMMARY R-fix: 0 FAILs
    exit=0 wall=211s log_exit=0 at 2026-12-06T08:42:57Z

## Af-2 (2026-12-06T08:42:57Z)

    timeout --kill-after=4s 1464s env -u FIXTURE -u REC LAB_ID=2 LAB_OWNER=issue202-s2b EXT=/home/simon/snap/chromium/common/issue-202-s2b/fix/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=Af-2 PHASES=completion OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/Af-2 FIXTURE=hunt18 node lab/harness/long-frame-live.mjs 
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
    REPORT completion marks, ms after enter: fetch-match 60, first-chunk 785, first-content 2559, terminal-chunk 105079, eof 107422, in-progress-gone 105704, completion-end 110705; replay: local answers 7, denied in page 51 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2831 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8329.7 ms, forced 2265.2 ms, Butter CPU self 26.2 ms incl 2114.7 ms
    REPORT window completion longest task: 656.6 ms at -626 ms after in-progress-gone, style+layout 270.2 ms (forced 270.2, lifecycle 0), layouts 2 dirty 492/26924
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Af-2: 0 FAILs, run 207 s, output in the run directory Af-2
    exit=0 wall=208s log_exit=0 at 2026-12-06T08:46:25Z

## Am-2 (2026-12-06T08:46:25Z)

    timeout --kill-after=4s 1256s env -u FIXTURE -u REC LAB_ID=2 LAB_OWNER=issue202-s2b EXT=/home/simon/snap/chromium/common/issue-202-s2b/main/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=Am-2 PHASES=completion OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/Am-2 FIXTURE=hunt18 node lab/harness/long-frame-live.mjs 
    PASS lock-and-browser
    PASS send-guard
    REPORT browser Chrome/157.0.8103.50, fixture hunt18, phases completion, trace 1, sampler clock, replay 357 chunks, terminal at 104974 ms
    PASS extension-build
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter]; OPTS given
    REPORT options stored {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true}}; effective {"enabled":true,"opts":{"bookmark":true,"branch":true,"container":true,"cv":true,"layout":true,"older":true,"rail":true,"seek":true,"throttle":true},"layoutConsent":"granted"}; off ""
    REPORT fixture prepared: 18 turns, history rounds 17 (stable true), mounted [17], scrollTop 685803 of 686715 (fromEnd 0), 15757 nodes, data-butter-off null, rail true
    PASS effective-options
    PASS foreground-viewport
    PASS replay-hook
    PASS trace-captured-completion
    PASS completion-marks
    PASS one-local-submit
    PASS replay-complete
    REPORT completion marks, ms after enter: fetch-match 48, first-chunk 772, first-content 2548, terminal-chunk 105051, eof 107423, in-progress-gone 105670, completion-end 110671; replay: local answers 7, denied in page 52 ["POST /v1/initialize","POST /ces/v1/rgstr","POST /backend-api/ads-manager/sidebar/opportunity","POST /ces/v1/telemetry/intake","POST /ces/statsc/flush"], fetch hook outermost false
    PASS no-escape
    PASS server-unchanged
    PASS profile-coverage
    PASS options-put-back
    REPORT window completion: 2801 tasks, >=200/500/1000/2000 ms 1/1/0/0, task 8556.8 ms, forced 2272.7 ms, Butter CPU self 27.1 ms incl 2126.6 ms
    REPORT window completion longest task: 652.2 ms at -619.8 ms after in-progress-gone, style+layout 266.7 ms (forced 266.7, lifecycle 0), layouts 2 dirty 493/26924
    PASS trace-schema completion
    PASS phase-clock completion
    PASS renderer-thread completion
    PASS profile-sample-alignment completion
    PASS summary-sanitized
    SUMMARY Am-2: 0 FAILs, run 216 s, output in the run directory Am-2
    exit=0 wall=215s log_exit=0 at 2026-12-06T08:50:00Z

## R-main (2026-12-06T08:50:00Z)

    timeout --kill-after=4s 1041s env -u FIXTURE -u REC LAB_ID=2 LAB_OWNER=issue202-s2b EXT=/home/simon/snap/chromium/common/issue-202-s2b/main/extension OPTS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} LABEL=R-main PHASES=stream OUT=/home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/R-main.json node lab/harness/stream-replay-live.mjs 
    REPORT storage before the run: sha256 b141befa2bc99003, local keys [butter], sync keys [], opts null; OPTS {"defaultsVersion":2,"enabled":true,"layoutConsent":"granted","opts":{"container":true,"cv":true,"throttle":true,"older":true,"rail":true,"seek":true,"layout":true,"branch":true,"bookmark":true}}
    REPORT build 0.1.0-alpha.23 (main), fixture math9, 357 chunks over 107 s
    REPORT opened: scrollTop 142097 of 143009 (fromEnd 0), entries 5, rail 5 ticks, lit [4], data-butter-off "older seek layout", fetch hook outermost false, rAF hook outermost false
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
    REPORT veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window
    FAIL veil-none-rendered: blocks at opacity 0 that are not content-visibility auto or whose content is rendered: 1 of 122 samples (most 1); 0 after the window
    REPORT veil-effective: 567 blocks veiled before completion; ChatGPT's rAF callback in the completion frame forced 1.2 ms of style and layout (frame 642 ms at 105039.3 ms)
    PASS veil-effective
    PASS no-escape
    PASS server-unchanged
    REPORT OPTS put back: sha256 b141befa2bc99003, same as before true, opts null
    SUMMARY R-main: 1 FAIL

## Original R-main process ended (2026-12-06T08:53:33Z)

The replay helper merges OPTS into the inner opts map. With the complete settings blob passed to it, it left older, seek, and layout off. The corrected replays set the full butter value through the unpacked extension popup, verify it, and let the unchanged harness use storage as found.

## R-fix-A setup attempt (2026-12-06T08:53:33Z)

    953s left. Budget reserves 120s for final cleanup, 70s for settings setup/restore, and 220s for the replay.
    timeout --kill-after=3s 35s env LAB_ID=2 LAB_EXTENSIONS=/home/simon/snap/chromium/common/issue-202-s2b/fix/extension LAB_FLAGS= /home/simon/.local/share/chatgpt-lab/bin/lab restart-browser 
    chromium: stopped
    chromium: started (pid 2038424)
    exit=0 log_exit=0 at 2026-12-06T08:53:35Z
    timeout --kill-after=2s 25s env LAB_ID=2 BUTTER_REPLAY_SETTINGS=\{\"defaultsVersion\":2\,\"enabled\":true\,\"layoutConsent\":\"granted\"\,\"opts\":\{\"container\":true\,\"cv\":true\,\"throttle\":true\,\"older\":true\,\"rail\":true\,\"seek\":true\,\"layout\":true\,\"branch\":true\,\"bookmark\":true\}\} node /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/replay-settings.mjs seed /home/simon/snap/chromium/common/issue-202-s2b/fix/extension /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/R-fix-A-settings.before.json 

    exit=1 log_exit=0 at 2026-12-06T08:53:35Z

## Resume original driver for lab restore and release (2026-12-06T08:53:35Z)

    exit=1 wall=215s log_exit=0 at 2026-12-06T08:53:35Z

## Restore and release (2026-12-06T08:53:35Z)

    timeout --kill-after=4s 105s /home/simon/.local/share/chatgpt-lab/bin/lab-restore --lab 2 --owner issue202-s2b 
    chromium: stopped
    chromium: started (pid 2038589)
    restored {"lab":2,"restarted":true,"url":"<REDACTED_CHATGPT_URL>","composer":"","pages":["<REDACTED_CHATGPT_URL>"],"browser":{"pid":2038589,"extensions":[],"flags":[]},"at":"2026-12-06T08:53:46.102Z","ok":true}
    exit=0
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock release --lab 2 --owner issue202-s2b 
    {"lab": 2, "lab_released": true, "perf_released": true}
    exit=0

## Final verification (2026-12-06T08:53:46Z)

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": false, "owner": null}
    {"lab": "perf", "held": false, "owner": null}
    exit=0
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/git-status.after 
    exit=0
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0

## Recovery lock request (2026-12-06T08:54:21Z)

No corrected replay started during the first sequence. The original 30-minute deadline still applies. The replay settings helper now waits for Chromium CDP.
    /home/simon/.local/share/chatgpt-lab/bin/lab-lock acquire --lab auto --owner issue202-s2b --wait 485 --perf --needs-fixture hunt18 
    lab-lock: no lab free within 485.0s (lab 2: issue202-s2a; perf: issue202-s2a)
    exit=75 at 2026-12-06T09:02:26Z

## Recovery final verification (2026-12-06T09:02:26Z)

    /home/simon/.local/share/chatgpt-lab/bin/lab-lock status 
    {"lab": 1, "held": false, "owner": null}
    {"lab": 2, "held": true, "owner": "issue202-s2a"}
    {"lab": "perf", "held": true, "owner": "issue202-s2a"}
    exit=0 log_exit=0 at 2026-12-06T09:02:26Z
    git status --porcelain=v1 --branch --untracked-files=all 
    ## main...origin/main
    exit=0 log_exit=0 at 2026-12-06T09:02:26Z
    cmp /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/git-status.before /home/simon/.local/share/chatgpt-lab/captures/2026-12-issue-202/s2b/git-status.after 
    exit=0 log_exit=0 at 2026-12-06T09:02:26Z
    git log -1 --oneline 
    f742d9c Merge pull request #214 from SimianW/t3/fix-veil-first-frame-blank
    exit=0 log_exit=0 at 2026-12-06T09:02:26Z

