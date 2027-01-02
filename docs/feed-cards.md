# Feed cards and quiz kinds

The owner's rule (2026-11-18): every feature in the app has a card in the home feed,
with a few named exceptions, and a quiz kind where it has something to ask. The plan
with the sketch is "A feed card for every feature"
(https://claude.ai/artifact/93ufQsTcWLn8xY5C8Y5yix). This file is the list in the
repository; update it in the PR that adds a feature, a card, a quiz kind or an exception.

## The row of categories on Home

After «لك» the categories come with the most visual first (owner, 2026-12-31): `MOST_VISUAL_FIRST` in
`shared/interests.ts`. Give a new interest its place there. An interest split out of another names it in
`shares`, and the two take one turn a round in the mixed feed, so a new category does not crowd out the other sciences. The interests picker, the quiz tree and the feed keep the
order of `INTERESTS`.

## Cards in the feed now

Continue reading, today's juz, prayer time, books, scenes (titled by the name on its own picture, with no section's name over it, as a prophet's story is (owner, 2026-12-31): a «مشاهد» scene's card as on the list, its still
picture, its title from the ayah, the surah and ayah, under التفسير; «افتح» opens the scene full screen; `ScenePost` drawing
`DarkSeaCard` from `components/DarkSea`, the list's own card; for «الرحمن» its first page and al-Sa'di's line, `RahmanCard`
from `components/RahmanScene`, sharing that page; for a drawn scene its cover and the first ayah of the cover's page, `DrawnCard` from `components/DrawnScene`), saved and forgotten
ayat, surah openings, a balagha term (من مصطلحات البلاغة: its name, its definition in the scholar's words and one of
al-Suyuti's examples, opening the term's page in «مصطلحات البلاغة»; `TermPost`), a battle's moment (من غزوة …, opening the battle's page), a sira story (the story's name and its year, its chapter's picture in the head's circle, its first report with
the ayat folded under it, opening the story's page), one of the Forty (من الحديث, the text of al-Nawawi, or of Ibn Rajab in the eight he added, for an entry whole
from the Sahihayn, opening the hadith's page; `HadithPost`), a passage of Ibn Rajab's
commentary (من شرح ابن رجب, a paragraph where he explains a phrase of one of those hadith, opening the hadith's page;
`RajabPost` drawn by `components/IbnRajab`, the page's own view), the books that record one of the Forty (من أخرجه, the
start of one al-Nawawi takes whole from the Sahihayn and the «من أخرجه» drawing of each book and number; `RecordedPost` drawn
by `components/HadithBooks`, the page's own view), al-Bukhari's chain for one (من الإسناد, the drawing «الرسم» of his record
for one of those hadith with the start of the saying, opening the hadith's page; `IsnadPost` drawn by `components/Isnad`), a hadith of Sahih al-Bukhari or Sahih Muslim whole
(من صحيح البخاري / من صحيح مسلم, its kitab › bab in the head, Muslim's bab marked «تبويب النووي», drawn by `SahihHadithView`, the
hadith page's own view, opening the hadith's page; `SahihPost`, only once the book is downloaded on the phone), a word of the Quran in its dictionary entry (من المعجم, the ayah with the word lit, a thin rule, the entry's heading letters large and centred with small dots between them («ل · ظ · ي»), then the word's Mukhtar al-Sihah entry whole in a quote bar, its heading included, opening the entry's page; `LexiconPost`, phone only, one word per entry and per ayah; owner picked the layout 2026-12-05), a word of the Quran (من غريب القرآن, the ayah with the words
Ibn Qutaybah quotes lit and his entry whole, opening the word's page, or the ayah's page for a phrase; `GharibPost`, phone only),
a rule of Tuhfat al-Atfal (من تحفة الأطفال, the rule's verses as on the poem's page and «حروفه» where the poem names the letters,
opening the poem at the first verse; `TuhfaPost` from `shared/tajwid/passages.ts`, phone only), a dhikr of the adhkar page (من الأذكار, its times and how often in the
head, drawn by `DhikrBody`, the page's own card body, opening the page at its card; `DhikrPost`, phone only, under الأذكار), a hadith term of al-Bayquniyya (من مصطلح الحديث, the term's name in the head and its card from the terms page, the verses as printed with nothing marked, opening the term on the terms page; `HadithTermPost`, phone only, under مصطلح الحديث), and the quiz cards in `FEED_QUIZ_NAMES`
(`shared/quiz/feedQuiz.ts`): في أي سورة؟, أكمل المتشابهات, سمّع بقية الآية, قارن الموضعين,
أوائل السور, سمّع الآية, ما المعنى؟, في أي مادة؟ (`shared/quiz/lexiconRoot.ts`: a word of an ayah, coloured, and the Mukhtar al-Sihah heading that holds its root, among three headings of the book that look like it; see docs/plans/muajam.md), ما ضدّها؟ and ما اسمه؟ (`shared/quiz/lexiconPairs.ts`: a word and the opposite al-Razi gives it («(الْبَصِيرُ) ضِدُّ الضَّرِيرِ»), and a name al-Razi gives a young animal, a sound or a place («(الشِّبْلُ) وَلَدُ الْأَسَدِ»), each among three wrong choices from the same kind of line; see docs/plans/language-quizzes.md), من معانيها, بمعنى واحد and لا واحد له من لفظه (`shared/quiz/lexiconMeaning.ts`, `shared/quiz/lexiconSingular.ts`: a word and one meaning al-Razi gives it in one word («(الضَّيْغَمُ) الْأَسَدُ»), pick every word al-Razi glosses with one meaning, and pick every word he says has no singular of its own word («(الْإِبِلُ) لَا وَاحِدَ لَهَا مِنْ لَفْظِهَا») among plurals he names a singular for), the four ayah quizzes below, ما المصطلح؟ (`shared/quiz/balaghaTermQuiz.ts`: a term's
definition with its name hidden, four terms to pick from, each choice linking to its definition once answered), the three Tuhfat al-Atfal questions, البيقونية: أكمل البيت (`shared/quiz/bayquniyya.ts`: a verse's first half, its second half among four real halves of the poem, the look-up the poem, then the verse's term card once answered), في قصة مَن هذه الآيات؟ (`shared/quiz/prophetStory.ts`: two or three ayat in a row of a prophet's story that name no prophet and hold a word only his story has, the prophet drawn evenly before the run; the look-up the passage in the mushaf; «افتح» opens the story), السيرة والغزوات (shared/quiz/sira.ts), the five tarajim questions
(أين يلتقي النسبان؟, صاحب المنقبة and ما صلته به؟, `shared/quiz/tarajim.ts`; the nasab question asks only two people the books tie,
directly or through one parent, child, spouse or sibling (`pairTie` in `shared/tarajimGraph.ts`), and says that tie in a
line above the question so the reader knows why the two are asked together (owner, 2026-12-18); في أي سنة كان؟, `shared/quiz/life.ts`:
the year of an event or story of someone's «حياته», or of a person's death (battles are the sira quiz's); two years where
the sources give two, the wrong choices of the same shape, from the five nearest years: 2 or more away for an event, as the sira quiz does, 4 or more for a death, since the
books often differ there by a year or more (owner, 2026-12-23); the look-up his timeline; أكمل النسب,
`shared/quiz/nasabFill.ts`: a person's nasab as boxes, every other one blank, one blank asked at a time from other fathers
the entries name, of the answer's shape; the look-up the nasab written out), مجموعات الصحابة (`shared/quiz/groups.ts`, owner 2026-12-23: pick every one of the Ten promised Paradise,
of the Mothers of the Believers or of the Prophet's daughters ﷺ among six names, and put the four caliphs in order. A group is asked only while the app
holds all of it, `TITLE_COUNTS` in `shared/peopleCards.ts`; the look-up the group's list, and for the caliphs each one's page), بمَ لُقّب؟ and ما كنيته؟ (each its own interest), أسماء النبي ﷺ (several right choices, under السيرة), and the three hadith questions (من راوي الحديث؟, أكمل الحديث and من حدّث به؟: al-Bukhari's chain
with one narrator left out, the wrong choices narrators of other chains named nowhere in this hadith's records;
`shared/quiz/hadith.ts`), في أيّ كتاب؟ (`shared/quiz/sahih.ts`: a bab heading of either Sahih and the kitab it stands in), and أكمل الذكر
(`shared/quiz/adhkar.ts`: a text dhikr of the adhkar page with its last clause or last three words hidden, the wrong choices the
endings of other adhkar said nowhere in it; no Quran passage; «متى يُقال؟» is left out because other sound reports name more
times for some adhkar, so a wrong time could be right), and أين كانت؟ (`shared/quiz/atlas.ts`, under الغزوات: a battle's
name, and the reader taps its place on the atlas's map of its layer, every pin nameless until answered; only places whose pin
stands alone on the narrowest map are asked; the sources the book that places it and GeoNames; «افتح» opens the atlas at the
place; solo only, since a party draws choices as rows).

The ayah quizzes (`shared/quiz/ayahQuizzes.ts`), whose questions are built once by `scripts/quran/buildAyahQuizzes.ts`
(the app and the website only read the bank; hand review in `scripts/quran/ayahQuizReview.json`):
- لأي آية هذا التفسير؟: only on short tafsir entries, al-Sa'di's whole comment on one ayah, never cut, the ayah's own
  quotes hidden («…») until the answer, then filled back in place (owner 2026-12-06); three whole ayat to pick from, the two wrong ones chosen by hand on the same subject (`tafsirChoices`), none saying what the passage says (owner 2026-11-18).
- ما الأسلوب؟: the words al-Suyuti quotes, coloured, and which of his headings he cites them under; wrong headings from
  his other chapters (ITQAN RULE: only places he surely means).
  Once answered, each choice opens its term's definition in a sheet (`TermChips`), from «مصطلحات البلاغة».
- ما إعرابها؟: one word, coloured, and its role (Quranic Treebank), only plain roles its case ending shows.
- كيف يقرؤها؟: a word the ten readers differ on, and how one of them reads it, by al-Shatibiyya or al-Durra, which the question names; half ask a reader who reads as the
  mushaf does. (The sketch asked «من يقرأ بها؟»; with two readings that question is answered by knowing the mushaf is
  Hafs's reading, so it asks the other way.)

من التراجم (`TarajimPost`): a virtue from a converted Siyar entry, in the book's words with who says it and
its page; the head opens the person's page.

صلة (`TiePost`): two converted people joined through someone else, the nearest chain of ties as one sentence
(«صفية أمُّ الزبير، و…») with the pages that state each tie; the head opens «بينه وبين…» with the two picked
(pairs from `linkedPairs` in `shared/tarajimGraph.ts`).

من حياته (`LifePost`): a converted person's «حياته» timeline as his page draws it (the strip of years, the kinds as
chips), the rail a year a line; the head opens his page. Only people whose strip has two years or more (`drawsLine`).

A sira story or hadith told by its speakers opens on its film (`HadithPlays`, owner 2026-12-25): it plays at 1.5× without sound while at least half of it is in view, and stops when it leaves. A tap on it opens it full screen (`/watch`, owner 2026-12-26). «حوار» under the card brings the conversation back. With Reduce Motion or VoiceOver on, the card opens on the conversation.

The people drawings (owner, 2026-11-21; sketch `/mnt/project-files/feed-visuals/sketch-dark.png`, panels 1-3 and 7-9),
phone only (`PHONE_ONLY_KINDS`), lists and rules in `shared/peopleCards.ts`:

- صلة بينهم (`GroupPost`): three to five people of one sira story, one battle's martyrs or those present at it, drawn with
  `TiesChain` when family ties alone join them through at most one person outside the group. «أصهاره» is the same card
  for a man, his wives and their fathers, when there are two fathers or more.
- حياتهما معًا (`LivesPost`): the two seals, then the first year they share with its picture cards (`LivesGlance`, pieces of the «حياتهم معًا» page), for pairs that share a battle
  or an event, spread so one person does not fill card after card.
- ملتقى نسبيهما (`MeetPost`): `NasabTree` for the Prophet ﷺ and the four caliphs, then the pairs the «أين
  يلتقي النسبان؟» quiz asks that the books tie directly (marriage, cousins, companionship; owner 2026-12-06), the tie
  written under the names with its source. A reading card, so a name, not a question; the tree
  itself shows where the lines meet (owner 2026-12-06: no colouring added).
  The nasab page (`NasabSuggestions`, `meetSuggestions`) offers under the tree each drawn person's ties of the same kinds
  whose lines meet his; a tap draws that pair in place of the drawing, never adding, and the pair's tie stands above the
  tree with its source (owner 2026-12-06). Father and child are one line, so never offered.
- Rings (`RingPost`, `RoundRing` in `TiesRing.tsx`): one kind of a person's ties that his full ring folds into a count
  (the Prophet's ﷺ wives, children, cousins), and a title whose holders the data holds whole («العشرة المبشرون بالجنة»).
  Every line in a ring is a tie or a title the book gives; a hadith that names several people is no ring (owner,
  2026-12-12: the two hadith rings drew lines that stood for no relation, and he had not asked for them). A tie the book holds in doubt is left off the drawing and named under it with «على خلاف», opening both
  views. Where a scholar's words settle it (Ibn al-Qayyim: al-Tayyib and al-Tahir are two titles of Abdullah, Zad
  al-Ma'ad 1/101), those words go on that book's line in the references instead, so the card keeps the home layout
  (owner, 2026-11-22; `RING_NOTES`). A ring whose names do not fit the phone's width is not shown.

Inside an interest, a drawn card and a text card take turns (`DRAWN_KINDS` in `shared/interests.ts`, `feedRounds` in
`shared/feedPlan.ts`). These cards add no quiz kind: their questions already exist («أين يلتقي النسبان؟», «ما صلته به؟»).

لقب وصاحبه (`LaqabPost`, interest «الألقاب»; owner picked ج 2026-12-05): the person page's name head (`PersonNames`), a chip
per laqab of theirs (the card's own one chosen, the others switch it), and al-Dhahabi's sentences that give the chosen laqab
(`laqabPassages`, drawn by `Preserved`) with the laqab on the yellow band; who said it is in the sources sheet, not on the card (owner 2026-12-05). كنية وصاحبها (`KunyaPost`,
interest «الكنى»): the kunya large, the person under it, the book's words when they say more. Lists from `shared/tarajimNames.ts`.

The ayah cards (`AyahNotePost` in `HomeFeed.tsx`, lists in `shared/quran/ayahNotes.ts`), each kind under its own interest:
من التفسير (an ayah al-Sa'di explains alone), من البلاغة (an ayah al-Suyuti surely names), من الإعراب (one word's line),
من القراءات. Each is small: the ayah and a little of the book (owner, 2026-11-18). Its «افتح» opens the ayah's page
(`mobile/src/screens/ayah.tsx`) at that book's section, as the saved-ayah card's «افتح» opens the ayah's page
(owner, 2026-11-22: where the ayah is the subject; reading cards still open the mushaf). The recall card's «افتح» opens the
mushaf at the ayah (owner, 2026-12-30: whoever is memorizing needs the page around it).

The drawings built for their pages (owner, 2026-11-20; items and sources in `shared/drawingCards.ts`, the website's
cards in `src/lib/drawingCards.ts`). Each draws the page's own component and its open button opens that page at the item.
An item whose own data names no source is left out:
- نسبه (`NasabPost`, under النسب): the nasab tree with its long runs folded, credited to the entries each name comes from.
- صلاته (`TiesPost`, under العلاقات): the ties ring; a person on it opens his page.
- غزوة … (`BattlePost`, under الغزوات): the battle's map and the two sides' numbers. Jamal, Siffin and Nahrawan show only
  their name, year, place and people, whatever their data holds (`FITNA_BATTLES`); Siffin and Nahrawan have no cited
  year or place yet, so they stay out.
- من الغزوات والمعارك (`BattleYearPost`, under الغزوات, phone only; owner 2026-11-23): one year of the battles timeline with the year
  before and after it on its axis, the year lit, and the year on the atlas's map: in the Prophet's ﷺ years its places lit and the
  earlier years' quiet on the atlas's still frame, a later year its own places only (places too close to tell apart share a pin,
  and no name covers another). Its battles are listed under it, each opening its page; the head, a year or the open button opens
  the battles page («الغزوات والمعارك», `mobile/src/screens/battles.tsx`) at that year, and the map under them opens «الخريطة» (`mobile/src/screens/atlas.tsx`) at it. Items are the years with a cited battle; the line names the
  pages for the years drawn and the books that place every pin.
- الجيشان في الغزوات (`ArmiesPost`, under الغزوات, phone only): the battles whose data cites both sides in the field (now
  Badr, Uhud, al-Khandaq), a row of the battle page's numbers each, tabs «في الميدان | القتلى», a dash where no number is
  cited, and a note where the battle page has another reading of a number.
- من صحيح … (`HadithScenePost`, under الحديث): one scene of a hadith drawn as a chat, only scenes where someone speaks.
- من فواتح السور (`OpeningCardPost`, under الحفظ والمراجعة): one card of «فواتح السور», only those a scholar groups (al-Suyuti);
  our own groupings stay out.
- من القَسَم في القرآن (`OathPost`, under التفسير): the oath's words, sworn words coloured, with the scholar's sentence on it (Ibn
  al-Qayyim, al-Suyuti), so only oaths in `OATH_QUOTES`.
- مسار السورة (`SurahTopicsPost`, under التفسير, phone only): one surah's topics as «التفسير الموضوعي لسور القرآن الكريم»
  (University of Sharjah) divides it, drawn by the shared `SurahTopics` view of the ayah page and the mushaf's topic sheet;
  a row opens the mushaf at that section, «افتح» at the surah's start. No quiz kind in release 1 (owner, 2026-12-13: its
  questions wait for release 2).

## Interests: which card comes when

The feed comes in rounds by the reader's interests (owner, 2026-11-19; plan "Plan: a better home feed with interests",
https://claude.ai/artifact/24iRYmxLcG2ymRuqQqZKR5). `shared/interests.ts` lists the interests under the sections as Ibn
Khaldun names the sciences («السيرة والتاريخ» and some chips are ours, marked `ours`), and **every feed card kind
(`FEED_CARD_KINDS`) and question kind (`FEED_QUIZ_KINDS`) belongs to exactly one interest** (`shared/interests.test.ts`).
A new card or quiz kind goes into an interest's `cards` or `quizzes` in the same PR, with its item list in `LIST_OF`
(`mobile/src/components/HomeFeed.tsx`).

- A round (`feedRounds` in `shared/feedPlan.ts`) has one card from each interest picked (all when none is), content and
  questions taking turns, never two questions side by side and never one interest twice in a row. Each place goes to the
  interest whose cards (or questions) the reader has waited longest for, and inside it to the kind that waited longest.
  The day only breaks ties. So a reader who sees a few cards a day still meets every kind of every interest picked. With
  «فاجئني من غير اهتماماتي» (on by default) one card a round comes from an interest not picked, with «أضفه».
  A kind whose book the reader hid takes no place (`drawable` in `mobile/src/components/HomeFeed.tsx`). A kind with
  nothing to draw today gives up its turn once the reader passes its place.
- A card counts as seen, and its kind as shown, after one second on the screen with at least half of it showing, or half
  the screen filled by it (`shared/onScreen.ts`, `useSeenOnScreen`). A card that was only drawn below the screen does not
  count. The order and the items are read once a visit, so nothing moves under the reader.
- Only three open rules move a card up: what is picked, a question answered wrong comes back, and a story opened goes on
  from where it stopped, also after the app is closed (`feed-opened` in `shared/feedSeen.ts`). Nothing is learned from
  taps.
- A question answered wrong is due the next day and takes the first place a question can have. Each right answer when it
  is due makes the rest longer (1, 3, 7, then 30 days), and after the last one it is gone. A wrong answer starts the rests
  again, and a right answer before the day it is due changes nothing (`shared/quiz/missedQuestions.ts`).
- A dhikr whose only occasions are waking, the morning, the evening or sleep comes in its time: by the prayer times of the
  reader's place, or by the clock when no place is set (`shared/adhkarTime.ts`). Every other dhikr comes at any hour. A line at the card's foot counts it, into the same count as
  the adhkar page, under the time it is now for a dhikr of two times. What is said inside the prayer, or when something
  comes up (illness, rain, a loss), has no counter (`isCounted` in `shared/adhkarCount.ts`).
- Every card walks its own list with what was seen (`shared/feedSeen.ts`), so a card is new until the list is done. Then the
  item seen longest ago comes first.
- The feed stops preparing cards and questions when the reader leaves the home page, and goes on when the reader comes
  back (`homeGate`, a gate of `mobile/src/lib/idle.ts`), so the next page does not wait for it.
- Each card's row under it (owner 2026-11-20, like an Instagram post; the rule is in docs/ship-checklist.md section 4)
  holds, from the right, the button that opens the item in its own reader, the card's tools, «احفظ» (a `card:` bookmark,
  shown in the library and among the saved cards) and share; a «⋯» alone at the left opens a small menu with «ليس من
  اهتماماتي» (`ui/MoreMenu`, `common/MoreMenu`), and a card with no such choice has no «⋯». The open button is the one way to
  the item: the card is not a button for it too. The head (round icon and title) is a button to the card's GENERAL TOPIC
  (owner, 2026-11-22, like a post's name opening its account): the tarajim, a person, the mutashabihat, a hadith book, the
  battles, the Quran tab; no chevron, it dims when pressed (HomeFeed `PostHead` `open`, helpers `topic`/`personTopic`).
  The head's icon is its feature's one icon (owner, 2026-11-22), the same on the feature's page tile, its feed card and its
  question card: `FEATURE_ICON` and `QUIZ_ICON` in `mobile/src/components/featureIcons.ts`. The mushaf has the open book
  with lines of the tab bar, a commentary (tafsir, Ibn Rajab's sharh) the notebook, and who recorded a hadith and who
  narrated it share the chain. Under the row, the source line:
  a book icon and the books the card stands on («المصحف · الإخلاص ٣» for the Quran), a tap opening a sheet with where in
  them (HomeFeed `Post` `source`; a `Reference` inside a card joins it on its own, ui/sourceSlot.ts). The books card is
  the one card with no line: its books are the card. A card from outside the reader's interests is added from its line above («أضفه»). Nothing on screen moves:
  interests are kept for the visit, and a card taken out leaves a line with «تراجع».
- No card is taller than two thirds of the screen (`CARD_CAP_SHARE` in `shared/homeFeed.ts`, owner 2026-11-20): longer
  content stops with a fade and the card's open button opens its page; a card with no page expands in place from its «افتح»
  (owner 2026-12-19, app `CardWithRow` `cap`, website `common/CappedCard`). Every feed card is capped the same way, saved cards and the compare pair included. Nothing scrolls inside a card. Question cards and recall cards
  are never capped: a question shows all its choices, a recall card its whole ayah.
- The reading card, the daily hadith, books, the prayer card and saved items stay outside the rounds.
- One reading card opens Home (owner, 2026-12-25, after three or four cards in a row were about reading): «تابع القراءة» with
  the first rows of its page (three, or two on a screen under 900 points, so the cells clear the tab bar), which stay first because a reader who sees the ayah is drawn to go on (owner, 2026-12-29). Under
  them, side by side (`ReadingCard`, `ui/CellRow`): «تابع الحفظ» while a memorizing place is set, Surat al-Kahf on Fridays, and
  today's juz with «قرأته». The last two keep their own switches.
- «هل تذكرها؟» counts as a question. It takes the first question place in the rounds (`recall` in `shared/feedPlan.ts`), so it
  never stands beside another question. It comes even when no picked interest has questions.
- «هل تذكرها؟» has one button, «سمّع بصوتك» (owner, 2027-01-01, issue #2327, from the picture he approved). A
  tap on the boxes shows the ayah, and the line «المس المربعات لتظهر الآية» says so until it was done once. Writing stays in
  the mushaf. The microphone closes after the last word, when the card leaves the screen, and when another page opens.
  «تذكّرتها» is marked by itself only when every word was said right and no word was shown by a tap. Otherwise he marks it
  himself. In a browser and in Expo Go there is no voice, so only the line is there. The same card is used for
  «سمّع بقية الآية», the openings of surahs and the list «ما نسيته». It has no source line, because the band over the ayah
  already names its surah and number.
- «فضائل القرآن» (owner, 2026-12-25) is one hadith a day from the book of that name in al-Bukhari, with the chapter's name under the
  title. It comes after the first three places and never beside another hadith card (`virtuePlace`). On Fridays it is Muslim 809 on
  Surat al-Kahf with the cave picture (`KAHF_HADITH`). It follows the switches of today's juz and al-Kahf, where these hadith
  were before. It shares its seen marks with the al-Bukhari cards, so neither repeats the other.
- The cards of the two Sahihs take the kitab that has waited longest, then its first hadith you have not seen (`partsInTurn` in
  `shared/feedSeen.ts`, owner 2026-12-25). The day mixes the kitabs that
  waited equally. The Friday hadith leaves no seen mark, or its kitab in Muslim would never get a turn. In number order, 98 of 119 days brought a hadith from the kitab of the day before.
- A card never vanishes when the reader acts on it (owner, 2026-11-22). «تذكّرتها» and «نسيتها» on the recall card
  light up green or in the mark colour. «قرأته» in the juz row gives way to a small ✓ with «تمّ» (owner, 2026-12-30). A second tap
  takes each of them back, and the card stays where it is until the next visit. A juz marked read is left out for the rest of its day.
- Every card has one open button, the same on all of them: «افتح» with the forward arrow (app `ui/OpenButton`), first
  in its row (owner, 2026-11-22). It opens the card's item on its page; a long card with no page opens whole in a sheet
  with it, and there is no «اقرأ كاملًا» link. The head's round icon still tells the card kinds apart.
- A question card (owner, 2026-11-22): before answering, «تحقق» (filled, in the row) and «تلميح» (the look-up, once
  «ابحث عن الجواب»), and «تسميع» only on the recite question. Once answered, only «افتح», which opens the page that
  presents what it asked (a person, a hadith, a term, the ayah in the reader), never the quizzes page. Each choice then
  says what it is where the data has it: whose name or laqab, which hadith a narrator or an ending belongs to
  (`ChoiceQuestion.whereOf`). Every button has its word first, then its icon.
- No switch inside a card (owner, 2026-11-22): a card with two views (the «صلة» and group cards' drawing and words, the
  armies' field and killed) swaps them with one pill in its row naming the other view. A ring draws a tie the book gives
  «على خلاف» with a dashed line, and one «على خلاف» pill in the row opens those ties in the book's words only, with no
  words of ours.
- Every card shares (owner, 2026-11-22): the paper airplane last in its row shares the card as one picture, its head,
  the card as it stands (a question unanswered, or answered with its marks and whose lines) and its books, with no
  buttons (app `ui/CardShare`). A card with its own share keeps it (pair, tree, مشاهد, story). Cards of your own state
  share the Quran only: the recall card its ayah's lines (never what is hidden or whether you remembered), «تابع القراءة»
  its page under the surah's name (not where you stopped). The prayer card shares nothing. A long card shares whole as
  one tall picture.
- On home a card is one colour from its picture down to the next picture, with no frame (owner, 2026-12-24). The pairs of
  colours are `PICTURE_GROUND` in `mobile/src/lib/palette.ts`, and `usePictured` gives a card its palette.
  In dark the colour is darker than the page, so the words stand out and the picture carries the colour (owner, 2026-12-25).
  «تابع القراءة» shows three lines from the page where you stopped.
- The chips over the feed: «لك» and each interest picked; a tap shows that interest's cards alone.
- The website has the same picker (first open, settings, the chip row and its pencil, `src/components/homepage/Interests.tsx`);
  «فاجئني» is the app's alone, since the website's feed has no surprise card.

## Without a card

«ترتيب السور» (the scholars' views on the order of the surahs, 2027-01-02): a card would show one view without the others. «الصلة بين السور» is behind the surah's aim card.

## Cards to add

من ألفاظ القرآن (built in the word-meanings
work as «ما المعنى؟»), من ترتيب السور, موضوعات السورة, أذكار الصباح/المساء,
من ملاحظاتك.

## Quiz kinds to add

أين ترد؟ / ما ضدها؟,
بم أقسم؟, ما السورة التي قبلها؟, مقاصد أي سورة؟, أكمل الذكر, من القائل؟,
في أي سورة ذُكر؟, من المخاطَب؟, and for the battles and events: أين كانت؟ (on the map), متى كان؟ (on the
timeline), رتّب, من شهدها؟ / من أمير السرية؟, فيمَ نزلت؟, أي حدث هذا؟ (next battles PR: they wait for the years, places and ghazwah or sariyyah to be cited, so no quiz asks about a value without its reference)

## Named exceptions

- Audio: a play button on the ayah cards instead of a card of its own.
- Qibla: already on the prayer card.
- «قصص الأنبياء»: a story card opens a prophet's page under his cover picture and the words of its ayah. Only told prophets have one
  (`toldSlugs`), and the rest join as their stories are told. The cards of events wait (`LATER_CARDS`), because they draw events we named ourselves.
- The children's games («للأطفال» in «المشاهد», owner 2026-12-26): a parent opens one and hands the phone over, so they wait on their
  own list instead of the parent's feed. They ask by voice inside the game, so no quiz kind.
- Search, share and videos, settings, «ألوان التجويد», «ما أحفظه», «اهتماماتي»: tools, not content.
- Party quizzes: played with others, not from the feed.
- «الآيات» (the list of surahs and their ayat on the Quran tab): an index into the ayah page, which has its own cards («افتح صفحة الآية»).
- «مشاهد» has no quiz kind yet: what the darknesses stand for differs between the scholars (each shown by name), so a question
  would ask a disputed point. An order question on the layers is a candidate once more scenes exist. The drawn scenes (al-Waqi'ah 57 to 74) hold only ayat and word meanings, which the meaning quizzes already ask. «الرحمن» is still pages
  of ayat and hadith that the Quran and hadith quizzes already ask about.
- Tarajim: the battles have the moment card and the sira stories the story card; the people have «من التراجم», «صلة», «من حياته», «لقب وصاحبه», «كنية وصاحبها», «نسبه», «صلاته», «صلة بينهم», «حياتهما معًا», «ملتقى نسبيهما» and the rings.
