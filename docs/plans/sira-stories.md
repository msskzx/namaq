# Sira stories: plan for more, sound ones only

Status: owner said go on 2026-11-22. Batches run in order below.

## What we have today

Eleven stories, each an ordinary event in `data/catalog/events/` with `reports`:
Dimad, Utbah and Fussilat, al-Walid and al-Muddaththir, Abu Dharr, Abd Allah ibn Salam,
Jubayr hears al-Tur, the islam of Umar, the jinn hear the Quran, the night of the jinn,
the jinn of Nasibin, the ifrit in the prayer.

Each report is stored whole, exactly as the book prints it:

- `isnad`: the chain as printed, just before the text.
- `source`: book pages (al-Dhahabi's al-Sira in the Siyar) or one hadith number (Sahih al-Bukhari).
- `grading`: the source's own words placing the report, copied as printed (for example «أخرجه مسلم»).
  None when the source says nothing; a Sahih hadith needs none, the book is the grade.
- `moments`: the text split into short pieces with our title and the people in each.
  Joined back together they must equal the book's text (`data/catalog/events/stories.test.ts`).
- On the event: `people`, `tags` (إسلامهم، سمعوا القرآن، من كلامه ﷺ، فيمن نزلت), and `ayat` recited,
  each ayah with a quoted piece of evidence.

The gate so far has been: a report is used only if it is in one of the two Sahihs, or al-Dhahabi says
one of them has it. Stories that had only Ibn Ishaq's report were left out (al-Tufayl, Hamzah, Salman).
Al-Dhahabi's Sahih-placed reports in al-Sira volume 1 are mostly used up through page 162.

## The idea in one line

Take the stories straight from the sira chapters of the two Sahihs, which the app already holds whole
(`data/hadith/sahih/bukhari.json`, `muslim.json`, built and checked by `scripts/hadith/`), then add
al-Dhahabi's graded reports as second tellings.

## Sources, in order

| Rank | Source | What makes it teachable | Role |
|---|---|---|---|
| 1 | Sahih al-Bukhari: kitabs 63 مناقب الأنصار (3776–3948), 64 المغازي (3949–4473), and the story hadith in 61 and 62 | The book itself | Main story text |
| 1 | Sahih Muslim: kitabs 33 الجهاد والسير (1730–1817), 44 الفضائل, 45 فضائل الصحابة, and story hadith elsewhere (for example 832, 121) | The book itself | Main story text |
| 2 | al-Dhahabi, al-Sira (Siyar, volumes 1–2, already stored) | His own words: «أخرجه البخاري/مسلم»، «متفق عليه», checked in the Sahih itself. A grade of his own, such as «إسناده صحيح», also needs a second named scholar (see "The second scholar") | Second telling, or a story the Sahihs lack |
| 3 | Zad al-Ma'ad (Ibn al-Qayyim) | Mostly no chains | Order and dates of events only, not story text, unless he names a Sahih |
| 4 | Graded by a later scholar: al-Sira al-Nabawiyya al-Sahiha (Akram al-Umari), Ibn Kathir's grading in al-Bidaya | Their stated verdict | Not a source of story text. A verdict can be the second scholar's (see "The second scholar") |

Not used for story text: Ibn Ishaq, al-Waqidi or anyone else without a connected chain, unless a
rank 1 or 2 source places that very report.

## How grading is checked and cited

1. A Sahih hadith: the source line is the book and number (for example «صحيح البخاري، رقم ٤٣٩٢»), linked to sunnah.com.
2. A book report: `grading` holds the author's own words, copied, and the test checks they follow the
   report on the page. No grading words of ours, ever.
3. A report whose source says nothing, or says weak (ضعيف، منكر، مرسل), is not used.
4. The reviewer opens the page or hadith and confirms the grade before the story is accepted.

## The second scholar (agreed 2026-12-25)

The owner asked how we can rely on al-Dhahabi's grade when our copy lacks the editors' work on it. He agreed to this
rule, and said the second verdict comes either from the books, searched by us, or from the editors' footnotes.

1. A report from one of the two Sahihs is taken from the Sahih itself, in its own words. It needs no second grade.
2. Any other report needs al-Dhahabi's grade and a second scholar, named with his book and page, who accepts the same
   report. «صحيح» from one and «حسن» from the other is agreement that it is accepted. Each man's word is stored as he said it.
3. If the second scholar weakens it, both views are written down under their names and the story is left out. We don't
   decide between them.
4. «صححه الحاكم ووافقه الذهبي» names one scholar beside al-Dhahabi, al-Hakim. Ibn al-Salah calls al-Hakim
   «متساهل في القضاء به» (Muqaddima, ed. Itr, p. 22), so we look for another name.

### Where to look for him

A trial on 2026-12-25 read twelve reports by hand. "Print" is the scan of the al-Risala print (archive.org, item
`san25`). The other books were read on turath.io. al-Mustadrak is cited by the Dar al-Kutub al-Ilmiyya edition (turath.io 2266);
the editors' footnotes cite an older one.

| Report | al-Dhahabi | Editor's footnote on the page | Another book |
|---|---|---|---|
| Salim's recitation, Siyar 1/168 | «إسناده جيد» | «رجاله ثقات، وإسناده صحيح» | not needed |
| Zayd's jariyah in Paradise, 1/230 | «إسناده حسن» | «إسناده حسن» | not needed |
| Ibn Mas'ud «غليم معلم», 1/465 | «صحيح الإسناد» | «بل حسن» | not needed |
| Abu Hurayrah's mother, 2/593 | «إسناده حسن» | Muslim 2491, «وسنده حسن كما قال المصنف» | Muslim itself |
| al-Husayn on Umar's minbar, 3/285 | «إسناده صحيح» | Ibn Hajar «صحح إسناده» in al-Isaba 1/333 | not needed |
| Born in the year of the Elephant, al-Sira 1/33 | «إسناده حسن» | al-Tirmidhi «حسن غريب» | Musnad Ahmad 29/422 «حديث حسن، وهذا إسناد ضعيف» |
| Zayd and the idol, 1/73 | «حديث حسن» | only why it is hasan | al-Hakim 3/238 «صحيح على شرط مسلم», on a longer wording. Open, see below |
| The tree that came and went back, 1/105 | «حديث صحيح» | numbers only | Musnad Ahmad 19/165 «إسناده قوي على شرط مسلم» |
| Bilal «أحد أحد», 1/176 | «حديث صحيح» | nothing | Musnad Ahmad 6/382 «إسناده حسن» |
| Burial of Abu Talib, 1/193 | «حديث حسن متصل» | disagrees, and names al-Bayhaqi and al-Nawawi as weakening it | not needed, left out |
| al-Walid hears the Quran, 1/124-125 | no grade here, and he adds that two other routes stop at Ikrimah, «مرسلا». In his Talkhis, on al-Mustadrak 2/550, «على شرط البخاري» | nothing | al-Albani, Sahih al-Sira p. 159, «وهو كما قالا» |
| Utbah hears Fussilat, 1/126-127 | no grade here. In his Talkhis, on a shorter form in al-Mustadrak 2/278, «صحيح» | a page number only | al-Hakim, same place. al-Albani tells it in Sahih al-Sira p. 159-162 with no verdict in his own words. Open |

Zayd and the idol shows why one grade is not enough. On the short wording in al-Sira 1/73, with the touching of the idol only,
al-Dhahabi says «حديث حسن». On the longer wording, which adds the slaughtered sheep and the meeting with Zayd ibn Amr, he
says in Siyar 1/222 «في إسناده: محمد لا يحتج به، وفي بعضه نكارة بينة». The narrator is the same Muhammad ibn Amr. The
editors' footnote there answers him: Muhammad is «حسن الحديث», al-Dhahabi agreed with al-Hakim in al-Mustadrak, and Ibn Hajar
answers the objection in Fath al-Bari 7/142-145. It also passes on al-Busiri's words on the long wording, «رواه النسائي أيضا في
الكبرى بسند رجاله ثقات». We record all of this and decide nothing, so the report waits.

- First search al-Dhahabi's other volumes for the same report. He may grade it differently there.
- Companions (Siyar volumes 1 to 3 of the print, our `v4` to `v6`): we already hold the footnotes, and they often grade. A search
  for grading words and Sahih references finds them on 927 of the 1,692 pages with notes. Start there.
- The sira and the caliphs (our `v1` to `v3`): we hold footnotes for 13 pages only, and the print's own footnotes
  rarely grade. A search of the scan's rough text (al-Sira 1 and the caliphs, 829 pages) found
  grading words on 13 pages, and it can miss some. Reading the whole scan for grades is not worth it.
- When the footnote is silent, look first in Musnad Ahmad, the al-Risala edition (turath.io 25794). Its editors, led by Shu'ayb
  al-Arna'ut, grade the reports in their footnotes. After it come al-Albani's Sahih al-Sira al-Nabawiyya (turath.io 592)
  and Ibn Kathir's own words in al-Bidaya.
- Name the right editor. The sira and caliphs volumes were edited by Bashshar Awwad Ma'ruf (1417/1996), not by the editors
  of the companions' volumes. `source.json` names Husayn al-Asad for the whole book, which has to be corrected before an
  editor's verdict is shown.

Existing stories to bring under the rule when the data work resumes: `the-jinn-hear-the-quran` moves to the Sahih's
wording. `al-walid-hears-the-quran` has both scholars above. `utbah-offers-and-hears-fussilat` still needs a second name:
Ibn Kathir says its narrator al-Ajlah «ضُعِّفَ بعض الشيء» (Tafsir, ed. al-Salama, 7/162).

## Where reports differ

Both are kept whole, each under its own chain, the fullest first and the others folded, as Abu Dharr's
story does today (Ali leads him in one report, he finds the Prophet himself in the other). We never
blend two reports into one text. If a scholar reconciles them, his words are added as a report of their
own, as al-Dhahabi's are on the jinn. Disputed dates go on the event attributed («قيل … عند فلان»),
and a quiz on them has one right answer holding every reading. Two sound sources that disagree are not
an error to fix (R0015).

## What counts as a story

A hadith is a story when it tells something that happened, with people and a sequence: an islam, an
encounter, a battle scene, a sign. A ruling, a short virtue, or a list of names is not, even if it sits
in a sira kitab. Short is fine: Bukhari 4392 is only a few lines (al-Tufayl asks, the Prophet prays for
Daws) and it is the sound part of al-Tufayl's story we had to leave out before.

When the same story comes under several numbers, the fullest is the main report and the others are
folded under it, each whole. A story that belongs to an event we already have (Badr, Hudaybiyyah, the
hijra, the death of Abu Talib) is added to that event; we check the slug exists before writing a file.

## Batches

Each batch: one agent triages every hadith in the range (story or not, which event, which tags) and
writes the stories; a second agent re-reads every report against the book and the grade. With the test
green and the second agent's sign-off, the batch merges without waiting for the owner (standing rule for
data). Each batch is one PR with the triage list in it.

