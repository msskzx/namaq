# Offline graph rollout

**Decision** • Keep JSON selected. The database is a research comparison file. No phone release or production import has been authorized.

## Scope and inputs

Run `npm run graph:phone` after `npm run data:build`. The offline builder verifies the registered files in phonePrerequisites and writes only to the local research cache. Its own manifest records the database digest, graph and glossary fingerprints, schema and tools. The inputs table stores 629 artifact fingerprints. Existing data builders and app ownership stay unchanged. The research file is intentionally outside the committed phone assets.

The CLI uses the combined research graph across all 348 model units. The automated copy test samples units to limit runtime. The remaining app profiles and quiz assets are comparison copies. Matching them cannot establish that every value has evidence. The database contains no user account or personal storage. See [coverage](coverage.md) and [domain exclusions](domains.md). Production requires current publication and qualified review records for the selected facts.

## Reader comparison

The app currently loads profiles through mobile/src/lib/appData.ts and mobile/src/lib/tarajim.ts. The latter imports the tie pairs. mobile/src/components/HomeFeed.tsx consumes those pairs and imports peoplePairs and feedLists. All remain on JSON. The shadow reader accepts the getAllSync interface used by Expo SQLite. The integration test injects a Node SQLite implementation. It opens a single read-only file copied to a new directory and compares all 341 profiles including values, labels, speaker fields, page anchors and order. It compares graph ties, normalized Arabic search, the links file, tie pairs, feed lists and quiz pools. Missing bookmarks resolve only through a supplied redirect. No redirects ship in this change.

The combined file is 128,851,968 bytes. It contains 932 graph entities, 1,496 direct relationships, 3,981 assertion evidence records, 47 canonical witnesses, 6,236 ayat, 10,457 numbered reports and 8,229 dictionary entries. The raw people JSON is 1,610,815 bytes and covers only the profiles. The graph includes both attendance and absence with their original assertion IDs.

## Host measurements

Seven fresh Node 24.22.3 processes per reader on the Linux cloud host timed loading and building the in-memory graph after module imports, then averaged 100 searches for عمر. The table gives median and maximum per process. The full suite was also running on this host. Peak RSS includes the runtime. These figures cannot predict a phone startup budget.

| Reader | Load ms | Search ms | Peak RSS KiB |
|---|---:|---:|---:|
| JSON | 34.26 / 87.32 | 3.82 / 13.73 | 92,788 / 108,332 |
| SQLite | 41.63 / 54.59 | 2.43 / 14.67 | 95,288 / 96,384 |

The SQLite comparison currently materializes all profiles. Its slower median load is a reason to leave the existing reader in place. Device cold start, native driver performance, peak installation storage, OTA delta, saved-bookmark navigation and acceptable budgets still require a device run and owner review.

## Recovery rehearsal

The host-only installer stages the research database in a separate content directory. It verifies the supplied SHA-256, schema, research target, SQLite integrity, foreign keys and required tables before recording a pending switch. It opens the selected copy again before confirming it. Recovery uses the previous checksum if interrupted after the pointer moves or if the active file later fails verification. A separate personal file survived the tests. The tests also reject insufficient space, a different target and a bad checksum. Run `npm test -- scripts/build/installPhoneDatabase.test.ts`.

The verified host copy has SHA-256 `0017aed84b95d53d76b0d683464be2b2123bdc4f34e075537546ca2e1fcc0eca`. The content pointer lives in the isolated cache. The phone has no research pointer and retains the previous JSON reader. No persistent removals or bookmark rewrites were requested.


An isolated copy passed integrity and foreign key checks and resolved the page 501 marriage citation. SQLite EXCEPT comparisons in both directions found zero differing rows for entities, relations, facts, citations and evidence compared with the standalone combined graph. The 1,442 rows in links are mention-to-mention links. The other 54 graph edges refer to ayat by canonical address. The host recovery rehearsal retained the earlier pilot database under checksum `1479efa321450796fa518be23005eb1b2cad81bb8a749bf03fe447b1a1fb298d`.

## Research verification

The [combined export](export.md) selected 3,981 of 4,000 modeled assertions across 348 units. The 1,496 direct relationships and 2,485 properties share 932 entities. The selection report accounts for 18 unresolved assertions and one legacy exclusion. This measures coverage of the modeled assertions. See [source coverage](coverage.md) for unread material and [domain rules](domains.md) for what each parser can establish.

- The data rebuild reproduced the registered assets. The final data check found zero failing rows. App lint and type checking passed.
- The app run passed 5,100 tests with one skipped. The focused graph and reader run passed 64 tests. The standalone copy test also passed after the combined graph became the offline default.
- The repository run with three workers passed 6,788 tests, skipped one and failed 12. The same nine feed route failures and two component failures reproduced on main at `8edc1b13`. One Quran context test timed out during the full run. All 23 tests in that file passed in isolation.
- The manual Docker checks imported the sample exports and combined corpus twice into Neo4j and verified the results after each pass. This check runs separately from CI.

## Remaining release work

The research packages use local manifests and stay outside shipped assets. The app continues to use JSON. Before a production switch, resolve or explicitly exclude outstanding sources, obtain qualified evidence and publication reviews, and agree on device budgets with the owner. Test installation, recovery, native navigation and update size on a device. No production migration or bookmark changes were applied.
