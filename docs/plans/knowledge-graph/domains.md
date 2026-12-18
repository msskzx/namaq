# Domain checks on main 8edc1b13

## Quran

The model has 28 ABOUT_AYAH and 26 REVEALED_ABOUT assertions. Each references a verified surah and ayah. The Mushaf index reads 6,236 addresses from the 604 registered pages and retains separate readings at 1,550 addresses. A verse text here follows the registered page tokens, with display breaks and quarter marks omitted. The source digest and both token addresses remain available. No thematic grouping is enabled.

## History

Run `node --import tsx scripts/graph/historyAudit.ts` for the exact differences. Keys include the attendance predicate. The comparison counts distinct triples within catalog battles. It does not infer presence from a share, turn absence into presence or settle opposing claims.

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

Run `npm run graph:export -- --fixture=history --target=research --writer=all` to reproduce the model projection. Across all events it retains 306 participation and 24 absence assertions under ADR 0013, with 207 distinct endpoints. Seven unresolved records are listed by the audit. The JSON, SQLite and Neo4j package readers agree. Live Neo4j import testing covers the People fixture. The app still uses its current builders. To roll back, stop selecting the history fixture. No source or app data depends on it.

## SQL comparison

The SQL views take the selected evidence IDs and endpoints, join them to model assertions, and keep opposite directions under one assertion key. The research roster and People comparison reports were byte-identical before and after the switch. All 908 displayed ties are present, with 32 extra research pairs. The existing quiz pair builder reproduced its file. The SQL pairs are direct relationships only. They do not replace quiz eligibility rules. The production links and roster builders stay selected pending review of the catalog-only sources. Revert the views commit to restore both audit paths.
