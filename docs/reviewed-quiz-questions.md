# Reviewed quiz questions

A quiz kind with a file in `shared/data/quiz/reviewed/` asks only the questions in that file. A question enters the file after two readers have each read it against the book it comes from. New questions are added in batches.

`shared/quiz/reviewed.ts` loads the files. `quizTrees` applies the list to «أكمل المتشابهات» and `compareQuiz` applies it to «قارن الموضعين».

## A record

- `key` names the question. For a tree it is the ayat in the mushaf's order. For a comparison it is the two ayat, then the one asked.
- `print` is a hash of the shown text, the right answer and the wrong choices together. `shared/quiz/reviewed.test.ts` builds every question again and compares. When the text changes the test fails, and the question must be read again before its print is updated. The file holds no Quran words, because `shared/quran/oneQuranText.test.ts` allows no second copy of the text.
- `why` is the id of the citation in `shared/quran/mutashabih/evidence.json` that names all its ayat.
- `group` and `places` are for trees only. They name the group and the words each ayah starts from.

A question is asked only when all its ayat are in the part of the Quran the user chose.

## The same choices every time

Every quiz kind gives a question the same choices each time it is asked, so the choices can be read once and trusted. Only their order changes. `fixedOrder` in `shared/quiz/random.ts` sorts the possible wrong choices by a hash of the question and the choice, and the question takes the first ones that fit. New data can still change them. An added or removed choice changes the questions it falls in, and where the hash uses a place in the data, an entry added earlier can change many questions at once. Their `print` changes with them, so they are read again. `shared/quiz/sameChoices.test.ts` checks every kind.

«في أي سورة؟» is the one exception. Its wrong surahs also follow the level and the part of the Quran the user chose. No reader is needed for them, because a surah that holds the ayah's words is never offered.

## What passes for the mutashabihat

The book must compare these ayat with each other. A book's group is everything it discusses in one place, so a group is often not a question. A comparison whose blanks leave one given word or none waits too, because the reader has nothing to go by.

Questions that wait or were refused, with the reason for each, are in `docs/quality/mutashabihat-refused.json`, which the app does not carry.
