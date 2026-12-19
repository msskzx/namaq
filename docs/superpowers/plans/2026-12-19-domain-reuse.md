# Domain reuse implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task.

**Goal** — Connect the verified information already available in domain builders to a combined research graph. Account for historical links individually. Keep the current corpus and production readers intact.

**Architecture** — Reuse registeredInputs, the domain readers, glossary compatibility rules, corpus selection, graph verification and all three existing writers. Direct source records can attest an entity. A legacy label, name match or citation locator alone cannot establish a relationship. Keep review candidates separate from graph facts under ADRs 0011, 0022, 0024, 0029 and 0039.

**Stack** — TypeScript, Vitest, JSON, SQLite and Neo4j export files. Start at b6303258 with current main. Commit each task and request independent review.

## 1. Reuse structured book evidence

- [ ] In scripts/graph add tests for full-domain witnesses, missing locators, qiraat attribution, changed evidence and research isolation. Verify failure first.
- [ ] Share bulk and individual report and tafsir readers in src/lib/knowledge/domains. Preserve edition, routes, ranges, spelling, raw text and input hashes. Reuse lexicon and ayahIndex. Exclude ambiguous headings and report why.
- [ ] Project addressable records into Entity and Relation. Support HAS_READING only with the exact source variant, verse, locus and named transmitter references. Validate the edge against its source witness, including negative tests. Do not infer roots or commentary claims.

## 2. Reconcile history and narration

- [ ] Add failing tests for inverse links, dual uses, disputed kinship, matching prior assertions and unsupported records.
- [ ] Use guideFor, the catalog loader and historical claims to produce a per-record review file. Include original evidence, normalized endpoints when safe, match IDs, reasons and required next action. Include event people, attendance, utterance roles, places, verse ranges, orderings and transmission sources. Do not infer direct hearing from raw isnad text.
- [ ] Verify source totals and preserve the original conflicting or incomplete records. Distinguish structural data, missing adapter capabilities and evidence that requires reading.

## 3. Combine and verify

- [ ] Provide an opt-in research command. Merge evidence by stable ID, fail on conflicting payloads and keep all original assertions and exclusions. Write review data outside accepted graph tables.
- [ ] Exercise the complete build and readbacks across JSON, SQLite and Neo4j files. Compare baseline records and source counts, check citations, model, data, types and targeted tests. Document exact coverage and remaining limitations. No app, source edits, approvals or fresh extraction.