| Batch | Range | Examples (numbers checked against our copy) |
|---|---|---|
| 0 | Code only, done 2026-11-22 | Muslim as a report source; the test reads the built Sahihayn instead of separate hadith files, and the eight Bukhari reports already told were re-split on that text |
| 1 | Makkah: Bukhari 3851–3896, Muslim 832, 121 | Uqbah and Abu Bakr «أتقتلون رجلا» (3856), Abu Bakr's islam (3857), Sa'd's (3858), Sa'id ibn Zayd (3862), death of Abu Talib (3884), Aqaba (3893), Amr ibn Abasah (Muslim 832), Amr ibn al-As (Muslim 121) |
| 2 | Hijra and Madinah: Bukhari 3897–3948 | the hijra (3905), Suraqa (3906), arrival in Madinah, Salman «من رب إلى رب» (3946–3947) |
| 3 | Badr to Uhud: Bukhari 3949–4085, Muslim 1763, 1779, 1800 | the two youths and Abu Jahl (3988), Umar's account of Badr (Muslim 1763), Wahshi and Hamzah (4072) |
| 4 | Khandaq to Khaybar: Bukhari 4097–4249, Muslim 1783–1808 | Jabir's food at the trench (4101), Hudaybiyyah, Dhu Qarad (Muslim 1807) |
| 5 | Fath to the end: Bukhari 4274–4473, Muslim 1775, 1780 | the conquest of Makkah (Muslim 1780), Hunayn (Muslim 1775), Thumamah (4372), al-Tufayl (4392), Ka'b ibn Malik (4418) |
| 6 | al-Dhahabi, al-Sira v1 after p162 and v2 | Second tellings he places in a Sahih or calls sound |

