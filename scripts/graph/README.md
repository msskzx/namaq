# Research graph

Run these tools manually from the repository root with Node 22 and the repository dependencies installed. The [phone build](APP.md) runs with `npm run graph:build -- --target=phone --offline`. It validates the graph in memory and writes SQLite. The research export below checks all three writers separately. The graph builds from source units, saved readings and decisions. The comparison and some tests also need the app catalogs, entity records and the archived claims in `data/graph/decisions/history/`.

## Choose an operation

Run `npm run graph:<operation> -- --help` for the accepted options.

| Operation | When to use it |
| --- | --- |
| `glossary` | Inspect definitions, compare `--diff --base=origin/main`, or explicitly regenerate types with `--generate`. |
| `ingest` | Prepare the cache, fetch one pinned source with `--source=ID`, verify a stored work, or capture pages with `--shamela`. Only `--pin ID` changes a pin, and the copy of a file kept in [data/inputs](../../data/inputs/README.md). |
| `extract` | Plan readings by source, unit, domain or predicate. Use `--discover` to find candidates and `--people` to replay a scan. |
| `validate` | Check the model, catalog, SQLite integrity and glossary. Use `--only=phone` for the local generation. |
| `review` | Read the vocabulary queue or the revision of a pending editorial log with `--type=...`. Use `--cards` to prepare a packet and `--proposals DIR` to import proposals. |
| `approve` | Apply a reviewed revision with `--type`, `--by` and `--revision`. Vocabulary also requires the approvals file and baseline commit. |
| `build` | Assemble saved readings for research or the [phone](APP.md). Use `--artifact=manifest` to regenerate the declared data files, or name one [builder](../build/artifacts.ts). |
| `export` | Reopen a verified research package and write the selected formats under `.cache/graph/exports`. The phone target uses SQLite. |
| `coverage` | Compare the verified phone database and the catalog against a research build with `--base=SHA --build=ID`. Use `--model UNIT` for sentence coverage or `--readings --ledger=FILE` for checked reading intervals. Use `--lists` to [compare a reading with the free lists](../../docs/data-pass/README.md). |
| `inspect` | Check generation status or run a named report, for example `--report=story SLUG`. |

To regenerate ayah quizzes from the pinned corpus, run `npm run graph:build -- --artifact=quran:ayah-quizzes` after ingestion. Add `--candidates` to write the review list to `.cache/ayah-quiz-candidates.json`. This builder works without an installed phone database.

## Compare coverage

Run `npm run graph:inspect -- --status` to check the phone database against the lock. The dashboard uses its biographies and battle rosters. It reads story links, battle assertions and places from the catalog and source units. Each link keeps the references from all its sources.

```sh
npm run graph:coverage -- --base="$(git rev-parse HEAD)" --build="$(cat .cache/graph/research/pages/current)"
```

`--base` checks only the catalog, entities, history decisions and works against the given commit. The phone selection always comes from the **current local lock**. Coverage stops if those source inputs differ or the current phone database fails verification. The dashboard lists the commit and phone selection separately. It excludes pending research readings before comparing the selected build. Open `.cache/graph/evaluation/coverage.html` to compare the baseline against the selected research build.

## Approve an event or place type

Run `npm run graph:build` first to create the research package. The phone build has a separate output. Then run `npm run graph:review -- --type=vocabulary` and check the cited passages. Copy the revision into the approvals file. For a new type, include its Arabic label.

```json
{"revision":"<revision>","approve":[{"predicate":"TYPE","role":"action","value":"ILLNESS","label":"مرض"}]}
```

Run `npm run graph:approve -- --type=vocabulary --by=NAME --revision=REVISION --file=FILE --base=SHA`.
Use the full commit SHA that matches the source data and glossary. The command checks the batch before updating [the entity definition](../../data/glossary/).
It rebuilds the research graph and checks each approved use against its evidence. If generation, the build or the comparison fails, it restores the glossary, generated files and previous research build pointer.
Types listed under `pendingTypes` have labels but await approval for extraction. Omit the label for those types to keep the existing wording.

The [glossary](../../data/glossary/) defines each relation's `source` and `target`. The research graph and phone database use those names for entity IDs. A report ID starts with `REPORT`. Its `TYPE` fact distinguishes a hadith from a commentary or a saying. A dictionary entry ID starts with `LEXICON_ENTRY`.

## Relationship identity

[Graph assembly](assembly/relations.ts) groups verified accounts by predicate, source ID and target ID.
The JSON encoding of that triple is the relationship ID. Adding a citation leaves the ID unchanged.
An account keeps its original subject, object, wording, review and attribution. Each qualifier points to the accounts that supply it.

