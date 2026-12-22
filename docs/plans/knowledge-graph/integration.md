# Reusing the existing domain data

This page records the earlier experiment. Use the [current build and review commands](README.md) for the full graph.

Run `npm run graph:integrate` after the registered inputs and builders are current. The command keeps the original corpus, app and publication settings intact. The optional `npm run graph:neo4j-test -- --integrated` uses a disposable Docker database.

In `.cache/graph/research/integrated/current.json`, `reviewHash` names the directory with review.json. Its SHA-256 must equal that directory name. Inside it, `build` names the graph directory with manifest.json and three writer outputs. The graph manifest covers the writer files. The review file has its own identity because changes to review notes need not alter a graph.

## Verified source records

The December 19 research run kept the earlier 932 entities, 1,496 direct relationships, 2,485 properties and 3,981 modeled assertions. Both builds retain the same 18 unresolved and one legacy exclusion. The integrated snapshot contains 31,732 entities and 5,627 relationships. The added records use structured sources already checked by the existing builders.

| Entity | Total | Evidence |
| --- | ---: | --- |
| PERSON | 855 | Model mention, identification or standing referent |
| EVENT | 32 | Model event identification |
| AYAH | 6,236 | Mushaf page files and token positions |
| READING | 4,131 | Qiraat artifact, verse, variant, form, transmitted text and named rawis |
| COMMENTARY | 1,793 | Sadi passage and printed range |
| HADITH | 10,456 | Numbered Bukhari or Muslim report with edition, routes and printed pages |
| LEXICON_ENTRY | 8,229 | Printed heading and unique source locator. The key retains the prior LEXICON prefix |

All 4,131 added edges are HAS_READING. Each reading record retains the zero-based inclusive source token range in `at` and the range in the displayed verse in `locus`. The latter omits the quarter mark. The two ranges differ at 4:163, for example. Transmitter groups distinguish readings whose printed forms coincide. The export validates the parent verse against registered data and resolves the exact variant again. This research path does not admit HAS_READING to the assertion model.

In SQLite, follow citation.ref to evidence.id. In JSON and the Neo4j folder, canonical evidence is in witnesses.json. Assertion evidence is in evidence.json or evidence.csv. For example, this query opens the quotation and attribution for a reading.

~~~sql
SELECT r.source, r.target, json_extract(e.record, '$.witness.payload') AS reading
FROM relation r JOIN citation c ON c.edge = r.id
JOIN evidence e ON e.id = c.ref
WHERE r.kind = 'HAS_READING' AND r.source = '["AYAH","4:163"]';
~~~

## What still needs work

The historical files, event catalog and authored units have different evidence rules. The first glossary followed the assertion enum. That missed links stored in domain tables, batch fields and report routes. The [compatibility rules](compatibility.md) now guide the comparison. They cannot decide whether a cited passage proves a historical claim.

- In 105 batches, 325 of 548 relationship claims have matching endpoints and predicate or title references. Compare their citations and qualifications before accepting equivalence. Another 213 require a statement and identity check. Nine extended kinship claims need a direction check. One command appointment needs separate review. Dual-use claims retain both the field and the relationship.
- Battle attendance matches 121 of 253 roster rows. The earlier 120 of 252 comparison counted distinct triples. Compare statuses and quotations on matching rows. The 132 unmatched rows remain outside the graph. The review file also keeps the seven Badr reports, orderings, places, event reports, verse ranges and utterance roles. Two of 33 individual verse addresses in named revelation ranges have matching edges. A range match is not permission to split a report into individual claims.
- The model supplies 236 isnad spans. The separate numbered report builder supplies 14,777 usable routes, including 5,383 Bukhari routes with structured names and modes. The 21,130 adjacent name pairs are candidates within their individual routes. Resolve and review both identities and continuity before creating a separate isnad view. The printed wording alone cannot establish direct hearing. A zero-based route index and witness key lead to the original text and pages.
- Bukhari 5097 has a page locator but empty text. The 951 unheaded dictionary rows and four rows with ambiguous locators are also held. In `held`, the index is a report number for hadith and a zero-based source array position for dictionaries.
- Tribal affiliation, titles as separate nodes, location claims, utterance roles and other reviewed historical links still require domain support and explicit evidence. The graph does not infer a root from lookup aliases, a speaker from editorial credit or an explanation from commentary range overlap. No fresh language extraction ran.
