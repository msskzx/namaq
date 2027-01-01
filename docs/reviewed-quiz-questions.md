# Reviewed quiz questions

A quiz kind with a file in `shared/data/quiz/reviewed/` asks only the questions in that file. A question enters the file after two readers have each read it against the book it comes from. New questions are added in batches.

`shared/quiz/reviewed.ts` loads the files. `quizTrees` applies the list to «أكمل المتشابهات» and `compareQuiz` applies it to «قارن الموضعين».

## A record

- `key` names the question. For a tree it is the ayat in the mushaf's order. For a comparison it is the two ayat, then the one asked.
- `print` is a hash of the shown text, the right answer and the wrong choices together. `shared/quiz/reviewed.test.ts` builds every question again and compares. When the text changes the test fails, and the question must be read again before its print is updated. The file holds no Quran words, because `shared/quran/oneQuranText.test.ts` allows no second copy of the text.
- `why` is the id of the citation in `shared/quran/mutashabih/evidence.json` that names all its ayat.
- `group` and `places` are for trees only. They name the group and the words each ayah starts from.

A question is asked only when all its ayat are in the part of the Quran the user chose.

## Which kinds the public release shows

Testers see every kind. The public release shows only the kinds in `shared/quiz/reviewedKinds.ts`. Add a kind there when its review is finished, and it appears everywhere at once: Home, quiz setup, the group quiz, search and the missed questions that come back.

`nowQuiz` in `mobile/src/lib/later.ts` decides. It shows every kind only when the build sets `EXPO_PUBLIC_ALL_QUESTIONS=1`, so a forgotten setting hides kinds and never shows unread questions.

| Who | EAS profile and channel | `EXPO_PUBLIC_ALL_QUESTIONS` |
| --- | --- | --- |
| Expo Go | `trial` branch | 1 |
| Testers, from TestFlight and the Play test tracks | `production` | 1 |
| The public, from both stores | `public` | 0 |

The public release is always its own build from the `public` profile. Never promote a tester build to the public in App Store Connect or the Play Console, because it carries the testers' setting. The quick fix workflow asks who gets the fix and sets the same values.

Before the public release goes out, check the finished build itself. Open the quiz setup and make sure «ما إعرابها؟» is not in the list. If it is there, the build carries the testers' setting.

In a group quiz the host's phone makes the questions. A guest with the public release therefore sees unread kinds when a tester hosts and chooses them.

## The same choices every time

Every quiz kind gives a question the same choices each time it is asked, so the choices can be read once and trusted. Only their order changes. `fixedOrder` in `shared/quiz/random.ts` sorts the possible wrong choices by a hash of the question and the choice, and the question takes the first ones that fit. New data can still change them. An added or removed choice changes the questions it falls in, and where the hash uses a place in the data, an entry added earlier can change many questions at once. Their `print` changes with them, so they are read again. `shared/quiz/sameChoices.test.ts` checks every kind.

«في أي سورة؟» is the one exception. Its wrong surahs also follow the level and the part of the Quran the user chose. No reader is needed for them, because a surah that holds the ayah's words is never offered.

## Kinds read as a whole

Two readers read every question of the kinds listed in `shared/quiz/readQuestions.test.ts` with all its choices, and opened the books for the right answers. `docs/quality/quiz-questions-read.tsv` holds the print of each question. When a question or one of its choices changes, the test fails. Read that question again, then update the file with `npx vitest run shared/quiz/readQuestions.test.ts -u`.

`shared/data/quiz/held.json` names the questions that wait, each with its reason. Most hold a misprint that a printed copy has to settle, because the digital copy has it too. A question leaves the file once its fault is fixed.

`shared/data/quiz/endings.json` holds the endings of «أكمل الذكر» and «أكمل الحديث». For each it gives how many words are hidden and three wrong endings, each one a run of words in another dhikr or hadith. They were picked by hand so that every one fits the grammar of the sentence and none is reported for that same text. No wrong ending is written by us.

## What passes for the mutashabihat

The book must compare these ayat with each other. A book's group is everything it discusses in one place, so a group is often not a question. A comparison whose blanks leave one given word or none waits too, because the reader has nothing to go by.

Questions that wait or were refused, with the reason for each, are in `docs/quality/mutashabihat-refused.json`, which the app does not carry.
