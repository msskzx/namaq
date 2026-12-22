# Reading coverage

`npm run glossary:diff -- --base=HEAD` compares the active glossary with a Git revision. Proposals stay outside the registry. Display changes rebuild labels. A change to the meaning or examples of a predicate requires another reading, including prior negative results.

`npm run extraction:plan -- --predicate=CHILD_OF` prints work IDs for 348 authored units. The planner pairs every modeled unit with 28 assertion predicates and 18 additional reading relations. EXPLAINS_AYAH remains reserved and accounts for 348 excluded pairs. The 16,008 available pairs include 9,744 for the prior predicates and 6,264 for manual review. All are pending without a reading ledger. Readers can select a single predicate and unit for review.

Use `npm run extraction:plan -- --predicate=NARRATED_FROM` for one guided reading. Reading-only findings require a domain adapter and evidence checks before the assertion model can accept them. A positive finding cannot count as a completed assertion through the research cycle yet. See the [compatibility report](compatibility.md) for historical mappings and unresolved directions.

No findings have been converted into claims of complete reading. This count says nothing about pages without authored units.

Work IDs cover the unit, work and witness revision, transitively referenced units, active predicate and endpoint definitions, vocabulary and extractor. Unknown dependencies expand to all units. Identity file changes invalidate all units and a replaced witness invalidates its entire work. This can request more reading than strictly needed. Reviewed revisions and output hashes are checked again when applying a scoped change.

## Enrichment sandbox

The research cycle accepts only positive fixture annotations verified against selected graph evidence. It cannot certify a negative from a partial export. Checked absence requires a separate complete reading. The sandbox does not issue publication or review records. It checkpoints individual results under their work IDs and evidence revisions. The active file selects the validated glossary, run list and all three graph packages as one snapshot. Restore checks each package before activation. Run `npm test -- scripts/graph/assembly/cycle.test.ts` to exercise interruption after one completed job, retries and rollback.

## Page inventory

Run `npm run extraction:coverage -- --details` to list gaps. Known volume extents contain 14,525 expected main pages after explicit skips. Of those, 11,538 are missing. The 4,778 available text and note files include pages outside known ranges. Of those files, 3,829 have no model span. A span on a page cannot certify that the whole page was read. Open extents and input families without page maps remain separate. The two commentary stores and Bukhari have no work folder in the model. The report lists registered input digests separately. No complete-book claim follows from these totals.

The activation test temporarily withholds MARRIED from an isolated registry copy. Reactivating it selects one existing assertion. All three packages resolve page 501. Withdrawal lists the edge in the diff and leaves the first snapshot intact. This never applies a deletion to persistent storage.

Supply `--ledger=path.json` to count recorded work. The JSON object has runs and intervals arrays. A run copies its planned work fields and adds outcome, evidence IDs and a complete boolean. Intervals name a page key and hash from the detailed pageIndex, half-open from and to offsets in JavaScript string units, and an outcome. Only resolved findings or explicitly checked absence count. The ledger represents reported reading progress. It cannot grant publication or review.

For unit completion set each interval’s work field to the planned work ID. A complete flag alone has no effect. The CLI requires current intervals covering every referenced text and notes file in the unit. It checks all supplied assertion IDs against the source unit and resolves their evidence. Unscoped intervals count only toward the separate page total. A negative reading cannot override an existing non-rejected assertion.
