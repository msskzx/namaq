# What the phone needs from the graph before migration

Proposal for release 1, during the [pipeline phase](../release-plan.md). Keep the phone on its current build while we prove that a clean graph build can answer its questions offline. Leave new features for release 2. The owner decides when to switch.

Review the [open discrepancies](graph-migration/review.md) before changing the phone.

## What coverage established

The dashboard for build `4c9fffda2c8d` against main `6ca2feff1` accounts for 1,895 entities, 87 titles and 2,604 links. Of those links, 1,966 match directly, 633 express equivalent roles and five have documented corrections. Three corrections identify different people at Badr. Two distinguish narration or incidental mention from participation.

The research package contains 33,216 entities, 7,164 relations and 88 qualifiers. The evidence records include 4,124 PROPOSED and 100 DISPUTED assertions. Publication decisions remain separate. The historical reader consumes existing relations and adds no historical assertions.

## First implementation on codex/graph-migration

The research package now has story, event, dictionary, Sahih, tafsir and Quran indexes. Format revision 10 requires rebuilding local research exports. Production still uses its existing database and assets.

Run these commands from the repository root with Node 22. Save any prior dashboard first. The coverage command replaces it.

```sh
node --import tsx scripts/graph/evaluation/readerInventory.ts
npm run graph:build
npm run graph:coverage -- "$(git rev-parse origin/main)" "$(cat .cache/graph/research/pages/current)"
node --import tsx scripts/graph/evaluation/eventReader.ts
node --import tsx scripts/graph/evaluation/biographies.ts
node --import tsx scripts/graph/evaluation/storySearch.ts
node --import tsx scripts/graph/evaluation/dictionaryComparison.ts
node --import tsx scripts/graph/evaluation/sahihComparison.ts
node --import tsx scripts/graph/evaluation/tafsirComparison.ts
node --import tsx scripts/graph/evaluation/quranComparison.ts
node --import tsx scripts/graph/evaluation/publicationAudit.ts
```

### Testing the People pilot

Use Node 22. With the pinned books installed, run `npm run graph:build` to refresh the research package when its inputs change. Then run `npm run graph:phone` from the repository root. Restart Metro after the build. Run `npm run phone -- start` and open «التراجم» then «كل التراجم». Search for «الزبير», open his entry, tap «حواري الأمة» and check the quotation. Follow «صلاته» to Hakim and back.

The [phone build](../../scripts/graph/phone.ts) selects Preview revisions and writes the People subset with the graph SQLite writer. The [biography formatter](../../scripts/graph/phoneBiographies.ts) attaches headings to entities and display text to the citations of selected facts and edges. The [reader](../../mobile/src/lib/graphPeople.ts) reads those rows in two queries and assembles the directory in memory at startup. The build compares that directory with the selected presentation before replacing `.cache/graph/phone/namaq.db`. The phone loads no generated people JSON. The website, Node tests and builders still use that file. Opening «ترجمته» reads the selected entry from the entity by ID. The builder extracts those words from the ingested Siyar pages with the same rules as the book reader. The downloadable edition, generated quiz pools, pair suggestions, feed lists, timelines and other families still have their own inputs.

Run `node --import tsx scripts/graph/evaluation/phonePeople.ts` to compare the installed content with the earlier results. The check compares every profile in reading order, the text used for search, lineage, relationship endpoints and every book entry. It reports ordering changes and replacement of legacy cousin evidence.

This pilot uses the authored event names, book formatting and attribution rules. It does not authorize a release or change the publication workflow. The Expo update job still builds the old asset. Switch the job and its inputs before merging a phone cutover.

### Reader inventory before the pilot

The [inventory](../../scripts/graph/evaluation/readerInventory.ts) lists 33 manifest builders and 667 outputs. It groups repeated paths such as Mushaf pages under the existing registry patterns. It found 93 importing files in mobile/src and shared across 60 of 76 file groups. It records literal imports, declared build dependencies and content tables. Dynamic downloads and indirect callers need separate checks. An empty import list never authorizes deletion.

