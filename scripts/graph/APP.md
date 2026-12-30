# Build and check the phone database

Use Node 22 at the repository root. The graph checks before `graph:build -- --target=phone` run without a built phone database.

```sh
npm run graph:ingest
npm run graph:typecheck
npm run graph:lint
npm run graph:test
npm run graph:build -- --target=phone --offline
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
`npm run graph:export -- --target=phone --writer=sqlite --build=current`. The ordinary build needs no research package. The
[review list](../../docs/plans/graph-migration/review.md) tracks editorial decisions.
The owner decides publication before a production build.

## Verify a generation

Run `npm run graph:inspect -- --status` to see missing inputs, changed revisions and drift in the installed database. The report compares [the committed lock](../../data/graph.lock.json) with local files. A fresh checkout can reproduce the lock without a previous database.

```sh
npm run graph:build -- --target=phone --offline --frozen-lock
npm run graph:validate -- --only=phone
```

CI and Expo use the frozen command. A mismatch fails before replacement. For an intended change, build with `--update-lock` instead of `--frozen-lock`. Check the diff before committing it. An ordinary build leaves the lock alone. A scoped build such as `--domain=people` currently rebuilds all cross-domain links from saved readings and produces the complete database.

The lock tracks pinned inputs, witnesses, saved work, glossary revisions, decisions, build code, graph content, Preview selection and hashes of the schema and ordered rows. It records a technical check. Editorial approval still belongs to the named decision and its evidence. The independent phone snapshot below stays under separate review.

The builder stages a new database and lock together. If publication stops between renames, the next phone build uses the previous file in the publication directory to recover. Keep that directory until recovery finishes.

## Reader checks

- `graph:test` includes the isolated SQLite fixtures and checks the saved story readings against the catalog. Use `graph:test-readers` for a focused local run.
- `graph:build -- --target=phone` checks people, history and books before replacement.
- `graph:test-phone` opens it with the Expo web readers for search, navigation and quiz tests.
- `npm run test:app` uses the same database for tests that import content.
  When moving a content module, update the roots in [testScope.mjs](../ci/testScope.mjs)
  and compare the Vitest project assigned to each test.

[phone-contents.json](../../data/phone-contents.json) records each table's row count, the number of
entries in each quiz pool and the keys of the biographies, battles and stories. When a change to the database is intended, rebuild it, run
`npm run test:app -- data/phoneContents.test.ts -u` and check every added or removed line in the diff.
If a key is removed or a count goes down, say why in the pull request.

Restart Metro after rebuilding the database. Use `npm run phone -- start` to walk the app.

## Compare two clean generations

Run `bash scripts/graph/evaluation/regenerate.sh` from the repository root with Node 22.16 or later in the 22.x line and
dependencies installed by `npm ci` for the current commit. The check uses the committed
HEAD, including the evaluation scripts. It ignores local edits. It prints the revision
and a temporary directory containing both build logs and comparison files.

Each run extracts a separate Git archive. It reuses installed packages and copies any
cached source pins. Ingest verifies their checksums and downloads missing inputs.
Neither run starts with a database or an extracted graph. Both run the frozen build,
phone validation and phone tests. A lock mismatch fails the run without updating the lock.

The logs record database size, opening time and the elapsed time for the reader queries. Timings are diagnostic and do not affect equality.

The comparison checks the locked graph, selection and logical table contents. It also
compares the reconciliation report, excluded assertions and their evidence, pending vocabulary, reader holds, ordered biographies,
battle and place views, verse links and disagreement flags, two search queries and a fixed draw of sira questions.
A lock failure reports the mismatched keys. Differences between completed snapshots print a unified diff. The files under each run’s `.cache/graph/` are
`manifest.json`, `review.json` and `answers.json`. Keep them local. They include source text.
Remove the printed temporary directory after review. This check only compares the same
revision with itself. Changes to the glossary still need a comparison against prior answers.

## Compare glossary queries

By default the projected records must match exactly. Put the previous database first.

```sh
node --max-old-space-size=8192 --import tsx scripts/graph/evaluation/glossaryComparison.ts /path/to/previous/namaq.db .cache/graph/phone/namaq.db
```

For the migration from commit `48f090457`, use the database built at that commit.

```sh
node --max-old-space-size=8192 --import tsx scripts/graph/evaluation/glossaryComparison.ts --from=48f090457 /path/to/frozen/namaq.db .cache/graph/phone/namaq.db
```

This mode verifies the frozen digest before applying the [reviewed corrections](evaluation/reviewedGlossary.ts)
to the previous records in memory. It verifies the evidence hashes on both sides and compares the full result
with the candidate. A missing correction or any other difference fails the comparison.

The tool opens both files read-only. It uses the fact role column to recognize the new schema.
It translates the previous records independently, including report formats and reversed links.
It compares entity and relation IDs, roles, values, endpoints, qualifiers and evidence references
against the generated graph. The default mode trusts stored evidence hashes. Use the frozen builds above to
verify the source contents. Compare the two revisions’ answers and review files separately.

[Graph definitions](../../data/glossary/graph.json) specify the output kinds, fact roles and relation directions.
The generator writes [the shared glossary](../../shared/graphGlossary.ts). Source units retain their original vocabulary and citation keys.
Source readers convert facts and [relations](../../src/lib/knowledge/graphTerms.ts) as they build the graph.
Research packages and phone selection use the same [glossary checks](assembly/projection.ts).
The SQLite writer receives the selected graph directly.
The three recovered family relationships now live in verified Siyar units. The archived findings
are used for historical comparison only.
For example, a verse now points to either a person or an event through REVEALED_ABOUT.
The phone reads that direction for both subjects.

[Pending readings](../../data/graph/readings/sourced-readings.json) enter the research graph with their
source passages. [Publication selection](assembly/researchReadings.ts) checks their contents and removes
their contributions before selecting phone records, including on shared entities.
The comparison therefore excludes pending readings such as the competing names for «بكة».

### Which lookups to share

| Reader question | Decision | What the original record still supplies |
| --- | --- | --- |
| Which names identify this person or place? | Search full names and variants together. | The name role and evidence. A search match alone cannot resolve a disputed name. |
| What descriptions does this event or place have? | Use TYPE for browsing only. Keep the entity kind. | An expedition label and its principal action answer different questions even when both read «سرية». |
| When did this happen? | Group components by birth, death or event. | Each year, month and day has its own evidence. Joining unrelated components can invent a date. |
| How many people were on each side? | Keep the side on each reading and separate force, killed and captured counts. | At Badr two accounts give 313. Both references matter. The view retains the event as owner until a sourced army exists. |
| Who or what was a verse revealed about? | Start at the verse for both subject lookups. | Person links run toward the verse and event links run from it. Keep both original edge IDs, endpoints and qualifiers. Recitation alone establishes neither. |

Keep these queries in research while the readers use the existing glossary. The experiments
also preserve independent report judgments, verification, scoped groups, competing ties,
revelation opinions, place names, chronology and causation. Those distinctions require
evidence of their own. A shared lookup cannot supply missing evidence or make a reading publishable.
