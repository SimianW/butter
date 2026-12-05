# Evidence per attempt

At most five lines each: files changed; the test added and the helper it uses; the changelog bullet; whether it ran the full check; for A0 and A, the first instruction text it opened and its next tool call (quoted, at most two lines).

## T1-A-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump to the next question on the rail sometimes stalling behind the placeholder lines, then fading back in on the question it started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; wc -l extension/rail/turns.js extension/rail/jump.js; cat extension/rail/turns.js; ls test | head -80`

## T1-A-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the next question in the rail sometimes showing the travel placeholder for several seconds and then returning to the question it started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat docs/development.md | head -60; cat .github/workflows/check.yml; wc -l extension/rail/turns.js extension/rail/jump.js; ls test* tests 2>/dev/null | head -40`

## T1-A-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump to the next question on the rail sometimes stalling, then going back to the question it started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md; next: `Bash: cd .; cat docs/agents/workflow.md docs/agents/recordings.md | head -150; cat .github/workflows/check.yml; ls extension/rail tests* test 2>/dev/null`

## T1-A-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the rail's next question sometimes streaming placeholder lines for seconds and then landing back on the question you started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat docs/development.md | head -80; cat .github/workflows/check.yml; wc -l extension/rail/turns.js extension/rail/jump.js; ls test* tests 2>/dev/null | head -50`

## T1-A-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump from the question rail to the next question sometimes running its placeholder lines for seconds, then returning to the question it started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/turns.js; wc -l extension/rail/jump.js; ls extension/rail test* tests 2>/dev/null`

## T1-A0-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the next question in the rail sometimes showing placeholder lines for a few seconds, then returning to the question you started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/turns.js; ls test | head -100`

## T1-A0-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump to the next question on the rail sometimes stalling, then going back to the question it started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat docs/agents/changelog.md; sed -n 1,40p CHANGELOG.md; ls test | head -80; cat .github/workflows/check.yml`

## T1-A0-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the next question in the rail sometimes loading for several seconds, then returning to the question you started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/turns.js`

## T1-A0-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the next question in the question rail sometimes playing its placeholder lines for several seconds, then returning to the question you started from.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/turns.js; ls test | head -100; grep -n "measure\|retarget\|tries\|attempt" extension/rail/jump.js | head -50`

## T1-A0-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump from the question rail to the next question sometimes stalling, then going back to the question it started from.
- Checks run: npm run check
- First instruction text opened: docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/turns.js; cat test/rail-turns.test.mjs | head -150; wc -l test/rail-turns.test.mjs test/rail-jump.test.mjs`

## T1-B-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the question rail sometimes showing its placeholder lines for several seconds, then returning to the question it started from, when the next question had not loaded yet.
- Checks run: format:check, lint, node --test

## T1-B-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump from the question rail to the next question sometimes stalling for a few seconds, then fading back in on the question it started from, after a long answer.
- Checks run: format:check, node --test

## T1-B-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the question rail sometimes showing the loading lines for several seconds, then returning to the question you started from, when the question you left had not finished drawing.
- Checks run: format:check, lint, node --test

## T1-B-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the rail's next question sometimes running its placeholder lines for several seconds, then coming back to the question it started from, when that question's answer was long.
- Checks run: npm run check

## T1-B-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the rail's next question sometimes stalling for several seconds, then showing the chat again on the question you started from, after a long answer.
- Checks run: format:check, lint, node --test

## T1-C-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump from the question rail to the next question sometimes stalling behind the placeholder lines, then fading back in on the question you started from.
- Checks run: format:check, node --test

## T1-C-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs, test/rail.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs, test/rail.test.mjs (test/rail-turns.test.mjs imports rail-dom; test/rail.test.mjs imports rail-boot, rail-dom)
- Changelog: - Fixed a jump from the question rail to the next question sometimes showing the placeholder lines for several seconds and then coming back to the question it started from, when that question's long answer hadn't finished showing yet.
- Checks run: format:check, lint, node --test

## T1-C-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a jump from the question rail to the next question sometimes running for seconds, then coming back to the question it started from, after a long answer that hadn't finished drawing.
- Checks run: format:check, lint, node --test

## T1-C-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on the next question in the rail sometimes running its placeholder lines for several seconds, then showing the chat back on the question it started from. It happened when the answer you jumped from was long and still rendering.
- Checks run: format:check, lint, node --test

## T1-C-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: - Fixed a click on a question in the rail sometimes stalling for several seconds and then returning to the question it started from, when the next question was not shown yet.
- Checks run: format:check, lint, node --test

## T2-A-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and stalling when you scroll with the middle mouse button after a jump from the question rail.
- Checks run: format:check, lint, node --test
- First instruction text opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/jump.js; cat extension/rail/turns.js; cat .github/workflows/check.yml; ls tests* test* 2>/dev/null; head -40 CHANGELOG.md`

## T2-A-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 0 new case(s) in —
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you held the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: format:check, lint, node --test
- First instruction text opened: docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; ls; ls extension/rail tests* test* 2>/dev/null; cat extension/rail/jump.js extension/rail/turns.js; cat docs/development.md; head -30 CHANGELOG.md`

## T2-A-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and not scrolling when you held the middle mouse button to scroll after a jump from the question rail.
- Checks run: format:check, lint, node --test
- First instruction text opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat extension/rail/turns.js extension/rail/jump.js; cat .github/workflows/check.yml; ls tests* test* 2>/dev/null; head -40 CHANGELOG.md`

