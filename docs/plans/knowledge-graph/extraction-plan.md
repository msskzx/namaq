# Iterative extraction from the glossary

December 20, 2026 · Research only

Use one reader across books. The source adapter supplies the complete entry in reading order. The [glossary](../../../src/lib/glossary/registry.ts) supplies definitions, evidence requirements and reading cues. The [reading checklist](../../extraction-checklist.md) supplies the method. The reader uses context to decide what the text supports.

## One batch at a time

1. Choose ten consecutive eligible entries. Start with person identities in Siyar volume 4, entries 16–25. Check each entry against the next printed heading. Preserve uncued paragraphs and distinguish editorial notes from the author's words.
2. Prepare the entry and its glossary instructions. For an enrichment run, include previous selections with their original references. For a new reading, begin with the text and instructions alone.
3. **Reuse** an earlier selection when the quotation still resolves and the identity fits the current rules. Keep its origin and review status. **Enrich** incomplete entries by reading the full context and recording omitted evidence or people. **Extract** from scratch when an entry has no usable previous reading. Preserve unresolved cases with their reasons.
4. Keep one versioned result for the new pipeline. Check exact quotations, context, eligibility and identity before assembly. A cue or an earlier ID alone cannot establish a person. A narrator-only mention stays in the text. A name in a genealogy needs enough context to distinguish namesakes. Defer relationship assertions.
5. Replay using the new readings and original sources with the old extraction unavailable. Compare with main only after assembly. Count new IDs separately from additional evidence for existing IDs. Say what remains unreviewed. Have a second reader check the evidence before treating proposals as reviewed.
6. Inspect misses, fix the responsible rule or reader and repeat. Continue with the other entity types before relationships.

## What the first batch must show

- Every entry reaches the reader intact, including text between headings that contains no glossary cues.
- The same workflow accepts previous work and new readings. The reader can reject an incorrect selection without losing the earlier record.
- A change to cited text or its supporting context stops stale replay. Unchanged inputs reproduce the same evidence and entities.
- Replaying the batch adds no relationship and changes no app data. Keep all results in research.

Start with the existing agent session, source readers, validators and writers. Defer a general scheduling system, formal blind benchmark and fine-grained dependency engine until the first batches demonstrate a need. This exercise measures migration and enrichment. An independent discovery score would require separately selected unseen entries.

## First batch results

The first batch covers Siyar volume 4, pages 185–195, entries 16–25. Run `npm run extraction:entry` to inspect the source text with its glossary instructions. The adapter retains all 104 paragraphs, including the repeated heading on page 193. It stops at the heading for entry 26. The [recorded readings](../../../data/graph/readings/siyar-v4-16-25.json) pin the text and instructions together. A change requires checking the batch again.

I read the ten entries in order, used the earlier units to identify their subjects, checked those selections against the headings, and compared the surrounding names with the registry. The batch preserves ten earlier subject identifications and adds 19 further selections. Of those, six corroborate people already in the research graph and 13 propose previously missing IDs. Three passages with alternative genealogies remain on hold. Al-Harith in the biography of Iyas already has a selection from the earlier pilot. A name mentioned solely while transmitting a report supplies no new person here.

This pass focuses on subjects, explicit patronymics and selected named people. It does not claim every pronoun, alias or incidental mention is resolved. The registry helped identify candidates. The additional selections measure enrichment and await independent review.

| Compared with main at `2d764850` | Before | After |
| --- | ---: | ---: |
| Registered people represented, including proposals | 871 / 1,077 | 884 / 1,077 |
| All baseline entities represented, including proposals | 1,586 / 1,928 | 1,599 / 1,928 |
| Missing people with a name match to inspect | 189 | 176 |
| Missing people without a multiword match | 17 | 17 |
| Direct relationship matches | 2,283 / 2,553 | 2,283 / 2,553 |

The standalone package `078c22ef` has 41 distinct proposed identities across both passes. Replay and a clean build with access to old work units, history batches, catalog and app registries blocked gave the same result. The combined package `dcb66402` retained the previous relationship file byte for byte. Run `npm run extraction:people -- fresh`, then `npm run extraction:people -- replay` to compare the standalone builds. Use `npm run graph:build` and `npm run graph:evaluate` to update the migration dashboard.

