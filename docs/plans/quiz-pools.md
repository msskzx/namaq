# Quiz pools: what a kind does before its first question

Owner, 2026-12-07. A quiz kind must not read a whole book when it asks one
question. The first lexicon kinds scanned all 3,770 entries of Mukhtar
al-Sihah on the first question of each launch. The start-up thread found it
(PR #1491); the author had not measured it.

## The rule

Work that depends only on the data (scanning a book for pairs, grouping
people, matching ayat across surahs) runs at build time in `quizPools()`
(`shared/quiz/pools.ts`). `npm run model:quiz-pools` writes the result to
`shared/quiz/pools.json`, and `pools.test.ts` checks that the file is current.
A kind reads `POOLS` (`shared/quiz/poolData.ts`), shuffles ids and builds only
the questions it draws.

## The guard

`shared/quiz/firstQuestion.test.ts` loads fresh modules for each kind in
`CHOICE_KINDS`, wraps the items of the large sources in counting proxies and
asks the kind for one question twice (two seeds). It counts the loading of
the kinds' modules the same way, so a scan moved to a module's top level fails
too. It fails a kind that touches 90% or more of a source of 500 items or
more:

- Mukhtar entries;
- the words of every ayah in the corpus;
- mutashabih groups.

It also fails a kind that reads people.json more than 300 times per person on
average.

The limits sit far from both sides. On 2026-12-07 the busiest clean kinds
touched 27% of the ayah words (MEANING) and 22% of Mukhtar (LEXICON_MEANING),
and read each person 93 times (TARAJIM_TIE); the slow kinds touched 100% of
their source, or read each person about 1,800 times. A source under 500 items
is small enough to read whole.

It passes or fails on read counts, not on time, so a slow machine does not
change the verdict (it can only hit the 60 s limit per kind).

`SLOW_KINDS` lists the kinds that still scan today. The list only shrinks: a
kind leaves it in the PR that moves its scan into `quizPools()`, and the test
fails if a listed kind stops scanning without being taken off. Adding a kind
to it is refused in review, as with the repo's other shrink-only lists.

The second seed catches a scan that only some draws reach; most scans are
cached after the first call.

## Not caught

`HADITH_CHAIN` builds every chain question on each call (60 to 109 ms) by
comparing chains in pairs. Its data is small, so no read count shows it. It is
moved to `quizPools()` with the slow kinds, by hand.