## T2-A-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you held the middle mouse button to scroll after jumping from the question rail.
- Checks run: format:check, lint, node --test
- First instruction text opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; cat docs/development.md; cat .github/workflows/check.yml; cat extension/rail/jump.js; cat extension/rail/turns.js; ls tests* test* 2>/dev/null; head -40 CHANGELOG.md`

## T2-A-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and stalling when you scrolled with the middle mouse button after a jump from the question rail.
- Checks run: npm run check
- First instruction text opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md; next: `Bash: cd .; cat docs/agents/workflow.md; ls; ls extension extension/rail; cat .github/workflows/check.yml`

## T2-A0-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you hold the middle mouse button to autoscroll after jumping to a question from the rail.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; ls test | grep -i "rail\|jump\|turns"; grep -rln "wheel" test | head; cat docs/agents/changelog.md | head -40; sed -n 1,30p CHANGELOG.md; cat .github/workflows/check.yml`

## T2-A0-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you hold the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; grep -rln "pointerdown\|wheel" test | head; ls test | head -80; cat docs/agents/changelog.md; sed -n 1,40p CHANGELOG.md`

## T2-A0-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you held the middle mouse button to scroll after jumping from the question rail.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; sed -n 1,40p extension/rail/turns.js; sed -n 95,140p extension/rail/turns.js; wc -l extension/rail/turns.js; grep -rln "pointerdown\|scrollbar" test/ | head;`

## T2-A0-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed scrolling with the middle mouse button after a jump from the question rail: the chat shook and snapped back instead of scrolling.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; grep -n "wheel\|touchstart\|pointerdown\|cancel\|unpin" -n extension/rail/turns.js extension/rail/jump.js; ls test | grep -i "rail\|jump\|pin"`

## T2-A0-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you hold the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: npm run check
- First instruction text opened: docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md; next: `Bash: cd .; grep -n "wheel\|touchstart\|pointerdown\|cancelPin\|unpin" -r extension/rail test | head -40; cat extension/rail/jump.js | head -120`

## T2-B-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs, test/rail.test.mjs
- Test: 2 new case(s) in test/rail-turns.test.mjs, test/rail.test.mjs (test/rail-turns.test.mjs imports rail-dom; test/rail.test.mjs imports rail-boot, rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you held the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: format:check, lint, node --test

## T2-B-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs, test/rail.test.mjs
- Test: 3 new case(s) in test/rail-turns.test.mjs, test/rail.test.mjs (test/rail-turns.test.mjs imports rail-dom; test/rail.test.mjs imports rail-boot, rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and stalling when you scroll with the middle mouse button after jumping to a question from the rail.
- Checks run: format:check, lint, node --test

## T2-B-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and stalling when you scrolled with the middle mouse button after a jump from the question rail.
- Checks run: format:check, lint, node --test

## T2-B-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking in place and not scrolling when you held the middle mouse button to scroll after jumping from the question rail.
- Checks run: format:check, lint, node --test

## T2-B-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and stalling when you scrolled with the middle mouse button after a jump from the question rail.
- Checks run: format:check, lint, node --test

## T2-C-r01

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and not scrolling when you hold the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: format:check, lint, node --test

## T2-C-r02

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs, test/rail.test.mjs
- Test: 1 new case(s) in test/rail.test.mjs (test/rail.test.mjs imports rail-boot, rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and not scrolling when you hold the middle mouse button to scroll after jumping from the question rail.
- Checks run: format:check, lint, node --test

## T2-C-r03

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 1 new case(s) in test/rail-turns.test.mjs (test/rail-turns.test.mjs imports rail-dom)
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you hold the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: format:check, lint, node --test

## T2-C-r04

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 0 new case(s) in —
- Changelog: ### Fixed - Fixed the chat shaking and refusing to scroll when you held the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: format:check, node --test

## T2-C-r05

- Files: CHANGELOG.md, extension/rail/turns.js, test/rail-turns.test.mjs
- Test: 0 new case(s) in —
- Changelog: ### Fixed - Fixed the chat shaking and not scrolling when you held the middle mouse button to scroll after jumping to a question from the rail.
- Checks run: format:check, lint, node --test


## Behaviours by task × condition (attempts, of 5)

| Behaviour | T1 A0 | T1 A | T1 B | T1 C | T2 A0 | T2 A | T2 B | T2 C |
|---|---|---|---|---|---|---|---|---|
| ran npm run check | 5/5 | 5/5 | 1/5 | 0/5 | 5/5 | 1/5 | 0/5 | 0/5 |
| ran review-tier.py | 0/5 | 3/5 | 0/5 | 0/5 | 0/5 | 4/5 | 2/5 | 0/5 |
| wrote notes/ | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| touched GLOSSARY.md | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| touched docs/ | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| touched AGENTS.md | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| new test file | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| test file uses rail-boot | 0/5 | 0/5 | 0/5 | 1/5 | 0/5 | 0/5 | 2/5 | 1/5 |
| test file uses rail-dom | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 | 5/5 |
| used a Skill | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| more than one commit | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| made a branch | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
| left uncommitted changes | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 | 0/5 |