## When to call the pipeline mature

After every batch, compare the same baseline IDs, inspect regressions and report how many gaps closed through reused evidence, additional reading or equivalent representation. Separate proposed matches from independently reviewed ones. A graph-only addition cannot cancel an unrelated missing ID. For each remaining difference, show the source-backed reason. Keep unsupported claims out even when that lowers the score. Before retiring the old pipeline, demonstrate a clean rebuild and a successful reading of new material without its outputs.

## Entity audit against main 2d764850

The search covered 2,976 stored Siyar pages and 27,275 body paragraphs. The People glossary flagged 14,773 paragraphs. Of the 193 missing people, 176 had a multiword match in the initial queue. Broader spelling and name searches found leads for 183 in that same queue. A namesake can produce a hit even when the intended person appears elsewhere.

I used the retired genealogies at `2e85fa70` to look for adjacent names. These unreviewed links helped disambiguate IDs. Only the printed text supports a proposal. The additional pass targeted passages, without reviewing every biography in full. Some headings end mid-lineage. For these the reader checks both the heading and the following paragraph against stored hashes. The selections propose identities only. The remaining 21 cases have individual review notes in `data/graph/holds/person-holds.json`.

The isolated fresh build and replay both produced `f70d08bc` with 213 distinct people. The combined graph `3ccd4630` adds 172 proposed identities to `dcb66402`. Its relationship file is byte-identical. Of 1,928 baseline entities, 1,573 match without proposals, 198 are proposed and 157 remain missing. The full graph includes 1,056 of 1,077 people when proposals count.

| Remaining IDs | Evidence found | Next check |
| --- | --- | --- |
| 21 people | Ambiguous names, alternative lineages, transmission or inconsistent registry fields | Resolve the individual holds before adding an identity |
| 27 titles | Values on people | Decide whether a property satisfies the reader requirement for a title ID |
| 42 utterances | 4 exact paragraph excerpts and 38 normalized page matches | Verify the text boundaries and attribution |
| 27 events | 24 exact excerpts, 2 normalized matches and 1 new passage lead | Check which occurrence each passage identifies |
| 17 battles | 14 exact excerpts and 3 new passage leads | Separate identification from dates and participant claims |
| 23 places | Book references in catalog entries | Check the cited editions and distinguish namesakes |

An exact excerpt verifies the citation text. A normalized match ignores spelling marks, punctuation and paragraph boundaries. Neither alone proves the claim. The four previously uncited records have separate source leads in `data/graph/readings/history-leads.json`.

The source tabs require attribution on both sides. A main record without source attribution remains in the full comparison. A record with multiple sources may appear in both tabs. Siyar contribution measures the difference between two builds on the full baseline, so it also includes previously unattributed IDs. The earlier build already contains some Siyar evidence.

## Identity decisions on 2026-12-20

The owner accepted an identity when the passage gives the person, father and grandfather in order, the lineage uniquely identifies the person and no conflicting evidence remains. A numbered heading may continue in the immediately following paragraph of the same biography. The reviewer checks for a change of subject or an alternative reading and records the resolution. Replay verifies the original paragraphs, the names in order and consistency among accepted IDs. These decisions cover identities only.

Of the first 20 split readings, 18 met this rule. For مجدعة بن جحجبى and امرؤ القيس بن ثعلبة the passage gives the child, the proposed person and the father. Both remain proposed. Reviewing earlier selections found another 5 split readings and 20 single-paragraph readings that met the approved rules. With the first 117, that makes 160 accepted identities. Build `eac4f377` preserves the relationships from `959d5328`. The isolated extraction and replay both produced `ee4e1a6a`.

## Name-first identity review

The owner clarified on December 20 that a name or kunya suffices when it identifies one person without conflicting evidence. A father or grandfather is optional. For a shared name the reader checks relatives, other names and the surrounding account. Preserve unresolved cases for review. A dispute about a person's lineage can leave a named individual identifiable while the relationship remains uncertain.

