# Evidence recovery

This page records the earlier experiment. Use the [current build and review commands](README.md) for the full graph.

For the current control and tool versions see the [reader comparison](reader-comparison.md). The original [integrated baseline](integration.md) at 7608578f used Node 24.22.3. The research commands leave the authored units, catalog and publication settings alone.

~~~sh
npm run graph:integrate
npm run graph:recover
root=.cache/graph/research/recovered
id=$(node -p "require('./$root/current.json').reviewHash")
npm run graph:recover -- --replay "$root/$id/decisions.json"
npm run graph:neo4j-test -- --recovered
~~~

The last command uses disposable Docker. The decision file contains all source row locators, citation checks, proposed additions and the audit of numbered routes. Replay recomputes the decisions from current inputs and requires exact equality. Never edit a decision file to grant approval. The original review.json retains the source claims, roster qualifiers and held records. The control hashes pin it and the package manifest, including the source and glossary hashes.

Under the decision hash, history and isnad each have a current file naming a build directory. That directory holds manifest.json and the JSON, SQLite and Neo4j outputs. For SQLite, join relation.id to citation.edge and citation.ref to evidence.id. The evidence record contains the statement quotes, attribution and identification bases. In JSON and the Neo4j folder follow the assertion IDs into evidence.json or evidence.csv. Import each build in a separate database.

## Historical results

The control has 31,732 entities, 5,627 relationships, 2,485 properties and 3,981 assertion records. The research export adds two people and three proposed relationships. Four source rows contribute because the roster and batch both record Aqil. All three statements come from al-Dhahabi's Siyar, Risalah edition, in the main text.

| Subject | Predicate | Object | Volume, printed page and paragraph |
| --- | --- | --- | --- |
| الربيع بن عمرو | CHILD_OF | عمرو بن أبي زهير | 4/318-p1 |
| عمرو بن عمير | CHILD_OF | عمير بن سلمة | 5/43-p4 |
| عقيل بن أبي طالب | PARTICIPATED_IN | بدر | 4/218-p4 |

The Badr passage describes Aqil as a polytheist brought unwillingly, taken captive and ransomed by his uncle. The edge records presence. The quote retains the circumstances. Neither loyalty nor voluntary service follows from this edge.

The 548 relationship claims and 253 roster entries yield 564 distinct mapped triples. Ten rows lack a safe direction or mapping. There are 593 distinct source, paragraph and excerpt combinations across the linked records. These counts include unresolved material. The comparison checks quoted text, anchored paragraphs, endpoint mappings and corresponding statement spans. A structural match alone never authorizes a new claim.

| Decision | Batch rows | Roster rows |
| --- | ---: | ---: |
| New evidence | 3 | 1 |
| Same statement, check qualifications | 41 | 14 |
| Compare testimony | 211 | 92 |
| Unsupported model predicate | 116 | 0 |
| Verify source text | 78 | 19 |
| Needs modeled statement | 46 | 39 |
| Resolve identity | 31 | 26 |
| Interpret context or direction | 12 | 0 |
| Disputed | 10 | 1 |
| No aligned source claim | 0 | 61 |

These are automated checks plus selective readings. The remaining rows need further work before a claim of full parity. For instance, the preceding paragraphs on 4/166 introduce Abu Hashim before the pronoun in the sibling claim. That passage cannot safely establish the proposed Abu Hudhayfah link. The importer recognizes the Risalah manifest's distinction between a Shamela part and a bound volume.

## Narration

The audit checks 14,777 usable routes. Of the 21,130 adjacent pairs on 5,383 structured Bukhari routes, 18,192 have aligned names and a recognized source formula. Another 2,882 require mode review, including compound forms, and 56 need boundary checks. Positions are zero-based UTF-16 offsets in the route text with exclusive ends. The canonical report witness carries the pages, route text and source hash.

No authored report currently carries a modeled chain and no narrator reviews are registered. The separate research view therefore contains zero edges. Synthetic tests exercise repeated transmissions, disputed alternatives, missing reviews, incorrect text and gaps. Real positive examples remain unverified. Phase 7 of the [data model](../data-model/plan.md) remains disabled.

