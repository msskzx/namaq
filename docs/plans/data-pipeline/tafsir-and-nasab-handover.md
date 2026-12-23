# Handing over Ibn Kathir's tafsir and the nasab books

For the friends who will help with steps 11 and 13 of [plan.md](plan.md), whether they work alone or with an agent. The
plan says what the two steps are. This page says how to split them and what still has to be settled before a piece can be
handed over.

Lines marked **Proposal** come from the writer of this page, not from the owner.

## Decided

- Both steps stay in release 1, and the owner will get help from friends (owner, 2026-12-22).
- The data pass waits until the pipeline is finished (owner, 2026-12-22). He has not said whether steps 11 and 13 count
  as pipeline or as data pass. **Proposal:** they start after steps 8 to 10, in the run order 11, 12, 13.
- Editions, scope and rules are in plan.md: the step 11 row, and "Nasab books (step 13)".

## Every pull request

The rules in [knowledge-graph-port.md](knowledge-graph-port.md), "Every PR", apply here too: today's main, TypeScript only,
one schema in `src/lib/model/`, the repo's PR template. Both steps touch source text, so each PR gets two reviewers, and the last
one to approve merges.

Read before the first piece: `AGENTS.md`, [extraction-checklist.md](../../extraction-checklist.md),
[person-identity.md](../../person-identity.md), [person-ties.md](../../person-ties.md).

A piece is done when `npm run graph:validate -- --only=model`, `npm run graph:validate -- --only=integrity` and the checks AGENTS.md lists for `main` pass, and the
PR says which printed pages were read in full and which sentences were left out and why.

## What the digital copies hold

Read on 2026-12-22 from turath.io's exports of the four Shamela books (`https://files.turath.io/books-v3/<number>.json`,
the host our other pinned books use) and from Quranpedia's dump list. None of them is pinned yet.

| Book | Export | Volumes and pages | Editor's footnotes |
| --- | --- | --- | --- |
| Ibn Kathir | 8473 | 8 volumes and the editor's introduction, 4,588 pages | on nearly every page, to be kept out |
| Ibn Sa'd | 146 | 11 volumes and an introduction, 4,889 pages | on nearly every page, to be kept out |
| Mus'ab al-Zubayri | 2922 | 1 volume, 429 pages | no footnote marks found |
| Ibn Hazm | 9793 | 1 volume, 509 pages | no footnote marks found |

- Each page carries its printed volume and page number.
- Quranpedia's Ibn Kathir is `tafsir-book-136`. It names the same edition (Dar Tayba, Sami Salamah, 1420) and is
  already split by ayah: 6,057 of the 6,236 ayat have an entry. Some entries say in the site's own words that the text repeats
  another ayah's («نص مكرر لاشتراكه مع الآية ٣»), and that note is not Ibn Kathir's.

## Step 11 in pieces

1. **The book.** One person. Pin the text and the ayah split, keep the footnotes out, list every place where the split
   disagrees with the ayat Ibn Kathir's own text quotes, and put the book in the library. Nothing else in step 11 can start before it.
2. **The «نزلت في» ties.** One volume per person at a time (**Proposal**). The table counts the phrases «نزلت في»,
   «أنزلت في» and «نزلت هذه الآية». It shows the size of the work only: other wordings are missed, and many hits name
   a group or a matter, not a person.

| Volume | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phrases | 76 | 94 | 88 | 66 | 31 | 60 | 46 | 57 |

An example that is already in the data: Ka'b ibn Malik and al-Tawbah 118, assertion `a_29` in
`data/works/siyar-alam-al-nubala/units/siyar-v5-107-kaab-ibn-malik.json`.

## Step 13 in pieces

1. **The model.** One person: the clan entity, alliance and clientage, with their schema and `data:check` tables.
2. **Ibn Sa'd on the people of Badr**, with the match report. One person, because it sets the method for the rest.
3. **The other companion layers**, one layer or one clan heading per person (**Proposal**). The printed entry numbers make the split:

