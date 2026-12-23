# Build and check the phone database

Use Node 22 at the repository root. The first two checks run without a built phone database.

```sh
npm run inputs:fetch
npm run graph:typecheck
npm run graph:test-readers
npm run phone:db
node --import tsx scripts/graph/evaluation/phonePeople.ts
node --import tsx scripts/graph/evaluation/phoneHistory.ts
node --import tsx scripts/graph/evaluation/phoneBooks.ts
npm run graph:test-phone
```

[phone.ts](phone.ts) builds and validates the graph from the pinned inputs and authored records.
[Reader selection](assembly/readerSelection.ts) chooses Preview revisions. The SQLite writer
reopens the temporary database and compares its contents with that selection. The
[phone writers](phone/) add biographies, Quran study material, hadith, history and quiz pools.
After the integrity checks pass, the build replaces `.cache/graph/phone/namaq.db`.

To repeat selection and writing from a current [research package](README.md), use
`npm run graph:phone`. The ordinary build needs no research package. The
[review list](../../docs/plans/graph-migration/review.md) tracks editorial decisions.
The owner decides publication before a production build.

## Reader checks

- `graph:test-readers` builds isolated SQLite fixtures in Node.
- The three verification scripts above read the completed database.
- `graph:test-phone` opens it with the Expo web readers for search, navigation and quiz tests.
- `npm run test:app` uses the same database for tests that import content.
  When moving a content module, update the roots in [testScope.mjs](../ci/testScope.mjs)
  and compare the Vitest project assigned to each test.

Restart Metro after rebuilding the database. Use `npm run phone -- start` to walk the app.