Rough size before triage: 60 to 80 stories across batches 1–5. This is a guess; the triage lists will
give the real count.

Every story shows where stories already show: its own page, «قصص السيرة», the «حياته» of each person in
it, the feed card, and the sira quiz kinds. Nothing new to build on screen for this plan, on the app or
the website.

## Owner's answers (2026-11-22)

1. «حسن» is enough when the source itself grades it so, for example al-Dhahabi's «إسناده حسن» or
   al-Tirmidhi's «حسن صحيح». The card shows the grader's own words. Since 2026-12-25 al-Dhahabi's own grade
   also needs a second named scholar who agrees.
2. A later scholar's verdict does not make a report teachable, not for now. The Sahihs and al-Dhahabi come first.
   Salman's long story waits.
3. Long stories (the Ifk, Ka'b ibn Malik, Salamah at Dhu Qarad) are told whole. Their feed card shows one
   moment or a preview, and a tap opens the whole story.
4. Signs of prophethood (Jabir's food, the split moon) get a tag, but in a scholar's words, not ours.
   The tag is al-Bukhari's own chapter heading «علامات النبوة في الإسلام» (Sahih al-Bukhari, Kitab al-Manaqib,
   the chapter before hadith 3571), and its reference names him. A story takes the tag only when its source
   files it under such a chapter.

## Well-known stories added later (2026-12-23)

The batches read the sira kitabs only, so the page began at the persecution. The owner asked for the well-known
stories that were missing. Seven were added, each with its main report first:

| Story | Main report | Also told | Chapter |
|---|---|---|---|
| The opening of his chest as a boy | Muslim 162, route 261 | | مبعثه ﷺ |
| The first revelation | al-Bukhari 3 | al-Bukhari 4953 | مبعثه ﷺ |
| The revelation of al-Muddaththir | al-Bukhari 4926 | al-Bukhari 4922 | مبعثه ﷺ |
| The call from al-Safa | al-Bukhari 4770 | al-Bukhari 4771 | مبعثه ﷺ |
| The change of the qiblah | al-Bukhari 40 | al-Bukhari 399 | مقدمه ﷺ المدينة |
| The trunk that wept | al-Bukhari 2095 | al-Bukhari 3585, 3583 | قصص أخرى |
| The death of his son Ibrahim | al-Bukhari 1303 | Muslim 2315, al-Bukhari 1043 | قصص أخرى |

- al-Dhahabi tells the change of the qiblah under his heading «سنة اثنتين من الهجرة», so it is on year 2. The first four are
  before the hijra. The trunk and Ibrahim have no year.
- al-Bukhari 6982 tells the first revelation too, with a sentence al-Zuhri passes on without a chain («فيما بلغنا»). It is left out.
- Muslim 160 is left out because our copy has an editor's query inside its text.
- A story may come from a later route of its hadith, as the opening of the chest does. That route must tell the story
  by itself, because many of Muslim's later routes only point to another one.
- What else to read is open: the rest of al-Bukhari and Muslim, and al-Dhahabi's sira after p. 162.

## Tests for new stories

These notes come from the test audit (2026-11-22) and apply to every batch:

- Don't add a test file for one story or one person. Don't pin hand-typed values, such as counts or
  "exactly 3 citations".
- Rely on the general checks that already run over every story: `data/catalog/claimProvenance.test.ts`,
  `data/catalog/events/stories.test.ts` (reports word for word, ayah evidence as printed, only catalog people)
  and `src/lib/catalog/validateCatalog.test.ts`. When a story needs a new rule, write it as a general rule over all
  stories.
- After catalog changes, rebuild with `scripts/battles/buildAppBattles.ts` so `shared/data/events/stories.json`
  and `life.json` match the catalog. No test checks this yet, so check it by hand.
