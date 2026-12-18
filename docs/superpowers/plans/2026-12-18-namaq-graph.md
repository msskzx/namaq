# Namaq knowledge graph implementation plan

**Status** • The research graph and offline package are available. See the [verification results and remaining release work](../../plans/knowledge-graph/rollout.md#research-verification). The checklists below preserve the original plan.

**Goal** • Given any exported entity, property or relationship, a reader can open the precise evidence for it. JSON, SQLite and Neo4j return the same answer.

**Architecture** • Keep the books, attributed assertions and domain rules in their current homes. Compile a glossary from approved definitions, use it to guide extraction, then expose one validated set of records at L5. At L6 writers serialize the selected records with direct edges and a separate evidence index.

**Stack** • TypeScript, Zod, Node 22+ with node:sqlite, Vitest, existing build manifest. Neo4j is optional for export and required for the import acceptance test.

**Spec** • [Decisions and evidence contract](graph/contract.md) • [Approved pipeline plan](https://github.com/msskzx/namaq/blob/main/docs/plans/data-pipeline/plan.md) • [ADRs](https://github.com/msskzx/namaq/tree/main/docs/adr)

**Status** • The owner selected main as the starting point for codex/knowledge-graph. Commit the plan first. Commit each numbered task separately and obtain an independent review before moving on. Release 2 remains the proposed integration target. This document grants no schema, publication, data or release approval. The owner selects the release. For agentic implementation use superpowers:executing-plans or superpowers:subagent-driven-development task by task. Review the current repository rules first.

## Global constraints

- Repository files own facts. One stable identity per thing, one author per field, one copy of source text per witness. Generated databases are disposable.
- Each factual value has its own supporting assertion. Each entity has at least one identifying attestation. Relations have supporting statements and identified endpoints. Source wording, speaker, disagreement, review and publication travel separately.
- Keep the phone offline. One read-only content database across domains. Personal data stays in the separate writable store. Never export personal data.
- Main publishes release 1. Target release-2 for new features under the branch policy. Keep the old readers operational through parity testing. Never import into a live database as part of a build.
- New predicates and new kinds of inference need ADRs. Follow the repository guard proposal process for new enforcement checks. An agent cannot approve its own interpretations.

## Review focus

1. A pronoun resolves to the wrong person despite the quote matching. Test in phase 5.
2. A source revision invalidates a review while the wording remains identical. Test in phases 3 and 4.
3. One source disputes another and an exporter overwrites one value. Test in phase 6.
4. A vocabulary edit marks an unread unit complete. Test in phase 8.
5. A stale phone update leaves a bookmark pointing at the wrong person. Test in phase 9.

## Read and execute in this order

| Phase | Deliverable and dependency | Exit decision |
|---|---|---|
| [1. Inventory](graph/01-inventory.md) | Baseline on selected branch | Every definition and output has a disposition |
| [2. Glossary](graph/02-glossary.md) | Phase 1 inventory | Existing predicate set round-trips exactly |
| [3. Evidence](graph/03-evidence.md) | Phase 2 types | A citation resolves offline and fails closed on ambiguity |
| [4. Pipeline](graph/04-pipeline.md) | Phase 3 resolver | Old diagnostics survive, publication closure verified |
| [5. People](graph/05-people.md) | Phase 4 validated records | Real biography passes end to end |
| [6. Writers](graph/06-writers.md) | Phase 5 fixture | Three readbacks agree on every record and reference |
| [7. Domains](graph/07-domains.md) | Proven adapters and writer contract | Cross-book paths share identities and retain context |
| [8. Enrichment](graph/08-enrichment.md) | Glossary plus validated adapters | Small rule change schedules exactly affected work |
| [9. Migration](graph/09-migration.md) | Parity and coverage reports | One consumer at a time, reversible rollout |

The first delivery is phases 1–6 on a small People fixture. It must answer “Where is this person named?” and “Which sentence supports this marriage?” in all three readers, offline for JSON and SQLite. No full corpus rewrite is needed to demonstrate this. Start phase 8 planning after phase 2 if useful. Domain activation waits for evidence support.

## How this fits the existing work

| Existing layer | Keep | Extend or replace |
|---|---|---|
| L0–1 | Pinned inputs, printed witnesses, corrections, edition pages and notes | Add missing retrieval metadata and immutable snapshot references through current ingestion |
| L2 | Domain parsers and hand-authored units | Give each parser applicable glossary entries and collect unresolved candidates |
| L3–4 | Zod, span and quotation checks | Generate approved vocabulary and resolve citations through existing renderers |
| L5 | SQLite integrity checks and failures list | Keep validated records available, add missing columns and shared views |
| L6 | Builder order, declared inputs, manifest, stale checks | Add one projection and serializers, retire duplicated derivation only after parity |
| L7 | Current JSON assets and domain readers | Switch one area at a time behind existing reader boundaries |

Carry forward the combined plan's steps 1a–1b for file ownership and builder registration, 2 for legacy counts and 3–4 for the person migration. Reuse steps 5–7 for event, place, roster and ayah work. Steps 8–9 still govern phone delivery. A small SQLite test database in phase 6 is a writer fixture. The phone file waits for all required domain tables.

**Leave untouched** during the pilot • witness wording, authored identities, accepted ADRs, existing application files, screen behavior, historical approvals, frozen website scripts and live services. Never resurrect the retired seed or sync pipeline.

## Working agreement for each phase

Read the linked phase with the contract. Resolve paths against the selected Namaq checkout. Each numbered task is a reviewable change. Add its failing case first, capture the expected failure, implement the smallest change, rerun the named checks and review the diff before committing. Keep generated changes separate from authoring changes. Attach results, counts, remaining gaps, changed paths and rollback instructions to the handoff. Commands called **proposed** require adding the named npm script in that task. Verification commands assume a clean disposable checkout with pinned inputs available.

The release decision requires a zero-difference report for unaffected outputs, explainable source changes for approved migrations, no unsupported published facts, no target leakage and a tested restore. A missing integration environment leaves that check pending.

[Independent review findings and disposition](graph/review.md)
