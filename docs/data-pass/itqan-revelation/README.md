# al-Itqan: where and when the ayat came down

This is a full reading of one part of al-Itqan by al-Suyuti, volume 1, pages 36 to 90 of our edition. It covers the chapters on Makki and Madani, at home and on a journey, by night and by day, summer and winter, in bed and asleep, and on earth and in the sky. The ties in «What is saved» feed the database. The rest is a reading, and its relation names are provisional.

## Files

- `text.txt` has the text, cut into numbered paragraphs with their pages.
- `labels.md` and `format.md` are the label list and the instructions, as both readers had them.
- `a/reading.txt` and `b/reading.txt` are the two readings, made apart from each other.
- `settled-facts.txt` has the facts after the two readings were compared. The last field names the reader or readers who found the fact. A judgment names the paragraphs it covers, such as `(covers 18)`.
- `views.md` shows the surahs with more than one view and the places named, taken from the settled facts by a script.

## Time

| Step | Time |
| --- | --- |
| Reader A, reading and quote check | 11 min 20 s |
| Reader B, reading and quote check | 10 min |

The text has about 9,200 words. The readers worked at the same time and saw nothing of each other's work. I did not time the comparing and settling.

## What the two readings show

- The readers gave the same place for almost every ayah that has one, and nearly the same excepted ayat. These are the safest facts here.
- Most differences are in how a fact is named, or in whether a reader also wrote a fact that follows from another one.
- «نزلت بمكة» is kept as a place and never turned into a Makki class. The book itself gives three definitions of Makki, so the two are different claims.
- A fact only one reader found is kept and marked with that reader, unless a kept fact already says the same thing under another name. A single reader would have missed these.
- I dropped reader B's Makki and Madani classes in 18 where the text only says «نزلت بمكة» or «نزل بالمدينة». The places are kept.
- Reader B took «فاتحة الكتاب بمكة» (24) as a claim about surat al-Fatihah. The sentence means the opening of any surah, so that fact is dropped.

## Check against outside data

I compared the result with the Tafsir Center's notes on each surah (`quran.db`, CC BY 4.0), used only to look for misses. Every surah for which those notes cite this part of al-Itqan has a fact in ours. This shows that no surah was skipped. It does not show that every view on a surah is there. No wording from those notes is in these files.

I also listed every stretch of 14 words or more that no fact quotes, and read the list. They are chains, the openings of reports, and surah names inside the long lists, whose facts are recorded.

On 24 December 2026 a script compared the facts with that list and with Quranpedia's reports. The answers are in `list-answers.txt`, and the numbers are in [the guide](../README.md). It found nothing we had missed.

## Settling still needs its own check

One worker compared and settled the readings. The review on the pull request found two ayah numbers in 136 that both readers had right and the settling wrote over, and one lost disagreement (134 and 135). All are fixed. The settling script should refuse a subject that neither reader wrote.

A quote does not always carry the whole claim. In the poem (40 to 68) and in the long lists, the class or the place is said once, in an earlier line of the same passage. The holder is the first person who tells the view, and "passed on by" is the nearest person after him.

I did not settle the readers' labels or their speaker lines. Both are in the two readings as written.

## Left open

| Paragraph | Question |
| --- | --- |
| 18 | It names five ayat at the end of al-Shu'ara, but the ayat it quotes are four in the Hafs count. |
| 18 | It speaks of two ayat in al-Muzzammil, but the ayah it quotes is one in the Hafs count. |
| 18 | al-Saff and al-Taghabun appear in both the Makki and the Madani list. Both are kept. |
| 28, 66 | Ibn al-Hassar counts twelve disputed surahs, and 66 lists eleven. The twelfth is al-Fatihah (37). |
| 24 | «فاتحة الكتاب بمكة» may be a misprint for «فاتحة سورة بمكة». It needs the printed page. |

Some ranges are not certain, because the text says only «آخرها» or «الآيات». They have a question mark before the ayah, for example `?64:14-18`.

## Changes the next reading needs

- Add a relation for an ordered list of surahs. The book gives whole lists of the order of revelation, and pairs of "before" and "after" do not hold them well.
- Add a way to record "either this or that" as one view.
- Give a rule for «أول السورة» and «آخرها» when no ayah is named.
- Allow an exception that gives only a number, such as «إلا عشر آيات».
- Keep words such as الجمهور, الأشهر and المشهور as the holder, in the book's words. They are not people.
- Say that «الصحيح» and «الصواب» and «المختار» are the author's own verdict when he names nobody.
- Allow a subject that is a group of surahs, such as المفصل.
- Say whether a reader writes a fact that follows from another one. This caused the largest difference between the readers.

## More that can come from the same reading

The readers also marked these, and they were not in the first plan:

- the judgment on a report's chain, tied to the facts in that report, such as «بسند صحيح» or «حديث منكر»
- the reason a scholar rejects a view, tied to that view
- the book each report is cited from, which gives a list of al-Suyuti's sources
- the general rules for telling Makki from Madani, each with its holder

## What is saved

`data/works/al-itqan/units/itqan-v1-hadari-safari.json` holds the ayat of the second نوع, الحضري والسفري (1/73 to 1/80), that came down at a named place or during a known event. Each view is its own tie, resting on al-Suyuti's words, with the person who tells it as printed. These people are not matched to our records yet.

Which ayat a passage is tied to:

- A quoted ayah is tied by itself, also where the text goes on with «الآيات» (254 for 9:42, 260 for 22:19), because the book does not say where the run ends.
- «أول السورة» is tied to the first ayah (5:1, 8:1, 48:1). That is the least the words cover.
- Where the book itself gives the run, the whole run is tied: 22:1-2 and 30:1-5 on the same pages, and 96:1-5 from the hadith on 1/91, «حتى بلغ: ما لم يعلم». That page is outside this chapter, so the unit cannot quote it, and only this line records it.

Paragraph 247 says «إنه كان في غزوة بني المصطلق» of the occasion on which 5:6 came down. It is tied for the three it names, Ibn Abd al-Barr, Ibn Sa'd and Ibn Hibban. The objection that follows it, from «بعض المتأخرين», names nobody and is not tied.

The words were checked against a scan of Abu al-Fadl's edition in another printing. Three misprints of our copy are corrected from it, and `source.json` of the edition lists them.

Left out of it, and why:

| Paragraph | Reason |
| --- | --- |
| 230, 248 | They name no ayah's place or event. |
| 233 | It names no place or event for 2:196. |
| 243, 267 (first view), 273, 274, 275, 277, 278 | They are about a whole surah, which cannot be tied yet. |
| 231, 246 (second wording) | The view is "either this or that", and one tie cannot hold it. |
| 235, 261, 266, 269 | The view has no name («قيل»، «بعضهم»). |
| 238, 241, 242 (second view), 253, 259 (first view) | The journey has no name («في بعض أسفاره»، «في مسير له»). |
| 244 and 245 (Ghadir Khumm) | We have no such event, and al-Suyuti says neither report is sound. |
| 250 | The event is «غزوة بني أنمار», which we have no record of. «ذات الرقاع بأعلى نخل» can be the battle or a place, and needs a commentary. |
| 251 (the time) | «عقب الوقعة» is after the battle. The place is saved. |
| 256 | It came down after he ﷺ descended from Thaniyyat Usfan, at his mother's grave. The place of the grave is not named. |
| 270 | «سفره إلى المدينة» does not say which journey. |
