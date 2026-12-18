# Reading coverage

`npm run glossary:diff -- --base=HEAD` compares the active glossary with a Git revision. Proposals stay outside the registry. Display changes rebuild labels. A change to the meaning or examples of a predicate requires another reading, including prior negative results.

`npm run extraction:plan -- --predicate=CHILD_OF` prints work IDs for 348 authored units. The initial scope conservatively includes every modeled unit for each of 28 available predicates. EXPLAINS_AYAH is reserved and accounts for 348 excluded pairs. The 9,744 remaining pairs are pending in the absence of a reading ledger. No findings have been converted into claims of complete reading. This count says nothing about pages without authored units.

Work IDs cover the unit, work and witness revision, transitively referenced units, active predicate and endpoint definitions, vocabulary and extractor. Unknown dependencies expand to all units. Identity file changes invalidate all units and a replaced witness invalidates its entire work. This can request more reading than strictly needed. Reviewed revisions and output hashes are checked again when applying a scoped change.

## Enrichment sandbox

The research cycle accepts only positive fixture annotations verified against selected graph evidence. It cannot certify a negative from a partial export. Checked absence requires a separate complete reading. The sandbox does not issue publication or review records. It checkpoints individual results under their work IDs and evidence revisions. The active file selects the validated glossary, run list and all three graph packages as one snapshot. Restore checks each package before activation. Run `npm test -- scripts/extraction/cycle.test.ts` to exercise interruption after one completed job, retries and rollback.
