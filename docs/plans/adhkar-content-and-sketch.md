# Adhkar content and sketch

Round 1, 2026-11-17. The owner authorized the selection, tests, source entries,
book-rule correction and dark-mode sketch. The utilities screen, reminders,
counter behavior and search integration wait for the owner's go on this PR.
Nothing here registers a production screen or imports the selection at startup.

## Sources and selection

The text comes from al-Nawawi, *al-Adhkar*, edited by Abd al-Qadir al-Arna'ut,
Dar al-Fikr, revised edition 1414 AH / 1994, one volume,
[Shamela 1956](https://shamela.ws/book/1956). The page-numbered
[digital witness](https://files.turath.io/books-v3/1956.json) supplies the printed
pages and report numbers. These numbers belong to this edition, not the original
collections. Collection names in the data are al-Nawawi's attributions; those
primary collections were not independently collated for this selection.

The second source is Ibn Hajar, *Nata'ij al-Afkar fi Takhrij Ahadith al-Adhkar*,
edited by Hamdi Abd al-Majid al-Salafi, Dar Ibn Kathir, Damascus and Beirut,
second edition 1429 AH / 2008, five volumes,
[Shamela 30108](https://shamela.ws/book/30108),
[digital witness](https://files.turath.io/books-v3/30108.json). Its catalogue warns
that modern supplements and quotations from other works fill some gaps. The
selected passages are in the original author layer, not those supplements or
editor footnotes.

[The typed selection](../../shared/adhkar.ts) holds the exact utterance, source,
occasion evidence, grades and any sourced repetition, instruction or virtue.
[The test witness](../../shared/adhkar/author-excerpts.json) preserves the selected
author passages and the grading context. The test witness is not imported by the
selection or the app. Report 207's Quran wording is omitted as separate fragment
boundaries; the item holds only the positions of surahs 112, 113 and 114.

All 15 items have at least one named sahih or hasan judgment of the hadith itself.
A judgment on the chain alone (al-Nawawi's «بإسناد صحيح», al-Hakim's «صحيح الإسناد»)
is typed `isnad-sahih`, is shown, and never counts as that judgment. No inclusion is a
new Namaq grade or a claim of agreement among every scholar. Judgments of
al-Tirmidhi and al-Hakim are quoted as reported by al-Nawawi, not as checked
transcriptions of those scholars' own books. No al-Albani annotation, Hisn
al-Muslim selection/order, editor footnote or editor heading was copied.

| Item | Occasion | al-Adhkar, volume 1, page / report | Named judgment location | Counter |
| --- | --- | --- | --- | --- |
| `waking-life` | Waking | [19 / 37](https://shamela.ws/book/1956/17) | Ibn Hajar, 1:109, [117](https://shamela.ws/book/30108/117) | None |
| `waking-spirit` | Waking | [20 / 38](https://shamela.ws/book/1956/18) | al-Nawawi there; Ibn Hajar, 1:113, [122](https://shamela.ws/book/30108/122) | None |
| `prayer-peace` | After prayer | [71 / 183](https://shamela.ws/book/1956/69) | Ibn Hajar, 2:252, [827](https://shamela.ws/book/30108/827) | None |
| `prayer-giving` | After prayer | [71 / 184](https://shamela.ws/book/1956/69) | Ibn Hajar, 2:256, [832](https://shamela.ws/book/30108/832) | None |
| `prayer-help` | After prayer | [73 / 192](https://shamela.ws/book/1956/71) | al-Nawawi there (chain); Ibn Hajar, 2:297, [879](https://shamela.ws/book/30108/879) | None |
| `morning-evening-protection` | Morning/evening | [77 / 207](https://shamela.ws/book/1956/75) | al-Tirmidhi, reported there | Three complete selections, each containing all three surahs |
| `morning-by-you` | Morning | [77 / 208](https://shamela.ws/book/1956/75) | al-Tirmidhi, reported there | None |
| `evening-by-you` | Evening | [77 / 208](https://shamela.ws/book/1956/75) | al-Tirmidhi, reported there | None |
| `morning-evening-sleep-creator` | Morning/evening/sleep | [78 / 212](https://shamela.ws/book/1956/76) | al-Tirmidhi, reported there | None |
| `morning-evening-name` | Morning/evening | [78 / 213](https://shamela.ws/book/1956/76) | al-Tirmidhi, reported there | Three utterances |
| `morning-evening-wellbeing` | Morning/evening | [80 / 217](https://shamela.ws/book/1956/78) | al-Hakim, reported there (chain); Ibn Hajar, 2:382, [976](https://shamela.ws/book/30108/976); the collection attribution begins on page 79 | None |
| `sleep-life` | Sleep | [89 / 251](https://shamela.ws/book/1956/87) | Ibn Hajar, 1:109; his explicit return to that grading is 3:28, [1073](https://shamela.ws/book/30108/1073) | None |
| `sleep-side` | Sleep | [89 / 253](https://shamela.ws/book/1956/87) | Ibn Hajar, 3:35, [1082](https://shamela.ws/book/30108/1082) | None |
| `sleep-surrender` | Sleep | [90 / 257](https://shamela.ws/book/1956/88) | Ibn Hajar, 3:45, [1092](https://shamela.ws/book/30108/1092) | None |
| `sleep-fed` | Sleep | [91 / 262](https://shamela.ws/book/1956/89) | al-Tirmidhi, reported there | None |

Report 38 keeps al-Nawawi's judgment on the chain and Ibn Hajar's answer to it.
Ibn Hajar's opening sentence on 1:113 grades al-Tirmidhi's whole hadith, whose
first half (shaking out the bed) the card does not show, so the card quotes his
sentence on the second half instead: «فإن الشطر الثاني ... فالذي ينفرد به من قبيل
الحسن». There is no weak judgment in that comparison. Al-Nawawi's witness also inserts
a later quotation from al-Suyuti in the main text after report 38. That paragraph
is excluded from our author-only witness. See [R0059](../records/R0059-a-later-author-can-be-in-the-main-text.md).

Report 208's two utterances stay separate. The evening text retains the witness's
wording, including its ending, rather than substituting a different edition's
wording. Report 213 uses the al-Tirmidhi version al-Nawawi identifies, including
its virtue. The Abu Dawud virtue variant is not combined with it.

No count defaults to one. In report 183, the three repetitions apply to
istighfar, not to the following salam du'a; this pilot selects only that du'a.
In report 253, the three repetitions apply to dusting the bed, not the du'a.
Neither item gets a counter. The Quran selection's counter counts a complete
reading of the three surahs, never individual ayat. In round 2 it must render
through the agreed Quran module, preserving all mushaf signs.

## Batch 1: morning and evening (2026-11-19)

The owner asked to grow the page toward the report's ~200 graded items, one occasion at a time. The book has 1,263
numbered entries in 336 chapters (Shamela 1956's own numbering). This batch reads every report of «باب ما يقال عند
الصباح وعند المساء» (205–239, pp. 76–85) and adds the twelve whose hadith has a named sahih or hasan judgment, all
checked by `npm run adhkar:check` against both books.

| Item | Report | Named judgment |
| --- | --- | --- |
| `morning-evening-master-forgiveness` | 205 | al-Bukhari's Sahih, as al-Nawawi names it (`in-sahih`) |
| `morning-evening-hundred-praise` | 206 | Ibn Hajar, 2:343, sahih; counter 100 |
| `evening-kingdom` | 210 | Ibn Hajar, 2:355, sahih |
| `evening-perfect-words` | 211 | Ibn Hajar, 2:356, sahih |
| `evening-pleased` | 214 | Ibn Hajar, 2:371, hasan |
| `morning-bear-witness` | 215 | Ibn Hajar, 2:375, hasan; counter 4 («فإن قالها أربعًا») |
| `morning-thanks` | 216 | Ibn Hajar, 2:380, hasan |
| `morning-evening-oneness` | 219 | Ibn Hajar, 2:386, sahih |
| `morning-evening-wellness` | 221 | Ibn Hajar, 2:390, hasan; Abu Bakrah's three times quoted, no counter |
| `morning-fitra` | 225 | Ibn Hajar, 2:401, hasan |
| `morning-evening-living` | 230 | Ibn Hajar, 2:407, hasan |
| `morning-knowledge` | 232 | Ibn Hajar, 2:411, hasan |

Left out, each weak or *gharib* with a weak narrator in Ibn Hajar's or al-Nawawi's words: 220, 222, 223, 224, 226,
227, 228, 229, 231, 233, 235, 236, 237 (only one narrator lifts it to the Prophet ﷺ; the others stop at Abu
al-Darda'), 238, 239. Report 234 is not a dhikr to say. Report 209 (travel before dawn) waits for the travel batch; 218
(at bedtime) came in with the sleep batch as report 261. Where al-Nawawi gives only the start of the other time's wording («أصبحنا وأصبح
الملك لله ...») or says «مثل ذلك», only the time with full printed words is shown, as with report 208.

Two judgments al-Nawawi quotes are not shown because Ibn Hajar answers them on the cited pages: al-Tirmidhi's «حسن
صحيح غريب» for 214 (Ibn Hajar, 2:371: al-Tirmidhi's book has «حسن غريب», «ولم أر لفظة صحيح في كتاب الترمذي») and
al-Nawawi's «بإسناد صحيح» for 225 (2:402: «لا يتأتى الحكم بصحته»). Ibn Hajar's own hasan stands for both. Report
221's times come from Abu Bakrah's own practice («تعيدها حين تصبح ثلاثًا، وثلاثًا حين تُمسي»), which he says follows
the Prophet ﷺ («إني سمعتُ رسولَ الله ﷺ يدعو بهنّ»); both are quoted in its reference. Report 230 names no collection
of its own («وروينا فيه», Ibn al-Sunni's book per Ibn Hajar), so its card lists none.

Three new fields keep the words as printed: `content.parts` (the pieces either side of a narrator's remark or a line
end, joined for display), `noteQuote` (that remark, shown in the reference) and `fixes`. A fix corrects a printing slip
only from a named source, shown in the reference: report 225's «نبِيِّا» reads «نبِيِّنا» from al-Nawawi's own
comment under it; report 214's «نَبِيًَّا» reads as in al-Nawawi's note under it. Two fixes rest on the same words printed in
another hadith of the book, not this one, and say so by their citation: 214's «رَبًَّا» as in report 29, p. 18, and
221's «أعُوذَ بِكَ مِنْ عَذَابِ» as «أعُوذُ» in report 174, p. 68. The second reviewer flagged these two as by analogy.

The website has no adhkar page, so this batch changes the app only; the website's search leaves the adhkar out as before.

## Batch 2: sleep (2026-11-19)

Every report of «باب ما يقول إذا أراد النوم واضطجع على فراشه» (251–282, pp. 89–95) was read. Already in: 251, 253,
257, 262 (and 212's «وإذا أخذت مضجعك»). Added, ten:

| Item | Report | Named judgment |
| --- | --- | --- |
| `sleep-three-surahs` | 255 | al-Bukhari, in Ibn Hajar's words, 3:40 (`in-sahih`): «أخرجه البخاري وأبو داود والترمذي والنسائي»; counter 3 («يفعل ذلك ثلاثَ مرّاتٍ»), Madina page 604 |
| `sleep-baqarah-end` | 256 | the Sahihayn (`in-sahih`); al-Baqara 285–286 |
| `sleep-kursi` | 258 | Ibn Hajar, 3:47, sahih; al-Baqara 255 |
| `sleep-punishment` | 259 | Ibn Hajar, 3:49, hasan, on Hafsa's route with «ثلاث مرات»; counter 3 |
| `sleep-lord-of-heavens` | 260 | Ibn Hajar, 3:56, sahih |
| `sleep-noble-face` | 261 | Ibn Hajar, 2:385, hasan (he refers back to report 218) |
| `sleep-cast-out` | 263 | Ibn Hajar, 3:60, hasan |
| `sleep-kafirun` | 264 | Ibn Hajar, 3:61, hasan; al-Kafirun whole |
| `sleep-created-my-soul` | 273 | Ibn Hajar, 3:71, sahih |
| `sleep-in-your-name-forgive` | 277 | Ibn Hajar, 3:80, hasan |

Report 256 takes `in-sahih` from al-Nawawi's «الصحيحين», which Ibn Hajar confirms (3:41) without a sentence of his own.
For 255 (with its short form 254) Ibn Hajar answers al-Nawawi's «الصحيحين»: this wording is al-Bukhari's and the
Sunan's, and Muslim's is a fuller one given later in the book (3:40–41). So its card names no collection and its
`in-sahih` grade is al-Bukhari, quoted from Ibn Hajar. Report 255 runs from p. 89 to p. 90; its card cites p. 90,
where its action and count are printed.

Left out: 268, whose hasan Ibn Hajar follows with a doubt that its chain is joined («وهذا الكلام يتوقف معه في وصل
الحديث», 3:67); 265 and 269 (gharib, with a matruk or weak narrator), 272 and 275 (weak), 279 (Ibn Hajar grades only other
companions' hadiths of like meaning, not 'A'isha's), 281 ('A'isha's own words, «موقوف»), 254 (the short form of 255), 270 and 271
(the evening words already in from Muslim, report 211), 274 (already in as 212). Reports 276, 278, 280 and 282 describe the practice or its reward
without words to say. Waiting for later: 252 (33/33/34 at bedtime) needs a counter for a sequence; 266 («المسبحات»,
not listed) and 267 (al-Isra' and al-Zumar whole, 186 ayat), both hasan in Ibn Hajar (3:63, 3:65), are recitation habits
too long for a card.

A Quran item with one passage now draws it as the reader does (`AyatRange`, the mushaf's own lines); several whole
surahs still show their whole Madina page.

## Batch 3: after the prayers (2026-11-20)

Every report of «باب الأذكار بعد الصلاة» and «باب الحث على ذكر الله تعالى بعد صلاة الصبح» (179–203, pp. 71–75) was
read, with Ibn Hajar's section on each (Nata'ij 2:263–335). Already in: 183, 184, 192. Added, six:

| Item | Report | Named judgment |
| --- | --- | --- |
| `prayer-ibn-zubayr` | 185 | Ibn Hajar, 2:264, sahih; note «قال ابن الزبير: وكان رسول الله ﷺ يهلّل بهنّ دُبُرَ كُلِّ صَلاةٍ» |
| `prayer-cowardice` | 189 | Ibn Hajar, 2:280, sahih |
| `prayer-three-refuges` | 191 | Ibn Hajar, 2:290, sahih; al-Ikhlas, al-Falaq and al-Nas whole, as al-Nawawi says to read them |
| `prayer-disbelief-poverty` | 197 | Ibn Hajar, 2:309, hasan |
| `maghrib-fajr-refuge-fire` | 201 | Ibn Hajar, 2:326, hasan; counter 7, after maghrib, and «وإذَا صَلَّيْتَ الصُّبْحَ فَقُلْ كذَلِكَ» |
| `fajr-knowledge` | 202 | Ibn Hajar, 2:330, hasan; after subh (the same words said on waking are report 232, a separate card) |

Report 191: al-Nawawi gives «بالمعوذتين», notes Abu Dawud's «بالمعوذات», and says to read al-Ikhlas with the two.
In the Nata'ij Ibn Hajar questions that: «وفيه نظر لاحتمال أن يراد بالمعوذات آيات السورتين» (2:291). In Fath al-Bari,
though, he says he first allowed the two-surah reading and then saw that «المعوذات» means the three:
«ثم ظهر من حديث هذا الباب أنه على الظاهر، وأن المراد بأنه كان يقرأ بالمعوذات أي السور الثلاث» (Fath al-Bari, Salafiyya
ed., 9:62, https://shamela.ws/book/1673/5151). There he also cites 'Uqba's own hadith in the three Sunan, Ahmad, Ibn
Khuzayma and Ibn Hibban: «قل هو الله أحد، وقل أعوذ برب الفلق، وقل أعوذ برب الناس تعوذ بهن … اقرأ المعوذات دبر كل
صلاة فذكرهن». The commentaries of al-Qari (al-Hirz al-Thamin, quoting Ibn Hajar: «وهو المعتمد») and al-Saharanfuri's notes on
al-Bukhari («أو هما والإخلاص على التغليب وهو المعتمد») say the same. So the card shows the three surahs, as al-Nawawi
says. Each surah is drawn from its title as the reader draws it; the bedtime three (255) are drawn the same way, which
gives the same lines as the whole page did.

Report 189: Ibn Hajar's graded route (2:280) adds «وأعوذ بك من البخل»; the card shows al-Nawawi's words as printed.

Report 197 names no collection (al-Nawawi's «وروينا فيه» points back to Ibn al-Sunni's book), so its card names none.

Left out: 200 (ten tahlil after subh): the «هذا حديث حسن غريب» on 2:321 is al-Tirmidhi's, and Ibn Hajar follows it
with «كذا قال الترمذي … وهي غلط؛ لأن سنده مضطرب، وشهر بن حوشب مختلف في توثيقه» (2:321–322). 193 (Ibn Hajar: Zayd al-'Ammi is weak, 2:301), 194 (gharib; 'Ubayd Allah b. Zahr and 'Ali b. Yazid weak,
2:302–303), 195 (gharib; Abu Harun very weak, 2:305–306), 196 (Abu Malik al-Nakha'i weak, 2:308). 203 (Suhayb): Ibn
Hajar grades his fuller route sahih (2:333), and that route places it «أيام خيبر» with «ولم يكن يفعله». Our reading,
not his words, is that it was a supplication of those days rather than a daily one after fajr, so it waits. 198 has no set words (praise, then prayer on the Prophet ﷺ, then any du'a), and
al-Nawawi calls its chain weak where Ibn Hajar calls it sahih (2:311). 179 is said inside the prayer; 180–182 and 199
describe the time or the reward with no words to say. Waiting for a sequence counter: 186, 187, 188 (33 each, then the
tahlil that completes the hundred) and 190 (10 each).

## Batch 4: waking (2026-12-04)

Every report of «باب ما يقولُ إذا استيقظَ مِن مَنامه» (36–42, pp. 19–20) was read, with Ibn Hajar's section on each
(Nata'ij 1:109–122). Already in: 37, 38. Added, one:

| Item | Report | Named judgment |
| --- | --- | --- |
| `waking-night-forgive` | 42 | Ibn Hajar, 1:118, hasan |

Ibn Hajar's graded route (1:118) reads «إني أستغفرك» and «وأسألك أن ترحمني»; the card shows al-Nawawi's words as
printed, as with report 189. Mistu's edition prints this hadith twice (p. 67, and again with the sleep adhkar, p. 178),
so the check is pinned to p. 67, where it reads «وبحمدك» after «سبحانك اللهم»; ours is kept and the difference is
recorded in `shared/adhkar/second-witness.json`.

Left out: 39 (Ibn Hajar, 1:115: «هذا حديث ضعيف جدًا»), 40 (1:118: «هذا حديث غريب», with a disputed narrator and one he
could not trace). 36 names no words to say. Waiting for a sequence counter: 41 (ten each of takbir, tahmid, «سبحان الله
وبحمده», «سبحان القدوس», istighfar, tahlil and the refuge; Ibn Hajar, 1:120, hasan), with 252, 186–188 and 190.

## Dark-mode sketch

The sketch imports the real app Card, Tabs, TopBar, Reference, Button, IconButton,
Amiri Text and the reader's MushafPageView. It uses the dark palette, one card
colour and right-aligned text.

- Each occasion tab lists all of its items, not a sample.
- The Quran item shows Madina page 604 whole, since al-Ikhlas and
  al-Mu'awwidhatayn fill that page. It goes through the reader's own page view
  with the Hafs font, so nothing stores Quran text.
- A virtue shows under the text only where the hadith states it, in quotation
  marks. The counter shows only where the hadith states a count.
- Each card ends with its own collapsed reference (book, page, report, the
  collections al-Nawawi names). Opened, it quotes al-Nawawi's words on when and
  how often, then every grade in the scholar's words with its own book and page.
  There is no source sheet: the owner's rule is one collapsible reference per
  section.
- The bell for the fajr and asr reminders sits beside the tabs on the morning and
  evening tabs only.
- The icon row at the top only shows where the fourth icon sits. Round 2 adds it
  to the real UtilityPicker.

![Morning, all items](../screenshots/adhkar/morning-dark.png)

![A card's reference opened](../screenshots/adhkar/reference-dark.png)

![Sleep](../screenshots/adhkar/sleep-dark.png)

![After prayer: no counters](../screenshots/adhkar/prayer-dark.png)

The [sketch source](../../mobile/sketches/adhkar/index.tsx) is outside `src/app/`.
Render it independently without changing production routes:

```sh
node mobile/sketches/adhkar/render.mjs
node e2e/serve.mjs /tmp/namaq-adhkar-sketch 8093
```

Open port 8093 in a browser set to dark mode. The renderer temporarily selects
this sketch as the Expo Router root and removes its temporary config afterward.
It refuses to overwrite an existing dynamic config. Screenshots are the Expo web
render at 390 wide, not iOS or Android device verification.

## Limits and handoff

This is a small selection, not a complete occasion collection. The following are
left out rather than supplied without the requested source evidence:

- The separate three-istighfar card from report 183 and the multi-part counted
  tasbih sequences after prayer and at bedtime. They need sequence-specific
  counter units, not a count copied onto the following du'a.
- Ayat al-Kursi and the last two ayat of al-Baqara at bedtime. Their Quran
  references, full supporting report and named-grade scope need their own
  entries. They are not claimed to be absent from the book.
- Optional additions or alternate virtues/counts where this selection does not
  carry a matching strong judgment for that exact variant.

The data tests compare every displayed utterance, occasion, count, instruction,
virtue and grading quote to the saved author-only witness. That file was made
from the books, so the tests check the data against it, not against the books.
They also check each rank against the words of its quote, each Nata'ij link
against the page it names, and that each Nata'ij passage is about the item's
own hadith. `npm run adhkar:check` downloads both books and checks every string,
printed page and link against them; it passes for all 43 items. They also test all
occasion selectors, exact-id selection, variant separation, Quran positions and
counts that belong to an action instead of the following utterance. These are
ordinary content/behavior tests, not a proposed architectural guard.

Round 2 will add the fourth utilities page, a React-state-only counter resetting
on card change, blur and background, opt-in fajr/asr reminders in the shared
60-alert/14-day budget, separate cancellation keys, and exact-card search. It
will use the existing Quran text pipeline for Quran selections. No audio,
whole-book reader, stats, history or review labels are planned. No new pipeline
or guard is authorized by this sketch.
