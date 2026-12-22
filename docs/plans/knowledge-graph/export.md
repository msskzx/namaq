# Read a research graph

Run these commands in a checkout with the locked dependencies. The integration check needs Docker and uses a pinned Neo4j Community image with networking disabled.

~~~sh
npm run graph:export -- --fixture=people --target=research --writer=all
npm run graph:neo4j-test
~~~

The first command validates the corpus and writes under `.cache/graph/research/people`. The current file holds the chosen build directory name. Each version contains manifest.json, writer headers, a JSON package, a standalone SQLite database and a Neo4j import bundle. A single writer may be selected with json, sqlite or neo4j. The integration command requires an active Neo4j package. It imports that package twice, checks counts, properties, direct relationships and evidence references, then stops the disposable container.

The pilot records two proposed assertions from a single entry. It grants no publication or review. No production endpoint is configured. Review the raw quotes before using any statement. The marriage passage occupies page 501. The evidence for the antecedent includes the heading on page 500.

With SQLite open content.sqlite read-only. Retrieve the original evidence through the citation table.

~~~sql
SELECT r.source, r.target, e.record
FROM relation r JOIN citation c ON c.edge = r.id
JOIN evidence e ON e.id = c.ref
WHERE r.kind = 'MARRIED'
ORDER BY r.id, c.ordinal
~~~

In Neo4j use a direct edge.

~~~cypher
MATCH (a:PERSON)-[r:MARRIED]->(b:PERSON)
RETURN a.id, r.id, b.id, r.evidence
~~~

The result contains a JSON array of citation keys in r.evidence. Resolve those keys with the matching evidence.csv and package reader. The CSV codec escapes percent, backslash and line endings before standard CSV quoting. The generated import restores them. Only entity and relationship records enter Neo4j. The evidence index stays beside the database export. Keep the matching build together.

## Reproduce the pilot

The last registered builder, `npm run graph:fixture`, records the two requested claims, selection counts and canonical hash in `data/graph/people.json`. The build manifest tracks its inputs. Export checks that receipt after model validation. The three generated formats stay in the local cache. Rebuilding on Node 24.22.3 with SQLite 3.54.1 and the pinned Neo4j 5.26.0 Community image reproduces the pilot environment. Other runtimes receive distinct package IDs. Compare the graphHash for records and artifacts for exact file bytes. An existing build with a changed artifact fails before the pointer moves.

For the three example projections run the export command with each of `--fixture=people`, `--fixture=books` and `--fixture=history`, keeping `--writer=all`. Then run `npm run graph:neo4j-test -- --all`. This starts a fresh disposable database per package. It compares every imported label, direction, ID, property and evidence reference in batches, then tests incompatible builds and mismatched edge types where edges exist. Negative probes deliberately report division by zero. An import check succeeds only after the script observes the expected rejection.

## Combined modeled corpus

Run `npm run graph:export -- --projection=corpus --target=research --writer=all`. The result is under .cache/graph/research/corpus. The CLI reports the omitted IDs and reasons. The registry runs the People, History and Quran handlers over each unit. A person shared between handlers keeps the same ID. The verse endpoints have a canonical witness, and the directed ABOUT_AYAH and REVEALED_ABOUT relationships keep their own attributed statements.

On this branch the combined export accounts for 4,000 assertions across 348 units. It includes 3,981 supported assertions and excludes 18 unresolved assertions and one legacy record. It has 932 entities, 2,485 property records and 1,496 relationships. The six Books example payloads are included alongside every referenced ayah. The 47 canonical witnesses include two dictionary payloads without graph nodes. This is a projection of the modeled assertions with illustrative book records. It does not cover every passage of every edition.

The registry also accepts a supplied selection policy in tests. Preview and Prod exclude research-only canonical witnesses and their dependent edges. No test publication or scholar decision is written to the corpus.

Run `npm run graph:neo4j-test -- --corpus` after the combined export to compare the complete imported graph after the first load and again after replay. On the selected branch both passes verified all 932 entities and 1,496 relationships. The database was local, isolated and disposable.
