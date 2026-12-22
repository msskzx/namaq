# What to reuse from the old extraction workflow

December 20, 2026. Reuse the existing agent reading instructions and the selections those readers already made. Start with seven missing story links for which both endpoints already exist. Defer a separate decision model. The first experiment should check whether the graph can carry the old story selections faithfully. A second experiment should measure what the reader discovers without those answers.

## Where the decisions happened

I compared main at `e2aa8356` with research at `ff2f983d`. The source accounts, catalog, identities, work units, history scripts, model checks and [reading checklist](../../extraction-checklist.md) used below match main. The [earlier reader comparison](reader-comparison.md) froze `400de2fe`. Since then main changed four Siyar claims from proposed to disputed and changed how it builds phone links and rosters. Keep those scores historical.

* **Acquisition.** [history:extract](../../../scripts/history/extractShamelaEntry.ts) fetches and slices Shamela pages and registers an account. The [pipeline guide](../../data-pipelines.md#extraction) leaves claims, citations, confidence and review status to the author. The [Sahih text decisions](../../../scripts/hadith/decisions.ts) address differences between texts and editions.
* **Interpretation.** The agent reads the entry, surrounding context and commentary under [ADR 0024](../../adr/0024-read-the-text-and-stop-where-it-is-unclear.md). Git records Claude authoring Siyar entries in `cd4918b0` and second-agent corrections in `107aedbd` and `2e2b47f5`. [Batch 7](../../../data/works/siyar-alam-al-nubala/batch-07.md) and [batch 19](../../../data/works/siyar-alam-al-nubala/batch-19.md) describe conversion helpers outside the repository. I found no tracked general LLM extraction runner or complete original prompt in the main history and model tooling. We can reuse the instructions and examples. Exact replay of the original sessions is unverified. The second reader corrected who said Mu’adh’s praise in batch 7 and flagged disputed ties in batch 19. Keep that second reading.
* **Recording.** Legacy batches store account selections and citations. Model units store statements, reports, mentions, identifications and assertions. Stories store reports, moments, speakers and verse selections. These collections overlap. Adding their record counts would double count some facts.
* **Checking.** [model:check](../../../src/lib/model/check.ts) checks references, selectors, dates and types. [The build database](../../../src/lib/model/database.ts) checks integrity and derives views. A valid quote can still have the wrong speaker or predicate. [Revision tracking](../../../src/lib/model/review.ts) identifies changes that affect a review.

## What the graph already carries

The integrated research build `755421e6` contains 3,982 of 4,001 authored assertion IDs. All 3,895 proposed and 87 disputed records that resolved are present. [Corpus selection](../../../scripts/graph/assembly/corpus.ts) skipped 18 unresolved records and one legacy record. An unresolved example is `a_qd_wife` in [Qudamah’s unit](../../../data/works/siyar-alam-al-nubala/units/siyar-v4-10-qudamah-ibn-mazun.json). Presence in research does not imply approval or prove every relationship is navigable.

| Authored work | Units | Assertions | Resolved IDs in integrated graph |
| --- | ---: | ---: | ---: |
| Siyar | 346 | 3,977 | 3,958 |
| Tirmidhi | 1 | 10 | 10 |
| Zad al-Ma'ad | 1 | 14 | 14 |

Separately, 105 legacy batches contain 1,276 claims, including 548 relationship rows. Of 105 accounts, 84 list at least one `notInSource` item. The other 21 could be complete or unchecked. [Batch validation](../../../src/lib/history/batchSchema.ts) checks the seven allowed labels. A tick on the [companion list](../../companion-extraction-checklist.md) records an existing batch. Neither certifies a whole reading for every predicate.

### The largest immediate opportunity

The catalog holds 225 events and 375 report records, including 17 Siyar reports outside the Sahih check. Across 191 events, the remaining 358 distinct event and Sahih report pairs contain 1,088 moments. I checked each report against the local edition and each pair against the integrated graph.

| Book | Pairs | Moments | Reports with multiple routes | Pairs with one matching route | Existing TOLD_IN pairs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bukhari | 307 | 903 | 0 | 307 | 6 |
| Muslim | 51 | 185 | 25 | 51 | 0 |

All 358 report nodes exist. **352 existing catalog pairs are missing from the graph.** [The adapter](../../../scripts/graph/extraction/eventLinks.ts) accepts one pinned Bukhari selection file. Its 20 reports include 14 pairs outside the catalog. The [catalog reader](../../../src/lib/catalog/sahihText.ts) slices text joined across routes. For each report I found exactly one route in which every nonempty moment occurred once, in order, without overlap. This establishes recoverable locations. A reader still needs to confirm that the passages describe the event. Preserve route offsets and separate selections when there are gaps.

Only **7 of 191 event IDs** already have a graph node. Seven missing pairs have both endpoints. The remaining 345 depend on 184 missing event IDs. Check identity against existing events before proposing a new node with evidence. A matching passage does not settle how narrowly to name an event.

| First reuse trial | Reports | Decision the reader must check |
| --- | --- | --- |
| [Jubayr hears al-Tur](../../../data/entities/events/jubair-hears-al-tur.ts) | Bukhari 765, 3050, 4023, 4854 | Keep details with their own witnesses. The recitation, the captives, the first stirring of faith and the cited verses have different support. Do not infer a conversion date. |
| [First pledge of Aqaba](../../../data/entities/events/first-pledge-of-aqaba.ts) | Bukhari 3893 | The account mentions a pledge. Check the catalog’s Siyar cross-reference for identifying which pledge before accepting the event link. |
| [Kaab ibn al-Ashraf](../../../data/entities/events/killing-of-kaab-ibn-al-ashraf.ts) | Bukhari 4037 and Muslim 1801 | Verify each edition separately. This tests a second book for the same event. |

The same moments name 549 distinct event and person pairs and explicitly assign speakers to 91 distinct pairs. Ninety speaker pairs also occur among the 549. [Catalog validation](../../../src/lib/catalog/validateCatalog.ts) allows a mention to support a story listing. [INVOLVED_IN](../../../data/glossary/history/relations.json) needs a stated role. A speaker, narrator, person mentioned in passing and participant can be different people. The catalog also has 25 revelation and 18 recitation ranges. Twelve of the 43 span multiple verses. The current event adapter handles single verses only.

### Why the old reader should still read whole units

The [scanner](../../../scripts/graph/discovery/discover.ts) matched a positive prompt for the correct predicate in at least one supporting statement quotation for **1,500 of 3,982** resolved assertions (37.7%). Six of those also had exclusion cues. Count each assertion once. A cue can refer to someone else. A short selection can omit context elsewhere on the page. This measures wording overlap, not extraction accuracy or full-page recall.

| Predicate | Positive hits | Resolved assertions |
| --- | ---: | ---: |
| name.kunya | 298 | 310 |
| CHILD_OF | 216 | 722 |
| MARRIED | 82 | 138 |
| PARTICIPATED_IN | 169 | 306 |
| ABSENT_FROM | 6 | 24 |
| SIBLING_OF | 2 | 116 |
| virtue | 8 | 574 |
| ABOUT_AYAH | 0 | 28 |

For instance, a full lineage often uses «بن» while the [parent prompt](../../../data/glossary/people/vocabulary.json) lists «ابن» and «بنت». A virtue often appears as the speaker’s actual praise. A glossary hit can prioritize a page. Requiring one would lose known evidence.

### A check against complete pages

The [checklist](../../extraction-checklist.md#the-reading-order-walkthrough) allows a clean keyword search to establish `notInSource`, then asks for a full reading in its absence section. **Retire the keyword shortcut for the trial.** A search miss remains unchecked. Even the example words for marriage miss [Dubaah 5/274](../../../data/history/sources/siyar-alam-al-nubala-risalah/v5/274.md), which uses «وكانت تحت المقداد». The glossary catches this phrase. The sibling examples miss «أخيه» in [Utbah 4/500](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/500.md) and [Hujr 6/463](../../../data/history/sources/siyar-alam-al-nubala-risalah/v6/463.md).

I ran [coverageOf](../../../src/lib/model/coverage.ts) on numbered Siyar units and kept 341 with bounded entries and no spans outside them. For each of 3,757 resolved assertions in those entries I looked for its positive glossary cue anywhere on the entry’s listed pages, including available notes. **1,187 had no hit** even with neighboring entries on shared pages included. Only 56 of 545 virtues and 12 of 116 sibling assertions had a hit. These counts concern the cue list, not the readers’ success rate. The old coverage tool classifies a sentence as covered at half its length in spans. Its sentence totals cannot certify semantic completeness.

## Decision rule inventory

| Decision and predicates | Old evidence and control | Disposition for glossary discovery |
| --- | --- | --- |
| Entry boundaries, source and voice | [Printed pages](../../adr/0018-a-page-belongs-to-the-edition.md), [R0059](../../records/R0059-a-later-author-can-be-in-the-main-text.md) | Reuse edition and page selectors. Check author and editor separately even in main text. A heading needs citable support. |
| Identity, name.full, name.variant, name.kunya, name.laqab, sex | [Person records](../../person-identity.md), [ADR 0022](../../adr/0022-a-shown-value-rests-on-an-attributed-statement.md) | Reuse mentions, standing referents and identification bases. Hold ambiguous identities. Keep anonymous speech attributed as such. |
| CHILD_OF, MARRIED, SIBLING_OF, PATERNAL_COUSIN | [Reading order](../../extraction-checklist.md#the-reading-order-walkthrough), [kin terms](../../../src/lib/model/kin.ts) | Read the whole lineage, identify each parent independently, preserve side and degree. A form of address or marriage proposal alone proves no tie. Derive reverse links once. |
| appearance, virtue | [ADR 0020](../../adr/0020-a-virtue-is-one-entry-with-one-speaker.md), [batch 19](../../../data/works/siyar-alam-al-nubala/batch-19.md) | Reuse one statement per speaker and distinction. Preserve the report frame. Check grading against the edition. Keep plain facts separate from praise. |
| born.*, died.*, islam.age | [Date reader](../../../src/lib/model/dateReader.ts), [Al-Zubayr example](../../../data/works/siyar-alam-al-nubala/summary.md) | Reuse number checks. Keep competing dates attributed and unreadable counts open. Burial alone cannot establish place of death. |
| title, office, is-sahabi, COMPANION_OF | [ADR 0025](../../adr/0025-title-status-and-office-are-separate-predicates.md), [ADR 0026](../../adr/0026-companionship-and-verses-about-a-person-are-predicates.md) | Separate title, office, generation and accompanying a named person. Retire the older batch shorthand that equates status with a relationship. Neither sight alone nor a shared chain proves companionship. |
| PARTICIPATED_IN, ABSENT_FROM, TOOK_PLACE_AT | [ADR 0013](../../adr/0013-separate-attendance-from-outcome.md), [battle model](../../battle-participation-model.md) | Reuse explicit presence and absence, preserve outcome separately. A share, command, missing name or location label alone is insufficient. Check a place against its own passage. |
| TOLD_IN, INVOLVED_IN, SPOKEN_BY, ABOUT_PERSON, SAID_DURING | [Story inputs](../../../src/lib/model/checkInputs.ts), [R0070](../../records/R0070-a-bare-qala-is-read-from-the-sharh.md) | Reuse exact moments and named turns. Resolve bare «قال» with context or commentary. Check role and occasion separately. Keep each report distinct. |
| NARRATED, NARRATED_FROM | [Chains](../../../src/lib/model/isnadGraph.ts), [route audit](../../../scripts/graph/extraction/routeReview.ts) | Keep printed boundaries, modes and branches. Require separate identity and continuity checks. Never promote narrator-only mentions into biographical relationships. |
| ABOUT_AYAH, REVEALED_ABOUT, REVEALED_ABOUT_EVENT, RECITED_IN | [Verse checks](../../../src/lib/knowledge/domains/quran.ts), [commentary](../../../src/lib/knowledge/domains/tafsir.ts) | Preserve speaker, full range and person versus event. Recitation and interpretation do not imply revelation. Keep EXPLAINS_AYAH reserved. |
| HAS_READING, HAS_ROOT, ENTRY_FOR_ROOT | [Quran](../../../src/lib/knowledge/domains/quran.ts), [lexicon](../../../src/lib/knowledge/domains/lexicon.ts) | Reuse the registered text and structured indexes. Retain edition, reading and root identifiers. Similar spelling alone cannot resolve a cross-book link. |
| PACT_BROTHER, MILK_SIBLING_OF, MAWLA_OF, CALLED_TO_ISLAM, AFFILIATED_WITH, KIN_OF | [Legacy mappings](compatibility.md), [people glossary](../../../data/glossary/people/vocabulary.json) | Use the mapping to ask a question. Preserve the exact kin term, direction, pact, affiliation or response. Hold meanings the existing assertion shape cannot express. |
| Disagreement, silence and review | [ADR 0024](../../adr/0024-read-the-text-and-stop-where-it-is-unclear.md), [R0014](../../records/R0014-completely-migrated-does-not-mean-every-sentence-is-modeled.md), [review rules](../../../AGENTS.md) | Keep competing statements with sources. Distinguish explicit absence, checked silence, unread material and unsupported schema. Never set review or publication flags as a side effect of extraction. |

## Where to resume

1. **Reuse existing selections first.** In research, start with the seven pairs above. Then address the 184 missing event IDs before expanding to all 358 catalog pairs. Compare all candidate spans with the source, including all 25 multi-route reports. Require event identity, book, report, route, offsets, exact text and edition hash. Record an explicit reason for each hold. Count reused links separately from new discoveries. Do not import all 549 mentions as roles.
2. **Reuse the old reader for new discovery.** Give two independent readers the complete same source unit, edition, adjacent context, checklist and identities. Withhold catalog answers, graph output and each other’s findings. Seal their readings, compare named parties, direction, source spans and disagreements, then adjudicate against the text. Use fresh units, including units without cue hits. Compare the checklist alone with the checklist plus glossary on matched material. Track missed supported claims, unsupported assertions, unresolved identities and reading time.
3. **Check the reading before applying it.** Follow the [Siyar workflow](../siyar-parsing.md) and [repository instructions](../../../AGENTS.md#historical-evidence-data). Reconstruct the entry word for word. Run `npm run model:coverage -- <unit>` and record sentence, covered, unmodeled and unresolved counts in the summary. Run `npm run model:check` and `npm run data:check`. After sealing, for a legacy batch run `npm run catalog:ledger -- --batch <dir>`, visit each old value and support it, leave it legacy or flag a contradiction. Run `npm run history:validate -- <dir>`. Keep review and publication separate.
4. **Keep one reading per unit and record outcomes per predicate.** [Planning](../../../scripts/graph/discovery/plan.ts) currently schedules 348 units against 28 active assertion predicates and 19 reading-only relations, or 16,356 combinations. The default run has no completed ledger entries. This says nothing about how many pages earlier agents read. [Coverage](../../../scripts/graph/discovery/coverage.ts) checks page intervals derived from existing spans and assertion IDs. It cannot prove the entry boundary or certify a report witness as an assertion. [The cycle](../../../scripts/graph/assembly/cycle.ts) accepts positive results already in the graph. [Research annotations](../../../scripts/graph/extraction/historyRecovery.ts) can add proposed assertions to cloned units. None of these automatically runs the old agent.
5. **Revisit a decision model only for repeated judgment errors.** Separate disagreements about meaning from missing text, missing adapters, span selection and identity resolution. If independent readers repeatedly disagree on the same distinction after seeing the evidence, try a narrow decision table for that distinction and retest on unseen material.

This audit examined the repository and local data. It did not regrade reports, certify historical truth, run a new blind trial, change the extraction schema or authorize publication.