The glossary marks a symmetric predicate by naming itself as its inverse. Assembly sorts only those endpoints.
For example, a marriage reported from either spouse’s perspective has one edge. A child points to a parent through
`CHILD_OF`. The phone uses the incoming index to find the parent’s children. Both directions read the same citations.

The phone selects each reference independently and keeps the qualifiers supported by the selected references.
A link disappears when it has no eligible evidence or a required endpoint is unavailable.
Two accounts of participation and one of absence give one `PARTICIPATED_IN` edge with two references and
one `ABSENT_FROM` edge with one. The roster flags the conflict. Citation counts never settle it.

## Replay a build

```sh
npm run graph:ingest
npm run graph:lint
npm run graph:typecheck
npm run graph:test
npm run graph:build
id=$(cat .cache/graph/research/pages/current)
npm run graph:export -- --build="$id" --target=research --writer=all
```

The build reads the source units and [saved decisions](../../data/graph/README.md), resolves identities, adds claims and their evidence, then validates the graph before writing it. Inspect the package under `.cache/graph/research/pages/`. Checking JSON, SQLite and Neo4j files does not exercise a running Neo4j server. Run `npm run graph:neo4j-test -- --pages` with Docker to import the full package twice in a disposable container.

For the small people fixture, run `npm run graph:build -- --mode=fixture` then `npm run graph:export -- --fixture=people --target=research --writer=all`. Regenerate a stale fixture receipt with the first command. For a source mismatch, check the edition and input hashes, fetch missing inputs and reread changed passages before updating decisions. Keep all generated files local.

## Plan a reading

```sh
npm run graph:extract -- --source=siyar-alam-al-nubala --domain=people --predicate=CHILD_OF --plan
```

Use a work slug or witness slug for the source. Add `--unit=<id>` for one unit and `--ledger=<file>` for a saved reading log. The planner checks the evidence and page intervals before reusing a completed reading. By default it reads `data/graph/readings/ledger.json` if present. With no recorded intervals it reports pending work. To import completed readings, use the same scope with `--ledger=FILE --save` instead of `--plan`. This verifies each run and replaces only the matching unit and predicate. The phone build refuses stale saved runs. The report includes coverage outside the requested scope. Omit `--plan` to include the reading guides. The [shared extraction skill](../../agents/extraction/SKILL.md) runs the readers in Codex and Claude Code.

## Battle evidence

The history adapter reads participation, absence, death, injury and capture from the same work units as the phone. Each relationship cites all its supporting accounts. The `said` qualifier preserves the book’s words for an outcome or reason for absence. The `with` qualifier preserves the wording for a side or companion. The evidence retains the mention and any identification. A battle’s casualty count alone identifies nobody.

For example, the Siyar reports that Aqil went to Badr under coercion and was captured (4/218). The research graph preserves his participation with the opposing side and his capture. The [roster reader](assembly/graphRoster.ts) applies the [phone’s roster rules](../../src/lib/model/battleViews.ts) to source-unit assertions and existing witnessed attendance and absence links. It excludes him from the Muslim roster. The graph reader uses only the links and evidence in the snapshot. A person mentioned in a story does not qualify for the roster on that basis alone.

The dashboard counts a person, predicate and event once across sources. A martyr listing contributes a death. It takes separate evidence to count a participation assertion. The same death can put someone on the phone roster without generating a second relationship.

When a work unit replaces a saved reading, compare the person, event, wording, attribution and passage. Remove the repeated selection. Keep distinct testimony and recheck unrelated readings in that unit before updating their context hashes.

## Review new readings

Use `npm run graph:extract -- --discover` to find candidates and `npm run graph:extract` to prepare reading material. Replay uses the saved selections. Distinguish a fresh reading from a reused extraction in the review notes.

Use [namaq-extract](../../agents/extraction/SKILL.md) for two independent readings and a third check against the page. A scoped extraction returns the guide and source page locations. The ledger keeps the three run IDs, final evidence and revision, or a pending question with its exact quote. The CLI checks these records offline. The coordinator must supply real run IDs and keep the two initial readings independent.

When a report is challenged, mark an assertion `CHECKED` only after verifying
that each surviving support route states the claim and its qualifications.
The graph checks that the route covers the subject, any other endpoints and
the cited values. A passage can name a person and a place without saying the
person lived there. The older whole-unit export withholds partially challenged
claims because it cannot separate the routes.
