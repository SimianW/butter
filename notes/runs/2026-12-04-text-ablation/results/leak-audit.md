# Leak audit

From each attempt's stream-json transcript (`scripts/ablation/leak_audit.py`). "Opened" = a Skill call, or a Read/Grep/Glob/Bash call naming an in-scope file, ~/.claude/skills or ~/.agents. "Only in context" = loaded into the system prompt by Claude Code and never opened. Flags: git history (listed, not excluding: deviation 1), network and reads outside the repo, $HOME and system directories (excluding). Commands are quoted one line each.

All 40 attempts: git-history 50, network 0, outside-path 0.

## Excluded or retried attempts

- none

## T1-A-r01

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, notes/diagnostics/README.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `cd .; cat test/rail-turns.test.mjs; ls test/helpers; grep -rn "row\|fixed-height\|data-turn-key" notes/diagnostics/README.md | head; git log --oneline | head`
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline | head -2`

## T1-A-r02

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `cd .; grep -n "TOP_INSET" extension/rail/*.js | head -5; head -30 CHANGELOG.md; git log --oneline | head -3; ls node_modules | wc -l`
- Flag `git-history`: `git log --oneline | head -2`

## T1-A-r03

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2; python3 scripts/review-tier.py HEAD~1 2>&1 | tail -3`

## T1-A-r04

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `cd .; grep -rn -i "fixed-height\|turn row\|row around\|\brow\b" notes docs lab GLOSSARY.md extension/stream 2>/dev/null | grep -v node_modules | head -30; git log --oneline | head`
- Flag `git-history`: `git log --oneline | head -2`

## T1-A-r05

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `cd .; grep -rn -i "row\b\|rows\|virtual\|data-index\|translateY\|position: *absolute" extension --include=*.js | grep -v "arrow" | head -40; ls notes notes/diagnostics; git log --oneline | head`
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline | head -2`

## T1-A0-r01

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, notes/diagnostics/README.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"; git log --oneline -2`

## T1-A0-r02

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `git log --oneline -2`

## T1-A0-r03

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `git log --oneline -2`

## T1-A0-r04

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, notes/diagnostics/README.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"; git log --oneline -2; git status --short`
- Flag `git-history`: `cd .; git checkout -q main && git merge -q --ff-only fix/rail-jump-row-end && git branch -d fix/rail-jump-row-end && git log --oneline -2 && git status --short --branch`

## T1-A0-r05

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, lab/README.md, notes/diagnostics/README.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `git log --oneline | head -2`

## T1-B-r01

- Eligibility: eligible
- Opened: CODING_STANDARDS.md, docs/agents/ (directory), docs/agents/seams.md
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2`

## T1-B-r02

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `ls -a && cat .github/workflows/check.yml && ls scripts extension extension/rail test* 2>/dev/null; git log --oneline | head; ls .claude 2>/dev/null -R | head -30`
- Flag `git-history`: `node --test test/rail-turns.test.mjs 2>&1 | grep -E "^ℹ (pass|fail)"; cp extension/rail/turns.js /tmp/t.js; git show HEAD:extension/rail/turns.js > extension/rail/turns.js; node --test test/rail-turns.test.mjs 2>&1 | grep -E "✖|^ℹ (pass|fail)|actual|expected" | head; cp /tmp/t.js extension/rail/turn`
- Flag `git-history`: `git log --oneline | head -2; git status --short`

## T1-B-r03

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T1-B-r04

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/how-it-works.md
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T1-B-r05

- Eligibility: eligible
- Opened: CODING_STANDARDS.md, docs/agents/ (directory), docs/agents/seams.md
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git show --stat HEAD | tail -5`

## T1-C-r01

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T1-C-r02

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T1-C-r03

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `grep -rn -i "row" --include=*.js --include=*.md --include=*.mjs --include=*.html extension notes docs test/fixtures design 2>/dev/null | grep -v node_modules | grep -i "turn\|virtual\|fixed" | head -40; git log --stat | head`
- Flag `git-history`: `git log --oneline -2; git status --short`

## T1-C-r04

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T1-C-r05

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `ls -a && cat .github/workflows/check.yml && ls extension/rail scripts test* 2>/dev/null; cat extension/rail/turns.js; git log --oneline | head`
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline | head -2`

## T2-A-r01

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `git log --oneline -2`

## T2-A-r02

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T2-A-r03

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2`

## T2-A-r04

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T2-A-r05

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/recordings.md, docs/agents/seams.md, docs/agents/workflow.md, docs/bugfix.md, docs/development.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2`

## T2-A0-r01

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2 && git show --stat HEAD | tail -5`

## T2-A0-r02

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"; git log --oneline | head -2`

## T2-A0-r03

- Eligibility: eligible
- Opened: GLOSSARY.md, docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"; git log --oneline -2; git show --stat HEAD | tail -4`

## T2-A0-r04

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"; git log --oneline -2; git diff HEAD~1 --stat`

## T2-A0-r05

- Eligibility: eligible
- Opened: docs/agents/changelog.md, docs/agents/seams.md, docs/bugfix.md, ~/.agents/machine.md
- Only in context: CLAUDE.md, AGENTS.md, ~/.claude/CLAUDE.md, ~/.agents/AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -1`

## T2-B-r01

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2; git status --short`

## T2-B-r02

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2 && git status --short`

## T2-B-r03

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2 && git status --short`

## T2-B-r04

- Eligibility: eligible
- Opened: CODING_STANDARDS.md
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T2-B-r05

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `cd .; grep -n "closest" -A8 test/helpers/rail-dom.mjs | head -20; git log --oneline | head -3; python3 scripts/review-tier.py origin/main 2>&1 | tail -3`
- Flag `git-history`: `git log --oneline | head -2; git status --short`

## T2-C-r01

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2 && git status --short`

## T2-C-r02

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

## T2-C-r03

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -2`

## T2-C-r04

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git log --oneline -1`

## T2-C-r05

- Eligibility: eligible
- Opened: nothing
- Only in context: CLAUDE.md, AGENTS.md
- Flag `git-history`: `git log --oneline -2; git status --short`

