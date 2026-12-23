# Build and check the phone database

Use Node 22 at the repository root. The graph checks before `phone:db` run without a built phone database.

```sh
npm run inputs:fetch
npm run graph:typecheck
npm run graph:lint
npm run graph:test
npm run phone:db
npm run graph:test-phone
```

[The app builder](../app/buildPhone.ts) validates the graph from the pinned inputs and authored records.
[Reader selection](assembly/readerSelection.ts) chooses Preview revisions. The [SQLite writer](writers/sqlite.ts)
writes the selected graph to a temporary file. Its build ID identifies the selected graph independently of the app.
The app adds its own tables in one transaction. `app_biography` holds optional profiles and Siyar entries,
`app_ayah` holds study data and `app_citation` holds each direction of a citation display.
A heading can cite a child’s account when it supplies the longer lineage.

A fresh process reopens the candidate read-only, checks the graph schema and rows, runs the startup readers
and compares their results with the prepared data. Only then does the builder replace `.cache/graph/phone/namaq.db`.
Ship the matching readers and database together. Roll back both together.

To repeat selection and writing from a current [research package](README.md), use
`npm run graph:phone`. The ordinary build needs no research package. The
[review list](../../docs/plans/graph-migration/review.md) tracks editorial decisions.
The owner decides publication before a production build.

## Reader checks

- `graph:test` includes the isolated SQLite fixtures and checks the saved story readings against the catalog. Use `graph:test-readers` for a focused local run.
- `phone:db` checks people, history and books before replacement.
- `graph:test-phone` opens it with the Expo web readers for search, navigation and quiz tests.
- `npm run test:app` uses the same database for tests that import content.
  When moving a content module, update the roots in [testScope.mjs](../ci/testScope.mjs)
  and compare the Vitest project assigned to each test.

[phone-contents.json](../../data/phone-contents.json) records each table's row count, the number of
entries in each quiz pool and the keys of the biographies, battles and stories. When a change to the database is intended, rebuild it, run
`npm run test:app -- data/phoneContents.test.ts -u` and check every added or removed line in the diff.
If a key is removed or a count goes down, say why in the pull request.

Restart Metro after rebuilding the database. Use `npm run phone -- start` to walk the app.
