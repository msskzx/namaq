# Word counts in the phone app

Status: built (owner's go, 2026-11-13).

The website's `/quran/words` counts each word of the Quran by its lemma in the Quranic Arabic Corpus (morphology 0.4).
The app gets the same counts, kept small: a sheet for one word and a search page.

## What the app has

- **Long press a word in the mushaf.** The ayah buttons gain one more when the pressed word has a lemma.
  It opens a sheet with the word, «ترد في القرآن N مرة في M آية» and its root, then the ayat as cards with the word in
  colour. A card opens that ayah in the mushaf. A mushaf word holding two lemmas («مِمَّا») picks one at the top.
- **«ألفاظ القرآن» on the Quran tab.** A search box and a list. A word opens its page. The source line says how words
  are counted.

## What the list starts with (owner, 2026-12-06)

The list used to open with the most frequent lemmas, so a learner met «مِن، ٱللَّه، مَا، لَا، فِي» and their counts first.
The owner picked, from four sketched orders, the words Ibn Qutaybah explains in his *Gharib al-Quran*, in his book's order
(surah by surah), each under its surah's name with the start of his entry in his own words, cut after a whole word
(`Preserved` with `lines`). A word appears once, at his first entry on it; an entry quoting a phrase counts for the word
its marks say it explains (`explainedBy`, see the gharib word marks). `gharibWordList` in `shared/quran/gharib.ts`
builds it; `shared/quran/gharibWordsList.ts` reads the data. A particle he explains (في as «مع») is listed where he
explains it. Every other word is found by search. With his book turned off in the library, the list falls back to the
most frequent words.

The opposites chart and the repeated-phrases stats stay on the website. The opposites chart mixes counting rules
(«الآخرة» counts one form, the other words their whole lemma), so it belongs with the numerical-miracles work, where
each claim will carry its source and its rule.

## Data

`npm run quran:lemmas` (`scripts/quran/buildLemmas.ts`) writes `shared/data/quran/words.json`: the lemma list as
`countLemmas` gives it, and for each ayah one entry per corpus word with the ids of its lemmas. `shared/quran/words.ts`
reads it (places of a lemma, search, the lemmas under a mushaf word).

Checks, pinned in `shared/quran/words.test.ts`:

- The counts match corpus.quran.com: ٱللَّه 2699 (in 1821 ayat), جَنَّة 147, يَوْم 405, حَيَوٰة 76. Root totals for
  ten roots were also checked by hand against the site (قول 1722, كفر 525, أمن 879, علم 854, نور 194, موت 165,
  شهر 21, سمو 381, أرض 461).
- Each lemma marks as many words as it counts. No word holds the same lemma twice.
- Prefixes (و ف ب ل ك ال), the 3,277 separate pronouns and the 30 opening letters carry no lemma, so they are not counted.
  The basmala counts once, in al-Fatiha 1:1.
- 30 lemmas share a spelling. The corpus numbers them, which read as «عصا ١» (27 times, the verb "disobey") and
  «عصا ٢» (10, the staff). `SHARED_SPELLINGS` in `src/lib/quran/lemmas.ts` names each one instead; the website uses
  the same names.
- The reader's 1441 Madinah mushaf spaces seven ayat differently from the corpus text («بعد ما» in 2:181, 8:6, 13:37;
  «إل ياسين» in 37:130; «لوما» in 15:7; «مالي» in 27:20 and 36:22). `corpusWords` maps them, and a test walks all
  6,236 ayat. The ۞ mark is not a word.

## Counts about the text, not the reader

Every number is about the Quran's text and is the same for everyone. Nothing counts what a reader read, saved or
memorized, and nothing is stored.

## A word's page (owner, 2026-11-21)

Tapping a word on the words page opens its own page (`screens/word.tsx`), not a sheet. The mushaf's long press and the
search still open the same view as a sheet (`components/WordSheet.tsx`, `WordView`). Three sections, a book with nothing
on the word having none:

- «المواضع»: the count, the chart of where it gathers and its ayat, as before.
- «غريب القرآن لابن قتيبة»: his entries on the word wherever the Quran uses it, in mushaf order (`gharibOfPlaces`). Only
  an entry that quotes the word alone counts: one quoting a phrase («﴿أَعْجَازُ نَخْلٍ﴾ أي أصولُ نخل») often explains
  another word of it. A reading pass that marks the word each phrase entry explains is the agreed next step.
- «المفردات للراغب»: his article on the word's root (`mufradatOfPlaces`).

Nothing at the top stays pinned: the word, count, sections and chart slide away while the list scrolls down and come back
on any scroll up, as the top bar does, except while a finger slides on the chart and after the list jumps to a picked
surah. The chart is twice as tall as before (96 points), and the picked surah's name rides above the finger while it
slides.