| Layer | Volume | Printed entries |
| --- | --- | --- |
| First, the people of Badr | 3 | 24 to 364 |
| Second, early Muslims who missed Badr | 4 | 365 to 717 |
| Third, the Trench and after | 5 | 718 to 1026 |
| Fourth, the conquest of Mecca and after | 6, to page 319 | 1027 to 1366 |
| Fifth, the young companions | 6, from page 320 | 1367 to 1412 |
| Women | 10, to page 427 | from 4926 |

   The women's volume then turns to women who did not narrate from the Prophet ﷺ (from page 428). Those are not in scope unless the
   book calls one a companion. Volumes 8 and 9 open with the companions who settled in Mecca and Basra; whether R1 reads
   those entries is open below.
4. **Mus'ab, then Ibn Hazm**, on the same people, clan by clan.

The wording changes inside Ibn Sa'd. In the Badr volume children come under «وكان له من الولد»; from volume 4 on it is mostly
«فولد فلان». Both name the mother after them («وأمهم»، «وأمهما»). A search for one phrase alone misses a layer.

An example that is already in the data: the children and wives of the Prophet ﷺ in
`data/works/zad-al-maad/units/zad-awlad-wa-azwaj.json`.

## Missing before a piece can be handed over

For the owner:

- **Names.** Who takes which piece.
- **When.** Whether friends start before steps 8 to 10 are done (see "Decided").
- **Access.** Whether friends get write access to the repository or work from forks. Pull requests from forks do not
  receive the repository's secrets, so once CI reads the pinned files from Cloudflare it must still be able to fall back to the
  book's own host for them.
- **How many companions.** Ibn Sa'd's companion layers and women hold about 1,900 printed entries. Our Siyar data has 345
  entries. Plan.md says both "the companions" and "the same people our Siyar data covers". **Proposal:** R1 reads the people who
  have a Siyar entry, and the others follow after R1.

For the pipeline, before step 11 piece 1:

- **Our own copy of each download** (the Cloudflare bucket, plan.md "Pinned inputs").
- **A way to bring in a book.** `scripts/history/fetchStorePages.ts` fetches Siyar only: its book number and folder are
  written in the code. **Proposal:** pin the turath export, as our other books do, and store the pages a unit cites under
  `data/history/sources/`, as was done for «زاد المعاد».
- **Footnotes.** Several builders already cut the editor's notes from a turath export at the line `_________` (for example
  `authorText` in `scripts/quran/gharib.ts`). The step 11 PR should use that code and test it on these books: notes that run over a
  page, and the marks left inside the text.

For the model:

- **A place for groups.** `REVEALED_ABOUT` joins an ayah to a person. Ibn Kathir often says an ayah came down about a
  group (a tribe, the hypocrites, the People of the Book), and plan.md does not say what to do with it. **Proposal:** record only
  persons in R1 and list the rest with their pages.
- **The author's preference.** Plan.md asks for it as a separate statement. No unit shows one yet, so piece 2 of step 11 needs one
  worked example, agreed in review, before it is split between people.
- **A genre for nasab books.** `genres` in `src/lib/model/types.ts` has `TARAJEM`, which fits Ibn Sa'd, and nothing for a book of nasab such
  as Mus'ab's or Ibn Hazm's.

For the method:

- **The same man in two books.** person-identity.md explains how to write a new record, not when a name in a new
  book is a person we already have. Two readers could make two records for one man. **Proposal:** join them only when the book's nasab
  or its own words settle it; otherwise the name goes on a list and gets no tie.
- **Checking the reading.** The two-reader method and the coverage ledger are not on main yet (Azab ports them), and
  plan.md says human review of readings has no owner.
- **The match report** has no script and no fixed layout.
- **Two pull requests at once.** Every data PR rebuilds the same app files (`npm run graph:build -- --artifact=manifest`), so parallel PRs will
  conflict there. **Proposal:** the second PR merges main and rebuilds. Nobody settles a built file by hand.
- **Companions listed twice.** Whether R1 reads the city volumes (8 and 9) for companions who already have an entry in
  their layer. **Proposal:** no.
