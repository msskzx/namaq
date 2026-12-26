# A person's «ترجمته»

The owner agreed on 2026-12-12 to a section «ترجمته» on every person page, at its end. It shows al-Dhahabi's whole
entry from the Siyar, word for word and in his order. «مناقبه» keeps only explicit praise, and everything else the
entry says is read here. The sketch is `/mnt/project-files/person-sections/tarjama/sketch-dark.png`.

- The card shows the entry's opening, cut at a whole line, with «افتح ترجمته». That button opens the Siyar itself in
  the book reader at the entry's first printed page (owner, 2026-12-18: «لكل محتوى بيت», a book's words live in the
  reader). The long page «نص الترجمة» that held the entry alone is gone.

## The Siyar in the book reader

- `npm run graph:build -- --artifact=books:files` writes `data/books/siyar.json` from the edition's pages (`src/lib/model/siyarBook.ts`): the
  six volumes we hold (the two sira volumes, the caliphs' volume, and the Siyar's own volumes 1–3), as a download like
  al-Kashshaf. One reader entry runs from one heading to the next, and the reader's contents list those headings.
- The page shows al-Dhahabi's words only, by the same rule as the card: no footnote marks «(١)», no «*» after a name,
  no entry number, and no editor's heading in square brackets. The entry number and the bracketed headings name the
  contents rows instead, outside the text.
- A bracketed number that ends the name line right after its «*» is al-Dhahabi's own rumz «(٤)» (the four Sunan), not
  a footnote mark, so it stays (six entries in volumes 5–6). «* (٣) (ع)» is a footnote mark followed by the rumz.
- The word-for-word test leaves a bracketed number out only when that number is a note in the page's `.notes.md`.
  Three marks in our copy have lost their note text (v4 p. 213, v6 pp. 177, 437); their place mid-sentence shows they
  are marks all the same.
- Pages 535–549 of volume 6 are missing from our copy, so the book stops at page 534, in the middle of entry 140.
- `src/lib/model/siyarBook.test.ts` checks every page word for word, a contents row for every numbered entry, and the
  first page of every person whose «ترجمته» the app shows.
- `npm run graph:build -- --target=phone --offline` attaches each selected entry to its person in the SQLite database.
  [The biography reader](../mobile/src/lib/tarjama.ts) opens it when the person page asks for it.
- An entry runs from its heading to the next entry's heading: the next numbered heading in the Siyar's own volumes,
  and the next «[- …]» chapter heading in the caliphs' volume.
- Al-Dhahabi often leads into the next entry with a whole line before its heading, such as «وَأَخُوْهُ:» or
  «وَمِنْ صِغَارِ الصَّحَابَةِ:». That line opens the next entry instead of trailing at the end of this one. A line that
  only continues a sentence from the page before stays where it is. A short group line between entries, such as
  «كِبَارُ التَّابِعِيْنَ», belongs to neither entry.
