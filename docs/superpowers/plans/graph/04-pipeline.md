# 4 • Expose L5 records safely

Read [decision C](contract.md). Database integrity and source fidelity remain separate checks. The present in-memory database stores only some fields needed by readers.

## 4.1 Preserve current checks

- [ ] In `src/lib/model/database.test.ts` capture the exact diagnostics for bad rows, duplicate keys, cross-unit links and missing endpoints. Run `npm test -- src/lib/model/database.test.ts`.
- [ ] Extract `withModelDatabase(folders, entities, use)` from `src/lib/model/database.ts`. Load once, collect rejected rows and foreign_key_check results, pass a synchronous read context to the callback, close in finally even on throw. Keep checkDatabase returning the original error list. Keep scripts/data/check.ts, againstKnown and --shrink semantics. A known failure never licenses a dangling exported record.
- [ ] Materialize an immutable selected snapshot or disk-backed staging artifact inside the synchronous callback before returning. Never hand lazy SQL iterators to asynchronous writers. Verify delayed consumption after closure. Keep a typed index over validated original units until L5 contains every required column. Compare it to SQL keys. Add tests for values absent from present check tables, including parsed dates, chain ordering and original kin terms. Migrate columns with a field-to-column test, one family at a time.
- [ ] Repeat phase 1 checks. A fresh or unexpectedly fixed issue has the same outcome before and after. Check for incomplete insertions before exposing any graph snapshot.

## 4.2 Select records centrally

- [ ] Create `src/lib/knowledge/{snapshot,publication}.ts` and tests. Use the same validation functions as the CLI. Reject malformed input before writer initialization. Keep missing attestation, unresolved mention, unsupported legacy, rejected, pending review and genuinely disputed records in distinct reporting categories.
- [ ] Build Preview from published eligible records with honest review status. Build Prod from eligible records with valid current reviews and their allowed dependencies. Missing publication or review infrastructure blocks Prod generation. With working infrastructure, individual records lacking current review are excluded from Prod. An unpublished record is excluded from both targets. Never default to Preview. Test published-unreviewed, reviewed-unpublished, expired and removed evidence. Keep historical batch approval separate.
- [ ] Select at fact level. For each retained edge require both endpoints, their attestations and its evidence closure. Resolve references recursively with a visited set. Exclude or fail on missing required dependencies with a reason. Recompute reverse presentations, ranks, counts and indexes after selection. Never include an unfiltered unit dump in Prod. Keep enough approved context to locate a quote. Test a page shared by allowed and excluded records.
- [ ] Run `npm test -- src/lib/knowledge src/lib/model/database.test.ts` and `npm run data:check`. Compare counts before and after at each stage. For each new guard follow the current AGENTS.md shared-entry process with a skeptical reviewer then independent correctness review before introducing enforcement.

**Exit** • Invalid snapshots cannot reach a writer. Existing validation diagnostics and baseline behavior remain unchanged. Maintain the compatibility wrapper for rollback.
