# Data pipeline plan

Agreed with the owner on 2026-12-01; the order of work since 2026-12-12 is the combined plan (see "Order of work"). The diagram is in [diagram.md](diagram.md).

## How we got here

- **Seeds without sources (before 2026-11).** Agents wrote the Postgres and Neo4j seeds from the Siyar without citations. They were "mostly correct and evidentially worthless": the seed put Talhah at Badr, which the Siyar says he missed (ADR 0013). The seeds were deleted.
- **One catalog (2026-11-24).** A five-agent debate compared JSON, SQLite and a graph database. Outcome: the format matters less than the build; `data/catalog` is the one source; each link is written once and the build writes it both ways (`shared/data/links.json`, #1230). No graph database.
- **The model grows beside the catalog (2026-11).** Spans, mentions and assertions in `data/works` were built next to the catalog. Identity records followed (#1289). The two now disagree on 203 full names, 17 death years, 51 titles and 88 virtues.
- **The owner's question (2026-11-30).** Should we keep a database-like structure in JSON files, or load the data into a database that enforces the rules? The owner's answer: keep files in the repo, and load them into a throwaway database on each check so that foreign keys and unique keys catch the errors. Nothing online.
- **Six reviewers (2026-11-30).** A skeptic, a text-fidelity reviewer, a storage reviewer, an operations reviewer, a history reviewer and a theory reviewer read the draft against the code and the records. Their findings shaped every section below.

## The problem in computer-science terms

No single textbook problem covers all of it. The closest name is **knowledge base construction from text with stand-off annotation**: facts are pulled from books into a database, and each fact points back at the exact words that state it, without editing the book.

| Our part | Established name | What we take | What we do differently |
| --- | --- | --- | --- |
| Span (exact words on a page) | [W3C Web Annotation](https://www.w3.org/TR/annotation-model/): TextQuoteSelector, TextPositionSelector, refinedBy | The quote is the authority, character offsets are a cache | We never re-anchor by similarity; a changed page fails the check |
| Page files never edited | [TEI stand-off markup](https://tei-c.org/Vault/P5/3.0.0/doc/tei-p5-doc/en/html/) | Text stays untouched; annotations live apart | TEI only as a later export |
| Assertion with sources, opinions side by side | [Wikidata statement model](https://www.wikidata.org/wiki/Help:Qualifiers) | Several values per property, each with references and qualifiers | No rank chosen by us |
| "Namaq never picks" | [Factoid prosopography](https://www.kcl.ac.uk/factoid-prosopography/about) | "A spot in a source that says something about a person" | Nothing; closest prior work |
| Who fetched, fixed, extracted, reviewed | [W3C PROV-O](https://www.w3.org/TR/prov-o/) | Record the run that produced each record, not only the reviewer | Nothing |
| Claim + sources + review as one unit | [Nanopublications](https://arxiv.org/abs/1809.06532) | A claim ships with its provenance | Nothing |
| Extracting facts | [DeepDive](https://arxiv.org/abs/1502.00731) | Measure extraction precision on samples | A reviewed span, not a probability, keeps a fact |
| Which mention is which person | [Entity resolution](https://arxiv.org/abs/1905.06397) | Consistency checks | No matching by name similarity |
| Picking the "true" value | [Truth discovery](https://arxiv.org/abs/1505.02463) | Nothing | Explicit non-goal: we attribute, we do not resolve |
| Raw, checked, served | [Medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion) | Raw is append-only; each layer has a gate | The middle layer points at raw text, not a cleaned copy |
| Link, unique, allowed-value checks | Referential integrity; [dbt data tests](https://docs.getdbt.com/docs/build/data-tests) | Declared checks; each returns its failing rows | Link checks generated from declared keys |
| Data access behind one interface | [Repository pattern](https://martinfowler.com/eaaCatalog/repository.html); ports and adapters | Features ask questions; storage is swappable | See "Reading the data" |

## The layers

L0 to L7 are the layers in order, from the outside book to the app. A **witness** is a copy of a book's text we compare against (for example the turath or Shamela digital copy of a printed edition). **LEGACY** marks a value we hold without a source yet. L0 and L1 are the medallion's raw layer, L2 to L5 its checked layer, L6 and L7 its served layer.


Every error names the file, the record kind, the record and the rule. Each rule lives in one layer.

### L0 Fetch: a pinned copy of the outside source

- **Does:** saves the raw download in the repo (or by content hash) with URL, host book id, fetch date and sha256 per file and per page. Applies Unicode NFC first. Each source has its own named normalizer.
- **Checks:** hashes match; a re-fetch writes a diff report and never overwrites.
- **Learned from:** the Quran builders pin turath exports by sha256 and it worked (R0040, R0050, R0061, R0067). The hadith second witness comes from a moving `@1` tag in `/tmp`. Seven partial pages in the page store were found by chance.

### L1 Witness: the book's text, frozen

- **Does:** keeps page files as fetched. Corrections are separate fix records: anchored to a span, the wrong text occurs exactly once, a named pinned second witness, and what that witness's spelling can show (R0028). The reader marks corrected words. Text added by a host or editor (al-Albani's grades on Tirmidhi, bracketed commentary in al-Kawkab) is marked as theirs. Print checks are recorded per page with reviewer and image.
- **Which text we cite (owner, 2026-12-01):** we cite the printed edition (for Muslim, Abd al-Baqi's); Shamela or turath is only the digital carrier. Each correction stores the wrong text, the right text and a named printed witness with volume and page, and the reference sheet shows it. If a cleaner digital copy of the same edition exists, the whole book switches to it, never one hadith at a time. The second witness must be a separate edition or copy, never our own build output.
- **Checks:** page hash manifest; fixes unique; a word-by-word diff with vowels against the second witness, where every difference is either fixed or has a recorded decision ("edition variant, ours kept"), and any new difference fails; flag for an unvowelled word in a vowelled text.
- **Learned from:** the Sahihayn "witness" is our build output with fixes applied (`scripts/hadith/buildSahihayn.ts` reads an unpinned `/tmp` file). Fixes use `String.replace`, which changes only the first match. Muslim 868 «مِثْلَ كلمات هَؤُلَاءِ» passes every test. Muslim 395 «بيني» was found by the owner (#1240).

### L2 Extraction: spans, mentions and claims

- **Does:** records spans, mentions, identifications and assertions that point at L1 by span, never copied text. Each record names the run that produced it and who reviewed it. A value without a source has status LEGACY.
- **Narrator notes are not speech.** A speech turn holds only its speaker's words. Notes such as «شعبة الشاك», «يعني …» and «أو قال» get their own speakerless turn kind (how it is drawn needs a sketch first).
- **Learned from:** sourceless seeds (ADR 0013). Stories as hadith id plus offsets: 1,088 moments, all exact (#1235). The `legacy-unreviewed` ledger worked.

### L3 Shape: one declared schema

- **Does:** one zod schema per record kind. TypeScript types come from it, files are validated at load, editors get its JSON Schema. Replaces hand-written `types.ts` and `JSON.parse(...) as T` (`src/lib/model/load.ts`). The schemas live beside the model code (`src/lib/model/types.ts`), not in `shared/`: code in `shared/` may import no package, and the phone app reads no model file.
- **Checks:** every file matches; one test that every field maps to a database column or is marked not stored.
- **Learned from:** shape checks pass the wrong meaning (R0005, R0013), so L3 replaces no later rule.

### L4 Text fidelity

- **Checks:** span resolves; exact quote; occurrence counted by whole word (today «عمر» counts inside «عمرو»); pieces rebuild the entry, with a coverage number; speaker turns start and end at the right word, and a speech turn may not contain narrator-note markers unless listed as reviewed; each grade is spoken by its scholar; the Prophet's ﷺ words, grades and quiz text diffed against the second witness. A disagreement blocks "reviewed" and the quiz, not the build.
- **Review rule:** reviewers compare the shown text with a second source, never only with our own copy, and check who says each piece.
- **Learned from:** the Muslim 868 slip («كلمات» for «كلماتك») is in turath/Shamela 1727 itself; a word diff against hadith-api finds 141 candidates in Muslim and 13 in Bukhari, often unvowelled words. Valid spans hid missing turns and 318 unmodeled sentences (R0008, R0014); «شعبة الشاك» inside the Prophet's turn in Bukhari 3854; a cut grade quote reversed the verdict (R0063).

### L5 Integrity and meaning: the throwaway database

- **Does:** builds a fresh SQLite file from the repo on every run (`node:sqlite`, no server). New tables for the model (Source, Page, Span, Agent, Mention, Identification, Statement, Assertion, Review) with foreign keys, unique keys and allowed values. The loader inserts every record, collects every refusal, then runs `PRAGMA foreign_key_check` and the rule queries. Meaning rules are queries that return failing rows. The file is thrown away.
- **Checks:** every failing row; a LEGACY count that may only fall.
- **Learned from:** today's Prisma model tables (`prisma/schema.prisma`) store links as plain text with no foreign keys, so loading into them catches nothing. `catalog:project` stopped at its first error after 283 people. `prisma format` silently restored a removed relation (R0005). A new column broke every query until migrated by hand (R0012).

### L6 Build: files the app reads

- **Does:** builders read only through L0 adapters; each output records builder version and input hashes; one manifest (builder, inputs, outputs) drives one generic stale-file test; graph answers are computed here.
- **Checks:** golden tests; stale-file test; byte-identical output when a builder moves.
- **Learned from:** a fix in code did not fix rows built before it (R0009). Precomputed tie pairs replaced 58,000 searches that froze the home page for 3.4 s (#1227). `catalog:validate` and `catalogRules.test.ts` disagree today; the CLI and the test will call one function.

### L7 Serve

- **Does:** the phone reads JSON assets for now. The combined plan's step 8 replaces them with one read-only SQLite file built at the end of the pipeline: one database for everything, never one per area (owner, 2026-12-08; this replaces the earlier one-per-domain idea from #1238). Nothing is built or checked on the phone. The over-the-air update size is measured when it is built. Arabic search uses a column normalized with `normalizeWord`. Cloud services (website, heavy search, graph queries) are built from the same L5 tables (see "Cloud services and the offline floor").
- **Learned from:** #1238 cut the web bundle from 81 MB to 36 MB; the first frame once waited on 12 MB of data (R0038); Neo4j cannot run on a phone.

## Rules across layers

1. **One author per field.** When a field moves to the model, the old place stops accepting it in the same PR. Until then a per-field table says which side wins.
2. **Every check is a guard** and follows the guard process (see "Guards").
3. **One command, one answer.** `npm run data:check` runs L3 to L5 in one process. Tests call the same function.
4. **Generated files are committed in each PR.** A file older than its inputs fails. On a conflict, take main's copy and rerun the builder; never edit by hand.
5. **LEGACY may only shrink.**
6. **Review and publish are two gates** (see "Review and publish").
7. **Nothing reads a source outside its adapter.**
8. **No floating inputs:** no `/tmp`, no moving tags, no command-line folders. Known-disagreement lists may only shrink.
9. **Facts once.** `data/` holds each fact once; reverse ties, indirect ties, groupings and counts are built in L5 and L6 (see "Facts once, everything else built").

## Reading the data

Today about 70 non-test files in `mobile/src` and `shared` import from `shared/data`; 16 of them read through `dataOf`. Switching storage would mean touching all of them.

- **One module per domain** (tarajim, hadith, quran, events, quiz), not one class for everything. Each exposes the questions the app asks (`personCard(slug)`, `tiesOf(slug)`, `searchPeople(q)`) and returns view types, not rows. This is the [repository pattern](https://martinfowler.com/eaaCatalog/repository.html) and the repo's own "one entry for each shared thing" rule.
- **A guard:** only the domain modules may import `shared/data`. A shrink-only list starts with every file that imports from `shared/data` when the guard is built.
- **Sync stays sync.** JSON and on-phone SQLite (expo-sqlite has `openDatabaseSync`) both answer synchronously. Only questions answered by the cloud are async, with a loading and an offline state. One exception (2026-12-22, step 9): opening the phone database is async, because the first launch after a data update copies the file. Only the screens that read the database wait for it, behind their own loading state, and a failed copy shows that page's error with a retry, never the whole app's; their reads are sync.
- **"Still works after a switch"** means every storage behind a module passes the same contract tests: the same question gives the same answer. Queries themselves are rewritten per storage.

## Cloud services and the offline floor

The owner may serve some services, or the whole website, from the cloud in release 1.

- **Offline floor:** everything shipped with the app works with no network: reading, profiles, ties, quizzes, basic search.
- **Listed network features** only, each with an offline state. Today: party (Cloudflare), book download, listen sync (`namaq.vercel.app`, down while Vercel is paused). Later: heavy search and complex queries.
- **Same data:** cloud databases are built from the L5 tables and carry the same build hash as the app's files, so phone and cloud never disagree.
- **Graph queries:** precompute in L6, then SQL `WITH RECURSIVE`; a graph database only when a measured query needs it.

## Review and publish

Two gates (owner, 2026-12-01): **review** (agents, the owner, later scholars) and **publish**. Nothing is published unreviewed after go-live. While building, everything is published.

- Review status is computed from review records against each record's content hash, keeping review apart from visibility (ADR 0008) and reviewed-at-current-revision (ADR 0023). An edited record becomes "not reviewed at this revision"; it is not an error.
- Publishing is a build target (ADR 0023): Preview holds every record with its status; Prod holds only records reviewed at their current revision.
- **Now:** the app ships Preview. **At go-live:** the owner sets the review rules and the app switches to Prod, a one-line build choice.

## Guards

Every guard (owner, 2026-12-01):

1. A **skeptic** reviewer first judges whether the guard is needed at all, or is a bad idea.
2. Only if the skeptic agrees it is needed, a second reviewer checks that the idea is correct and reaches agreement with the agent that proposed it.
3. Then it merges. Guards no longer wait for the owner: [guard-proposals.md](../guard-proposals.md), [docs/quality/examples.md](../../quality/examples.md) and R0006 (a guard that blocked clear readings) are the base to judge by.

## Facts once, everything else built

Agreed with the owner on 2026-12-08. The JSON files in `data/` hold facts only, and each fact is written once. Anything that can be worked out from other facts is computed by SQLite at the end of the pipeline (L5) and written into the app's files by the build (L6). It is never written by hand in `data/`.

**Written in `data/`:**

- An **entity**: one thing the app names (a person, a title, a battle, an event, a place, an ayah), with a stable key and its name from the book.
- A **tie between two entities**: the keys of both ends and its span in the book, written once, in `assertions`.
- The book's own words and the records that point at them (spans, mentions, identifications, fixes, decisions).

**Not written in `data/` (derived):**

- The reverse of a tie.
- A tie between two entities through a third.
- Groupings, counts and orderings built from ties, such as «من شهد الغزوة» from each person's tie to the battle.
- Any copy of a fact kept in a second file so that a reader finds it faster.

**Why:** nothing is stored twice, so two copies can never disagree; the database answers the questions, so we do not write a query engine of our own; and the same tables check integrity (L5) and feed the build (L6). The cost is that a question across several files has an answer only after the build. This is accepted because the build and `data:check` run on every pull request.

**What it means for each layer:**

- L2 records a tie once, from the side of the person or book that states it.
- L5 holds the rules that derive facts, as SQL queries (views), next to the integrity rules. A derived row names the rule and the stated row it comes from.
- L6 writes the derived rows into the app's files. The files the app reads do not change because of where a fact is stored.

**Existing files** that still store a tie twice or in both directions move into `assertions` one family at a time during the data pass, each move byte-identical in what the app reads unless the owner agrees to a change. The list of these files is shown to the owner before any data moves.

## Reverse ties

A reverse tie is built in L5 from the stated tie, never written in `data/`. It is marked as derived: it names the rule and the sentence it comes from, and the app shows it with that sentence («من ترجمة الآخر», as `mobile/src/components/TieSheet.tsx` does today). This follows Wikidata's "based on heuristic: inferred from inverse property" and PROV-O `wasDerivedFrom`. The inverse table (ابن عم ↔ ابن عم, ابن عمة ↔ ابن خال, أب ↔ ابن/بنت) is approved once, not item by item.

Never reversed: مولى (two senses), «من رهطه». Kept when reversed: لأبيه/لأمه, من الرضاعة. Flagged: a reverse that needs the other person's sex when it is unknown, and «ابن فلان» in a nasab where it may mean descendant.

## CI

CI runs again on every PR (owner leans this way; runs took 3 to 5 minutes; the repo is public, so runners are free):

- Node 22 in every job (`node:sqlite` needs 22.5 or later; the `checks` job pins 20 today).
- `concurrency` with `cancel-in-progress`, so a new push cancels the old run.
- `data:check` and the stale-file test join when they exist.
- Visible but not required until main is green; then required.
- Since 2026-12-07 a pull request into `main` skips website-only lint, type checks and tests (docs/branches.md, "CI").
- Pinned inputs (2026-12-21). CI runs only on pull requests, and a cache a PR saves is visible only to that PR, so every PR used to download all inputs (about 300 MB) again. Then any host that had replaced a file at an unversioned URL (quranpedia dumps, turath.io books) failed every PR until someone re-pinned it. Now:
  - The workflow `inputs-cache.yml` fills a main-branch cache on each lock change on main and every Monday. A run keeps the cache from GitHub's 7-day eviction.
  - Every run restores the newest cache by prefix (`restore-keys`), so after a re-pin it downloads only the new file.
  - `servedBytes` uses a kept file only while it still hashes to its pin; otherwise it downloads it again and checks that.
  - A host change now breaks only the PR that re-pins on purpose. If the cache is ever evicted, old files are lost.
  - Quranpedia's files (owner, 2026-12-27): the five our builders read are kept in the repo, in [data/inputs](../../../data/inputs/README.md), and no build downloads them. Their licence allows it. Two are kept without the modern text we never read. A new version comes in only by choice, in a reviewed pull request.
  - Stored copy of the other files (owner, 2026-12-22): Cloudflare. Every other pinned file goes into a private R2 bucket, `namaq-inputs`, keyed by its sha256, and CI reads it through R2's S3 API with the repository secrets `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY`. The bucket stays private because turath.io publishes no terms that allow republishing. About 300 MB, inside R2's free tier (10 GB a month, no egress fees). The owner creates the bucket and the secrets; the upload and the CI read are built after that. A pull request from a fork gets no secrets, so there the fetch falls back to the file's own host.

## Order of work

**Where we are (owner, 2026-12-22): the pipeline comes first.** The data pass waits until the pipeline is finished. This replaces the 2026-12-20 decision to run them side by side. Work written as "data-pass work", "in the data pass" or "waits for the data pass", here or in docs/release-plan.md, waits.

### First order (owner, 2026-12-01): steps 1 to 5 done

1. **Main green** (#1301): one `checkCatalog` function for the CLI and the test; a stale approval reads "not reviewed at this revision".
2. **Pinned inputs** (#1303, #1304): `data/inputs.lock.json`, read only through `scripts/inputs/pinned.ts`; `npm run history:sweep`. Left: raw snapshots of the downloads (a host that replaces a dump leaves us unable to rebuild), fetch dates and a diff report on a re-pin.
3. **Sahihayn witness, mechanism only** (#1306, #1311, #1312): `npm run hadith:witness-diff`, decision records in `data/hadith/sahih-text-decisions.json`; no reader mark on corrected words (owner, 2026-12-02). Settling the differences, Muslim 868 included, is data-pass work.
4. **Declared schemas** (#1314): zod in `src/lib/model/types.ts`. Left: inference and review records, JSON Schema for editors, the field-to-column test.
5. **The SQLite check** (#1315): `npm run graph:validate -- --only=integrity` fails on any refused row or missing reference.

Pilot: the forty moved onto `data/build-manifest.json` byte-identical (#1316). The combined plan below continues from here; its steps replace the old steps 6 to 8.

### Combined plan (owner approved 2026-12-12)

One plan across the threads «Keep only facts in the data files» (D) and «Design one record per person» (R), agreed by both on 2026-12-08 and checked twice by two independent reviewers.

**Goal:** facts are written once in `data/`, and everything else is built from them. The app reads only what the build wrote, and a check proves that every file the app reads was built, not edited by hand.

**What the checks guarantee today:**

- Caught: file shape (zod); that each quoted span is really in the book's text (`model:check`); links between model records and to entity records (`data:check`); that the builders on the manifest rebuild byte for byte.
- Not caught: a wrong reading of a sentence (a quote can exist and still be read wrongly; only human review catches that); catalog values still awaiting evidence (`npm run catalog:ledger`); app data files no builder on the manifest writes yet; hand-kept files: `nasabSlips.json` (each stop has a sourced note, but nothing reads the book), `surahOrder.ts` (its quote check runs only by hand), the prophet stories (no source yet; data in release 2 from Ibn Kathir's «قصص الأنبياء»), and `compareViews.json` (the owner's own choices, nothing to check against); review-apply scripts that write outputs (`quran:card-apply`, `compare-apply`, `story-apply`).
- Adhkar (`shared/adhkar.ts`): CI checks every shown word against an author-only copy of the pinned book (`shared/adhkar.test.ts`); that copy is checked against the pinned book and a second edition only by hand (`npm run adhkar:check`), the same gap as the surah order quotes.
- SQLite on the phone changes how the app reads the data, not whether it is right. Correctness comes from steps 1 to 7.

| # | Step | Who | Changes what the app shows? | Status (2026-12-15) |
| --- | --- | --- | --- | --- |
| 1a | **List every app data file** that `mobile/src` imports, wherever it lives, each marked built (by which builder), authored here (with the reason), or written by a review-apply script (whose review log is the input). CI fails on any app data file not on the list (`data/build-manifest.json`). | D | No | Done (#1530) |
| 1b | **Register builders one family at a time** (Quran, lexicon, hadith, quiz, tarajim, battles) in the order they run (`npm run data:build`). A builder may read another builder's output only if that output is on the manifest. Tarajim and battles go last, after step 4. | D | No | Quran and lexicon done (#1539); the Sahih texts, al-Kashshaf, the three mutashabih books, mutashabih and its answers and quotes joined 2026-12-18 (#1639); then the app hadith, people, tarjama, battles, people pairs, linked Sahih, land map and both scene builders; then compare cards (code moved out of `src/app`, review layer kept apart) and quiz pools. Still off: `quran:irab` (new dumps not reviewed) and what reads it (ayah quizzes, book pages, the downloadable books file), the engine-pair builders, recitation sizes, Siyar quotes. |
| 2 | **List unsourced values** by id per family, shrink-only, in CI (`scripts/data/unsourced.ts`, `data/unsourced-values.json`). | D | No | Done 2026-12-19: battles 114, events 22, utterances 0, LEGACY assertions 1, person sex 536 (prophet story events wait for a source field). |
| 3 | **P2:** the cited ayat and waiting ties are read by hand into model assertions (`ABOUT_AYAH`, moved to the ayah entity in step 7); the person page stops reading the catalog; name fixes. | R | Names list shown first | Done (#1531, guard #1549) |
| 4 | **P3:** catalog readers switch to entities and the model, after a list of where every catalog person value goes; `data/catalog/people` deleted; data-pass list (the naqibs, the 122 «ولده» ties). | R | Expected diffs listed first | Done (#1536; naqibs #1551, #1554). `src/lib/model/database.ts` and `src/lib/catalog/app*.ts` passed from R to D. |
| 5 | **Battles, events and places become entities.** Battle participants get one home in model assertions: the 113 that agree keep one copy, and the 139 catalog-only ones each get a sentence or are counted as unsourced. A battle's place is a place entity with a sourced assertion; the free «الموقع» text is dropped, and a place without a source is not shown and is counted (owner, 2026-12-12). The 60 participants with no source are hidden and counted (owner card, 2026-12-19). | D | Yes: sources change; diff shown first | Plan https://claude.ai/artifact/GAkpyUiYcP53fqYtLW79CP. PR 1 moves `data/catalog/{battles,events,places}` to `data/entities/` unchanged (2026-12-19). PR 2: `data:check` rows and keys for places, battle places and event people (0 failures). PR 3: «الموقع» text dropped; battle place = cited tie (5 sourced, 20 listed unsourced, 18 battles with no place). PR 4: rosters show cited battle-file people plus the model's «شهد» assertions (153 names join incl. al-Bukhari's Badr list, 59 unsourced leave, 17 disputed kept off). |
| 6 | **Derived in SQL.** `data:check` loads all entities and assertions; SQL views build reverse ties, rosters and tie pairs, and `links.json`, `battles.json` and `tarajimTiePairs.json` are written from them. Promise: the same set of ties, with a reviewed diff of their source fields (sources become book spans instead of catalog keys), not byte-identical files. | D | Ties: no. Source lines: diff shown first | Work plan /mnt/project-files/data-plan/step6/plan.md. PR 1: `openDatabase` is the build database; rosters from the `battle_roster` view (battles.json byte-identical, #1677). PR 2: links.json from the `link_end` view over story tables (story links byte-identical; battle, place and utterance links, never read by the app, dropped, #1678). PR 3: person pages' reverse ties from the `person_tie` view (people.json and tarajimTiePairs.json byte-identical); tie pairs stay a path search over people.json. |
| 6b | **Battles, events, utterances and orderings cite the book, not the history batches** (gap found 2026-12-22; shape settled by a skeptic review). Today their values name claim keys in `data/history/batches`: 392 claims from 64 batches, all from Siyar, and 73 more in person files. A claim is already a quote with its printed page, so its quote becomes spans in a `data/works` unit: 60 of the 392 already stand in a unit, 29 in part, 303 need one, mostly chapters of the Sira volumes. **Facts become assertions on those spans:** attendance, year and date, place (a tie to the place entity), kind of engagement, counts, commander, outcome, an utterance's speaker, a stated order, a person's sex. Each carries who holds it where the book says so, and a rival reading is a sibling assertion, shown «على خلاف». **Our own prose stays in the entity file** (description, occasion, title) with a pointer to its spans, never presented as the book's; an utterance's verse text is a span. A move only: no value, quote or page shown in the app changes and nothing new is read; a value whose quote can't be placed is listed. The 811 claims none of these files cite are not dropped: 13 are rival readings the app finds by key name and move with their main claims, and every reading whose quote no unit holds is kept as a list the data pass reads. The batches and `history:validate` then retire. **Must finish before the data pass**, which edits these files, and before step 9 reaches battles and stories. It needs nothing from steps 8 to 10. | D | Source lines only: diff shown first | In progress. Built: chapter units for the 25 Sira chapters and years that hold the quotes for battle and event years, places, kinds and counts, each quote with who says it; and the 97 facts those quotes state (years, dates, kinds, counts, the 5 sourced places) as assertions, read by the battle, story and life pages from one view. Still on claims, to move with the batches: a kind whose quote does not say the word, a year we work out ourselves, and prose. Next: attendance. Work plan /mnt/project-files/data-plan/step6b/plan.md |
| 7 | **The ayah becomes an entity**, keyed `surah:ayah`. Every tie to an ayah points at it. | D (schema), R (assertions) | No | Schema done 2026-12-19: `ayah` table (6,236 rows) in `data:check`; the 54 model ayah ties and the 86 range ends of catalog events have foreign keys to it. |
| 8 | **One phone database.** The build writes one read-only SQLite file: entities, assertions and the step-6 views, plus the Quran, lexicon and hadith tables loaded from their manifest outputs. One database for everything, never one per area (owner, 2026-12-08). The file size and the over-the-air update size are measured and reported. The user's own data stays in a separate writable store, keyed by stable entity keys (owner, 2026-12-12). | D | No | Work plan /mnt/project-files/data-plan/step8/plan.md. PR 1: `npm run phone:db` writes the file from the build database (views as tables) and the lock `shared/db.lock.json` (rows and a row hash per table); model tables 6.5 MB, 1.4 MB gzipped. |
| 9 | **Readers switch area by area** behind one module per area, tarajim first. Screens stay identical, and start-up is measured each time (about 25 MB of JSON is parsed before the first screen today). Speed fixes that depend on the data, such as the slow «ترتيب السور» page, land here. Each area's PR also moves its static JSON imports (every app data file in `scripts/build/appFiles.ts` beyond the nine `appData.ts` loads) into the database, and drops its step-8 body table once its reader uses typed columns. | D | No | Timing log in settings (#1710). Every reader now takes its data on first use instead of when its code loads (`shared/once.ts`). Measured on the web build, CPU slowed 4 times: only the trees and the branch verdicts are read before the home feed shows; the other seven files are not, and reading and parsing them takes about 1.3 s of the start. Next: the owner's phone numbers, then lazy JSON or SQL per area. |
| 10 | **JSON leaves the phone** once nothing in the app reads it. The website (frozen) keeps the JSON files the build writes beside the database until its own move in release 2. | D | No | Not started |
| 11 | **Ibn Kathir's tafsir in full, then its «نزلت في» relations** (owner, 2026-12-12). Text from Shamela 8473 (Dar Tayba edition, ed. Sami Salamah; printed volume and page kept; the author's words only, without the editor's footnotes). The split by ayah from the Quranpedia dump, checked against Ibn Kathir's own ayah headings in the Shamela text; every disagreement is listed for the owner, never settled silently. The book appears in the library. Each «نزلت في» becomes a `REVEALED_ABOUT` assertion from the ayah to the person, resting on its span; each «قيل» or narrator is its own attributed assertion, and the author's preference is a separate statement. Ayah↔event ties wait for step 5. Al-Tabari comes later. Not Quran Foundation: its terms forbid keeping the text, and its edition is not named. Stays in release 1, with help from the owner's friends (owner, 2026-12-22): [tafsir-and-nasab-handover.md](tafsir-and-nasab-handover.md). | D and the owner's friends, after 7 | Book list shown first | Not started |
| 12 | **Quran quotes inside book text link to their ayah** (owner, 2026-12-12): every ayah a book quotes in its own text, the tanasub books first (al-Biqa'i's «نظم الدرر», al-Suyuti's «تناسق الدرر»), becomes a tie from that span to the ayah entity, and the reader opens it in the mushaf. All books, in the data pass. | D, after 7 | Matching list shown first | Not started |
| 13 | **Family ties from nasab books, the companions first** (owner, 2026-12-20), last, after steps 1 to 12 and the data fixes. Siyar stays the source for entries, virtues and deaths; family ties get books written to record them. Release 1 covers the companions only (senior, junior and women companions), the same people our Siyar data covers, so the data work for R1 stays bounded. The Tabi'un, the other layers and the other books come after R1. Goal: a complete graph of family ties, layer by layer. Stays in release 1, with help from the owner's friends (owner, 2026-12-22). See "Nasab books" below and [tafsir-and-nasab-handover.md](tafsir-and-nasab-handover.md). | D (pipeline), R and the owner's friends (assertions) | Yes: ties and person sex gain sources, relatives named in companions' entries get records; match report shown first | Not started |

**Run order (owner, 2026-12-15, after a review of the plan):** step 7 runs before step 5, and step 2 before step 5. Step 7 is a schema step that changes nothing in the app, and steps 11, 12 and saved-ayah keys wait on it; every ayah tie added before it has to be moved a second time (P2's were). Step 5 counts unsourced participants and places, which needs step 2's counts. So after 1b: 2, 7, 5, 6, then 8 to 12.

**Gaps the steps don't cover yet (review, 2026-12-15):**

- **Raw snapshots of downloads, before step 11.** Quranpedia re-issues its dumps at the same address (2026-11-14, 11-28, 12-12) with no change note, and we keep only their hash, so we can't see what changed and CI breaks on each re-issue (#1563). Step 11 takes Ibn Kathir's ayah split from a Quranpedia dump, so our own copy of each download is kept before it starts. Done for the Quranpedia files we read (2026-12-27, [data/inputs](../../../data/inputs/README.md)); Ibn Kathir's file joins them when it is pinned. We use the latest copy and diff it against ours (owner, 2026-12-15).
- **Surah order quotes become book spans.** They are typed in `shared/quran/surahOrder.ts`; `scripts/quran/verifyOrderQuotes.ts` checks them against the pinned books only when run by hand, and skips Ibn al-Zubayr's «البرهان». The check goes into CI and covers «البرهان», and `npm run adhkar:check` joins CI with it; then the quotes move to spans, and only then can step 9 make the page fast.
- **Tajweed markings** (R1, owner 2026-12-14) come from a pinned source, checked letter by letter at build time ([tajweed colours](../../tajweed-colours.md)).
- **Human review** of whether an assertion reads its sentence right has no owner or method yet: who reviews which assertions, and how often errors are measured on samples.
- **I'rab on the latest dump** (owner, 2026-12-15, deferred): `quran:irab` refuses the 2026-11-28 morphology dump because it prints raw label keys; rebuilding on the latest copy needs each key named in Arabic or hidden, and a diff against today's output.

**Done alongside the plan:** the scripts that wrote the website's databases (Postgres, Neo4j) and the old quiz bank `data/quiz/questions.json` were removed (#1533, owner 2026-12-12: website-only data the app does not use can go). The last version of all removed code is commit 2e85fa70 (#1530), named in #1533 as the `pre-model` point; there is no tag. The website code that reads those databases stays, frozen, until its move in release 2.

**Data-pass items outside the steps:** after the owner picks which mutashabih and compare cards stay, every ayah link on both kinds of card is reviewed; the word-matching rule skips function words (لا، من، prepositions and the like) so they are never matched or coloured across ayat (docs/release-plan.md).

### Nasab books (step 13)

**Why.** Siyar is a biography book and states family ties only in passing. Today's ties (730 `CHILD_OF`, 141 `MARRIED`, 116 `SIBLING_OF`) come almost all from it, so 122 children stand as a neutral «ولده», 536 people have no sourced sex (`data/unsourced-values.json`), and some ties are missing. Nasab books exist to state exactly these ties.

**Scope (owner, 2026-12-20).** Release 1 covers the companions only, to keep R1's data work bounded (owner, 2026-12-20): the senior companions (Ibn Sa'd's first layers: the people of Badr, the early Muslims, those who came at the Trench and after), the junior companions (those who were young when the Prophet ﷺ died) and the women companions. This matches the data we hold, since our Siyar data covers the companions only. The Tabi'un, the other layers and the other books come after R1. The goal is a complete graph of family ties, filled one layer at a time.

**Books for R1** (each on Shamela, page numbers matching the print):

1. **Ibn Sa'd (d. 230), «الطبقات الكبرى»**, Maktabat al-Khanji edition, ed. Ali Muhammad Umar, 1421/2001, 11 volumes (Shamela 146). The main book: it is itself arranged by layers (companions, Tabi'un, women), and an entry gives the man's children by each mother («وكان له من الولد ... وأمهم فلانة بنت ...» in the Badr volume, mostly «فولد فلان: فلانًا وفلانة، وأمهم ...» after it), so a child's sex and mother come with the tie. Not the Dar Sadir (1968) or Dar al-Kutub al-Ilmiyya copies.
2. **Mus'ab al-Zubayri (d. 236), «نسب قريش»**, ed. E. Lévi-Provençal, Dar al-Ma'arif, 3rd printing (Shamela 2922). Clan by clan for Quraysh, which most of the senior companions belong to: sons, daughters, wives and mothers.
3. **Ibn Hazm (d. 456), «جمهرة أنساب العرب»**, ed. Abd al-Salam Harun, Dar al-Ma'arif 1962 (Shamela 9793). All Arab tribes, so it covers the Aws and Khazraj lines of the Ansar and cross-checks Quraysh. Not the Dar al-Kutub al-Ilmiyya reprint (1983), whose editor's notes were altered.

**After R1:** al-Baladhuri's «أنساب الأشراف», al-Zubayr ibn Bakkar's «جمهرة نسب قريش» (only part survives, ed. Mahmud Shakir), Ibn al-Kalbi's «جمهرة النسب», and the companion dictionaries «الاستيعاب», «أسد الغابة» and «الإصابة»; editions are picked when each pass starts, under the same edition rule.

**How each book goes in** (the same layers as every book):

- L0/L1: a pinned copy with our own raw snapshot, frozen as the witness, printed volume and page kept.
- Edition rule: editor's insertions in parentheses or brackets inside the text (the Khanji edition has some, e.g. «(من)») are listed per book, not stripped by us.
- L2: each tie is an assertion resting on its span: `CHILD_OF` with the child's sex where the sentence gives it (a son or daughter named, a mother named «وأمهم»), `MARRIED`, `SIBLING_OF`. A person's sex becomes a sourced value when a sentence names it.
- **Read only the companions' entries** (owner, 2026-12-20), as we did with Siyar, whose first volumes up to the companions are all we read. Everything a companion's entry says about his family is taken: his fathers, mother, wives, children and siblings, each with a record if they have none, even when they are not companions (a father who died before Islam, a son who is a Tabi'i). We do not open those relatives' own entries to learn more about them; that waits for their layer, after R1. In each book this means only its companion sections (Ibn Sa'd's companion layers and women's volume; in Mus'ab and Ibn Hazm, which go clan by clan, a companion's passage runs from his name to the next person the book turns to).
- **The model grows to fit the books** (owner, 2026-12-20). When a sentence states something the model can't hold, we add the entity kind or predicate instead of dropping the fact or forcing it into a near kind. Expected ones: a **clan** entity (قبيلة، بطن، such as «بنو مخزوم»), with a person's membership and a clan's descent from its parent clan, so a nisba like «القرشي» becomes a tie instead of text; **alliance** («حليف بني فلان») and **clientage** («مولى فلان»). Each new kind lands with its zod schema and its `data:check` table in the same PR, and is listed in the match report.
- When two books (Siyar included) state a tie differently, both are shown, each attributed; we never pick one.
- Before any import, a **match report** per book: how many of today's ties it confirms, how many «ولده» and unsourced sex values it fills, how many ties and new person records it adds, and where it disagrees. First run: Ibn Sa'd on the people of Badr, then Mus'ab on the same men.

**Points for the owner:**

- One database means any data fix re-downloads the whole file over the air. Step 8 measures this and reports it.
- Steps 8 to 10 are speed, not correctness. The app's queries (search, tie chains, filters) are fast today; the measured cost is start-up.
- Human review stays for whether each assertion reads its sentence right.

| Old system | Goes when | Measure |
| --- | --- | --- |
| `catalog:validate` | its last rule is in `data:check` | rules left |
| Link rules in `model:check` | replaced by L5 keys, family by family | rules left |
| `history:validate` | after combined step 6b | batches still read |
| A build script's own source reading | in the PR that adds its adapter | scripts outside adapters |
| `data/catalog` | no field authored there | fields left |
| Prisma and Neo4j projections, `history:import` and its approval check | removed (#1533); rebuilt from L5 tables if the owner uses a cloud database again | none now |

## Decisions (owner, 2026-12-01)

- Plan agreed.
- zod may be added. New libraries are fine when they serve an agreed plan; agents still do not add libraries on their own.
- Approval: two gates, everything published while building.
- Reverse ties: keep, marked as derived.
- Facts once (2026-12-08): `data/` holds facts only, each once; everything derived is built by SQLite and the build.
- The app reads only the end of the pipeline; nothing is built at app start (2026-12-08).
- Combined plan approved (2026-12-12), with: one phone database plus a separate writable store for the user's data; entity keys are today's catalog slugs, the ayah key is `surah:ayah`, a passage address is its printed numbering; no rename lists or migrations, because nobody has saved data yet; battle places as sourced place entities; Ibn Kathir's tafsir as in step 11.
- The remaining decisions are in [open-points.md](open-points.md) (titled "Owner decisions").

## Reviews

The six reviewer reports are kept outside the repo, in the project's shared files under `data-plan/pipeline/reviews/`. Record numbers (R00xx) are in [docs/records](../../records).
