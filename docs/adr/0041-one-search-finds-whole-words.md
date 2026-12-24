---
status: accepted
---

# One search finds whole words

Every page of the app searched in its own way. The hadith tab matched the typed
letters anywhere, so «تاب» also found «كتاب», and it listed the hits in book
order. «جعل الله الرحمة» did not bring al-Bukhari 6000 first.

`shared/search` now holds one set of word rules, the tables, the query and the
order of the hits. The tables are SQLite's FTS5, in the phone's one database.
Each area (`hadith`, `entry`, `ayah`) has an FTS5 table, which finds a row, and an
ordinary table, which says which record the row is. The builder that fills the
tables and the query that reads them take their words from the same code in
`shared/search/words.ts`.

- **A word is found whole.** The index keeps it as printed, and once more
  without a joined و، ف، ب، ل or ال, so «صلاة» finds «الصلاة» and «بالصلاة».
  Only the last word of a query may be unfinished.
- **The printed vowels say which letter is joined.** A joined و or ف carries a
  fatha, and a joined ب or ل a kasra, so «فُلان» and «لَعنة» keep their first
  letter. The ل of «لَرسول» also carries a fatha and stays. An alif with a hamza
  or a madda («إليك»، «آلاف») begins no article. Where the vowels are not
  printed, the letter is taken off.
- **«لل» gets its ل back** where the article dropped one: «ليلة» finds «لِلَّيلة».
- **Two letters left after an article match only a whole word.** «الحج» would
  otherwise find every word that begins with «حج».
- **The words in their typed order come first**, then BM25's score. A word as
  printed weighs more than a form of it, and a title more than a text.
- **A name typed as one word finds the name written apart.** «ابوبكر» finds «أبو
  بكر», and «عبدالله» finds «عبد الله». The two words must stand side by side, so
  «ابوبكر» does not bring «أبو حفص وبكر», and a word that only ends in a pronoun
  («ابوها») is left as it is. The rule is in `shared/quran/joinedNames.ts`,
  and it works on what was typed, so it needs no change in the tables. The pages
  that still search in their own way use the same file.
- **Endings stay.** Taking off suffixes would join «علي» with «عليه».
- **A lone ك stays too**, because it begins too many words of its own.
- **Some words are never cut**, such as «الذي», «بلال», «والده» and «اليه» typed
  without its hamza. They are listed in `words.ts`.

## The mushaf

An ayah is known by heart, and the mushaf spells its words in its own way. The
`ayah` area therefore keeps more than the other two:

- Each word goes in with every spelling `shared/quran/searchText.ts` knows for
  it, so «السموت» and «السماوات» both find it, and once more with its hamza left
  loose. The loose column is read only when the exact ones find nothing.
- The long «أٓ» of «ٱلۡأٓخِرَة» also goes in as «ءا», the way a typed «الآخرة» is
  read.
- «يا» comes off «يَٰمُوسَىٰ», and the ل of «لَغَفُورٞ» and «وَلَلۡأٓخِرَةُ» comes off too.
- A joined letter comes off a word of two letters as well («وَقُل», «وَهَبۡ»), so
  «قل رب» finds «وَقُل رَّبِّ». The mushaf prints every vowel, so there is no guess.
- The أ of a question comes off («أَفَلَا», «أَتَعۡبُدُونَ»), so «لا تعقلون» finds «أَفَلَا
  تَعۡقِلُونَ». A test holds `shared/quran/questionLetter.ts` to the words that the
  Quranic corpus marks as questions.
- A column with the consonants alone holds one word for each printed word. It
  says whether the typed words stand together, also when the first of them has a
  letter joined to it («لِرَبِّ ٱلۡعَٰلَمِينَ»).
- Ayat stay in mushaf order instead of BM25's, first those with the words
  together, then those with the words apart.
- A single word is also found inside another («سأل» in «يَسۡـَٔلُونَكَ»), after all the
  ayat that hold it whole. FTS5's own list of words (`fts5vocab`) gives the words
  that hold the letters.

## Considered options

- Scanning the text for the typed letters, as before. It cannot tell a word from
  part of another, and it has no order of its own.
- FTS5's `trigram` tokenizer. It matches inside words, like the scan.
- Giving FTS5 the printed text. Its tokenizer splits a word at its harakat.
- Roots or a stemmer. They join words that a reader keeps apart, and each
  mistake is hidden in the index.

## Consequences

The tables keep no copy of the text (`content=''`), so a hit returns only the
record's key, and the page reads the record itself. `matchedWords` finds the
words to mark in the printed text.

A change in the word rules needs the database built again.

Both Sahihs, 14,778 routes, take 5.0 MB, and the mushaf 1.9 MB.

`expo-sqlite`'s web build has no FTS5. The web therefore loads our own build of it
(`mobile/README.md`, "SQLite on the web").