| Path today | What to preserve or move |
| --- | --- |
| [Startup](../../mobile/src/lib/appData.ts) and [content tables](../../scripts/phone/content.ts) | Nine files supply tafsir, mutashabih, trees, branch verdicts, Ibn Rajab, stories, people, life and links. Replace each asset read with a graph query. Trees use three tables. |
| [Native database](../../mobile/src/lib/phoneDb.native.ts) | Startup checks the person count in the background. Replace that check when the schema changes. Opening this file today proves nothing about the data shown on screen. Keep verified asset installation and personal storage separate. |
| battles:app, battles:land, model:app-people, model:people-pairs, model:tarjama | Keep authored selections and sources. Derive links, maps, biographies, timelines and pair indexes from eligible graph facts. Include direct battle imports. |
| hadith:* and model:app-hadith | Preserve original routes, numbering, isnads, grades and scenes. Rebuild links after story and person selection. |
| quran:*, lexicon:* and scenes:umar | Keep specialist readers, editions, page order, word alignment and authored scenes. Replace generated inputs only after checking their consumers, including audio and the frozen website. |
| [Optional books](../../scripts/books/bookData.ts) | Keep downloadable files for readers in [books.ts](../../mobile/src/lib/books.ts). Test cold download and previously installed offline copies. Several dictionary and tafsir outputs reach the phone this way. |
| model:quiz-pools and phone:db | Generate pools and feed lists after selection. Replace the old database builder and lock together once startup and offline queries pass. |

### Story results

The three writers reopened their artifacts successfully. The [story comparison](../../scripts/graph/evaluation/storySearch.ts) found identical ordered matches for 717 distinct first-report moment titles, 194 story names, 40 chapters and four place labels. The [reader](../../scripts/graph/evaluation/storyReader.ts) found «فاطمة تأخذه عن ظهره» in Bukhari 3854 at offsets 347 to 434, with Fatimah and the Prophet linked. It scans story search text and fetches the selected witness by ID. Measure latency before adopting this approach on the phone.

The search alias «العقبة بمنى» now finds the first pledge. Siyar 1/240–241 supplies the displayed term «العقبة». The alias adds no place assertion.

[Story decisions](../../data/graph/decisions/story-order.json) preserve the existing order, tags, titles and stable IDs. Report hashes bind them to saved readings. Keep IDs when revising spans. These decisions came from a one-time comparison with the phone output. The active catalog still owns the shipping version. Reconcile changes before retiring it. Chapter and battle assignment still use storyChapters and storyWhen, and the headings still depend on generated Bukhari data. Move these rules and their inputs before deleting the old pipeline. The extra Muslim 2473 reading stays outside the selected reports pending review.

### Historical reader results

The [event index](../../scripts/graph/assembly/events.ts) retains years, references, disputes and source judgments. The [SQLite comparison](../../scripts/graph/evaluation/eventReader.ts) checks the dashboard build ID before comparing the phone with the reopened database.

| Check | Result |
| --- | --- |
| Story timeline | All 108 placed and 86 undated stories agree. The reader uses the existing editorial choices in storyWhen and checks the referenced event years or book headings. |
| Battle years | The initial comparison matched 29 of 30. Preview now reads 36 AH for Jamal from Siyar 3/252. The Banu al-Mustaliq question includes both dates with attribution. |
| Roster membership, sides, deaths and disputes | Of 339 phone entries across 43 battles, 335 match unchanged. Three follow the dashboard’s corrected identities and Khubayb’s attendance carries a dispute because the graph records both participation and absence. No unexplained roster differences remain. |

The comparison covers membership and status. It leaves display ordering, citation rendering, quiz eligibility and personal saved links for the phone migration. The eight Badr differences seen with work-unit assertions alone are accounted for by five existing witnessed links and three identity corrections. No separate Badr list is needed.

### Battle passages and biographies

