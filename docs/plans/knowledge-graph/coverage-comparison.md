# What the research graph can recover from main

For the latest comparison, use the [current commands](README.md#reproduce-a-comparison) and see the [source and coverage checks](enhancements/README.md).

## Historical comparison against main `e2aa8356`

The [extraction audit](extraction-audit.md) identified story selections we could reuse. The first pass counted a speaker as involved in the event. This overstated coverage by 85 matches on that revision of main. In [Muslim 1795](../../../data/entities/events/journey-to-taif.ts), Aisha asks about a difficult day and the Prophet ﷺ recalls Ta’if. The question establishes who spoke in the report. It gives no evidence that Aisha went on the journey. The corrected comparison counts an event role only when it has independent support.

| Comparison | Recovered 5f2a2fcd | Add Sahih selections b7309200 | Add Siyar pages c7057feb | Old total |
| --- | ---: | ---: | ---: | ---: |
| Main e2aa8356 relationships | 1,286 | 2,243 | 2,283 | 2,553 |
| Registry, catalog and linked verse and report IDs | 1,385 | 1,572 | 1,586 | 1,928 |
| Frozen main 400de2fe navigation and rosters | 143 | 1,100 | 1,140 | 1,557 |

The two samples overlap. Current main includes profile ties, profile verse links and attendance from both profiles and battle rosters. The frozen sample includes older place, moment and utterance links. Compare columns within a row. Neither denominator measures the whole library or completed glossary readings.

We count a directed relationship once across sources, collapse reciprocal marriages, siblings and paternal cousins, and normalize parentage and companionship to the assertion direction. An old event membership link gets a match when the graph identifies a role. This is a proxy. A direct match can differ in cited reports, qualifications, review status or surrounding context.

## Where the gains came from

| Current main relationship | Recovered | Sahih | With Siyar | Old total |
| --- | ---: | ---: | ---: | ---: |
| Story to report | 6 | 358 | 358 | 358 |
| Person in event | 9 | 459 | 467 | 640 |
| Speaker in an event account | 0 | 95 | 95 | 95 |
| Revelation about event | 5 | 45 | 63 | 63 |
| Recitation | 0 | 20 | 34 | 34 |
| Revelation about person | 21 | 21 | 21 | 52 |
| Participation | 289 | 289 | 289 | 355 |
| Absence | 21 | 21 | 21 | 21 |
| Other person–verse links | 27 | 27 | 27 | 27 |
| Kinship, marriage and companionship | 908 | 908 | 908 | 908 |

Seven of the 352 missing story–report pairs already had both endpoints. The other 345 needed 184 event nodes. Each sequence of moments matched a unique printed route. The 17 additional Siyar selections cover 53 moments. We matched each sequence against its cited pages, ignoring whitespace differences while retaining the original offsets, page hashes and text. We kept other accounts alongside the quoted verse evidence, including the two accounts of how far the recitation of Fussilat went. These checks preserve the old interpretations. They do not independently confirm them.

The [People pilot](people-extraction.md) adds 11 proposed identities. Links with missing endpoints fell from 1,135 to 72 before this pass and to 63 afterward. All 341 people with profiles match. The remaining entity gaps comprise 206 other registered people without graph attestations, 17 battles, 27 events without report selections, 27 titles, 23 places and 42 utterances. Titles can occur as facts without standalone nodes.

## Speaker recovery

The previous Siyar build `48e28590` matched 1,730 of the same 2,553 links. The speaker build `96bcb745` added all 95 speaker matches. Each `SPEAKS_IN` link starts at the person. The event target means the person speaks in an account of the event. The hadith target means the person speaks in that report. Each witness points to the moment and turn in its own source. We reverse the app's event-first navigation when comparing pairs.

The dashboard lists 99 distinct person–hadith pairs across 57 hadith separately. Main has no equivalent denominator. The sample covers selected stories. We have yet to read the entire Sahih corpus for speakers. The four speakers of the Siyar account on pages 133–135 also appear in Muslim 2473. We checked a turn for each against the first printed route in Muslim. The story–report link to Muslim 2473 is additional to the original 358 pairs. A shared event never transfers speech to another hadith.

## Reviewing the event mentions

The [review file](../../../data/graph/decisions/event-roles.json) covers 552 unmatched pairs across 192 events. The unit of review is a person in an event, with one selected account and zero-based moment indices. I used excerpts of the Arabic text to identify the action or the reason to hold the link, expanding the context for selected cases. I did not compare every retelling or independently validate every catalog identification. Treat these as first-pass research proposals. The dashboard shows the original passage with each decision. Its labels describe the reading in our own words.

The full build adds 458 proposed roles, taking the current main comparison from 1,825 to 2,283 of 2,553 links. The other 94 keep their mentions. These counts measure recovery from catalog selections guided by the old links. Independent discovery on unseen text needs a separate evaluation.

| Reason for holding an event link | Pairs |
| --- | ---: |
| Earlier or later episode | 41 |
| Background or incidental reference | 24 |
| Narration, framing question or indirect report | 13 |
| Subject of conversation or prayer | 7 |
| Identification or attribution needs comparison | 5 |
| Proposed action only | 3 |
| Explicit denial of accompaniment | 1 |

In Bukhari 4048 the man who advanced with his sword is called Anas's uncle. Bukhari 2805 names him as Anas ibn al-Nadr. The research graph links both references to that reading. The report on the capture of Khubayb names Zayd ibn al-Dathinah among those who came down under the pledge. These two readings support two additional person nodes. By contrast, Ibn Masud says nobody accompanied the Prophet ﷺ on the night of the jinn. His account stays accessible without an edge implying he went along.

## What to read next

Of 270 unmatched links, 125 have a location in a story. These include 94 held mentions and 31 person–verse attributions. All 125 now have both endpoints. The remaining 145 gaps consist of 79 event memberships and 66 participation claims. Of those participation claims, 26 need identity resolution, 26 need modeled statements, six await source checks, one lacks an aligned claim and seven lack a matching decision.

For speaker checks, follow R0070. A lead can name the speaker, a first-person teller can refer to himself, or a commentator can identify the speaker. For example, Muslim 868 names Dimad and his tribe, and al-Kawkab al-Wahhaj 10/343 identifies him as the speaker of «لو أني رأيت هذا الرجل». The speaker evidence now attests his existing registry identity in the research graph. A bare «فقال» alone cannot settle the question.

## Reproduce

Use a checkout matching the [pinned baseline](README.md#reproduce-a-comparison). The live Neo4j test requires Docker.

```sh
npm run graph:build
npm run graph:evaluate
npm run graph:neo4j-test -- --pages
```

The coverage command checks the comparison inputs against the pinned commit. It writes `.cache/graph/evaluation/coverage.html` and four JSON reports. The full graph and earlier build use the same baseline. Gains and losses show what changed between those builds. Each source tab compares records cited on main with support in that source. The tabs overlap.

Each record counts once under the glossary domain that owns its predicate or entity type. A domain without a baseline shows its inventory and has no coverage score. The frozen tab requires the original manifest and assets. Report routes and turns are numbered from one. Offsets use zero-based UTF-16 positions with an exclusive end. For Siyar, join the listed page files with one newline.

The catalog digests pin selected text, positions and attribution. Recheck changed selections before updating a digest. The app still uses the old pipeline.
