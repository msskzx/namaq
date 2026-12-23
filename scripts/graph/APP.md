# Build the phone on the migration branch

Use Node 22 and the pinned inputs. Run the following commands from the repository root.

```sh
npm run inputs:fetch
npm run phone:db
node --import tsx scripts/graph/evaluation/phonePeople.ts
node --import tsx scripts/graph/evaluation/phoneHistory.ts
npm run graph:test-phone
npm run phone -- start
```

The [phone build](phone.ts) selects Preview revisions. It reopens the SQLite file and checks it against the selection before installing it under `.cache/graph/phone`. Use `npm run graph:phone` to repeat that step with an existing research package. The [review list](../../docs/plans/graph-migration/review.md) tracks the differences from the previous phone. The owner decides publication before a production build.

The phone test suite loads the built database with the app's web readers and runs search, navigation
and quiz tests against it. Run `npm run phone:db` before `npm run test:app`. Tests that read phone content open the same file.
Restart Metro after rebuilding the database.