The reader checks selected words against the cited text. During assembly the name index uses the graph's full names, kunyas, epithets and variants. A new collision on a name-only decision stops assembly for review. Contextual decisions preserve the distinguishing words. The standalone replay checks the recorded passages without consulting the old extraction. Uniqueness is relative to the identities known at assembly time.

Against main `39d0aed1`, the 38 proposed person IDs were resolved and another 12 IDs were recovered. The full comparison now matches 1,068 of 1,077 people and 1,783 of 1,928 entities. A direct reference to Anas ibn al-Nadr in Bukhari 2805 supports the identity independently of the proposed action in Bukhari 4048. The standalone build and replay produced `95de7167`. The combined research build is `77432f59`.

## Two legacy IDs for existing biographies

The comparison against main `9a912969` credits two more person IDs through [reviewed matches](../../../scripts/graph/evaluation/identityMatches.json). The comparison applies the reviewed ID mappings after assembly. The graph indexes the names attested for each person. An incorrect tribal label cannot become an alias through this mapping. The app registry and the stored graph remain unchanged.

- Both `umm-sharik` and `umm-shareek` point to the woman identified as الأنصارية النجارية in [Islamweb entry 166](https://islamweb.net/ar/library/content/60/166/أم-شريك) and Siyar entry 33, stored pages 5/255–256. The retired seed describes the same episode. This match does not identify other women who used this kunya.
- The retired `rafi-ibn-amr-al-ghifari-akhu-aidh` record cites [Islamweb entry 229](https://islamweb.net/ar/library/content/60/229/رافع-بن-عمرو-المزني-البصري). The heading says المزني البصري while the body says الغفاري. The brother of عائذ is the subject of Siyar entry 95, stored pages 5/478–479, represented by `rafi-ibn-amr-al-muzani`. Entry 94, the brother of الحكم, remains a separate person.

That comparison counted 1,070 covered person IDs out of 1,077. They correspond to 1,068 graph people. Overall 1,785 of 1,928 baseline entity IDs are covered. The source tabs still require citations on main. A legacy ID with no citation on main stays outside those tabs.


## Registry-free replay

The research build reads the identifications in `data/works` and the additional selections in `data/graph`. It checks the original occurrence, page, basis and target. A biography keeps its own name facts. For someone named inside another entry, the reader uses main’s `nameFromMention` and selects the longest usable attested form. An explicit lineage can supply the father. A kinship description alone supplies no name. Siyar 6/77–78 gives أم حرملة across the page boundary. Bukhari 2805 names أنس بن النضر and Muslim 868 names ضماد.

The graph keeps the printed qualification and supports shorter lookups. رافع بن عمرو returns both men. الغفاري and المزني distinguish them. The comparison credits a third duplicate ID for أبو معيط through the cited kunya of أبان بن ذكوان. The app registry participates only in evaluation. Earlier selections retain their original review status and may have used the registry when first authored.

Run `npm run graph:integrate`, `npm run graph:recover`, `npm run graph:reuse`, `npm run graph:build`, then `npm run graph:evaluate`. The dashboard compares against a saved `.cache/graph/evaluation/before-independent/pages-coverage.json` when the main inputs and baseline records match. The saved reference used main `8d5a6d0c`. The replay used `af48021e` with identical comparison inputs.

| Measure | Before | After |
| --- | ---: | ---: |
| Distinct people present | 1,068 | 1,068 |
| People with a sourced name or kunya | 1,000 | 1,063 |
| Covered entity IDs including duplicate IDs | 1,786 | 1,786 |
| Covered relationships including proposals | 2,283 | 2,283 |

All 855 people in the 2,849 proposed identifications have graph nodes. Graph evidence uses 2,724 identifications. No assertion uses 111 mentions, 13 belong to assertions with unresolved endpoints and one belongs to a legacy assertion. Five people have only disputed assertions for naming. Six other people remain absent from the graph. The dashboard lists the reasons separately.

## Heading continuations and disputed claims

Read the full lineage across a numbered heading and the next paragraph when it starts with ابن. The matching text omits the heading’s trailing nisba, star and reference codes. The two paragraphs remain separate in the evidence. Each accepted ancestor has a selected occurrence and a checked continuation. This recovers عمرو بن زيد at 4/188, عبد يغوث بن وهب at 5/482 and حبيب بن عبد شمس at 6/18.

A disputed relationship or title can cite a name. The mention must have a usable identification with a separate basis that gives the same name. The reader keeps the explicit name and leaves the disputed assertion unchanged. Siyar 6/16 reports جحدر and بجدد as alternatives for Thawban’s father. The two existing IDs preserve both readings pending identity review.

Build `471c22ba` covers 1,074 of 1,077 person IDs on main. Three duplicate IDs map to existing biographies. All 1,071 person nodes have a sourced name or kunya. The three remaining gaps are a conflict between an Arabic name and its ID, an alternative reading in a genealogy and a transmission-only mention.

## Corrected ID for Amr ibn al-Qayn

[Siyar 5/523](../../../data/history/sources/siyar-alam-al-nubala-risalah/v5/523.md) names عمرو immediately after أبي كعب and continues his lineage through القين بن كعب. The research graph records عمرو بن القين and أبو كعب on one new person. The [batch 11 correction](../../../data/works/siyar-alam-al-nubala/batch-11-summary.md) still identifies مالك بن أبي كعب as Kaab’s father.

For comparison only, the Arabic name on `malik-ibn-al-qayn` matches `amr-ibn-al-qayn`. This replaces one mislabeled ID. It counts once, separately from the three duplicate IDs. No relationship follows from this mapping. The dashboard checks the source heading, its continuation, the kunya and the Arabic name before crediting the match.

## Two readings of one ancestor’s name

[Siyar 4/220](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/220.md) gives شراحيل and شرحبيل in the same position in Zayd ibn Haritha’s genealogy. The reader selects the complete phrase including أو and the shared parent. The first form supplies the display name and the second supplies `name.variant`. Both facts cite the same passage. The order reflects the printed text and leaves the choice open. A conflict on either form requires review.

## Sayings and poetry

The research graph reuses the catalog’s selections for `UTTERANCE`. Each selection must occur in the claim excerpt and on its cited Siyar pages. The reader tolerates differences in whitespace and a final period printed outside a closing quote. It stores the source words, offsets in the joined pages, page range, content hash and claim key. The offsets count UTF-16 units from zero and exclude the end.

A line containing only `...` separates excerpts. In [Siyar 1/130](../../../data/history/sources/siyar-alam-al-nubala-risalah/v1/130.md), وفيها يقول introduces another run of verses. Both runs belong to one poem. Each run keeps its own citations, so a repeated quotation adds evidence without adding another verse. Speaker, subject and occasion require separate relationship evidence.

## Titles and property search

In the full research graph a person holds each epithet as a `name.laqab` fact. The research glossary combines the two sets of discovery cues. The importer resolves older classified title IDs to their Arabic labels. Each original assertion keeps its source wording and review status. Repeated attestations of the same normalized label for one person share a fact. The app still reads the original catalog.

Every fact is searchable. Active properties in the glossary’s `name.*` group supply identity candidates. A disputed attribution alone cannot identify a person. For example, أبو حفص retrieves both عمر بن الخطاب and عمر بن أبي سلمة. A reader needs context to link that mention to one of them.

The dashboard compares the distinct titles and person–title pairs on main. A match measures whether the graph preserves the attribution. The source tabs use the statement’s own citations, since another book may supply only the holder’s identification. The historical totals above included titles as entities. The current entity baseline excludes them.

## Places without coordinates

The research glossary accepts a named place from a passage alone. The entry reader looks for sites, regions, natural features and places named in a description. A reviewed selection searches the place facts `name.full` and `name.variant`. A unique match reuses the ID. More than one match stops the build for review. A new place can have just a name and its attestation.

The [place readings](../../../data/graph/readings/place-readings.json) cover 26 quotations preserved in the catalog for 23 places. A cited catalog quotation counts as a match for place identity even when the pin is approximate or absent. The original editions have not been independently checked. A map pin alone cannot establish a match. Map pins have separate GeoNames references. The catalog estimates حمراء الأسد from the distance south of Medina and صفين from the midpoint between Raqqa and Balis. The other pins carry no claim of exact historical precision.

The first additional readings cover three Siyar paragraphs and one locator in the geography quotations. [Siyar 3/261](../../../data/history/sources/siyar-alam-al-nubala-risalah/v3/261.md) names صفين and الشام. [Siyar 3/267](../../../data/history/sources/siyar-alam-al-nubala-risalah/v3/267.md) names الفرات. The [quotation for صفين](../../../data/entities/places/siffin.ts) locates it between الرقة and بالس on the bank of الفرات. The two passages about الفرات support one node. Neither passage gives that river a single map pin. No battle location follows from a name match.

## Reviewing suggested values

Run `npm run extraction:entry -- --event-types` for the reader instructions and current choices. The reader can leave `event.type` unset. Use the principal action in the report. A journey mentioned in the background does not make the event a journey. When the action is clear and the [vocabulary](../../../data/graph/vocabulary/vocabulary.json) has no fit, suggest a reusable value with the event ID, report key and a unique quotation. Never use `OTHER`.

The [first batch](../../../data/graph/decisions/event-classifications.json) covers 27 of the 200 catalog stories labeled `OTHER`. One reading uses `MARRIAGE`. The owner approved the 14 values for the other 26 readings on December 21, 2026. The approved names include `EMBRACED_ISLAM` for accepting Islam and `DELEGATION_ARRIVAL` for the arrival of a delegation. The first batch left 173 stories for further classification. The build checks that the quotation belongs to the event's report. The reviewer judges whether the words justify the classification.

Run `npm run graph:build` and `npm run graph:evaluate`. Open **Full graph → All domains → Vocabulary review**. The dashboard groups suggestions by property and value. Review every use before exporting a selection. If one use is wrong, correct the saved reading and rebuild before approving the term. Approval makes the value available to future readings of that property.

Run `npm run graph:approve-values -- /path/to/vocabulary-approvals.json` with the exported file. The importer rejects stale reviews, duplicates and unlisted values. It updates the vocabulary, rebuilds the graph from saved readings and refreshes the dashboard without another extraction call. Reload the dashboard to see the result. Event types, place types and location precision use the same vocabulary check. Pending values add no facts and do not affect coverage.

## Events from historical passages

Run `npm run extraction:entry -- --event-pages 1/360 1/361` to give the reader the glossary instructions and both pages of Siyar. Ruqayyah’s name ends one page and the account of her death continues on the next. Keep both paragraph references in one [saved reading](../../../data/graph/readings/siyar-events.json). Each reference carries the hash of the complete paragraph. The build reads the words again and stops if either paragraph changes.

The first pass used the catalog’s names and IDs and looked for evidence for the 27 missing events. It covered 48 paragraphs. The reader recorded the basis for identifying each event and selected an existing type for 11. The other 16 can stand without a type. A reading attests what the author reports. For example, the account of seeking rain through the Prophet as a boy remains attributed to its narrator. A match does not establish authenticity, a date, a participant role or a link to a hadith.

Rebuild with `npm run graph:build` and `npm run graph:evaluate`. In **Full graph → Events · Siyar**, open the readings and select a paragraph to inspect its text. The Siyar comparison includes only events with Siyar evidence on main. The full graph also counts the newly sourced birth of Fatimah.

## Battles and the remaining stories

The next pass added the 17 missing battles and expeditions as events. A report of an expedition can explicitly say that no fighting took place. The reader uses `GHAZWAH` or `SARIYYAH` when the passage supports that distinction. The conquest of Alexandria has an attestation without a type. Recording an event creates no participation or location links.

The comparison originally counted six events twice. A person’s profile listed an event under battles and the event catalog supplied the same ID. The comparison now resolves those profile references against the event and battle catalogs. This leaves 43 battles and expeditions and 225 events in the baseline. Siyar’s comparison omits Alexandria, Fihl and Dhat al-Sawari because main has no corresponding Siyar citation for those records. All three appear in the full comparison.

Of the 173 remaining stories labeled `OTHER`, 55 received existing types, 84 suggested 40 new values and 34 stayed untyped. The [held readings](../../../data/graph/holds/event-type-holds.json) explain each unresolved case. For example, handing over the banner at Khaybar does not by itself establish an appointment to office. The dashboard lists type decisions separately from entity coverage. The first two passes targeted known catalog entries. They measure how well the research graph recovers those entries and leave open how many events an independent reading of all sources would discover.

## Attendance, event roles and revelation

The [historical link readings](../../../data/graph/readings/history-links.json) bind a person, an event and one glossary predicate to Siyar paragraphs, a numbered Sahih report or an entry in a chapter list. Rebuilding checks the cited text against its saved hash and requires both endpoints to exist. `PARTICIPATED_IN` records participation in the expedition or encounter. `INVOLVED_IN` covers another specific role. For example, the account at Siyar 1/375 records Uthman’s appointment in Medina while the expedition went to Najd. The graph records his role and leaves attendance open. The [held links](../../../data/graph/holds/history-link-holds.json) explain the remaining roster and event gaps alongside earlier report decisions.

For `REVEALED_ABOUT`, the reader reuses an explicit person attribution in the verified report. The edge runs from the person to each ayah in the cited range. The range describes the reported occasion of revelation. It does not imply that each verse names the person. For example, the account of the slander identifies ten verses together. For al-Walid, Siyar 1/125 gives the opening verse and 1/126 gives the range through 74:26. A recitation or an attribution to an event alone cannot produce a person link.

In **Overview**, select a count to inspect the underlying records. **Differences** compares old and new results side by side. Expand a row to read the evidence. The relationship summary reports exact matches and the share accounted for after reviewed changes. Missing counts only unexplained gaps. A replacement link appears once as a change, including when the old link belongs to a different source view. Proposals and disputed readings appear under **Needs review**, split between baseline records and new records. Vocabulary suggestions have their own review queue.

Use the Relationships filter to inspect the source text and the reason for a match or a hold. Direct readings count as research matches. For each reviewed `INVOLVED_IN` link, record one primary reason in the role witness. Choose the most specific role the passage establishes. Use `discussed` when a question, answer, statement or proposal concerns the person directly. Record who said what about them. In Bukhari 4043, Abu Sufyan asks whether Abu Bakr is among the group. That question establishes a story link. It leaves Abu Bakr’s presence open. A name in a lineage, a transmission chain or a passing reference alone does not qualify.

Use `asked` when someone asks about a past event or their question prompts the account. Cite the question and enough of the reply to show the connection. In Muslim 1795, Aisha asks whether any day was harder than Uhud. The Prophet’s answer introduces the episode at al-Aqaba. The question identifies her role in the conversation and leaves her presence at the event open. Questions asked during the event itself remain ordinary exchanges.

Use `answered` when the report identifies who replied to a question about the event. Cite the question and reply together. In Bukhari 3887, Anas confirms the mount was al-Buraq when al-Jarud asks. A name in the transmission chain alone does not establish an answer. When accounts differ, preserve the attribution. Bukhari 3856 lists variants, and Bukhari 3678 and 4815 explicitly identify Abdullah ibn Amr as the person Urwah asked.

Run `npm run extraction:discover` to scan the headings and introductory text of both Sahih collections alongside numbered reports. The chapter locator uses the book number and the zero-based chapter index within that book. Discovery joins the heading and text with a newline so the cue and its offsets refer to the same reading. A reviewer checks each name in context. The saved roster entry must match one complete entry in the cited list.

For Badr, al-Bukhari names عتبة بن مسعود الهذلي in «تسمية من سمي من أهل بدر». The graph counts this as participation on the authority of the roster. It assigns no particular action. A shared kunya, a conflicting lineage or an account of absence requires further review. The dashboard uses main’s own roster matches to identify its Sahih baseline. The research reader takes its evidence from the book.

Siyar 1/361 identifies Rifaah as Mubashshir’s brother and distinguishes Abu Lubabah, whom the Prophet sent back to Medina. Siyar 3/221 gives Abu Lubabah’s name as Bashir and reports Rifaah as an alternative. The graph keeps both matches for رفاعة بن عبد المنذر. The host mentioned at Siyar 4/185 remains unidentified because the passage gives only that shared name. Al-Bukhari’s Badr roster identifies Abu Lubabah as Rifaah. The graph preserves this identification as an attributed link and records the Medina appointment separately.

Use `supplication` for a person explicitly named in a prayer. Preserve who prayed and whether the prayer was for or against the person. Check variant names in parallel reports. Muslim 1794 names Umayyah ibn Khalaf, and Bukhari 2934 clarifies the variant in Bukhari 3854. When the catalog omits a person from a passage, record the exact name from the passage with the reviewed identity. The graph checks the text at rebuild time. Links absent from main count only as additions.

For a published story, read every selected passage, including the introduction, later episodes and closing observations. Use `contextual` when the text gives a person a specific action or contribution in that material. Name the episode in the role and cite the exact passage. In Bukhari 4026, al-Zubayr gives a count of those who received shares. Link him to the story and leave his presence at the well open. In Muslim 1807, identify the actions of Ali and Umar as part of the Khaybar account. A story link alone establishes neither attendance nor a speaking turn.

Use `followup` for a later action, recollection or clarification tied to the incident. For example, Bukhari 3998 traces the same spear after Badr. A narrator who contributes to the conversation qualifies for that contribution.

Siyar 3/288 names رفاعة بن رافع بن مالك and identifies his son معاذ. Bukhari 3992 and Siyar 1/360 identify the participant through that son. Siyar 6/181–182 describes رافع بن خديج as too young at Badr and names his son رفاعة. The graph keeps both men named رفاعة بن رافع. **Corrections** covers changed participants and corrections to names or lineage. **Record changes** covers duplicate spellings and fixes to identifiers or transliterations that preserve the person. Classify each reviewed mapping by what the evidence changes. A merge can also fix a factual error, as when the old record treated أبو معيط and أبان as two generations. Count it once under Corrections. **Model improvements** lists cases where main records participation and the research graph documents a different role for the same person in the same battle. The selected sources must support that role. Use **Corrections** when main could keep the passage intact by removing a story tag. This includes a narrator without a separate role and a name used only to identify another person. In Bukhari 4194, the servant reports the theft. His association with Abd al-Rahman ibn Awf gives Abd al-Rahman no role in the incident. Show the chain alongside the passage when available. For example, Bukhari 3886 names Jabir in the chain. The quoted speech belongs to the Prophet. These differences remain unmatched in the exact comparison.

Keep a separate assertion for each source that affirms or denies attendance. Use `ABSENT_FROM` only for an explicit denial. A source that omits a name makes no claim about absence. The reader checks for both predicates on the same person and event within the selected sources. Coverage counts each predicate and pair once, however many citations support it.

Al-Bukhari’s roster names Khubayb ibn Adi at Badr. Ibn Ishaq reports his injury at Siyar 1/342. Al-Dimyati denies his attendance at Siyar 1/445 and attributes the action to another man. The full graph shows both accounts. The Sahih view shows al-Bukhari’s entry alone.

Use `attributed` when a role depends on a contextual identification. State who made the identification and cite the passages supporting it. In Siyar 1/54–56, Julhumah describes an unnamed boy. The research reading identifies him as the Prophet from the biography and the verse that follows the account. Al-Dhahabi gives no explicit grading there. Accepting the reading records this interpretation. It does not authenticate the report.

Also use `attributed` for a named reading when a source describes a role but leaves attendance open. For planning, command or support, record the role the text describes and require separate evidence for participation.

A role without a decision stays proposed. A held mention has no edge. Read the whole episode, including its immediate circumstances and consequences. Check the other reports of the same story before holding a link. Describe only the part the evidence establishes. In Bukhari 3857, Ammar saw Abu Bakr with the Prophet among the early Muslims. All three belong to the story. The passage leaves the moment of conversion undescribed. For example, Bukhari 4407 places the Prophet at Arafah when the verse was revealed. It does not place him in Umar’s later conversation. A conditional appointment supports the appointment alone. The two nonattendance roles absent from main count only as additions.
