# Domain checks on main 8edc1b13

## Quran

The model has 28 ABOUT_AYAH and 26 REVEALED_ABOUT assertions. Each references a verified surah and ayah. The Mushaf index reads 6,236 addresses from the 604 registered pages and retains separate readings at 1,550 addresses. A verse text here follows the registered page tokens, with display breaks and quarter marks omitted. The source digest and both token addresses remain available. No thematic grouping is enabled.

## History

Run `node --import tsx scripts/graph/evaluation/historyAudit.ts` for the exact differences. Keys include the attendance predicate. The comparison counts distinct triples within catalog battles. It does not infer presence from a share, turn absence into presence or settle opposing claims.

| Scope | Count |
|---|---:|
| Catalog battles | 43 |
| Without a linked place with book text and page | 18 |
| Catalog roster | 252 |
| Model roster for those battles | 297 |
| In both | 120 |
| Catalog only | 132 |
| Model only | 177 |

The earlier 113 and 139 in the combined plan are historical. The catalog-only set requires source review. A linked place with a book locator remains a candidate. A location claim needs its own supporting passage before export. The place registry stays separate from agent and event identifications under ADR 0029.

Run `npm run graph:export -- --fixture=history --target=research --writer=all` to reproduce the model projection. Across all events it retains 306 participation and 24 absence assertions under ADR 0013, with 207 distinct endpoints. Seven unresolved records are listed by the audit. The JSON, SQLite and Neo4j package readers agree. Disposable Neo4j imports also verified People, History, Books and the combined corpus. The app still uses its current builders. To roll back, stop selecting the history fixture. No source or app data depends on it.

## SQL comparison

The SQL views take the selected evidence IDs and endpoints, join them to model assertions, and keep opposite directions under one assertion key. The research roster and People comparison reports were byte-identical before and after the switch. All 908 displayed ties are present, with 32 extra research pairs. The existing quiz pair builder reproduced its file. The SQL pairs are direct relationships only. They do not replace quiz eligibility rules. The production links and roster builders stay selected pending review of the catalog-only sources. Revert the views commit to restore both audit paths.

## Cross-book evidence gap

The registered Sadi passage on page 39 covers 1:1 through 1:7. The opening verse and 1:3 contain the same quoted word in the test. Passage membership is a navigation aid. Neither the editor credit nor an overlapping quotation establishes the speaker of a statement. There are no modeled SharhLink or EventLink records in the 348 units, and EXPLAINS_AYAH is reserved. The path stops at the commentary. It needs a sourced speaker span, an identification with its basis and a supported attributed statement before a biography or report can be joined. No speaker was supplied by inference.

The Sahih lookup uses each registered edition stamp, report number and ordered routes. The model has no branched chains, gaps or scenes in this checkout. Those cases use synthetic test data. The transmitted speaker on page 501 is from the real People fixture.

## Dictionaries

The Maqayis builder produces 5,414 rows. Of these, 656 have no entry heading. Two pairs have identical headings and page locators, تلب on volume 1 page 364 and جخدب on volume 1 page 513. All four rows stay addressable for research by their source text but lack individual graph IDs until better locators exist. This leaves 4,754 individually identifiable entries. Mukhtar supplies 3,475 named entries plus 295 unheaded rows. The lookup index can lead to another spelling. Only the printed heading is evidence for an entry.

## Offline book witnesses

Run `npm run graph:export -- --fixture=books --target=research --writer=all`. The six evidence records cover 1:4 and its readings, the Sadi passage, the first numbered Bukhari and Muslim reports and the two كتب entries. Their artifact fingerprints travel with the typed records, in witnesses.json for JSON and Neo4j and the evidence table for SQLite. The first four have active entity kinds. The glossary now defines LEXICON_ENTRY. This fixture still keeps both entries as indexed source payloads until the adapter can attest each entry. No relationships are asserted between these records. The source builders and the glossary stay independent of this optional research fixture.

## Ordering and dates

The five CatalogOrdering records remain cited source constraints under ADR 0028. The catalog validator found no disputed cycle on this checkout. Neither BEFORE nor AFTER is an active assertion predicate. Research chronology keeps one order with two read directions and shows bounds only with both premise citations. It does not mint a model edge or compute an offset. A parsed date also passes the existing predicate reader during projection. A year borrowing its decade needs both spans.
