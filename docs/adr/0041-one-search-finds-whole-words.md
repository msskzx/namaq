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
  and it works on what was typed, so it needs no change in the tables.
- **A hamza on a و or a ي is optional.** «عايشة» finds «عائشة», and «المومنين»
  finds «المؤمنين». `printedWords` folds both, as
  [Meilisearch does](https://docs.rs/crate/charabia/0.10.0), so the
  tables hold the folded word.
- **A name is found in all its cases.** «أبو», «أبي» and «أبا» find each other
  before another word, as do «ذو», «ذي» and «ذا», and «ابن» and «بن». The rule
  works on what was typed and is in `shared/quran/joinedNames.ts`.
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
  together, then those with the words apart. In each part, an ayah with the last
  word finished comes before one with a longer word, so «الم» brings al-Baqarah 1
  before «المستقيم».
- When no ayah has the typed word whole, the loose column adds those that have it
  with another hamza. «القران» is whole only there.
- A single word is also found inside another («سأل» in «يَسۡـَٔلُونَكَ»), after all the
  ayat that hold it whole. FTS5's own list of words (`fts5vocab`) gives the words
  that hold the letters.

## The pages

Every page of the app reads the tables through `mobile/src/lib/hadithSearch.ts` and
`mobile/src/lib/ayahSearch.ts`, and `useSearch` waits until the typing pauses. It
keeps the last results on the page until the next arrive. The hadith tab lists the
hits of both Sahihs in one order, and a typed number opens the hadith that has it.
The web build's SQLite file, and why `phoneDb.ts` removes `Atomics.pause`, are in
[mobile/README.md](../../mobile/README.md).
The website still uses the older searches in `shared/quran/ayahSearch.ts`,
`shared/sahih.ts` and `shared/hadith.ts`.

## Lists of names

A list of people, battles, stories, books or chapters is short and already in
memory, and its reader is still typing. BM25 has little to count there.
`nameSearch` in `shared/search/names.ts` searches these lists with the same word
rules and the
[ranking rules of Meilisearch](https://www.meilisearch.com/docs/capabilities/full_text_search/relevancy/ranking_rules),
in their documented order. Each rule decides only what the ones before it left equal.

1. Words. Every typed word must be found, and
   [only the last may be unfinished](https://www.meilisearch.com/docs/resources/internals/prefix).
2. Proximity. Words side by side and in their typed order come first.
3. Attribute rank. The shown name comes before the kunya, laqab and titles, and
   these before the full nasab.
4. Word position. A name that begins with the typed words comes before one that
   holds them later.
5. Exactness. A name that is just what was typed comes first, then a finished
   word, then a longer one that begins with it. The first of the three is Algolia's
   [Exact criterion](https://www.algolia.com/doc/api-reference/api-parameters/exactOnSingleWordQuery).

The rule for typos is left out, because one letter makes another name («عمر»,
«عمرو»). Names still equal go by the item's weight,
where a list gives one, and then keep the order of the list. Meilisearch calls this a
[custom ranking rule](https://www.meilisearch.com/docs/capabilities/full_text_search/relevancy/custom_ranking_rules)
and advises to put it last.

The weight of a person is the number of pages of their entry in the Siyar. The place
of the rule is documented and the measure is our choice: it is in the data already, and
nobody has to judge who is better known. So «خالد» shows «خالد بن الوليد» first. It also
puts «زيد بن ثابت» before «زيد بن حارثة», and we make no exceptions to it.

One thing is ours. The position counts names instead of words, so «عبد الله» is one
step, and «ابن عباس» brings «عبد الله بن عباس» no later than «معبد بن عباس».

A battle is also searched without the kind before its name, so «بدر» brings «غزوة بدر»
before «بدر الأولى».

## Considered options

- Scanning the text for the typed letters, as before. It cannot tell a word from
  part of another, and it has no order of its own.
- FTS5's `trigram` tokenizer. It matches inside words, like the scan.
- Giving FTS5 the printed text. Its tokenizer splits a word at its harakat.
- Roots or a stemmer. They join words that a reader keeps apart, and each
  mistake is hidden in the index.

- Elasticsearch's `search_as_you_type` for the lists of names. It ranks by the
  words in their order but gives no rule for the place of a word in a name.
- Learned ranking. It needs what many readers searched for, and the app sends
  nothing out.

## Consequences

The tables keep no copy of the text (`content=''`), so a hit returns only the
record's key, and the page reads the record itself. `matchedWords` finds the
words to mark in the printed text.

A change in the word rules needs the database built again.

Both Sahihs, 14,778 routes, take 5.0 MB, and the mushaf 1.9 MB.

`expo-sqlite`'s web build has no FTS5. The web therefore loads our own build of it
(`mobile/README.md`, "SQLite on the web").
