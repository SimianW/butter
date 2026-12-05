# Condition text

`C-AGENTS.md` is condition C's root AGENTS.md (438 bytes): the title and the `## Rules` section of
AGENTS.md as pruned in PR #207, verbatim, so C's lines stay a subset of A's. It keeps no pointer,
because every doc a pointer names is absent in C. Pass it with `--c-agents-md` to `run.py`,
`verify_conditions.py` and `build_condition.py`. `C-AGENTS.placeholder.md` is the stand-in the
harness self-tests used before Phase 2.
