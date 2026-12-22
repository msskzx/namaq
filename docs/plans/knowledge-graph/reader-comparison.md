# What readers could recover from the graph

December 19, 2026. Keep the phone on JSON. The pilot recovered a previously missing family relationship. The follow-up expanded story coverage from two events to five. In two sets of ten unseen questions the reviewers never jointly preferred the graph. The sample is small and deliberately includes difficult evidence. It cannot estimate a success rate for the books.

## Follow-up discovery run, December 19

The original pilot read six Siyar selections and four Bukhari reports for new evidence. The package also included earlier authored material and structured book imports. The 16,356 jobs cover 348 existing units and 47 predicates. Scheduling those jobs did not read any pages. There are 3,829 local page files without a mapped span. Where the source manifests define page bounds, 11,538 expected printed pages are missing locally. Some volumes have unknown bounds.

The new [scanner](../../../scripts/graph/discovery/discover.ts) searched the full local history page inventory and every nonempty route in the two Sahih files. It found 4,778 page files across five collections, 7,426 Bukhari routes and 7,351 Muslim routes. One Bukhari record had no text. History files include editorial notes. A hit retains its source path or report and route, source hash, offsets, inclusion and exclusion cues. The body cue list uses the recorded chain boundary when available. The scan did not cover separate tafsir, lexicon, Quran or qiraat datasets. It gives no credit for a complete reading. Twenty-three scheduled predicates still have no positive vocabulary prompt.

### Which cues find the passages main cites?

The [audit](../../../scripts/graph/evaluation/cueAudit.ts) evaluates the frozen main links separately from discovery. For each unique pair it asks whether any referenced Sahih route contains a cue for that predicate. It uses the same scanner for both glossary versions. A cue can point to another person or event in the passage. This measures how many cited passages a reviewer could find, without measuring precision.

| Main event links | Total | With Sahih text | Prior glossary | Revised glossary |
| --- | ---: | ---: | ---: | ---: |
| Person with a role | 640 | 549 | 17 | 244 |
| Verse about an event | 63 | 45 | 27 | 45 |
| Report telling the story | 358 | 358 | 354 | 354 |

The other 33 revelation links concern people. The report prompts «عن» and «حدثنا» occur in 7,279 Bukhari routes. They identify almost any narration. They cannot tell which event it describes. The revised role prompts include appointment and action verbs. Revelation prompts now include «فنزل في ذلك» and «نزلت». Explicit absence has its own prompt. A negative cue alone cannot resolve who was absent or from which event.

### What reached the graph?

I selected reports for known misses and related accounts, read the relevant passages and aligned their identities with catalog events. The [reviewed selections](../../../data/graph/readings/event-readings.json) now cover 20 Bukhari reports about five events. The adapter still handles only Bukhari. Main uses Muslim for 51 of its 358 story links. The wider scan queues candidates from both books without authorizing any links.

| Distinct main links matched | Pilot | Follow-up |
| --- | ---: | ---: |
| Event roles | 3/640 | 9/640 |
| Story reports | 4/358 | 6/358 |
| Revelation, people and events | 5/96 | 7/96 |
| Attendance or absence | 121/252 | 121/252 |

The 48 new report-specific edges restore ten distinct main links. Fourteen of the sixteen new story reports are outside main's story index. Several accounts support the same pair. The graph also links 2:143 to the change of qiblah through Bukhari 40 and 4486, and 49:2 to the raised voices through 4845 and 7302. Neither pair appears in main's event links. Only reports supporting the requested verse are returned on verse lookup.

I replayed both previous sets as known cases. Bukhari 4418 now supplies the three names and Kaab’s explanation for 9:118. Main had that story. Both readers previously missed 49:2. The graph now returns Nafi’s statement in 4845. The earlier blind scores remain unchanged. A new blind trial needs fresh questions.

The updated integrated control at 4b2b73c3 has review 3760b197 and build e8b3e6d8. Recovered build fd30698b has 31,739 entities, 5,689 relationships and 3,986 assertions. Its decision set cf4f8d3a replayed exactly. Report witnesses are checked separately from historical assertion quotations.

Run these from the repository root with the frozen main assets described below. The candidate file is local at `.cache/graph/discovery/candidates.jsonl`.

