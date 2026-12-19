# Glossary compatibility implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task.

**Goal** — Give every previous assertion, catalog entity, historical relationship and domain input a documented reading or representation. Keep the important facts curated by the glossary.

**Architecture** — Extend the existing registry, manual reading planner and generated documentation. Keep the approved model's 29 predicate IDs stable. A new reading definition can schedule work before an adapter accepts statements of that shape. Neither a name match nor an old catalog link creates evidence.

**Stack** — TypeScript, Zod, Vitest, JSON glossary and the existing graph builders. Base commit 3454ef09. Preserve ADRs 0011, 0013, 0015, 0022, 0024–0029 and 0039. The source pages, publication decisions and app stay unchanged.

## 1. Separate reading scope from assertion support

- [ ] In scripts/glossary/generate.test.ts exercise a reading-only relationship. Confirm failure before changing the registry.
- [ ] Extend the relation shape in src/lib/glossary/schema.ts. In scripts/glossary/generate.ts exclude reading-only entries from the assertion enum and metadata. Keep validation, hashing, docs, planning and definition diffs active. Keep EXPLAINS_AYAH reserved.
- [ ] Show direction, qualifiers and reading status in scripts/glossary/docs.ts. Test the checklist, work IDs, schema rejection, missing endpoints and generated file parity. Regenerate docs and run glossary and planner tests.
- [ ] Commit and obtain independent review.

## 2. Add curated definitions and evidence rules

- [ ] Add failing tests for the audited domain inputs, person ties, narration, historical and verse links. Keep existing IDs and directions. Add SURAH, WORD, READING, ROOT and LEXICON_ENTRY under data/glossary. Reuse HADITH, COMMENTARY and EVENT for reports, interpretations and story events.
- [ ] Cover pact and milk kinship, half siblings, client and patron roles, conversion invitations and responses, direct testimony of extended kin, narration between people and of a report. Retain chain mode and gaps. Never assume hearing from عن or turn negation into a positive claim.
- [ ] Cover involvement, location, utterance speaker, subject and context, recitation and verse ranges. Preserve absence and ordering separately. Include Arabic cues, counterexamples and statement plus endpoint requirements. Leave incidental narrative and unapproved proposals out.
- [ ] Regenerate TypeScript, glossary docs, fixture and manifest. Run relevant tests and verify reading plans. Commit and obtain independent review.

## 3. Check compatibility against live inputs

- [ ] Test for an unmapped legacy relation, invalid target and direction, missing entity coverage and loss of a pre-existing predicate. Add a machine-readable mapping with direction and review rules in scripts/glossary. Use scripts/data/inventory.ts for actual names and counts. Keep presentation labels separate from authored facts.
- [ ] Generate a compatibility report for the 348 units, historical batch labels, domain inputs and catalog structures. Explain structural links, aliases, evidence gates and limitations. Update docs/plans/knowledge-graph/coverage.md with measured counts.
- [ ] Run glossary validation, generation drift checks, inventory, planner, model and graph tests, data checks, app type checking and combined research export. Compare counts, selection and evidence with the prior corpus. Commit and obtain independent review. Resolve findings before handoff.

## Independent plan review

- [ ] Include TRIBE and explicit affiliation in task 2. A name ending alone cannot establish tribal membership.
- [ ] In task 3 check ordered endpoint kinds for each batch claim and list exceptional keys. Inspect the command appointment at mutah/zayd-command separately. Give all 21 field labels a disposition, including dates, counts and engagement classifications. Preserve catalog data when a field has no model equivalent.
