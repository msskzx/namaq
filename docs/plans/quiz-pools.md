# Quiz pools: what a kind does before its first question

Owner, 2026-12-07. A quiz kind must not read a whole book when it asks one
question. The first lexicon kinds scanned all 3,770 entries of Mukhtar
al-Sihah on the first question of each launch. The start-up thread found it
(PR #1491); the author had not measured it.

## The rule

The graph selects quiz material and the [pool writer](../../scripts/app/pools.ts)
builds the pools in SQLite during `npm run graph:build -- --target=phone --offline`. A kind calls `pool()` in
[poolReader.ts](../../shared/quiz/poolReader.ts), shuffles the IDs and builds
only the questions it draws.

## The guard

`shared/quiz/firstQuestion.test.ts` loads fresh modules for each kind in
`CHOICE_KINDS`, wraps the items of the large sources in counting proxies and
asks the kind for one question, then for its `count()`, twice (two seeds).
It counts the loading of
the kinds' modules the same way, so a scan moved to a module's top level fails
too. It fails a kind that touches 90% or more of a source of 500 items or
more:

- Mukhtar entries;
- the words of every ayah in the corpus;
- mutashabih groups.

It also fails a kind that reads the people directory more than 300 times per person on
average.

The limits sit far from both sides. On 2026-12-07 the busiest clean kinds
touched 27% of the ayah words (MEANING) and 22% of Mukhtar (LEXICON_MEANING),
and read each person 93 times (TARAJIM_TIE); the slow kinds touched 100% of
their source, or read each person about 1,800 times. A source under 500 items
is small enough to read whole.

It passes or fails on read counts, not on time, so a slow machine does not
change the verdict (it can only hit the 60 s limit per kind).

When the guard came in, five kinds still scanned (COMPARE, RECITE,
LEXICON_ROOT, TARAJIM_NASAB_FILL, TARAJIM_VIRTUE). Their scans now run at build time. Every kind must pass.

The second seed catches a scan that only some draws reach; most scans are
cached after the first call.

`count()` came in on 2026-12-30. The quiz setup page calls it to say how many
questions are available. The guard had not run it, so `LEXICON_ROOT` still
scanned all 6,236 ayat there, with 51,727 database reads. In the browser each
read takes a 1 MB buffer, and the page failed. `rootPool()` in
[lexiconRootPool.ts](../../shared/quiz/lexiconRootPool.ts) now finds its places
at build time.

## Not caught

A kind that does slow work on small data shows no read count. `HADITH_CHAIN`
was one: it compared all chains in pairs on every call (60 to 109 ms). The [chain builder](../../scripts/graph/assembly/chainQuiz.ts) now compares them
at build time. Measuring time to the first question caught this case (PR #1488).
