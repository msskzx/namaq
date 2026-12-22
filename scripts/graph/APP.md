# Check the phone against a graph build

Run these commands by hand in the migration worktree. Use the full commit ID of the main revision whose data matches the worktree.

```sh
npm run graph:build
npm run graph:coverage -- "$(git rev-parse origin/main)"
npm run graph:app
```

Open `.cache/graph/evaluation/coverage.html` to review which entities and relationships match the current readers. An identity match alone says nothing about a person's role in an event.

The last command reads the verified JSON package and projects the assertions already in the app's work units. It checks each revision against the source and requires a corresponding graph fact or edge. The units still supply order, passages and identifications. Catalog inputs still supply editorial content and links. The command keeps unresolved and legacy records in their original state and excludes additional research claims. Inspect `.cache/graph/app/report.json` for both lists.

The command compares eight generated files and the SQLite table lock with the checkout before installing any output. A difference stops the build for review. A match installs the files and the existing phone database. Restart Metro to pick them up. The phone needs no graph service.

Run `npm run phone:db` to rebuild the database from the ordinary model. The tracked reader files already match the checkout.