- The copyists' notes at a volume's end («تَمَّ الجُزْءُ…», «نَجَزَ الجُزْءُ…», with the editor's line before them) are not
  al-Dhahabi's entry, so the entry stops before them.
- Left out are the editor's footnote marks «(١)», the «*» after a heading that points to his note, the entry's
  number, and the editor's chapter headings in square brackets in the caliphs' volume. The entry number is the
  editor's too, and the laqab cards cut it the same way. The symbols after the name, such as «(بَخ، م، ٤)», are
  al-Dhahabi's, so they stay. Bracketed ayah references inside the text stay as printed, as in the dictionaries
  (owner, 2026-12-05). A heading that our copy repeats, line for line, shows once.
- A page missing from our copy stops the build, unless the edition's `source.json` lists it under
  `skippedPrintedPages`.
- The Prophet ﷺ has no «ترجمته»: his entry is the two sira volumes, a book of its own.
- `src/lib/model/tarjama.test.ts` rebuilds the file, checks that every printed word is kept in order, and checks where entries start and
  stop.

## The report above a virtue

Since 2026-12-12 a virtue told with a chain shows its report from the printed isnad, muted and above the saying, as the
hadith pages do. When words stand between the chain and the saying, the owner asked for the report whole
(«كاملا»), so everything from the chain's first word to the saying's first word shows, across at most two page turns.
A long lead folds to three lines with «النص كاملًا» (`Fold`). A saying printed before its chain shows without one.

## What «مناقبه» leaves out

The Siyar model files every line of praise and many plain facts under one predicate, `virtue`. The owner read all of them (2026-12-13) and ruled that anything that raises a person's standing is a virtue: a task or role the Prophet ﷺ gave him, a kindness or prayer from the Prophet ﷺ, being early to Islam, emigration, fighting beside the Prophet ﷺ, conquests, martyrdom, and knowledge. Nineteen lines are plain facts. They are listed in `data/graph/decisions/virtueNotPraise.json`, and `appPeople` leaves them out of `virtues`, so they appear only in «ترجمته», in al-Dhahabi's order. This also covers the two contradicting reports of who gave Umm Salamah in marriage (Salamah per Ibn Ishaq, Siyar 3/408; Umar per al-Nasa'i, 3/407), which the owner chose to leave out rather than mark «على خلاف». A test checks that every id on the list names a `virtue` assertion in the model and that none of them is shown.

A virtue's span runs to the end of its sentence when the sentence's meaning needs it. For example, Abdullah ibn Amr's «وكتب الكثير بإذن النبي ﷺ…» runs through «…سوى القرآن، وسوّغ ذلك ﷺ».

## A report in the Sahih's words

The owner ruled on 2026-12-13 that when the editor's note gives a report's number in al-Bukhari or Muslim, the report is shown in the Sahih's text, with no check that the wording matches. So for a report told with its chain (`report.isnadSpan`), `sahihOfFact` opens the note's best route with no minimum share. Al-Dhahabi's own statements still need most of their words found, because a note after his summary often cites a whole story. Notes sometimes misprint a number: Hatib's slave report is noted as Muslim 2195, but the report is 2495. `virtueSahih.json` is read first. Its `sayings` correct such numbers or name the hadith for a report whose note gives the wrong one. Abu Hurayrah's spread cloak, for example, is al-Bukhari 7354, which holds his oath word for word. Its `siyar` list keeps a report in al-Dhahabi's words when no Sahih holds it. Its `byNote` list pins every chained report that opens its note's hadith below the usual share: a report not on the list keeps al-Dhahabi's words. So a note that adds «وأخرجه البخاري … من حديث فلان», another companion's hadith, cannot open unseen. A test checks that each listed report shows that hadith.

## How a name is vowelled

A name shows al-Dhahabi's vowels (owner, 2026-12-06). `vowelledName` takes the words that open one of the person's own lines when they are the name itself and stand in the nominative. A line in the genitive or accusative («جَعْفَرِ بنِ …») is no heading.

That left 48 names bare, and the owner asked for them on 2026-12-26. Our edition prints the caliphs' volume without vowels, and some people are known by a name their heading does not open with («أبو هريرة»). `data/graph/decisions/nameVowels.json` lists where al-Dhahabi vowels these names elsewhere in the Siyar, with the volume and the page. Every place cited speaks of that person, or of the father they share with the person named there. When no page has the whole name, the entry gives it in parts. When the page has a word in another case, `printed` keeps al-Dhahabi's form and `text` gives the nominative. The vowels inside a word are his, and that case ending is ours. A test reads every page listed, and checks that the two forms differ only in their endings. Only «رسول الله ﷺ» is written without vowels.

## The ring beside a name

Every person has a ring (owner, 2026-12-26). `shared/titleSeals.ts` fills it with the first of these:

1. A title the sources give them without a dispute (`TITLE_SEALS`).
2. Their kunya, if the name shown does not already hold it.
3. Their tribe, from the end of their full name. «القرشي» and «الأنصاري» come last, because most people share them. City names such as «المدني» are left out, and so is a descent from a prophet («الإسرائيلي»، «الإبراهيمي»).
4. Their first name. When the sources differ on it, the ring keeps the name on the card («الكلابية»).

Titles are vowelled as the Siyar vowels their words. «ذو النورين» is bare because no source we hold vowels it. Rabi'ah ibn Abdullah ibn al-Hudayr's tribe is printed «التميمي» in our copy, although he is from Taym of Quraysh («التيمي»), so his ring says «القرشي» until the page is checked against a scan.

The lines are drawn ahead of time in the Gulzar font. Run `npm run covers` after a change to people or titles; `mobile/src/lib/titleSeals.test.ts` fails when a line has no drawing.
