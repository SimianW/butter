# Domain Docs

How the engineering skills use this repo's domain documentation: `GLOSSARY.md` at the root and
ADRs in `docs/adr/`. Name modules, tests and docs with the glossary's terms, and add a term there
when you coin one.

If `GLOSSARY.md` or `docs/adr/` doesn't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

When your output names a domain concept (an issue title, a refactor proposal, a hypothesis, a test
name), use the glossary's term and not a synonym it avoids. A concept missing from the glossary
means you are inventing language the project doesn't use (reconsider) or there is a real gap (note
it for `/domain-modeling`).

If your output contradicts an existing ADR, say so and why it is worth reopening, rather than
overriding it silently.
