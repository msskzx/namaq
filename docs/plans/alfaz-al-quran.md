# Word meanings (alfaz al-Quran)

Owner decisions 2026-11-18, after the audit `docs/audits/2026-11-18-alfaz-al-quran.md` (#913):

- **Layer 1, meaning in the ayah:** Ibn Qutaybah's «تفسير غريب القرآن». It feeds the reader sheet and the «ما المعنى؟» quiz.
- **Layer 2, the root:** al-Raghib's «المفردات في غريب القرآن», his whole article on the word's root. It is never offered as the word's meaning in its ayah.
- **Text:** Shamela through Turath, the authors' words only (no editor's notes). Not OpenITI, whose licence is non-commercial.
- **A word Ibn Qutaybah does not explain** opens on al-Raghib's article, as the balagha sheet shows only what the books hold. His pill stays only when he explains another word of the same ayah; an ayah he never touches shows al-Raghib alone.
- **Quiz:** every choice is Ibn Qutaybah's own words: the right one his meaning of the word, the wrong ones his meanings of other words. We read every question and drop those where a wrong choice could also be right; the owner checks a sample before shipping.
- **Build go (owner, "looks good"):** the whole Quran at once, no caps. On home, meaning questions join the feed's question cards, with no next button and no limit.

## Sources

- «تفسير غريب القرآن», Ibn Qutaybah al-Dinawari (d. 276), ed. al-Sayyid Ahmad Saqr, Dar al-Kutub al-Ilmiyya, 1398/1978. Shamela 3259, Turath `books-v3/3259.json`.
- «المفردات في غريب القرآن», al-Raghib al-Isfahani (d. 502), ed. Safwan Adnan al-Dawudi, Dar al-Qalam and al-Dar al-Shamiyya, 1st ed. 1412. Shamela 23636, Turath `books-v3/23636.json`.

Both files are pinned by sha256 in `scripts/quran/buildGharib.ts`. Both are public domain and listed in `shared/sources.ts`.

## Data

`npm run quran:gharib` writes `shared/data/quran/gharib.js` (0.8 MB) and `mufradat.js` (2.9 MB). Both ship with the app as built-in books (`shared/books.ts`, kind «معاني الكلمات»), so they can be hidden in the books page. The website reads them on the server through `/api/quran/gharib`.

`scripts/quran/gharib.ts`:

- **Ibn Qutaybah.** His surahs start at Shamela page 36. Before that are his chapters on the divine names, which name no ayah. An entry opens on a numbered line («١٤- ﴿…﴾») or a line that opens with a quote, and runs on over the lines after it.
- **Placing his entries.** Each quote is found in its surah: first exactly, in the ayah he numbers or the next place after the last entry, then loosely (و/ف/ال dropped, two quote words joined into one mushaf word) in the ayat nearby. Matching by consonants alone joins words like «الرَّبْوة» and «رَبِّهِ» (both ربه), so a place whose waw and ya also agree with his word goes first, then one found loosely nearby that agrees so (2026-11-21: «الربوة» and «أكلها» moved from 2:275 and 2:282 to 2:265, «حتى يؤمنوا» and «والخبيثون» to their own words). A numbered entry that is still not found shows on its ayah with no word lit. 3,456 of 3,482 entries are placed, on 2,370 ayat. The 26 left are cross-references to other surahs and spellings the matcher misses.
- **Al-Raghib.** The articles start at the first «كتاب …» division and stop at «مقدّمة للفهارس». In Turath's export, some title marks fall inside words. So a heading is a line that is a title alone, or two to six letters alone.
- **Linking a word to an article.** A word is linked through its Quranic Arabic Corpus root, when exactly one of his headings fits it. Spellings are tried in order and the first that names a heading decides: the root (with a doubled last letter written once), then a weak letter written as alif (a و-root also as و, a ي-root as ي), then a weak last letter dropped. The rule never crosses و and ي, since نسو (women) is not نسى (forgetting). `ALIASES` lists the roots he files under a heading of his own, each checked against his article. 49,273 of 49,964 rooted words are linked. 111 roots have no heading and show nothing.

## «ما المعنى؟»

