# 9 • Switch readers safely

Follow combined steps 8–9. Start with Tarajim. Defer each other family until its complete evidence and asset mapping is available.

## 9.0 Assemble the offline artifact

- [ ] Add scripts/build/buildPhoneDatabase.ts and its integration test. Register after all required manifest builders. Load the same selected entities, assertions, evidence, step-6 views and Quran, Hadith and lexicon tables into one file. Check counts against every family and fail on missing inputs. Close transactions, checkpoint WAL if used, return to a standalone journal mode and close handles. Copy only the database to an empty directory. Open it read-only without WAL, SHM, network, repository or external evidence files. Resolve the pilot citation and one record from each family.

## 9.1 Shadow the existing readers

- [ ] Inventory actual import sites under mobile/src via scripts/build/appFiles.ts. Add the proposed `shared/knowledge/readers/tarajim.ts` facade with JSON and SQLite implementations and `tarajim.test.ts`. Use compatible shared types and the phone's database driver. Keep Node APIs in build code.
- [ ] Compare IDs, visible values, labels, speaker, page anchors, ordering, tie sets, quiz pools and navigation paths for the same target. Preserve established filter scope and layout behavior under ADRs 0001–0007. Report differences by source and review reason. Require explicit decisions for user-visible changes before switching.
- [ ] Test both directions of the marriage fixture, Arabic search normalization, a missing quote, an interrupted installation, insufficient disk space, unsupported schema, cold start offline and a saved bookmark from the previous version. Missing IDs stay recoverable through approved redirects. Never repoint a bookmark by label.
- [ ] Measure old and new cold-start time, peak memory, query latency, content file size, installation disk peak and OTA delta on the same device and data. Record repeated runs, median and tail times, build revision and device details. Agree budgets before switching. Leave the old reader selected if performance or fidelity regresses beyond the agreed budget.

## 9.2 Release and recover

- [ ] Stage the single full offline SQLite file beside the last good version. Verify schema, checksum, integrity and target. Atomically switch the reader and reopen it offline. Simulate interruption before and after pointer change. Revert to the known-good file on failure. Preserve user data in a separate writable store.
- [ ] Run `npm run lint:app`, `npm run typecheck:app`, `npm run test:app`, `npm test` and affected mobile flows per current AGENTS.md. Exercise the Neo4j integration job separately. Include cold-start and rollback evidence in the release report.
- [ ] Move the next domain only after the previous diff is accepted. Remove old imports and generated duplicates once all consumers have migrated, rollback assets remain available and manifest ownership is updated. Avoid a permanent dual source of truth.
- [ ] Record the selected target, data and glossary hashes, coverage report, exceptions, review authority, affected bookmarks, test results, restore pointer and migration decision in proposed `docs/plans/knowledge-graph/rollout.md`. Keep unimplemented or failed checks visible.

**Done** • Every selected fact resolves offline. All full writer readbacks agree. Replaying a glossary edit produces the same content as a full build. The app can switch back without losing personal data.
