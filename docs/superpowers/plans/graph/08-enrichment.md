# 8 • Reprocess only what changed

Implement `scripts/glossary/diff.ts`, `scripts/extraction/{plan,coverage}.ts` and tests. Proposed commands are `npm run glossary:diff -- --base=<revision>`, `npm run extraction:plan -- --predicate=CHILD_OF` and `npm run extraction:coverage`. All default to read-only planning.

## 8.1 Determine scope and coverage

- [ ] Test a label-only edit, a new approved predicate, a counterexample, changed extractor, replaced witness, cross-unit identity correction and proposal-only change. Each fixture specifies the expected affected unit set and the unaffected artifact hashes.
- [ ] Record source unit, witness and dependency hashes, predicate ID, definition hash, extractor revision, reading scope, outcome and evidence references. Compute pending and stale from these keys. Outcomes distinguish found, checked absent, ambiguous, unsupported and failed. A missing run is pending. A token search returning nothing cannot establish absence.
- [ ] For display-only edits regenerate labels and dependent outputs. For changed meaning or vocabulary invalidate every applicable unit including previous negatives. For a witness or identity change follow reverse dependencies through basis spans, assertions, reviews, projections and outputs. Fall back to the entire applicable domain if dependency coverage is incomplete. Index matches prioritize reads only.
- [ ] Calculate coverage as completed found or explicitly checked-absent pairs divided by applicable unit/predicate pairs. Report pending, stale, ambiguous, unsupported and failed separately, plus total denominator and excluded scope. Show zero applicable pairs as N/A. Separate coverage of reading from evidence completeness of exported facts.

## 8.2 Run a safe enrichment cycle

- [ ] Generate per-domain reading checklists with approved examples and exclusions. Use the existing docs/extraction-checklist.md. Optional AI output is a candidate referencing exact spans and rule versions. Reviewers inspect the full context. Unmodeled knowledge goes to a proposal with examples, counterexamples and a decision request. Never silently mint a predicate or identity.
- [ ] Demonstrate a sandbox glossary change to an existing predicate. Preview affected unit IDs, run a scoped pass on fixture copies, compare assertions, re-run fidelity, identity and publication checks and rebuild all affected writers. Preserve author and review history. A changed review closure loses current-review status.
- [ ] Test interrupt/resume and duplicate runs using stable work IDs. Persist completion only after validation. An unchanged rerun schedules zero work. A rollback restores the previous glossary, ledger and snapshot together. Never delete authored facts as a side effect of a changed rule.
- [ ] Run `npm test -- scripts/glossary scripts/extraction` and compare an incremental build with a clean full build of the same fixture. Require equality of ordered records, citations, statuses and exclusions.

## 8.3 Measure the unread portion and test activation

- [ ] Build the scope inventory from edition extents, page manifests and registered domain inputs independently of extracted records. List missing pages, unmapped ranges and unsegmented books separately. Show page coverage alongside unit coverage. Never claim whole-book completion if any range remains unmapped.
- [ ] Track reading progress by covered intervals independently of findings. Only a full read of all required intervals with resolved outcomes can count as complete. A positive hit plus a pending ambiguity is mixed and incomplete. Include zero-hit units, newly eligible scopes, newly added pages and pages shared across units. Test one finding on the first of three pages, interruption on page two and a new edition page after completion.
- [ ] Test the entire lifecycle using a fixture-only definition held back from the initial registry. Activate it under a simulated decision in tests. Confirm prior negatives become pending, an approved fixture annotation produces a new direct edge in all three readbacks and the expected statement resolves. Re-run unchanged, then withdraw the definition in a fresh fixture snapshot. Preserve source records, show the affected edge in the diff and block any implicit persistent deletion. No simulated decision or approval may enter actual data.
