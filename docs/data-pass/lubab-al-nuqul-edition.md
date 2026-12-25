# The edition of «لباب النقول» we read

Research for #1939, 2026-12-24. The book is al-Suyuti's «لباب النقول في أسباب النزول».

## Recommendation

Keep the online copy (turath 2247) and correct it from the scan of the Mallah press print (Damascus). Cite the Dar al-Kutub al-Ilmiyyah pages, which the online copy carries.

Don't take the words from Abd al-Razzaq al-Mahdi's edition. It is the best one for grading, but it changes al-Suyuti's wording, mostly without a note. Use it to look up a report's grade and to find misspelled names.

No edition we opened says which manuscripts it used. That is a limit of this choice. The book is still usable, because three prints let us tell a typing mistake from the book's own wording.

## The printed editions

| Edition | Editor | Manuscripts | Grading of the reports | Text or scan |
| --- | --- | --- | --- | --- |
| Mallah press, Damascus, first printing, undated (a library copy has 1959 in pencil) | None named | Not stated | Only al-Suyuti's own | [Black and white scan](https://archive.org/details/Heliopolis1957_gmail_20180403), [colour scan](https://archive.org/details/20241224_20241224_0528) |
| Dar al-Kutub al-Ilmiyyah, Beirut, 220 pages | Ahmad Abd al-Shafi | We could not see the print | Not in the online copy | [turath 2247](https://app.turath.io/book/2247), [Shamela 2247](https://shamela.ws/book/2247). We found no scan |
| Mu'assasat al-Kutub al-Thaqafiyyah, Beirut, 1422/2002 | «المحقق», no name | Its notes cite «الأصل» and never say what that is | Sources for some reports | [Scan](https://waqfeya.net/book.php?bid=3476) |
| Dar al-Kitab al-Arabi, Beirut, 1426/2006 (preface 1423) | Abd al-Razzaq al-Mahdi | Not stated. Notes cite «النسخ» | A note on nearly every report, most with a grade | [Scan](https://quranpedia.net/book/25817), [typed copy](https://muhaddith.org/ar/b/asbsy) |
| Dar Ihya al-Ulum, Beirut | Not stated in the copy | Not stated | None | [Word file](https://quranpedia.net/book/16229) |

- The typed copy at muhaddith.org names another publisher and editor. Its words and page numbers match al-Mahdi's scan on the pages we checked, so we treat it as his edition.
- The Dar Ihya al-Ulum file is not usable. It has 49,259 words where turath has 60,461, and whole reports are missing.
- The 2002 edition leaves out al-Suyuti's opening lines. At 76:8 it prints «ابن عباس» where its «الأصل» has «ابن جرير», with no source for the change. al-Mahdi corrects the same name to «ابن جريج» and cites al-Suyuti's «الدر المنثور».
- [alreq.com](https://app.alreq.com/ar/authoredbooks/authoredbook/08d7c09a-ad7e-ee58-e2a6-086745e2bf25) lists 22 manuscripts of the book and no university thesis on it. It also lists a Dar al-Ma'rifa print edited by Abd al-Majid Tu'mah Halabi, which we did not see.

## Ten pages compared

We took every 22nd page of the online copy, from 10 to 208, and read it against the Mallah and al-Mahdi scans. We used the 2002 scan for some of the disputed words. The ten pages hold 2,772 words. Spelling habits (الحرث and الحارث, ابن and بن, hamzas that don't change the word) don't count. Neither do the full ayat that al-Mahdi prints as headings.

| Online page | Mallah page | al-Mahdi page | Mistakes in the online copy | al-Mahdi's wording differs from Mallah |
| --- | --- | --- | --- | --- |
| 10 | 10-11 | 14-15 | 1 | 8 |
| 32 | 37-38 | 40-41 | 4 | 5 |
| 54 | 64-65 | 66-67 | 2 | 5 |
| 76 | 91-92 | 91-92 | 8 | 3 |
| 98 | 118-119 | 118-119 | 3 | 0 |
| 120 | 144-145 | 143-144 | 2 | 5 |
| 142 | 171-172 | 169-170 | 3 | 2 |
| 164 | 197-198 | 196-197 | 2 | 2 |
| 186 | 222-223 | 225-226 | 3 | 1 |
| 208 | 247-248 | 252-253 | 1 | 0 |
| Total | | | 29 | 31 |

**The online copy.** It has 29 mistakes, about 1 word in 100, so expect about 600 in the whole book. Some are easy to see, such as «قلم يوجد» for «فلم يوجد» and «حابر» for «جابر». Others change the meaning and look normal: «وخرج من أهل البيت أحد» for «ولا خرج» (p. 142), and «ضاحية» for «خاصة» (p. 142). Because there is no scan of that print, we can't say whether the mistakes are the printer's or the typist's.

**al-Mahdi's edition.** Only 2 of the 31 differences have a note. Some are right as history, such as «الباوردي» for «البارودي» and «الغطيفي» for «الغطفاني». Others put words from the source books into al-Suyuti's text. On p. 143 he adds a whole sentence («كان من أسلم بايع على الإسلام…») that neither the Mallah print nor the 2002 print has. On p. 170 he puts an ayah heading in the middle of the report of the Ifk.

**The typed copy of al-Mahdi.** We found 4 faults on the same ten passages, all in the ayat. One ayah came out as loose letters.

## How to correct the online copy

1. Compare turath 2247 with the typed copy by script. The script lists the places where the two differ.
2. Look at each place in the Mallah scan. If Mallah has the right word, that is the correction, with its page as the source.
3. If Mallah agrees with turath, keep the word. al-Mahdi's different word is not a correction.
4. If all the old prints misspell a name, correct it only from a named source. al-Mahdi's notes often point to one.
5. Take the ayat from our mushaf by their key, never from these copies.

A mistake that both online copies share will not show in step 1. The two readers of each section should keep the Mallah scan open.

## The corrected copy

[text-decisions.json](../../data/books/lubab-al-nuqul/text-decisions.json) holds the corrections. The pinned copy (`turath-2247` in `data/inputs.lock.json`) stays as downloaded. [lubab.ts](../../scripts/books/lubab.ts) checks the records and applies them. `lubabPages()` returns the corrected pages, and it stops if the wrong words of a fix don't occur exactly once on their page.

A record has one of two decisions, and names the page of the print that settles it:

- `fix`: `wrong` and `right` with a word or more around them. The witness is the Mallah print in 528 of the 1,104 fixes. 504 change only a hamza, a final ي or ى, or a final ه or ة, such as «يعلي» to «يعلى» or «فانزل» to «فأنزل». The Mallah print drops many of these marks, so their witness is al-Mahdi's page. We leave the word alone where the Mallah print shows the mark as our copy has it. In 75 the Mallah print has the same mistake, mostly in a name. Those follow al-Mahdi, most of them with a second book, and the note says so. Two fixes can share one record, so these counts overlap a little.
- `kept`: the two typed copies differ here, the print was opened, and our word stays. `after` holds the five words before the place, and `theirs` is al-Mahdi's word.

`npx tsx scripts/books/lubabDifferences.ts` compares the corrected text with the typed copy of al-Mahdi, and writes every difference with no record to `.cache/lubab-differences.json`. It prints 0 today. The first run downloads 920 pages. It leaves out by rule the ayat (runs of four words found in the mushaf), al-Mahdi's surah headings, spellings such as الحرث and الحارث, and a difference made only of set words such as «الآية», «قوله تعالى», the honorifics and the sign «ك».

We ran it once without the rule on set words. It showed 661 more differences. We compared them with the scan's machine-read text, looked at 186 of them on the scan itself, and fixed 10, such as a missing «الآية» (p. 34) and an extra «الصلاة» (p. 112).

The rule on ayat can hide a missing word inside a quoted ayah, as on p. 111. We listed the short differences inside ayat once and looked at the doubtful ones on the scan. That gave one more fix, «المؤمين» (p. 81).

**What the online copy adds.** The copy has 107 ayah numbers in square brackets that are not in the print. `lubabPages()` takes them out. Its surah headings are also not always al-Suyuti's: «سورة الإسراء أو بني إسرائيل» is «سورة بني اسرائيل» in the print. Don't quote a heading as his words.

**What it can't show.** A mistake that both typed copies share is not a difference, so it shows only when someone reads the page against the scan. We did this on 17 pages of the Mallah print, picked by a random seed, about 3,800 words:

| Pages | Mistakes found | What we did |
| --- | --- | --- |
| 29, 50, 73, 85, 107, 198, 202, 234, 235, 245 | 1, a missing «قال» (p. 198) that we had kept by mistake | Checked all the kept places again with the scan's machine-read text, and fixed 12 more. The same check showed that pages 258 to 261 had no decisions, so we read them too |
| 7, 45, 131, 158, 215, 217, 248 | 2: «عاصم بن عمرو» for «عاصم بن عمر» in all the copies (p. 131), and a «أن» that we had wrongly changed (p. 215) | Fixed the name, looked at all 72 changes between «أن» and «إن» in the scan, and took back 15 |

That is about 1 mistake in 1,300 words before the last fixes, against 1 in 100 in the online copy. The second reader then read 14 other pages (15, 52, 105, 108, 112, 117, 119, 125, 145, 146, 148, 168, 228 and 260, about 3,000 words) and found one mistake in the words, «أخرج الآيه» for «الآية أخرج» on p. 145. The same review also found a few wrong hamzas elsewhere, so we compared the spelling of every word with al-Mahdi's copy. The first reviewer read 8 pages (26, 75, 111, 206, 210, 247, 249 and 259, about 1,600 words) and found a missing «عليه» on p. 111 and «فآخذتهم» for «فأخذتهم». That review also found 17 spelling fixes that went against the Mallah print, such as «أمة» (a slave woman) changed to «أمه» (his mother). We looked on the scan at every spelling fix that turns one real word into another, and took back 18. Expect a few dozen still in the book. Where both typed copies agree and the Mallah print has another good wording, such as «في المعروف» and «بالمعروف» (p. 73), we kept ours and did not count it.

## What al-Suyuti says about sound and weak reports

His introduction lists six things that set his book apart from al-Wahidi's. The fourth is «تمييز الصحيح من غيره والمقبول من المردود» (p. 6). He does this in some places only. By a script count over the 1,224 numbered reports in al-Mahdi's edition:

| What the report has | Reports |
| --- | --- |
| A word of judgment, such as «بسند ضعيف», «وصححه» or «مرسل» | about 170 |
| No such word, but it opens with al-Bukhari or Muslim | about 100 |
| Neither | about 950 |

The count is rough, because a script can take a word like «ضعف» from the report itself. The main point holds. **His silence is not a grade**, so «sound reports only» can't rest on this book alone.

Two more of his rules matter when we read:

- «نزلت في كذا» often explains the ayah and is not the cause of its revelation. When one report says this and another names an event, he takes the one with the event (p. 5).
- A report from a Tabi'i is mursal. He says it may be accepted if the chain to the Tabi'i is sound and he is one of the tafsir imams who learned from the companions, or if another mursal supports it (p. 5).

## How we show a report

| Report | In the data | In the app |
| --- | --- | --- |
| In al-Bukhari or Muslim | Tied to our own copy of the hadith | Shown, in the collector's own words |
| al-Suyuti calls it sound or good, or quotes a scholar who does | Saved with his words and whose judgment it is | Shown, with that judgment |
| He calls it weak, or says the chain is broken | Saved with his words | Not shown in release 1 |
| Mursal, with no other judgment | Saved as mursal | Not shown until a named scholar accepts it |
| He says nothing | Saved as not checked | Not shown until a named scholar grades it |

When two scholars grade a report differently, we keep both judgments with their names. The relation for a scholar's judgment is #1941, and the mark for a checked fact is #1936.

For the 950 or so with no judgment, look first in al-Bukhari and Muslim, then in al-Wadi'i's «الصحيح المسند من أسباب النزول», then in al-Mahdi's notes. A grade from al-Mahdi is his own and carries his name.