~~~sh
npm run extraction:discover
mkdir -p .cache/graph/prior
git archive 16ecc0b8 data/glossary | tar -x -C .cache/graph/prior
node --import tsx scripts/graph/evaluation/cueAudit.ts .cache/graph/prior/data/glossary
node --import tsx scripts/graph/evaluation/cueAudit.ts
~~~

The next useful test is to give readers unseen report bodies and ask them to identify events, participants and roles before showing any catalog links. Include passages without cues to check what the vocabulary misses. Measure false identifications as well as restored links.

## Original pilot comparison

Main was 400de2fe. The graph started at 43e12939. Its tracked tree matched 6ad35ee4. The [plan](../../superpowers/plans/2026-12-19-graph-reader-parity.md) defines the evaluation. The main build ran in a separate archive with the same dependency lock and source lock. Its 39 pinned inputs passed verification and data:check found zero failing rows.

A reviewer chose questions from other source records before seeing the results. The seeds order the questions. They do not make the sample random. Each reader got the same lookup IDs and could return only evidence available to it. Two reviewers independently compared the evidence in shuffled A/B order. They are agents, not a panel of people. The answers are retrieved passages and metadata, not a test of generated Arabic prose or the app interface. Differences in field layout and source conventions could reveal which system produced an answer.

| Set | Graph preferred | Main preferred | Tie | Unresolved or split |
| --- | ---: | ---: | ---: | ---: |
| [First unseen set](../../../scripts/graph/experiments/reader/first/cases.json) | 0 | 2 | 7 | 1 |
| [Fresh set after display corrections](../../../scripts/graph/experiments/reader/second/cases.json) | 0 | 1 | 9 | 0 |
| [Known diagnostic questions](../../../scripts/graph/evaluation/readerCases.json) after corrections | 1 | 2 | 6 | 1 |

The first set had seven ties, two preferences for main and one unsettled case. The first display omitted the dispute flag and some speaker information. Both reviewers preferred main on Amr ibn Absah, where the graph display put the objection under participation. The underlying assertion was DISPUTED and quoted the objection. Treat this as a display failure. Main also gave the story of the three left behind at 9:118, which the graph could not reach. The reviewers split between main and open on Saad ibn Ubadah. The source gives opposing accounts on [270](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/270.md) and [271](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/271.md). Other first-set cases tied.

The second display kept dispute status, report frames, source pages and speaker names where available. The graph package stayed identical. Both reviewers preferred main on Muayqib because it named al-Dhahabi as the critic of the report attributed to Ibn Mandah. See [Siyar 5/491](../../../data/history/sources/siyar-alam-al-nubala-risalah/v5/491.md). Both readers missed the story lookup at 49:2. This tie counts as a failure by both. The other eight questions tied on available evidence.

The graph won the diagnostic on Aqil at Badr. Main's phone links gave only participation. The graph preserved coercion, capture and ransom. Main won on attribution for Abu Masud and on the empty Bukhari 5097 record, where only main returned the locator. The reviewers disagreed about the value of an unreviewed Ajnadayn link versus an empty result. Neither establishes attendance. The Rayhanah case has no resolved lookup identity and tests abstention only. Both systems retrieved Kaab’s story and the Sadi passage. Diagnostic wins do not enter the unseen comparison.

## Discovery and remaining gaps

The [six partial Siyar readings](../../../scripts/graph/experiments/history/reading.json) contain 41 observations. A separate reviewer checked the quoted text. Three candidate absences lack explicit testimony. The reading did not close any whole unit. The planner currently schedules 16,356 unit and predicate combinations. Without a complete ledger they remain pending.

The [research annotations](../../../data/graph/readings/history-readings.json) resolve four proposed assertions. The three original pilot examples remain. The extra CHILD_OF relationship connects al-Harith ibn Hatib to Hatib ibn al-Harith. The [heading and paragraph](../../../data/history/sources/siyar-alam-al-nubala-risalah/v6/435.md) identify Muhammad’s father and say «هُوَ وَأَخُوْهُ الحَارِثُ، فَتُوُفِّيَ أَبُوْهُمَا هُنَاكَ». The existing unit identifies the brother and the father separately. The new statement uses both passages. Neither endpoint had a profile in the frozen people file. The earlier graph lacked this relationship. This is one example of glossary-guided reading by an agent. The planner itself did not read the book.

