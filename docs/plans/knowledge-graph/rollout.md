# Offline graph rollout

**Decision** • Keep JSON selected. The database is a research comparison file. No phone release or production import has been authorized.

## Scope and inputs

Run `npm run graph:phone` after `npm run data:build`. The offline builder verifies the registered files in phonePrerequisites and writes only to the local research cache. Its own manifest records the database digest, graph and glossary fingerprints, schema and tools. The inputs table stores 629 artifact fingerprints. Existing data builders and app ownership stay unchanged. The research file is intentionally outside the committed phone assets.

The selected graph combines the People pilot and eligible History research records. The remaining app profiles and quiz assets are comparison copies. Matching them cannot establish that every value has evidence. The database contains no user account or personal storage. See [coverage](coverage.md) and [domain exclusions](domains.md). Production requires current publication and qualified review records for the selected facts.

## Reader comparison

The app currently loads profiles through mobile/src/lib/appData.ts and mobile/src/lib/tarajim.ts. The latter imports the tie pairs. mobile/src/components/HomeFeed.tsx consumes those pairs and imports peoplePairs and feedLists. All remain on JSON. The shadow reader accepts the getAllSync interface used by Expo SQLite. The integration test injects a Node SQLite implementation. It opens a single read-only file copied to a new directory and compares all 341 profiles including values, labels, speaker fields, page anchors and order. It compares graph ties, normalized Arabic search, the links file, tie pairs, feed lists and quiz pools. Missing bookmarks resolve only through a supplied redirect. No redirects ship in this change.

The file from cb5e6cbd is 70,819,840 bytes. It contains 209 graph entities, 331 direct relationships, 332 assertion evidence records, 6,236 ayat, 10,457 numbered reports and 8,229 dictionary entries. The raw people JSON is 1,610,815 bytes and covers only the profiles. The graph includes both attendance and absence with their original assertion IDs.

## Host measurements

Seven fresh Node 24.22.3 processes per reader on the Linux cloud host timed loading and building the in-memory graph after module imports, then averaged 100 searches for عمر. The table gives median and maximum per process. Peak RSS includes the runtime. These figures cannot predict a phone startup budget.

| Reader | Load ms | Search ms | Peak RSS KiB |
|---|---:|---:|---:|
| JSON | 28.38 / 42.55 | 1.90 / 2.53 | 92,036 / 106,888 |
| SQLite | 39.24 / 46.14 | 1.68 / 2.08 | 94,504 / 96,268 |

The SQLite comparison currently materializes all profiles. Its slower median load is a reason to leave the existing reader in place. Device cold start, native driver performance, peak installation storage, OTA delta, saved-bookmark navigation and acceptable budgets still require a device run and owner review.

## Recovery rehearsal

The host-only installer stages the research database in a separate content directory. It verifies the supplied SHA-256, schema, research target, SQLite integrity, foreign keys and required tables before recording a pending switch. It opens the selected copy again before confirming it. Recovery uses the previous checksum if interrupted after the pointer moves or if the active file later fails verification. A separate personal file survived the tests. The tests also reject insufficient space, a different target and a bad checksum. Run `npm test -- scripts/build/installPhoneDatabase.test.ts`.

The verified host copy has SHA-256 `1479efa321450796fa518be23005eb1b2cad81bb8a749bf03fe447b1a1fb298d`. The content pointer lives in the isolated cache. The phone has no research pointer and retains the previous JSON reader. No persistent removals or bookmark rewrites were requested.