The [battle selections](../../data/graph/decisions/battle-moments.json) store ordered titles, IDs, existing person links and offsets into hashed Siyar pages. The reader keeps the chain, account and attribution separate. All seven Badr moments matched the phone’s wording after whitespace normalization, ordering, people and starting URLs. The comparison resolved 437 distinct roster evidence references and checked each link in both directions. It does not assess historical accuracy.

The [biography comparison](../../scripts/graph/evaluation/biographies.ts) checked 341 profiles, 1,989 property references and 1,120 kinship or companion references. All but two references matched the original assertion IDs under the same person and predicate. The [review list](graph-migration/review.md) records the other citation paths. This check does not compare rendered labels, narratives, ranking or publication eligibility.

## Where each change belongs

On main `c80737fa9`, [startup](../../mobile/src/lib/appData.ts) reads nine JSON assets. Other modules import more JSON directly. The [native app](../../mobile/src/lib/phoneDb.native.ts) also opens the packaged SQLite file read-only and checks the people count. The [owner-approved plan, steps 8–10](data-pipeline/plan.md#combined-plan-owner-approved-2026-12-12) moves readers to one SQLite file by domain, starting with biographies. Remove each duplicate body table as its typed reader takes over. Retire phone JSON after the last reader moves. The frozen website keeps its exports.

Follow the [pipeline diagram](data-pipeline/diagram.md) and [graph writers](../../scripts/graph/writers/index.ts).

```text
L0–1   Original books, editions, page files and other pinned witnesses
  ↓
L2     Saved readings, identities, atomic facts and relations, evidence
       Authored selections, titles, ordering and decisions keyed by stable IDs
  ↓
L3–5   Shape → text fidelity → integrity and meaning → validated knowledge
  ↓
L6     Select by target and revision → derive and index once for that target
       ├── JSON writer
       ├── SQLite writer → one read-only namaq.db for the phone
       └── Neo4j writer
L7     Phone offline access → shared readers → screens, search, feed and quizzes
```

Each writer serializes the same selection and reopens its output for comparison. Keep research exports manual. The phone build needs only the SQLite writer. Keep user activity in its existing writable store. Keep database access out of shared code.

## Work before changing the app

### 1. Record what readers actually ask for

- [x] Run the [reader inventory](../../scripts/graph/evaluation/readerInventory.ts). It lists 33 builders, 667 outputs, 76 grouped paths and nine inputs to phone content tables. Retain the dependencies above until their last callers move.
- [x] Compare the reopened Preview against phone outputs from an isolated archive of main at `2dbc8949a`. The [offline report](graph-migration/offline.md) lists the queries, answer checks, reader limits and exceptions. The coverage baseline at `6ca2feff1` has identical dashboard inputs.
- [x] Record the observed differences and their sources in [review](graph-migration/review.md). Keep the two reproduced UI failures separate from the dashboard corrections. Recheck saved routes and on-device behavior during migration.

### 2. Carry one story through the whole pipeline first

- [x] Start with `the-camels-offal`. Store «فاطمة تأخذه عن ظهره» once as an authored moment title linked to its report and moment. Preserve the passage as offsets into the edition. Use stable IDs independent of array order. Generate the search index and reopen SQLite. A search for the title must return the story, open the correct moment and resolve its speakers and source.
- [x] Extend [saved selections](../../scripts/graph/extraction/savedStories.ts) with the remaining titles, chapter assignments, ordering and tags where needed. Derive headings from books where the rule suffices. Keep editorial choices distinct from quotations. The dashboard's title check covers a different set. Omitting first-report moment titles alone lost 42 query matches across 30 stories in [story search](../../shared/stories/story.ts).
- [x] Recheck 194 stories, 375 reports, 1,141 passages and 776 turns against the [reopened graph](../../scripts/graph/assembly/stories.test.ts). Keep the extra Muslim 2473 report outside the phone selection.

### 3. Complete historical answers and their proof

| Reader question | Evidence and work |
| --- | --- |
| Who is this person and how are they related? | All 341 published people had full names and sex. All 310 published kunyas matched. Verify preferred names, aliases, sex, identity merges, tie direction, reciprocal wording, ordered biography excerpts and citations. Recheck unresolved work-unit assertions against current exclusions. The graph has an independent citation for the cousin relation in Hakim’s entry. |
| When did it happen? | Keep [story dating](../../src/lib/catalog/storyWhen.ts) as a single authored input when retiring catalog code. Keep the Jamal heading linked to its source. Preserve textual dates, conflicting accounts and source judgments in the phone reader. |
| What did a participant do? | The reader preserves existing relations and their evidence. Verify the phone can open the source passages for absence, sides, injuries, capture and death. Keep the roster decision separate from quiz eligibility. |
| Where did it happen? | All 23 compared places had coordinates. Five of 25 displayed associations had an event-place assertion. Preserve navigational associations separately. Require evidence before presenting any of the remaining 20 as a historical location. |
| What can a reader open at Badr? | Verify the seven selected moments in the phone UI, including the separate attribution page for the duel. Keep the 313, 319 and 315 accounts with their respective sources and separate scholarly judgments. Verify attributed display and quiz eligibility independently. |

### 4. Make the book readers independent of old outputs

- [x] Rebuild the specialist books from pinned inputs and authored selections. Two research builds produced the same package ID with synchronous file reads blocked for the old manifest, dictionary files, Sahih texts and indexes, Quran pages, readings, tafsir and word list. The story order and timeline use headings from the rebuilt Bukhari edition. See the [isolated rehearsal](graph-migration/offline.md) for the inputs and exclusions.
- [x] Build the [Quran edition](../../src/lib/knowledge/domains/quran.ts) from the pinned Hafs text, printed layout, readings and reviewed corrections. Page lines refer to ordered ranges of verse words. The [reopened SQLite comparison](../../scripts/graph/evaluation/quranComparison.ts) matched all 604 pages and 6,236 verses, including line breaks, headings, basmalas, signs and page starts. All 1,950 variant positions and 4,131 reading forms matched, including 202 forms whose word positions shift after removing a quarter marker.
- [x] Check the 77,430 printed words against all 77,429 morphology positions using the [existing split rules](../../shared/quran/quranText/ayahWords.ts). The phone’s generated lemma and word-key tables still serve as comparison inputs. See the [seven splits](graph-migration/review.md#quran-word-positions).
- [x] Check recitation addressing. Playback queues use verse keys. All 6,236 keys matched in order and produced distinct local filenames per reciter. The default audio URLs matched for all 12 reciters. The graph stores no recordings. Verify synced URLs, previously installed packs, playback and highlighting on a device at cutover.
- [x] Rebuild both dictionaries from the pinned editions, Quran morphology and reviewed aliases. The [dictionary reader](../../scripts/graph/evaluation/dictionaryReader.ts) addresses each entry by edition, source page ID and position on that page. The build retained all 660 Maqayis and 295 Mukhtar entries previously held. Root lookup and text search both find «الْأَمْتُ» for «امت». Same-page homographs such as «تلب» remain separate.
- [x] Compare the reopened SQLite file with the phone. All 5,414 Maqayis and 3,770 Mukhtar entries matched in order, text and locations. All 3,149 root lookups and 287 cross-references matched. Seven Mukhtar queries matched in ranking and pagination, including blank and no-result searches. The dictionary build also succeeded with reads of the old manifest and generated dictionary and word files blocked.
- [x] Rebuild Bukhari and Muslim from the pinned editions, numbering and reviewed text decisions. Initial graph assembly passed with reads of the old Sahih files blocked. The [Sahih reader](../../scripts/graph/evaluation/sahihReader.ts) returned 10,457 reports, 14,778 routes, 10,592 number lookups and 5,408 chapter records. Eight queries per collection checked chapter and report search, order, limits and report pagination.
- [x] Restore Bukhari 5097 to its numbered chapter in the research build. This accounts for the final [held book row](../../scripts/graph/assembly/library.ts). All other reports matched the phone. The 20 event selections and 307 affected Bukhari story reports retained their original text when the book hash changed. Review the [phone difference](graph-migration/review.md#sahih-al-bukhari) at cutover.
- [x] Rebuild al-Sa’di from the Quranpedia dump and Shamela book 42 using the existing [gap checks](../records/R0040-a-dump-page-gap-is-not-always-lost-text.md). All 1,793 passages and 6,236 verse lookups matched the phone, including seven verses with multiple passages. The [comparison](../../scripts/graph/evaluation/tafsirComparison.ts) checks order, printed pages, source metadata and text.

The research SQLite file grew from about 177 MiB to 193 MiB with the Sahih, tafsir and Quran indexes. Measure the published subset and optional book downloads separately in stage 5.

### 5. Prove publication and offline delivery

The [release policy](data-pipeline/plan.md#review-and-publish) uses Preview during development and Prod at go-live. Preview needs a build selection that preserves the intended reader content and its status. Prod also needs a review of each current revision. Keep the [research inputs](../../data/graph/README.md) separate from both.

- [x] Run the [publication audit](../../scripts/graph/evaluation/publicationAudit.ts) on the verified research package. It writes `.cache/graph/evaluation/publication-audit.json` and checks the dashboard build ID. Without a policy file it simulates no carryover. An optional Prod policy file supplies the publication and review decisions for both comparisons. Results describe direct support and qualifiers only. Endpoint visibility and derived answers still need checks.
- [x] Rehearse Preview for stories with [the saved selections](../../scripts/graph/assembly/storyPublication.ts). The [audit](../../scripts/graph/evaluation/storyPublication.ts) supplies temporary Preview records for each complete story. It writes the comparison and held IDs to `.cache/graph/evaluation/story-publication.json`. No approval is saved. The selection covers report text, order, source locations, story search, feed inputs, sequence inputs and 358 existing TOLD_IN links in both directions. All 194 stories and 375 reports matched the phone in order and wording. See [spacing and quiz excerpts](graph-migration/review.md#story-excerpts).
- [x] Test withdrawal of a required story report, its book witness or a TOLD_IN link. The rehearsal treats the ordered reports as one revision. Reordering invalidates the prior decision. A missing report holds the whole story, including the first report used by the feed and sequence quizzes.
- [x] Rehearse [story links](../../scripts/graph/assembly/storyLinks.ts) with all research endpoints available and temporary Preview decisions. The audit recovered 873 existing edges from 908 selections. It checked both directions and found no missing edge backed directly by the selected reports, speakers or roles. The tests withdraw a person, a verse from a range and the underlying stories. See [story link decisions](graph-migration/review.md#story-links).
- [x] Rehearse [person and timeline selection](../../scripts/graph/assembly/historyPublication.ts) on the verified graph. All 341 phone profiles have a selected full name and sex. The 1,989 property and 1,120 relationship references retain the same two [citation differences](graph-migration/review.md#open-discrepancies). The story audit now requires an eligible name for each person destination. All 873 links remain available in Preview. See [profile scope](graph-migration/review.md#profile-scope).
- [x] Compare story placement after selection. All 108 placed stories and 86 undated stories match the phone. Each placement depends on its story revision and the heading or event year it cites. The [withdrawal test](../../scripts/graph/assembly/historyPublication.test.ts) holds a placement when a competing year loses its decision and removes a withdrawn family link in both directions.
- [x] Rehearse [book selection](../../scripts/graph/assembly/bookPublication.ts) for all 6,236 verses and 10,457 Sahih reports. Removing a report review holds the dependent story in Prod. Withdrawing a verse removes the cited range and its quiz input. All 873 story links survived Preview selection.
- [x] Compare [selected rosters](../../scripts/graph/assembly/rosterPublication.ts) with 339 phone entries across 43 battles. The comparison resolved 437 source references and preserved the four Badr decisions from the dashboard. Withdrawing one supporting report holds the disputed entry in both directions.
- [x] Check inputs for all 53 Sira questions outside the sequence kind. Preview resolves all 53. See [year questions](graph-migration/review.md#open-discrepancies) for the two decisions.
- [x] Generate 273 sequence questions and 15 recitation questions from [selected graph reports and verses](../../scripts/graph/assembly/siraQuiz.ts). The [shared builder](../../shared/quiz/siraBuilder.ts) takes passages, sources and eligible choices. The audit compared every question by key at three fixed shuffle settings. Prompts, choices, correct answers, quoted passages, notes, citations and links matched after whitespace normalization. The giveaway check flagged none. The phone keeps its existing input until cutover.
- [x] Generate 30 year, one place, seven revelation, 15 recitation and 273 sequence questions. The [comparison](../../scripts/graph/evaluation/storyPublication.ts) checks all 326 Sira questions across three shuffles.
- [x] Resolve the [three revelation questions](graph-migration/review.md#sira-quiz-generation) and [two year questions](graph-migration/review.md#open-discrepancies) from ingested passages. Keep changed choices on the review list.
- [x] Compare the selected directory with the phone. All 341 profiles match in order, display name, entry ID and printed number. Compare 389 full-name readings and their cited pages. See [profile scope](graph-migration/review.md#profile-scope) and [Suhayl’s lineage](graph-migration/review.md#biography-references).
- [x] Rehearse selection of event properties, moments, places, dictionary entries, variant readings, commentary, utterances and virtues. Verify all graph IDs against the reopened [offline package](graph-migration/offline.md). Check the 2,604 Main link rows against the coverage dashboard. Test that a link cannot make an unselected endpoint visible.
- [x] Compare ordered feeds, profiles, timeline entries, two-way links, qualifiers, book text and Arabic search results. Record the Aqaba search alias in [review](graph-migration/review.md). Compare 507 selected virtues and the prompts, answers and sources for 140 questions. Check the cited passages and pages for 128 name questions.
- [x] Repeat the build from isolated inputs and compare content, memory, disk and local query costs with main. Keep the research build out of the phone checks. The [replay instructions](graph-migration/offline.md) give the exact scope.
- [x] Compare biography names, attributions, lineage and family question inputs. Rebuild all [specialist quiz pools](graph-migration/offline.md) from selected records and original inputs. Track the disputed parent choices and the timeline pair affected by a dashboard correction in [review](graph-migration/review.md).
- [ ] During cutover, check biography layout, attributed text, saved routes, native audio and downloads against the actual phone reader. Regenerate the family and timeline feed lists before removing the old files.
- [ ] At go-live, apply [publication selection](../../src/lib/knowledge/publication.ts) using the owner’s rules. Development uses Preview. With no decisions the rehearsal publishes nothing in Prod. Review any losses before release.
- [ ] Recheck withdrawals across all readers with those decisions. Verify source permissions and the release text. Agree resource limits before adding CI work. Measure the SQLite asset and the update size on the phone.

## Decision to start migration

The owner chose SQLite for the phone. Start with biographies and query indexed graph tables directly. Defer additional tables for common queries until measurements justify them. Use the same selected revisions for native and web checks. Keep the current pipeline until the phone passes its own checks with the selected writer. Recheck saved items, corrected links and the affected timeline suggestion before retirement. The owner sets production review rules at go-live.

Then change the app to read graph entities, relations and evidence directly. Retire the [comparison script](../../scripts/graph/app.ts), old builders and generated results once their callers have moved. Keep original books and unique authored inputs. Verify a fresh build with the retired files absent. Remove the old path from packaging, scripts, CI and instructions.

Before release, run the branch checks and UI suite, walk the changed screens with the repo phone tool and verify native offline startup, search, links, saved items, audio and quizzes on device. Test upgrades with existing user data. Stage and verify the new database before activation. Keep the last working app and database together for rollback and rehearse restoring them without touching personal data. Ship one production writer for the phone.