- **Which entries are asked.** An entry is askable when its quote is at most eight words, is found in its ayah, and his first sentence after it gives the meaning in one to ten words of his own (owner, 2026-11-18):
  - his first sentence counts even when more follows;
  - a whole phrase counts with what he says it refers to («صراط الذين أنعمت عليهم» «يعني الأنبياء والمؤمنين»);
  - an addition that carries the ayah on counts as a candidate («فأحياكم» «في الأرحام وفي الدنيا»), but the hand review takes it out where it answers no «ما معنى» («أم لكم براءة» «من العذاب»);
  - one hedged «يقال:» counts when the entry offers no other reading.
  Left out: alternatives (a meaning followed by another reading: «ويقال:»، «وقيل:»، «وفيه قول آخر», «يقال … ويقال»، «أو»; a «يقال:» that shows the word in use, «يقال: نكب عن الحق: أي عدل عنه», is not one), pointers elsewhere («قد تقدم»، «في المشكل»), notes on the word's form («واحدها»، «جمع»، «فعيل من سجنت»), comments on majaz and reports.
- **The wrong choices.** Each question gets three of his other short meanings, from the same surah first (nearest ayah first), then from up to three surahs away. When the right one opens with a particle («لا»، «في»، «من»…), other meanings that open with it come first, from any surah, so the first word does not give it away. The same goes for an attached «بـ» or «لـ» when the explained word has it too («بالقسط» «بالعدل»). They are of similar length, share no content word with the right one or with each other, explain a different word, never come from the question's own ayah (in «من كل الثمرات» his «ثمره» would read as right beside «في الطعم»), and never a word of the same Quranic Arabic Corpus root (رهقا «ضلالا» is not a wrong choice for رهقا «ظلما»). All four open and end alike: his «أي:» (or «يعني»، «يريد»، «هم») before all or none of them, and a full stop after all or none, so the odd one out is never the answer (home feed audit 2026-12-05: «معلّمة بمثل الخواتم» stood alone without «أي:» in 312 of 2468 questions). A question without three such meanings near it is not asked. A meaning that only names what a word points to («يعني: القرآن»، «هي: السورة») is never offered as a wrong choice, since it could fit many words, so it is not asked either.
- **Hand review.** Every question was read. The decisions are in `scripts/quran/meaningReview.json`:
  - `notMeaning`: 173 entries whose first sentence is not the word's meaning in the mushaf: a fragment, a note on the word's form, a meaning of one word set on a long quote, a meaning of the second ayah of a quote that runs over two, words that add to the ayah without explaining it, or a meaning of another reading than Hafs's (his «هنالك تتلو» is «تقرأ», but Hafs reads «تبلوا»). These are kept out of the questions and the wrong choices.
  - `apart`: 85 pairs of his meanings too close to be the right and a wrong choice of one question (البأساء «الشدة» and الضراء «البلاء», خاسئا «مبعدا» and فسحقا «بعدا», …). Such a question keeps another wrong choice instead of being dropped.
  - `beside`: 19 questions whose answer has a form of its own («غير مقطوع»), each with the wrong choices of that form.
  - `ambiguous`: 693 questions dropped outright, each with its reason, mostly because his meaning repeats the words of the ayah.
  - 1,489 questions remain.
- **Signs spelled out.** His text writes honorifics as single signs (﷿ for «عز وجل», ﵇ for «عليه السلام», ﵁ for «رضي الله عنه»). Readers did not recognise them, so both books spell them out in words; only ﷺ stays as a sign. One list in `scripts/quran/signs.ts`, shared with the Sa'di build.
- **On screen.** The question shows the ayah and marks the words his meaning explains (`explainedBy`, the marks in `scripts/quran/gharibWords`), or his whole quote when he explains it as one phrase. The marks cover his whole note and the answer is only its first sentence, so `WORDS_OF_THE_ANSWER` (`shared/quiz/meaningPool.ts`) names the words for the ten quotes where the two differ or the readers did not agree. After answering, each wrong choice shows the words it explains and where («معنى «فراتا»، المرسلات ٢٧»), and the note gives his pages.
- **Where it appears.** The kind is `MEANING` (`shared/quiz/meaning.ts`), asked solo, in a party, and in the home feed's turn of question cards. Hiding the book in the library hides the reader sheet's pill, not the quiz: the quiz is chosen by its own kind.

## Words page

Each word's page on «ألفاظ القرآن» shows his entries that quote the word alone and al-Raghib's article on its root (docs/plans/word-counts-app.md, "A word's page").

## Reader sheet

Long press on a word, then «المعنى» (app `GharibSheet`, web `GharibPanel`). The sheet has the ayah with the pressed word lit. Pills switch between «غريب القرآن لابن قتيبة» (his entries on the ayah, those on the word first; a tap lights the words an entry quotes) and «المفردات للراغب» (the article on the word's root). A book with nothing here has no pill. Each card's credit folds open to the edition and the Shamela page.