The event adapter accepts reviewed single-verse selections from the [Bukhari pilot](../../../data/graph/readings/event-readings.json). Four reports support ten typed links. Kaab’s story has three TOLD_IN links. Only report 4191 supplies the selected 2:196 quotation. The report of Abu Talib’s death supplies 9:113 and 28:56 separately. A proposed link from Bukhari 4031 to the expulsion of Banu Nadir was withheld. The report recounts cutting the palms. Establishing the broader event requires further evidence. Multi-verse ranges and other editions still need review. A tafsir range lookup returns the passage and its pages without creating EXPLAINS_AYAH claims.

| Main logical links | Main | Integrated matches | Recovered matches |
| --- | ---: | ---: | ---: |
| Attendance and absence | 252 | 120 | 121 |
| Event roles | 640 | 3 | 3 |
| Event reports | 358 | 4 | 4 |
| Revelation | 96 | 5 | 5 |
| Places, moments, speakers, recitation and utterance links combined | 211 | 0 | 0 |

The comparison counts matching endpoints and predicate direction once. A match remains partial until the statements and qualifications agree. The graph also contains relationships outside this index. The recovery audit covers 548 batch rows and 252 roster rows. Among the roster rows, 61 lack an aligned claim, 91 need testimony comparison, 14 need qualification checks, one is disputed, 26 need identity work, 39 need a modeled statement, 19 need source verification and one gained new evidence. These are automated dispositions. A complete manual review is outstanding. Of these, 302 still require comparing testimony, 116 lack a supported predicate and 97 need source text checks. The other dispositions are in decisions.json. Broad historical and event parity remains open. No decision here grants publication approval.

## Reproduction

Use the repository Node installation. The measured run used Node 24.16.0. The source lock starts ec96bceb and the dependency lock starts c56c51ab. The package build includes tool versions. On a fresh evaluation directory, set MAIN to the isolated main checkout after inputs:fetch, data:build and data:check there. Keep the frozen assets separate from the graph inputs.

~~~sh
npm run glossary:validate
npm run extraction:coverage -- --research
node --import tsx scripts/graph/evaluation/compareMain.ts --freeze="$MAIN"
npm run graph:integrate
npm run graph:recover
r=.cache/graph/research/recovered
d="$r/$(node -p "require('./$r/current.json').reviewHash")"
npm run graph:recover -- --replay="$d/decisions.json"
e=.cache/graph/evaluation/frozen
node --import tsx scripts/graph/evaluation/compareMain.ts --main="$e/main.json" --graph="$d/history"
node --import tsx scripts/graph/evaluation/readerComparison.ts "$d/history" scripts/graph/experiments/reader/second/cases.json second
node scripts/graph/evaluation/blindReview.mjs scripts/graph/experiments/reader/second/cases.json "$e/second-$(cat "$d/history/current").json" "$e/pairs"
npm run graph:neo4j-test -- --integrated
npm run graph:neo4j-test -- --recovered
~~~

Keep the side mapping and key away from reviewers until scoring. Both sets are now public fixtures. Use fresh records for another blind trial. The first archived key and cases together hash to 2a6865a6 in cases-then-key order. The second pair hashes to 871ea336. The current renderer includes the corrections and cannot reproduce the first display verbatim.

The integrated review 5a861256 and recovery decision set 8c4234fd identify this run. The integrated package c4e66975 has 31,734 entities and 5,637 relationships. Recovery 3a3dc581 has 31,736 entities, 5,641 relationships and 3,986 assertion records. The package checks include JSON, SQLite and Neo4j writer readbacks. The live Neo4j test imports nodes and edges twice. It checks evidence references. Reading the quotations also requires the evidence and witness files.

On this host the recovered JSON folder used about 119 MiB and SQLite 170 MiB. The selected main assets used 28 MiB and cover a different scope. One run over the fresh ten questions took about 19 ms in the graph reader and 0.5 ms in the main reader after loading and validation. These linear lookups do not measure phone performance. No comparable cold build timing was recorded.
