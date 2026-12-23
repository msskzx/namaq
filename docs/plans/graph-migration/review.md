# Migration review

Keep these questions open until the corresponding reader comparison passes or the owner accepts a documented change. Use only ingested editions for the graph.

## When to resolve each item

The [completion plan](completion.md) separates reader checks from publication decisions. The labels below cover the 27 questions open at the start of the audit.

| Timing | Items | Decision |
| --- | ---: | --- |
| Before merge | 16 | Verify changed answers, citations, source text, dates and navigation. Resolve regressions or obtain agreement on documented differences. |
| Before production | 9 | Confirm scholarly eligibility, approval rules and physical device behavior before go-live. |
| Follow-up | 2 | Review ordering where membership and evidence remain intact. |

If a publication or ordering check reveals a broken reader, lost evidence or an incorrect answer, resolve that defect before merge. For example, check the text and chapter of Bukhari 5097 now. Approval of the new quiz candidate can wait until publication.

## Catalog values in the app

The SQLite migration keeps 32 catalog classifications, 16 with empty source lists,
20 map pins without a matching place relation and two contextual dates.
Review their evidence separately before changing what readers see. A pin locates an
event on the map. It cannot establish a place relation on its own.

## People pilot

[The comparison](../../../scripts/graph/evaluation/phonePeople.ts) matched 341 profiles in book order, their search text, lineage paths and 1,482 relationship and attendance endpoints. All 340 Siyar entries matched across 2,206 pages. The Prophet’s biography uses the Sira volumes. The app suite passed 500 of 501 UI tests on the first export. The saved ayah test timed out when its button became hidden. After moving the Siyar entries into SQLite, all 31 biography tests and the saved ayah test passed. The iOS export includes a 77 MB database. The pilot loads the directory at startup and fetches each book entry when requested.

- [ ] **Follow-up** · The Prophet’s cousins and Ali’s siblings appear in a different order. The same relatives and references appear in both lists. The formatter now encounters people through selected assertions. Check whether these two lists need an explicit order.
- [x] The graph links al-Zubayr to Hakim through Hakim’s entry. In the phone web export, searching for «الزبير» opens his biography. «صلاته» opens «حَكِيْمُ بنُ حِزَامِ» through «ابن عمه». The same link on Hakim’s page opens al-Zubayr. The source decision remains below.
- [ ] **Before production** · Check a clean install, reopening offline, saved items and memory use on a physical phone. The pilot uses Preview decisions. Keep it out of production publishing.

## Phone checks before cutover

The migrated app passed all 502 UI tests on the web export, including the saved comparison. The iOS export packaged the same 223 MiB database as the fresh build. Physical phone checks remain open.

Before migration the app web export passed 499 of 501 UI tests. Both failures repeated with one worker. An isolated export from main at `2dbc8949a` reproduced both failures using the same repository dependencies. That run preceded the People pilot.

- [x] [Home feed](../../../e2e/app/cardLines.spec.ts). The shared card now draws the divider above the first verse when a prompt precedes it. This changes the exception in `b23db07a9c`.
- [x] [Party quiz](../../../e2e/app/party.spec.ts). A late update containing the first word replaced both typed words. The input now recognizes its previous edit and keeps the newer word. The host and guest completed three consecutive runs.
- [x] [Saved comparison](../../../e2e/app/drawingCards.spec.ts). A saved comparison opens both biographies after the feed drops a pair. The comparison no longer shows the Isra as a shared event for Jabir and Anas.

## Publication decisions