The optional research input data/graph/route-identifications.json takes RouteInput records from scripts/graph/extraction/isnad.ts. The adapter checks registered Bukhari text, native basis spans and separate review revisions. A gap at index j blocks the edge from j−1 to j. Shared segments must be annotated consistently. The adapter cannot discover omitted annotations. It records the printed formula, so عن never implies direct hearing. An explicit biographical claim of transmission belongs in the separate reading ledger.

## Repeat reading of Siyar 114

The comparison used the Risalah edition, volume 6, page 500 line 5 through page 502, main text only. All three files matched the earlier experiment byte for byte. The control for the comparison was recovered history build ba289f28d7c72724eb2408f05ce84bde80c8182f52f9ca55783a517567bd678b. The extraction planner supplied 46 glossary work IDs. The excerpt closes no whole-unit job.

Two independent readers received the pages, glossary and instructions. Each sealed a full inventory before comparison. I checked all 203 quotations against their stated lines. These inventories include repeated mentions, holds, negative readings and secondary observations. The quantitative comparison covers only parentage, siblings, marriage and transmission.

| Comparison | Result |
| --- | --- |
| Shared family candidates | 34 occurrences of 28 distinct pairs with predicates. All appeared in the prior guided reading |
| Authored unit | 9 of the 28 have matching relationships |
| Recovered graph across all works | 17 of the 28 have matching relationships, including the 9 in the unit |
| Potential additional citations | 13 relationship and line combinations on which the matching graph statements lack that line |
| Shared transmission candidates | 8 occurrences, all in the prior open reading |
| New validated entities, edges or citations from this excerpt | 0 |

The comparison uses local names and conservative proposed mappings. Only marriage and sibling pairs can match in reverse. Eleven family candidates lack a confirmed comparison match. These include names that cannot be resolved reliably here. One reader alone suggested a parent for Ibn Umar and the other alone suggested one for Ibn Ishaq. Neither suggestion establishes a new identity. The attributed account of Buthayna on 502 line 7 conflicts with the preceding denial. Keep both statements together.

The earlier open reading recorded seven NARRATED_FROM pairs and one HEARD_FROM statement. The latter is Umar's explicit report on 500 line 13. Preserve that wording. The two links on 501 line 21 belong to a report described as mursal. The phrase حدثني أبي on 501 line 29 leaves the father's global identity unresolved. The anonymous report on 502 line 19 supplies no named pair.

Both readers flagged the existing proposed assertion a_ku_comp for review. On 500 line 9 the author says that Umm Kulthum saw the Prophet and narrated nothing from him. Under ADR 0026 the question is whether the words support accompaniment. They explicitly preclude using that sentence as positive transmission evidence. The baseline assertion remains unchanged.

The experiment took roughly a minute per reader in parallel. With zero validated new facts there is no time-per-new-fact figure. Review the additional citations and the companionship assertion before another book. No broad rereading is warranted by this sample.

The experiment archive includes both sealed readings, the earlier TSV inventories, the main-text pages, scope114.json, comparison.json and compare.py. Run the script from the repository root after graph:recover. Row numbers start at one. The script replays the curated alignment and checks the source lines and matching graph records. It cannot reproduce the independent language readings.

## December 19 replay after main changed

At 43e12939 the main tree contains the proposed al-Mahi title and one Uhud roster row for Abu Ubaydah with both citations. The old control at 7608578f had two such rows. The catalog paths moved to data/entities. On Node 24.16.0 the integrated review 16c85f3d and build 17f7ea02 replaced 4ce71db5 and 5b1e75c9. Package identities include Node and SQLite versions. Rebuilding and replaying the reviewed decisions reproduced history 4e518be3 with 3,985 assertions. The Siyar comparison still matched 17 of 28 family pairs. Zad still proposed 12 additional citations. These are controls for the discovery experiment.
