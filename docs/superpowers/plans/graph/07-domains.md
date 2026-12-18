# 7 • Add domains without duplicating identities

Add one adapter and fixture per change in `src/lib/knowledge/domains/<name>.ts` and `<name>.test.ts`. Each consumes the same validated snapshot, existing parser output and applicable glossary definitions. Reuse the registry of IDs. A book can contribute to several domains. A document genre selects likely extractors, never an exclusive parser.

## 7.1 Extend the existing combined plan

- [ ] History • Use history.ts with catalog/loadCatalog and event links. Reconcile battle attendance against model assertions under combined step 5. Record exact counts on the selected commit. Require sourced locations. Separate physical attendance, absence and shares per ADR 0013. Test بدر as well vs battle. Keep places outside the agent/event union until an extension is accepted.
- [ ] Shared views • Implement step 6 in model/database.ts or its extracted SQL module. Compare reverse ties, rosters, links and pair sets with prior outputs. Test an asymmetric cousin term. Require identical tie sets and reviewed source diffs. Writers consume these results without recomputing meaning.
- [ ] Quran • Use quran.ts with scripts/quran/buildMushaf.ts and registered reading builders for step 7. Key an ayah by surah:ayah and retain witness and reading variants separately. Check ranges and exact text. A partial Tafsir quotation cannot replace canonical text. Text similarity is a computed view. ADR 0030 is proposed, so disable unsupported thematic grouping until resolved.

## 7.2 Extend cross-book paths

- [ ] Hadith • Use hadith.ts with model reports and scripts/hadith/buildSahihayn.ts where available. Preserve unit numbering, narrator order, branching, gaps, tahwil, transmission mode, scenes, speaker and notes. A gap never becomes a direct hearing relation. Test a branched chain, anonymous attribution and quoted conversation. A narrator with an established identity shares the People ID.
- [ ] Tafsir and commentary • Use tafsir.ts with buildTafsirSadi.ts, SharhLink and current ayah predicates. Respect the actual predicate subject and object types on the selected branch. Distinguish quoted speaker from commentator and editor. Test a partial quotation matching two ayat and a commentary referring to two reports. Keep ambiguous candidates unresolved.
- [ ] Lexicon • Use lexicon.ts with registered Maqayis and Mukhtar builders. Preserve the book’s own entry and root evidence. A normalized word match assists lookup and cannot establish an unsupported root or meaning. Test homographs and different readings.
- [ ] For each family re-run its existing builder, `npm test -- src/lib/knowledge/domains scripts/graph` and the three readbacks. Record new dependency hashes and exclusions. Keep off-manifest builders isolated until registered. Unregister only the affected adapter on rollback.

**Exit** • Demonstrate a sourced ayah → interpretation → identified speaker → biography → report path with citations at each step. If the corpus lacks a link, show where the path stops and file an extraction gap. Use synthetic cases only for engineering tests. A real path is required before claiming live coverage.

## 7.3 Pin domain exceptions before enabling exports

- [ ] ADR 0026 • A specific COMPANION_OF relation differs from is-sahabi status. Test that ABOUT_AYAH, REVEALED_ABOUT and EXPLAINS_AYAH keep separate meanings. One never supplies another.
- [ ] ADR 0027 • Reuse src/lib/model/dateReader.ts for parsed date predicates. Preserve decadeFrom and its evidence. Reject a mismatched number or missing reader.
- [ ] ADR 0028 • Preserve CatalogOrdering with its cited claims as a typed record. Store BEFORE once, read AFTER in reverse, never compute an offset from prose. Show approximate placement with both premises and their citations, keep cross-source disputes unplaced and test same-year constraints. Report any mapping without a supported graph basis. No invented date or duplicate edge.