- [ ] **Before production** · **Go-live.** Follow [Review and publish](../data-pipeline/plan.md#review-and-publish). Development uses Preview. The graph has 4,124 PROPOSED and 100 DISPUTED assertions and no recorded reviews. The history store has 105 batches, 94 with approval at their current batch revision, and 14 claims marked reviewed. Those flags alone do not tell us who reviewed each graph revision. Keep the records separate. The owner sets the Prod rules at go-live.
- [ ] **Before production** · **Direct support for dashboard links.** In the no-carryover simulation, 1,377 links rely on held assertions, 1,219 on research witnesses alone and three on a mixture. The five documented corrections have no direct edge for the original claim. Cover witness eligibility separately, including the book passages, existing story selections and their attributions. Preserve the dashboard corrections.

## Profile scope

- [x] **Profile membership.** All 341 profiles match the phone in Arabic display order, authored label, entry ID and printed number. A page needs a selected full-name assertion for the subject of a biography and one eligible sex value. Hamamah and both women named Hind remain available for links. Their names occur in other people’s entries. Al-Nuʿman ibn Muqarrin has one profile with two entries, Siyar 4/83 and 5/71 by entry number.
- [x] **Order of name accounts.** Read the authored assertion order for Abu Dharr, Abu al-Haytham, Abu al-Darda and al-Kilabiyyah. Preserve the source for each reading. The comparison checks order as well as membership.
- [x] **Ibn Umm Maktum.** [Siyar 4/360](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/360.md) has «عَمْراً». The phone displays «عَمْرو» as a standalone name. The [profile builder](../../../src/lib/model/appPeople.ts) keeps the exact form in quotations and shows «عَمْرو» with «أهل العراق» as the separate reading.
- [x] **Name and explanation on different pages.** Abu Sufyan ibn al-Harith’s name occurs on [4/202](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/202.md). The account explaining that his kunya was his name appears on [4/203](../../../data/history/sources/siyar-alam-al-nubala-risalah/v4/203.md). The reader retains both locations.
- [ ] **Before merge** · **Names from disputed claims.** Six people have only disputed name evidence. Keep each cited account distinct for al-Harith ibn Kaladah, Bajdad and Jahdar in Thawban’s lineage, Kharijah ibn Zayd, Masruh in Abu Bakrah’s lineage and Mulaykah al-Khuza’iyyah. The rehearsal marks these names and their ties for attribution and excludes them from ordinary story destinations. Check the reader wording and quiz exclusions.
- [ ] **Before merge** · **Names from story roles.** Anas ibn al-Nadr, Dimad and Urwah ibn al-Zubayr depend on existing role evidence with separate identifying reports. Withholding that evidence removed five story links in the first rehearsal. The selector now checks the selected story and identifying report. Verify source navigation at cutover.

## Story links

- [ ] **Before production** · **Proposed verse subjects.** Two complete ranges depend on separate PROPOSED assertions. Aisha at 24:11 uses `siyar-v5-19-aisha#a_a_ifk` within 24:11–20. Kaʿb at 9:118 uses `siyar-v5-107-kaab-ibn-malik#a_29` within 9:117–119. The audit held both ranges when it removed the temporary assertion selections. Review each claim and its citations before production. Keep disputed answers out of quizzes until all accounts are attributed.
- [ ] **Before merge** · **Dashboard scope.** Preview returned 553 involvement links, 190 speaker links, 34 recitation links, 63 verse-to-event links and 33 person-to-verse links. Of the 873 edges, 774 appear under Main links. The other 99 include 95 speaker-to-hadith links and four existing roles. Check al-Harith ibn Hisham and Suhayl ibn Amr in `not-yours-is-the-matter`, Ubaydullah ibn Adi in `the-killing-of-hamzah` and Urwah ibn al-Zubayr in `abu-bakr-defends-the-prophet` against the intended reader lists. The audit lists their edge IDs under `outside` in `.cache/graph/evaluation/story-publication.json`.
- [ ] **Before merge** · **Report scope.** Four speaker links for `islam-of-abu-dharr` also have evidence from a report outside the saved story order. Preview keeps six existing links from Muslim 2473 as a separate reference, including Abu Bakr’s involvement. The saved story order stays unchanged. Confirm that the reader can open the additional account from its book page.

## Story excerpts

- [ ] **Before merge** · **Spacing in the original passages.** The phone and graph use the same words with different spacing in `al-walid-hears-the-quran`, `utbah-offers-and-hears-fussilat`, `islam-of-abu-dharr`, `the-night-of-the-jinn`, `the-jinn-hear-the-quran` and `islam-of-abdullah-ibn-salam`. Keep the source spans intact. Check paragraph breaks on the phone.
- [x] **Abu Dharr’s sequence question** (`SIRA:next:islam-of-abu-dharr:3`). The paragraph break between «وما» and «وجدت» pushed «فدخلت بين الكعبة وأستارها» outside the 150-character cut. The [shared builder](../../../shared/quiz/siraBuilder.ts) counts whitespace runs as one display space and takes the excerpt from the original passage. The graph comparison recovered the opening phrase.
- [ ] **Before production** · **Story review scope.** Decide whether one review can cover the ordered reports and their cited passages together. The rehearsal holds the story if any report is unavailable. No earlier approval was carried across.

## Sira quiz generation

- [x] **Battle names.** The phone builder and graph quiz now share [43 authored labels](../../../data/entities/battleNames.json). The question uses «غزوة حمراء الأسد». The cited passage keeps «انتهى إلى حمراء الأسد».
- [x] **People in revelation questions.** All seven questions have eligible subjects. The [selected passages](../../../data/graph/readings/quiz-passages.json) include «عمه أبو طالب» in Siyar 1/192 and «فقال للوليد: يا عم» in 1/150. These support the choice rule without adding profiles or relations. The question on 74:11 also checks al-Sa‘di, page 896, for the passage through verse 26.
- [ ] **Before merge** · **Changed choices and references.** Inspect the alternatives for the 16 battle questions that differed across three shuffles. Check the same-sex choices for the seven revelation questions and the extra Siyar references for Aisha (24:11) and Kaab ibn Malik (9:117).
- [x] **Before merge** · **Surah labels.** The shared quiz code still uses `shared/data/quran/surahs.json` through the surah name module. The [name module](../../../shared/quran/surahNames.ts) imports the [tracked input](../../../shared/data/quran/surahs.json) directly. A clean checkout includes both files.

## Open discrepancies

- [x] **First pledge at Aqaba.** «العقبة بمنى» finds the first pledge when its selected index includes «العقبة». Keep the shorter wording from Siyar 1/240–241 for display. The longer query is a search alias. All 955 ordered query results match.
- [x] **Banu al-Mustaliq.** The phone accepts 5 AH alone. Preview gives both dates from [Siyar 2/18](../../../data/history/sources/siyar-alam-al-nubala-risalah/v2/18.md). Ibn Ishaq gives 6 AH, Ibn Shihab and Urwah give 5 AH and al-Dhahabi prefers 5 AH. The alternatives exclude both years.
- [x] **Battle of the Camel.** The heading «سنة ست وثلاثين وقعة الجمل» in [Siyar 3/252](../../../data/history/sources/siyar-alam-al-nubala-risalah/v3/252.md) directly supports 36 AH. The quiz uses that passage.
- [ ] **Before production** · **The duel at Badr** («المبارزة»). The [phone selection](../../../data/entities/battles/badr.ts) cites Siyar, volume 1, [page 335](../../../data/history/sources/siyar-alam-al-nubala-risalah/v1/335.md) and shows «أخرجه البخاري». The attribution follows the account on [page 336](../../../data/history/sources/siyar-alam-al-nubala-risalah/v1/336.md) and names Muslim as well. Check the full attribution before publishing. Retain separate locations for the account and attribution.

## Biography references

- [ ] **Before production** · **Al-Zubayr and Hakim ibn Hizam**. The phone uses the legacy reference `siyar-v4-3-az-zubayr#a_cousin_hakim`. The graph already has an incoming PATERNAL_COUSIN relation from `siyar-v6-12-hakim-ibn-hizam#a_hk_cousin`. [Siyar 6/44](../../../data/history/sources/siyar-alam-al-nubala-risalah/v6/44.md) states «وَكَانَ الزُّبَيْرُ ابْنَ عَمِّهِ». Verify the reverse link, attribution and publication eligibility of the proposed assertion. Keep the legacy duplicate retired.
- [ ] **Before merge** · **Suhayl ibn Amr’s lineage.** Keep his own entry as the profile. The [lineage reader](../../../src/lib/model/nasab.ts) uses the longer wording from [Abu Jandal’s entry](../../../data/works/siyar-alam-al-nubala/units/siyar-v4-23-abu-jandal.json), Siyar 4/192. The reopened reader matches the phone’s heading and page reference. Check the visual separation of the heading and quotation during cutover.
- [ ] **Before merge** · **Disputed parents.** All 926 lineage question IDs match. The parent keys differ for Thawban («جحدر» or «بجدد») and Abu Bakrah (al-Harith or Masruh). Preview omits «جحدر» from the alternatives. Keep both accounts attributed and check the wrong answers before cutover.

## Sahih al-Bukhari

- [ ] **Before merge** · **Report 5097**. In the ingested edition `turath-1681`, source unit 7595, volume 7, pages 8–9, «٥٠٩٧ -» precedes the title «بَابُ الْحُرَّةِ تَحْتَ الْعَبْدِ». The [parser](../../../scripts/hadith/buildSahihayn.ts) ends the numbered report at the title. The phone assigns an empty route to the previous chapter in book 67 and displays the report under «ترجمة البخاري للباب» in the [next chapter](../../../mobile/src/screens/hadithKitab.tsx). The research build now returns the same words under number 5097 and removes the duplicate from the introduction. It joins the name «عَبْدُ اللهِ بْنُ يُوسُفَ» across the page turn and keeps both page references. The SQLite checks passed. At cutover, verify the report, chapter, surrounding numbers and search results on the phone.

## Quran word positions

- [x] The printed edition has 77,430 words and the morphology corpus has 77,429. Four verses split one corpus word across two printed words (2:181, 8:6, 13:37, 37:130). Three join two corpus words in print (15:7, 27:20, 36:22). The [shared mapping](../../../shared/quran/quranText/ayahWords.ts) covers every position in both directions. Keep the mapping when moving word lookup and search to the graph.
- [ ] **Before production** · At cutover, check long presses on split and joined words, plus a variant after a quarter marker (4:163). Check existing recitation downloads offline. The comparison verified addresses and default URLs only.

## Offline rehearsal

See the [results and reproduction steps](offline.md).

- [ ] **Before merge** · **Virtue alternatives.** At a fixed shuffle 108 of 140 questions have different choices. The prompts, correct answers and citations match. Preview excludes ambiguous display names from wrong answers, including both men shown as «عبد الله بن الحارث». It derives the family from selected parent links and lineage. Review the changed alternatives. All answers have distinct labels and each group matches the subject’s sex.
- [ ] **Before merge** · **Titles.** Use the source span for `a_au_amin_t`, `a_title_hawari`, `a_a_siddiqa` and `a_ft_sayyidat`. For example, al-Zubayr’s category is «حواري الأمة» and the citation reads «حَوَارِيُّ رَسُوْلِ اللهِ». Keep the category out of the quotation.
- [ ] **Before production** · **Chapter question.** Restoring Bukhari 5097 adds the candidate `bukhari/67/18` under «بَابُ الْحُرَّةِ تَحْتَ الْعَبْدِ». Confirm its eligibility before publication. The other 2,950 chapter rows retain their order.

## Effects of the dashboard corrections

- [ ] **Before merge** · The [phone history reader](../../../mobile/src/lib/graph/history.ts) returns 862 timeline entries. Of the previous 840, 838 retain their dates or undated status. The two held mentions are listed below. The graph adds eight entries for Badr and sixteen across seven stories. Check the three people discussed in `ubaydullah-counsels-uthman` in particular. Each has a cited passage. Their appearance in the account does not imply physical attendance.
- [ ] **Follow-up** · Fourteen battles have different list positions. Main sorted even undated battles by hidden, unreviewed years. The graph sorts by cited year and puts undated battles last in Arabic name order. Check the feed and atlas with this order.
- [ ] **Before merge** · Saqifah (11 AH) and Amwas (18 AH) keep their authored placement and its citations separately from direct year assertions. Check how the phone distinguishes contextual dates. Jamal uses the selected heading in Siyar 3/252.

- [ ] **Before merge** · The phone lists Jabir ibn Abdullah for the Isra and Abd al-Rahman ibn Awf for Salamah at Dhu Qarad. The graph omits both links in line with the dashboard. Jabir and Anas ibn Malik consequently have no remaining shared event in their timelines. The feed omits the suggestion. The saved comparison still opens.
- [ ] **Before merge** · Thawban’s computed lineage stops at his own name. The old line continued with «جحدر». Keep the two reported fathers available with their sources. All existing kinship questions still resolve.

## Existing dashboard decisions

The Badr roster uses the three corrected identities already in the coverage dashboard. It retains both accounts of Khubayb ibn Adi’s attendance. Verify names, links, attribution and saved items during the phone walk. Keep the two story role corrections for Jabir at the Isra and Abd al-Rahman at Dhu Qarad.

See the [migration plan](../graph-reader-readiness.md) for the comparison commands.
