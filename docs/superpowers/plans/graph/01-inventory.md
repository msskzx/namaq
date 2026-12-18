# 1 • Establish the baseline

Inputs are [the contract](contract.md), AGENTS.md, docs/branches.md, docs/release-plan.md, docs/data-pipelines.md and docs/plans/data-pipeline/plan.md. The design review read main and sampled release-2 on 2026-12-18. The model type file matched. The database loader, package scripts, instructions and pipeline plan differed. Recheck both tips before implementation.

## 1.1 Reconcile prerequisites

- [ ] Record both commit IDs and run `git diff main...release-2 -- AGENTS.md package.json src/lib/model scripts/build docs/plans/data-pipeline`. Also compare the two tips directly for main-only changes. Record missing files, including ADR 0039 and entity loaders, in proposed `docs/plans/knowledge-graph/baseline.md`.
- [ ] Use the project's normal main-to-release-2 integration process for missing prerequisites. Keep release-2 content and follow the owner’s release decision. Do not overwrite either branch. Record the tested base and Node version.
- [ ] Run `npm run inputs:fetch`, `npm run model:check`, `npm run data:check`, `npm run model:coverage`, `npm run catalog:validate`, `npm run catalog:ledger` and the applicable history validation for the pilot batch. Confirm script names and arguments on the target. Capture pre-existing failures separately. Never widen data/known-failures.json.
- [ ] In an isolated checkout run `npm run data:build` and `npm run model:app-people` where available. Hash current assets before and after. Record the applicable readers and test suites. A dirty rebuild requires diagnosis before using it as the reference.

## 1.2 Inventory every supported meaning

- [ ] Add proposed `scripts/data/inventory.ts` and `inventory.test.ts`. A fixture with an unmapped predicate and orphan builder output must report both by path and ID.
- [ ] Enumerate src/lib/model/types.ts, src/lib/relationship, shared/tarajimGraph.ts, catalog schemas, entity folders, history records, scripts/build/appFiles.ts, builders.ts and domain builders. Classify entity, predicate, relation, structural link, UI label, inference or unsupported legacy value. Include terms found only in readers.
- [ ] Output one row per meaning with source file, owning domain, current spelling, value shape, direction, allowed endpoints, evidence path, ADR, writer consumers, aliases and disposition. Compare enum and actual corpus usage separately. Preserve zero-use definitions. List missing attestations per entity and source metadata gaps by witness.
- [ ] Run `npm test -- scripts/data/inventory.test.ts`. Require an explicit disposition for every entry. Snapshot counts per family and hash the inventory. The inventory reports existing meaning and cannot approve new ones.

**Handoff** • Base refs, test logs, inventory, asset hashes and legacy gap list. Rollback removes the reporting change only.
