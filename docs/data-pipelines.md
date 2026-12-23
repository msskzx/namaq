# How data reaches the app

Every fact is written by hand in a file under `data/`, once, and everything
the app reads is built from those files. The plan behind this is
[docs/plans/data-pipeline/plan.md](plans/data-pipeline/plan.md).

The [research tools](../scripts/graph/README.md) run by hand. Their tests read
history batches, catalog entries and battle files that change as the model
takes over. Automatic checks exclude `scripts/graph/` and `src/lib/knowledge/`.
The glossary stays in the production checks.

**The model** under `data/works/` holds the books' own words cut into spans,
with mentions, identifications and assertions pointing at them. **Entities**
under `data/entities/` give each person, title, battle, event and place a key;
the battle, event and place records still carry their catalog values (read by
`loadCatalog`) until step 5 moves those values into the model. **The catalog**
under `data/catalog/` keeps utterances and orderings. **History batches** under
`data/history/` hold source editions and the stored printed pages.

```mermaid
flowchart TB
  subgraph authoring["Authored by hand"]
    works["data/works/<br/>spans, mentions, assertions"]
    entities["data/entities/<br/>people, titles,<br/>battles, events, places"]
    catalog["data/catalog/<br/>utterances, orderings"]
    history["data/history/<br/>sources, pages"]
  end

  authoring --> checks["schemas, model:check,<br/>catalog:validate, history:validate"]
  checks --> sqlite["npm run data:check<br/>(throwaway SQLite)"]
  sqlite --> build["builders<br/>(data/build-manifest.json)"]
  build --> app["files the app reads<br/>(scripts/build/appFiles.ts)"]
```

## The website databases

Until 2026-12-12 scripts in this repository filled the website's PostgreSQL
and Neo4j from the catalog and the batches (seeds, `catalog:project`,
`history:import`, the `*:sync` scripts, `graph:layout`, the generated quiz
bank). They are removed (owner, 2026-12-12): the app's pipeline is the only
one, and the website will read its output when it comes back in release 2.
The last version of those scripts is at commit `2e85fa70`. The Prisma schema
and client stay so the frozen website pages still compile.

[ADR 0010](adr/0010-author-historical-data-under-data.md) explains why
retired seeds cannot supply historical evidence: a value that was only in a
seed is `legacy-unreviewed`, never evidence.


## History batches

The source text and a batch's own evidence are two separate authored trees
now ([source-page-store.md](plans/source-page-store.md);
[ADR 0018](adr/0018-a-page-belongs-to-the-edition.md)):

| Path | Holds |
| --- | --- |
| `data/history/sources/<source>/source.json` | The edition, once: title, editor, digital host, and every volume's `number` and printed-page extent |
| `data/history/sources/<source>/v<N>/<printedPage>.md` | One printed page of the work's own text, referenced by every batch whose entry touches it |
| `data/history/sources/<source>/v<N>/<printedPage>.notes.md` | That page's editorial footnotes |
| `data/history/batches/<batch>/batch.json` | Accounts (spans of pages) and claims with their citations |
| `data/history/batches/<batch>/summary.md` | The review summary |

A batch no longer carries page text or its own copy of the source's
bibliographic fields — it names a page by volume and printed page, and
`loadBatch` reads the manifest and the pages a batch's accounts actually
name. `batchRevision` hashes only the batch's own content (its accounts and
claims), not the store: a page is published on its own, independent of any
batch that cites it.

### What batch.json holds

Four record types, defined in `src/lib/history/batchSchema.ts`. Rows below
name the required fields; every record also accepts optional bibliographic
and locator fields.

| Record | Identifies | Required fields |
| --- | --- | --- |
| Account | One subject's entry in one source | `sourceSlug`, `subjectKind`, `subjectSlug`, `extractionUrl`, `accessedAt`, `pages` |
| Page | One printed page the account's run covers | `sequence`, `printedPage` |
| Claim | One assertion about a subject | `key`, `subjectKind`, `subjectSlug`, `assertion`, `citations` |
| Citation | Where a claim is supported | `sourceSlug`, `extractionUrl`, `excerptArabic`, `accessedAt` |

A claim carries `field` when it supports a recorded profile value, or
`relationshipType` with a related subject when it supports an edge; a claim
with neither is a biographical statement. A citation's `passageAnchor` names
`<volume>/<printedPage>-p<n>`, the *n*th paragraph of that store page —
derived from the page's own paragraph order, never declared. An account
whose entry crosses a volume names the volume per page (`23-p9` in Talhah's
case became `4/23-p17` once the anchor carried its real volume); every other
page takes its account's own `volumeNumber`.

### Sweep: is each stored page the whole printed page?

A store page can silently hold only one entry's half of a printed page that
carries two, because the store was first seeded out of each batch's own
account pages rather than from the printed page itself. `history:validate`
does not catch this: it checks that an anchor names a paragraph that exists,
not that the stored page is the complete printed page. Seven such pages were
found by chance in the batches landed 2026-10-01 (`v4/320`, `v4/321`,
`v4/324`, `v4/330`, `v4/334` half-filled; `v4/322`, `v4/323` absent).

`npm run history:sweep` compares every stored page (body and `.notes.md`)
with the same volume and printed page of the book's turath.io export, pinned
in `data/inputs.lock.json`, and writes what it finds to
`data/history/store-sweep.json` (commit it after a run, so the next run can be
diffed). Both sides are cut to Arabic letters (tashkeel, digits, punctuation
and footnote markers dropped, the honorific signs of `scripts/quran/signs.ts`
spelled out) and diffed word by word; a run that differs only in spacing is
not counted. Digits are not compared, so a page missing only numbers is not
reported. Per book it lists the pages that lack text the export has, add
text, differ in a run of words (a page cut mid-word lands here), or are not in
the export. For Siyar, whose store holds its first six volumes whole, it also lists export
pages inside a volume's declared range that the store does not have.
Sunan al-Tirmidhi is not swept: its pages are cut at the print marks inside
the export pages, so an export page is not a printed page.

The export is not an independent witness. It is the same Shamela digitization
the store was copied from (for Fath al-Bari, al-Kawkab and Zad al-Ma'ad, the
same host). A match means the stored page is the whole page as the host has
it; it does not check the text against the print.

First run, 2026-12-01 (Siyar 2,976 pages, Fath al-Bari 8, al-Kawkab 74, Zad
al-Ma'ad 11): only Siyar has findings, and the seven pages above now match.

- Lack text the export has (5): `v4/5` (the volume's opening line «الجزء
  الأول، بسم الله الرحمن الرحيم وبه نستعين»), `v4/68` and `v5/269` (the end
  of a footnote; v4/68's runs on from p. 67 and is nowhere in the store),
  `v4/187` («أخوهم الرابع») and `v4/201` («وابنه») in the body.
- Add text the export lacks (16): 13 pages in `v1/30`–`v1/43` (all but
  `v1/37`; footnotes of the Shamela copy that this export of the first volume
  does not carry), `v4/193` («عبد الله بن سهيل بن عمرو العامري»), `v5/265` (a
  footnote), and `v2/491`, where the export prints the sign ﵅, which
  `scripts/quran/signs.ts` does not yet spell («رضي الله عنهن»; nor ﵏
  «رحمهم الله»), so it is our normalizer's gap, not the page's.
- Not stored (15): `v6/535`–`v6/549`, inside the range `source.json` declares
  for the volume (to p. 549); the store ends at p. 534.

These are findings to settle from the print, not fixes: no store page was
changed.

### Extraction

`npm run history:extract` reads Shamela's reading pages and writes one
account's page run into the store, then adds the account to an existing
batch. It takes `--book`, `--from`, `--to`, `--out`, `--subject-slug`,
`--source-slug` and `--volume`, and optionally `--subject-kind`,
`--start-anchor`, `--end-anchor`, `--notes-start-marker`, `--notes-end-marker`
and `--accessed-at`.

From each page it takes the work's text out of the `.nass` element as anchored
paragraphs, splits at the horizontal rule so the edition's footnotes land in the
notes file, and reads the printed page number from the document title. The first
and last pages of an entry are the only ones shared with a neighbouring entry, so
the anchor options trim the body at either end and the notes markers trim the
notes, which run together in one block and cannot be cut by anchor:
`--notes-start-marker` drops a preceding entry's notes, `--notes-end-marker` a
following one's. If the store already holds a page (another entry claimed it
first), the extractor leaves it alone and logs that the two need merging by
hand rather than overwriting one entry's text with the other's.

The extractor stops at the account. The source manifest, claims, citations,
confidence and review status are authored by hand, and the batch must already
exist with an account whose `sourceSlug` matches, so extraction cannot start
a batch from nothing.

```mermaid
flowchart TB
  shamela["Shamela reading pages"]
  subgraph extracted["Written by history:extract"]
    md["sources/&lt;source&gt;/v&lt;N&gt;/&lt;page&gt;.md<br/>&lt;page&gt;.notes.md"]
    accounts["batch.json: accounts<br/>(span of pages)"]
  end
  subgraph byhand["Written by hand"]
    manifest["sources/&lt;source&gt;/source.json"]
    claims["batch.json: claims<br/>with their citations"]
    summary["summary.md"]
  end

  shamela --> extracted
  extracted --> validate["npm run history:validate"]
  byhand --> validate
  validate --> approval["approval recorded<br/>against the revision hash"]
```

### Validate and approve

`npm run history:validate` checks that every citation names a declared source,
carries a working extraction link and an Arabic excerpt, and points at a passage
some page declares. It reports every problem it finds rather than stopping at the
first.

`npm run history:approve` records the revision hash the batch was approved at.
Any edit after approval changes the hash and needs approving again. Approval
permits publication and says nothing about whether the content was checked,
which is what each claim's review status records
([review independent of visibility](adr/0008-separate-review-from-visibility.md)).

Files are the source of truth.

### Authoring a claim

A claim is authored only when it backs a value the model holds today: a
profile field, a title assignment, a participation, an event link, or a
person relation. `npm run history:validate` rejects a claim naming neither a
field nor a relationship, since the complete entry is already stored page by
page with anchored paragraphs — a claim backing nothing is a second copy of
text, not evidence a reader can check a value against. A statement the model
has no shape for stays in the pages until the model grows one.

One citation record represents one meaningful selection from one source
account, not one page or extracted paragraph. Join sentence fragments split
by pagination, layout or footnotes, and use a page range when the selection
crosses printed pages; mark an omitted interval with an ellipsis. Prefer the
shortest complete sentence or self-contained clause that proves the value,
never stopping mid-word or mid-phrase, and omit repetition or material that
adds no support. Keep separate citations for independent or competing
evidence. Profile citations link to the corresponding page in Namaq's own
source reader; the reader page links to the digital host after the editor's
footnotes, so repeating the host link beside every citation adds nothing.

Competing accounts are kept as separate attributed claims only where the
model holds the value they compete over, such as two reported death years. A
disagreement about something the app does not record stays in the source
pages. Preserve complete transmission chains in the source text, but do not
create graph nodes or edges for people mentioned only as narrators.

### Review status

Each claim carries one of three review statuses: Not reviewed, In review, or
Reviewed. Legacy information with no review record starts Not reviewed.
Recorded data stays public regardless of its status — review status is not a
visibility gate ([review independent of visibility](adr/0008-separate-review-from-visibility.md)).

Publishing and reviewing are two separate actions and neither implies the
other. Approving for publication (the previous section) records the current
revision in the batch's approval block; it says nothing
about whether anyone read the content. Marking reviewed sets a claim's
review status, one claim at a time, after comparing the assertion against
the passage it cites — only an explicit instruction to "mark this batch as
reviewed" does this, via `npm run history:review -- <batch dir>` (dry run)
and `-- --apply`. Reading the batch, discussing corrections, or approving it
does not imply that instruction. A published batch whose claims
are all Not reviewed is an honest state.

### Where the existing seed data stands

The people, battle and event seeds once under `prisma/` and `neo4j/` were
extracted from Siyar A'lam al-Nubala' by an earlier agent, without citations,
passage anchors or edition metadata. They are mostly correct and evidentially
worthless: the values are probably what the book says, and nothing in the
repository shows where. Their values moved into the catalog as
`legacy-unreviewed`, and the seeds are gone.

A value carried into the catalog that no batch supports yet is marked
`legacy-unreviewed`: in use, with its evidence owed, which is a normal state
and not a defect. A batch covering a subject visits every legacy value on it
and resolves each one of three ways: promoted to a cited claim, left legacy
because the entry is silent, or flagged as a contradiction in `summary.md` —
two extractions from one book disagreeing means one misread, so it is
reported rather than silently overwritten. `npm run catalog:ledger` lists
every value whose evidence is owed; `-- --batch <dir>` narrows it to the
subjects a batch speaks about.

### Companion scope

الصحابة are the only subjects in scope; التابعون and later generations wait
until the app carries what the Companions already give it — the data model,
graph usage, profile, search, timeline, and battle visualisation — because
every generation added multiplies whatever the model still gets wrong.

This boundary is Ibn Hajar's, not al-Dhahabi's. In تقريب التهذيب الصحابة are
tabaqa 1 and كبار التابعين tabaqa 2, cut by whom a narrator actually met. The
Siyar's الطبقة الأولى is a death cohort instead, so it runs through the
Companions and on into the senior Tabi'un while still calling itself the
first tabaqa. Following the book's own order therefore walks out of scope
twice, and the Companion entries are not one contiguous run:

| Shamela page | section | entries | in scope |
| --- | --- | --- | --- |
| 1431 | الطبقة الأولى — الصحابة (v1) | 97 | yes |
| 1985 | تابع: الصحابة (v2) | 61 | yes |
| 2300 | فصل في بقية كبراء الصحابة | 65 | yes |
| 2614 | تابع: الصحابة (v3) | 38 | yes |
| 2806 | ومن بقايا صغار الصحابة | 6 | yes |
| 2849 | ومن صغار الصحابة | 54 | yes |
| 3084 | كبار التابعين | 45 | mostly — see below |
| 3158 | تابع: الطبقة الأولى - الصحابة (v4) | 35 | yes |
| 3263 | بقية الطبقة الأولى من كبراء التابعين | 71 | no |

About 356 entries are in scope and 116 outside it before contested cases are
taken in; الطبقة الثانية opens at page 3440 and ends the first tabaqa.

**The skip is by person, not by block, and a contested صحبة is taken in
rather than left out** — نزداد خيراً بمعرفة الرجال. The two costs are not
equal: including someone another work places outside the Companions costs a
subject whose status is recorded honestly (the batch's `summary.md` states
who holds what); excluding a real Companion costs a silent hole — nothing
downstream points at a subject that was never authored.

The 3084 run is where this bites, and al-Dhahabi supplies part of the signal
himself. He heads a stretch of it وممن أدرك زمان النبوة at page 3112, and
several entries on both sides of that heading are counted صحابة elsewhere —
محمود بن لبيد before it, ربيعة بن عباد, أبو أمامة بن سهل بن حنيف, محمود بن
الربيع and يوسف بن عبد الله بن سلام after it. How far the heading governs is
not something the table of contents settles; the pages have to be read. The
rest of that run — كعب الأحبار, زياد بن أبيه, المختار, عبيد الله بن زياد —
is nobody's contested Companion and stays out.

Settling a contest properly wants الإصابة, which sorts its entries by exactly
this question and is why تمييز الصحابة is in its title. It is not extracted,
so until it is, record the contest rather than resolve it.

Which generation a person belongs to is a fact about the person, not about
the section that supplied their entry, so it does not belong in the
extraction order where it currently sits. Modelling it as a cited value, the
way تقريب التهذيب carries a tabaqa per narrator, is open and not decided.

### Eligible historical works

Use historical works as evidence: البداية والنهاية, الكامل في التاريخ,
المنتظم في تاريخ الملوك والأمم, تاريخ الخلفاء, تهذيب الكمال في أسماء الرجال,
حلية الأولياء وطبقات الأصفياء, and سير أعلام النبلاء. For Companions, four
more are eligible: the three صحابة dictionaries الإصابة في تمييز الصحابة,
الاستيعاب في معرفة الأصحاب and أسد الغابة في معرفة الصحابة, and the early
الطبقات الكبرى لابن سعد. The Risalah editors cite all four throughout their
footnotes, which is the practical way into them: where a note sends you, that
book has something the Siyar left out. Distinguish the work and consulted
edition from the website hosting it.

Eligible is not in use: no fact needs all eleven, and every batch today draws
on سير أعلام النبلاء alone. A second book enters by becoming a source account
with its own extracted pages, anchors and citations, never by being consulted
behind a Siyar citation.

Extraction host: Shamela (`shamela.ws`), verified to retain editorial
footnotes. A source is the work and edition, not the site hosting it — check
a book's edition card before merging records on publisher alone; two
printings of the same title can differ.

## The data check

`npm run data:check` reads the model files (`data/works`) through their schema (`src/lib/model/types.ts`), then loads
every record into a fresh SQLite database in memory (`src/lib/model/database.ts`, Node's built-in `node:sqlite`, so
Node 22 or later). The tables give each record kind its key, its allowed values and a foreign key for each link: a
mention to its span, an identification to its mention and to a person record (`data/entities/people`) or a catalog event,
an assertion to its subject, object and statements, a report to its voice basis and to the narrators and spans of its
chain, a basis in another unit by its `unit#span` reference, and so on. Every id is unique within its unit across all
record kinds, and a span's edition must belong to the unit's work.
Every row is inserted, a refused row is written down and the rest go on, then `PRAGMA foreign_key_check` lists every
link that names no row. Each failing row is one line that names its table, its unit and id (or, for a row with no id
of its own, every column), and the missing row; other fields stay out of the line, so editing them does not change it. The
database is thrown away.

Rows that fail today are in `data/known-failures.json`. The check fails on a row that is not in the list, and on a
listed row that no longer fails, so the list can only shrink: after fixing data, `npm run data:check -- --shrink`
takes the fixed rows off. The list started with 420 identifications that name a person with no record yet (388 people
the books name only in passing, such as kin; see docs/person-identity.md, "Not yet in a record"). Each is fixed by
adding that person's record, which waits for data work to resume. `src/lib/model/database.test.ts` runs the same
check in the tests, so CI runs it with `npm test`.

**Values with no source** are listed one by one, per family, in `data/unsourced-values.json` (`npm run data:unsourced`,
`scripts/data/unsourced.ts`; data plan step 2). The families: catalog battle, event and utterance values still marked
`legacy-unreviewed` (the same values `npm run catalog:ledger` lists; id = subject and path, a list item named by its
person or slug rather than its position), model assertions with status `LEGACY` (unit and assertion id), and person
records whose sex has no source (slug). The prophet stories' events (our own annotation, no named source yet) are not
listed: an event has no source field yet; they get a family once an event can carry a source.
`scripts/data/unsourced.test.ts` fails when a value is not on the list (give it a source instead) and when a listed value
got a source without being taken off. Listing ids rather than counting means a new unsourced value cannot hide behind
one that just got a source. After adding sources, `npm run data:unsourced -- --shrink` takes them off; it refuses while
any new value is unlisted. On 2026-12-19: 114 battle values, 22 event values, 0 utterance values, 1 LEGACY assertion,
536 person sex values.

`model:check` also fails a `REVEALED_ABOUT` or `ABOUT_AYAH` tie whose ayah is not `surah:ayah` of the mushaf (the surah's count in `shared/data/quran/surahs.json`); all 54 ties passed when it was added (2026-12-12). Since step 7 `data:check` covers the same rule (`assertion_ayah`), so this copy leaves `model:check` in the next PR that removes its link rules.

**The ayah is an entity** (data plan step 7, 2026-12-19), keyed `surah:ayah`. The database gets one `ayah` row for each
of the mushaf's 6,236 ayat (`mushafAyat()` in `src/lib/model/checkInputs.ts`, from the ayah counts in
`shared/data/quran/surahs.json`; no file per ayah, since the key is the whole entity and its text stays in the mushaf
files). Every tie to an ayah has a foreign key to it: a `REVEALED_ABOUT` or `ABOUT_AYAH` assertion (`assertion_ayah`,
54 today) and each end of an ayah range a catalog event names (`event_ayah`, 86 ends). A tie to an ayah the mushaf does
not have fails `data:check`. Later ties (Ibn Kathir's «نزلت في», quoted ayat in book text, saved ayat) use the same key.
`checkedEntities()` in the same file gathers every entity the check needs, for both `scripts/data/check.ts` and its test.

**Battles, events and places** (data plan step 5, PR 2) have rows too: a `place` row per record in
`data/entities/places`, `event_place` for a battle's place key, and `event_person` for each person a battle file names
(role = the entry's relation, `PARTICIPATED_IN` or `ABSENT_FROM`, so an absence never reads as attendance) or a story names
among its people (role `STORY`). A battle at no place record, or a battle or story person with no person record, fails `data:check`; these three rules left `catalog:validate`. A
model participation naming no battle or event already fails through `identification.event`.

**A fact about a battle or event** (step 6b) is a model assertion on the words of a book: `event.year`, `event.month`,
`event.day`, `event.kind`, `event.place`, `event.force.*`, `event.killed.*` and `event.captives.others`, each resting on
statements that name who said it. The rules `model:check` holds:

- Each statement a fact rests on says it: the fact's own words (or its place, or its year's heading) stand inside the
  statement, or inside one of the same report that it runs on with. So no one is credited with what he did not say.
- A number is read from its quote. A count printed in parts adds up («ستة من قريش» + «وثمانية من الأنصار» = 14); a
  rounded one («بضعة وأربعون») is quoted with no number.
- A year may come from the heading its chapter opens with (`yearFrom`), and then the fact also rests on that heading.
  Bracketed headings are the edition's editors', so the heading's report is an `EDITOR_NOTE` and the app cites it
  «من عناوين المحققين».
- A kind is stated only where the quote says «غزوة» or «سرية».
- Readings that differ are sibling assertions. One value is accepted and each other is `DISPUTED`; two accepted values
  fail `data:check` (view `undecided_fact`). `rejectedBy` names the statements in which the book's author sets a reading
  aside in his own words.

The view `event_fact` holds them, and `src/lib/model/eventFacts.ts` gives each reader (battle page, stories, «حياته»)
the value, its quotes as printed and its rivals. The entity file keeps what no quote says yet, never a fact the model
states (`catalog:validate` refuses both). Its `readings` hold our one-line summary of a rival, naming the assertions it
sums up; a rival with no summary shows the book's words.

**A battle's place** (data plan step 5, PR 3) is an `event.place` assertion, or, where no sentence ties it yet, its place
key in the entity file: `place: { value: '<place slug>', claims }`. `event_place` holds only the second kind. The place record carries its own book quote for where the place is; the claim
says the battle was fought there. The free «الموقع» text is gone (owner, 2026-12-12): the line under a battle's name is
the place record's name. A tie with no sentence yet is `legacy-unreviewed` and on the unsourced list; a battle with no
place key is listed as «battle with no place». In the app, `place.tied` says the tie has a sentence, whose quote comes
first in `place.refs`; the quiz asks «أين كانت ...؟» only for a tied place.

**A battle's roster** (data plan step 5, PR 4) names only people a quote places there. Since step 6 the
build database decides who: `openDatabase` (`src/lib/model/database.ts`) is the same database `data:check` fills, and
its view `model_attendance` holds every `PARTICIPATED_IN` assertion in `data/works` whose subject and object are
identified (al-Dhahabi's «شهد بدرًا» and the like), leaving out `DISPUTED` and `REJECTED` ones. The view `battle_roster`
is that, plus cited battle-file entries and named lists (`named_in`), plus `DISPUTED` attendances. When the sources disagree, the roster
states both and favours neither (owner, 2026-12-20). A pair is `disputed` («على خلاف» on its chip; each report shows on the person's page)
when it has a `DISPUTED` attendance, or when a report places the person there and a cited battle-file entry or a model
`ABSENT_FROM` (`roster_absence`) says he was not. A pair whose only source is a named list, against a cited absence, stays
off: al-Bukhari's list counts Uthman, who stayed behind with his wife and was given his share, among Badr's people, and
that says nothing against his absence. Anyone disputed is left out of the «ممن شهد» group cards (`groupSources`). At Siffin and the Camel an attendance's
`with` names the mention in its own quote of whom he fought beside (model check: only on `PARTICIPATED_IN`, identified as
an agent, inside a span the attendance rests on); the view `attendance_side` turns it into a side, and the one named is listed first
in his own side. A person whose quotes put him on two sides is on neither: he goes to the no-side list marked «على خلاف»,
so both reports stay (owner, 2026-12-20: state both). `appBattles` gives `sides` (one list per person named),
and `present` keeps those whose quotes name no side (owner card, 2026-12-20).
When the quote puts a man with the enemy («مع المشركين», «مع قومه»), `with` names that side in the book's word, with no
person behind it, and the view `opponent` keeps him off the roster. What befell a man is its own fact, never a mark on his
attendance, since one book may say he was there and another that he fell: `KILLED_IN`, `INJURED_IN` and `CAPTURED_IN`,
each with the book's own word in `said` («استشهد» and «قتل» are not the same). An absence keeps its reason there in the
book's words, if the book gives one. The view `battle_fate` holds them.
`battleRosters` (`src/lib/model/buildDatabase.ts`) reads it, and refuses to build while `data:check`
has any failing row, even one far from battles or parked in `data/known-failures.json` (a refused row can stay in
its table and reach a view). A mention
has at most one live identification (index `one_reading`), so an ambiguous name is never two attendances. `appBattles` lists them by name; the phone puts
them in its own order. A battle file holds no attendance any more: its `participants` are only the people still owed a quote
(`legacy-unreviewed`, on the unsourced list, never shown; owner card, 2026-12-19). A man goes under «الشهداء» when a
`KILLED_IN` assertion says so in the book's word, and `KILLED_IN` alone is enough to put him on the roster. A man whose unit so far
only says he was there stays under «ممن شهدها» until the word for his death is entered (docs/data-pass/battle-places.md).
«حياته» (`appLife`) reads the same roster with the same quotes (view `roster_quote`), so a battle and a person's page never
disagree. The person page's «شهد» line (`appPeople`) leaves out whom his quote puts with the enemy, and a quote held inside a
longer one is not repeated. A person only al-Bukhari's list names has no line there, since the list is not a quote about him.
For Badr, al-Bukhari's «تسمية من سمي من أهل بدر» in our edition is a source too (its names are the `named_in` rows): `bukhariNamed` in
`shared/battles/roster.ts` splits the chapter into its entries and takes a person only where an entry starts with one of
their two-word namings, so a name inside a nasab («أبو حذيفة بن عتبة بن ربيعة») or a bare first name never counts; an
entry two records could be is left unmatched unless a book unit puts one of them at Badr. Two reports of where a person
was killed (Ikrimah at Ajnadayn or al-Yarmuk) are marked `DISPUTED` in the model, so both rosters show him «على خلاف».

**Story links** (data plan step 6, PR 2) are rows too: `story_source` (each report of a story, `hadith = 1` for a numbered
Sahih report, whose number a CHECK holds), `story_person` (a person the story names, on a claim or on the report whose
moment names them; `speaks` for a turn's speaker) and `story_ayah` (one row per ayah of a recited or revealed range, with
the person it was revealed about). A range that runs backwards becomes one `from..to` row that no ayah matches, so
`data:check` refuses it. The view `link_end` gives each link from both ends, and `appLinks` groups it into
`shared/data/links.json`. The file holds only the links the app reads (story with person, hadith and ayah); battle, place
and utterance links had no reader and left it (owner, 2026-12-12: website-only data goes); rosters live in `battles.json`.

**Person ties** (data plan step 6, PR 3): the view `person_tie` is each stated kin tie (`CHILD_OF`, `SIBLING_OF`,
`MARRIED`, `PATERNAL_COUSIN`, not `REJECTED`) whose two mentions read as people. A mention reads as a person through its
live identification, or, when the unit identifies it nowhere, through its standing name («رسول الله», «النبي»: the
table `standing_referent`, filled from `standingAgent` as the profiles do). A person page's reverse ties (children, and
the other side of siblings, spouses and cousins) read this view. The tie's word and its inverse name stay where they
were (`cousinSide`, `peopleGraph`), so `people.json` and `tarajimTiePairs.json` are byte-identical; a test holds the view
and the profiles to the same ties. A mention has at most one live reading (the unique index `one_reading`), so no tie or
roster row is doubled. The people build opens the whole build database, so a row `data:check` refuses anywhere stops it too.

**Every shown row keeps its source text** (owner, 2026-12-20: a fact with no reference is the gap he warned against).
The batches' claims load as `claim` with their quoted citations in `claim_quote`; a battle-file entry's claims are
`event_person_claim`; al-Bukhari's list keeps the words that name each person (`named_in.entry`). The view
`roster_source` gives each roster name with every source that puts it there (a claim, a model assertion, a list
entry), and `assertion_quote` gives each assertion's spans, its own or its statements'. The view `unquoted` lists
every shown row with no source text it can open: a roster name whose claims have no quoted citation and no other
source, a person tie no sentence states (for a marriage, sibling or cousin tie the other side's sentence counts), a
story person whose only claims have no quoted citation. A list entry, a report and a hadith count as text we hold.
`data:check` refuses each one, and so does every build that opens the database. The check asks that a text exists,
not that it supports the row; reading that is the data pass.

A catalog entry marked `legacy-unreviewed` is no source. `storyPersonSources` (`src/lib/model/checkInputs.ts`) is the
one rule for a story's people: the build database's `story_person` rows and the story's people list in
`stories.json` both come from it, so a person with only the marker is in neither (owner card, 2026-12-20). The marker
itself is listed in `data/unsourced-values.json`, which fails CI when it grows, so a new one is never dropped unseen.

**The phone database** (data plan step 8, PR 1): `npm run phone:db`, the last builder of `data:build`, writes
`.cache/phone/namaq.db` (not committed) from the build database: the same schema with its keys and checks, the views
turned into plain tables with declared types (`battle_roster`, `link_end`, `person_tie` and the views they read; `link_end`
holds each link once), indexes on the columns readers look up by, and the check-only tables (`record`,
`standing_referent`, `unquoted`) left out. Its committed record is `shared/db.lock.json`: each table's row count, a hash
of its rows sorted by every column, and a hash of its schema and indexes, so a renamed column or a dropped index shows
in the diff too. It hashes rows, not the file's bytes, which change with the SQLite inside Node. The
manifest's stale test rebuilds it, so a pull request that changes any table shows which ones. Nothing in the app reads
the file yet.

**Content tables** (step 8, PR 2): every data file the app bundles (`mobile/src/lib/appData.ts`) is in the file too, one
row per item, keyed by the item's own key (person and story slug, ayah key, mutashabih and tree id, hadith number, a
tafsir passage's `surah:from-to`). Each row's `body` is the item's JSON as its builder wrote it, and `ord` keeps the
file's order (it is the rowid); `content_file` holds what is left of each file with its collections taken out. `scripts/phone/content.ts`
names the tables, and `readContent` puts a file back together from them. The test rebuilds every file from its rows and
compares it with the file, and fails when `appData.ts` loads a file the database leaves out. These are only the nine
files `appData.ts` loads at start-up; the other app data files that `scripts/build/appFiles.ts` lists (battles, the
forty, units, places, the Sahih indexes, the Quran files…) are still static imports, and step 9 moves each into the
database with its area's reader. Typed columns arrive area by area as step 9 switches the readers.

A body table copies facts the model tables also hold (`link` beside `link_end`, `person` beside `person_tie`), so each
one ends: when step 9 switches its area's reader to typed columns built from the model tables, the body table goes in
the same PR, and step 10 removes the JSON file. Until then the stale test keeps both built from the same data. **Shipping it** (step 8, PR 3): the `expo update` workflow runs `npm run phone:db` before it publishes, and Metro
copies `.cache/phone/namaq.db` into `mobile/.appdata/` as an asset (`mobile/metro.config.js`). Only the native bundle
requires it (`mobile/src/lib/phoneDb.native.ts`), so the web build and its UI tests never need the file. A native
`expo start` needs `npm run phone:db` once first; Metro says so when the file is missing. After the bundled JSON loads, the app copies the asset to
`namaq-<asset md5>.db.part`, checks its size against the asset and only then renames it to `namaq-<asset md5>.db`, so a
copy cut off by a kill or a full disk never takes the real name (expo-sqlite's own import copies in place and skips a
file that exists). It deletes every other `namaq-*.db` copy and leftover part (`staleDatabases` in `shared/phoneDb.ts`),
so an update never reads an older database, opens it with `PRAGMA query_only = ON`, and reads one count of people.
When that open fails it reports it, copies again once, and reports a second failure («phone database: open»). Nothing reads it yet; step 9's first reader, tarajim, does. An update downloads
the file only when its bytes change (about 7.5 MB compressed), and the JSON it repeats stays until step 10.

Readers must not trust `NOT NULL` on the derived tables: it is observed from today's rows, not declared. A known
failure parked in `data/known-failures.json` still ships its row. The manifest's stale test rebuilds
`.cache/phone/namaq.db` in place.

The rules `model:check` holds for links are not removed yet. They go family by family once the keys here cover them.
The keys now cover these `model:check` rules: unknown span (mention parent, statement, turn, frame, isnad, voice basis,
chain mode, marker and tahwil, assertion value, `decadeFrom`, kin word, sharh and event basis), unknown mention (turn
speaker and addressee, chain narrator, report origin, identification, assertion subject and object), unknown statement
and report, a report naming another unit, a scene quoted in an unknown turn, an unknown event, an unknown sharh or event
link unit, a duplicate id in a unit, a duplicate sharh link, an edition with two witnesses, an ayah that is not in the mushaf. The agent key is new:
`model:check` never asked that an identified person have a record (owner, 2026-12-01: a tie joins only people who both
have records; a missing record is fixed by adding it, and a record is a name, not a profile page).

## Built files

A builder that has moved onto the pipeline is listed in `scripts/build/builders.ts` as a function that returns its
files, and writes them through `writeBuild` (`scripts/build/manifest.ts`). That also records, in
`data/build-manifest.json` under the builder's npm script, the sha256 of every outside input it read through
`scripts/inputs/pinned.ts`, of the repo data files it names, and of each file it wrote.

`scripts/build/manifest.test.ts` judges a file stale the standard way for generated files kept in the repo: it reruns
the builder and fails when the result differs from the committed file by a byte, naming the command that rebuilds it.
So a code change that leaves the output as it was needs nothing, and a change anywhere the builder reads (code, a
package, an undeclared file) that does change it is caught. The recorded hashes are the record of which inputs built
which files; they are not checked on their own, because the rebuild already catches what they would. The rebuild reads
the pinned inputs from `.cache/inputs`; `npm run inputs:fetch` downloads every input a recorded builder reads. CI runs it
as its own step before the tests, so a download failure is named as one, and keeps that folder between runs, keyed on
`data/inputs.lock.json`, so the books are fetched again only when the lock changes.

The first builder on it was the forty (`npm run hadith:forty`, owner 2026-12-01: a pilot of a few files,
byte-identical). Step 1b of the data plan moves the rest family by family, each with its files unchanged; the Quran
family came first. `BUILDERS` lists them in the order they run, and `npm run data:build` runs them all in that order, each
as its own process. A builder names the repo files it reads, and a folder (the 604 mushaf pages) counts as one entry
hashed over every file in it. `manifest.test.ts` also fails when a builder's code imports a data file (`.json`, or anything
under `data/` or `shared/data/`) that it does not name, walking its script's imports the way `appFiles.test.ts` walks the
app's (`importsFrom` in `scripts/ci/testScope.mjs`); when a builder reads a file that a builder at or after it in the list
makes; when it reads an app file whose builder is not on the manifest yet; when a builder writes an app file that
`appFiles.ts` gives to another builder; and when an `appFiles.ts` entry names a builder on the manifest that writes none
of its files. Every file a builder reads through `fs.readFileSync` or `fs.readdirSync` while it builds is recorded
(`readsOf` in `manifest.ts`; the pinned inputs and `data/inputs.lock.json` are recorded on their own), and a read it does
not name fails `writeBuild` before anything is written, and fails the rebuild test. A module that caches a file after
its first read is seen only on that read: the test runs every builder in one process and can miss it, while `writeBuild`
runs each builder in a fresh process and sees it. A file read while a module loads, before the build starts, is not
seen.

`quran:similar` records only `shared/data/quran/wordKeys.json`. The same command also writes the website's
`src/lib/quran/compare/similar.json`, which takes about 95 seconds and is left off the manifest while the website is
frozen.

On it since step 1b's hadith and books round (2026-12-18): `hadith:sahihayn` (the two Sahih texts and their indexes;
its npm script still runs `hadith:linked` and `model:quiz-pools` after it, which stay off the manifest until the
tarajim and battles families join, since they read `people.json` and `stories.json`), `quran:kashshaf`,
`quran:mutashabih-books`, `quran:mutashabih`, `quran:mutashabih-answers` and `quran:mutashabih-quotes`.
`shared/quran/mutashabih/evidence.json` is listed as authored: no script writes it; it holds the cases the mutashabih
books discuss, which `quran:mutashabih` and `quran:mutashabih-answers` read.

Not on it yet: `quran:irab` (Quranpedia now serves new morphology and syntax dumps, waiting for review), and the builders
that read its files (`quran:ayah-quizzes`, `quran:book-pages`, and `books:files`, which packs al-Ukbari's i'rab with the
other downloadable books); `quran:recitation-sizes` (it asks the recitation server for every file's size); `siyar:cites`, which reads every file
under `shared/data`; and the three engine-pair builders (`quran:compare-pairs`, `quran:passage-pairs`,
`quran:within-pairs`), whose files `quran:compare-cards` names as inputs.

The tarajim and battles builders joined on 2026-12-18: `model:app-hadith`, `model:app-people`, `model:tarjama`,
`battles:app`, `model:people-pairs` and `hadith:linked`, in that order, with `battles:land` (the map's land shapes)
and the two scene builders, `quran:rahman-scene` and `scenes:umar`. The map's relief picture (`mobile/assets/maps/relief-{dark,light}.webp`) is not on the list: no builder can read
the 240 MB Natural Earth raster in CI. `python3 scripts/battles/relief.py <HYP_LR_SR_OB_DR.tif> mobile/assets/maps` writes
both from `HYP_LR_SR_OB_DR.zip` (naturalearthdata.com, 10m raster), and `shared/battles/map.test.ts` checks that
their size matches the box the map draws them in. The sharp tiles laid over it for the battle region
(`mobile/assets/maps/tiles/`, owner 2026-12-21) are not on it either, since they download elevation tiles:
`npx tsx scripts/battles/buildReliefTiles.ts` shades the AWS Terrain Tiles (zoom 9) for every tile
`shared/battles/reliefTiles.ts` names, colours them from the relief picture, writes the pictures and
`mobile/src/components/battles/reliefTileFiles.ts`, and `shared/battles/reliefTiles.test.ts` checks that every tile is there.
The two that load the catalog
(`model:app-people`, `battles:app`) are async, because the catalog's files are TypeScript modules loaded with
`import()`; `writeBuild` and the rebuild test wait for them. A builder names the catalog folder like any other data
folder. A `.ts` file read while a builder runs counts as a data read only under `data/`; anywhere else it is code that
loads late, and code is not recorded. `model:app-hadith` builds the app's hadith units from
`src/lib/model/fixtures/jibril/data`, the one unit the app has today, and names that folder.

**Compare cards and the owner's review (owner, 2026-12-18).** `quran:compare-cards` and `model:quiz-pools` joined on
2026-12-18. The cards are built in two layers. The engine's pairs (`src/lib/quran/compare/{pairs,passagePairs,withinPairs}.json`)
come out the same however often they are rebuilt. The owner's review sits on top of them, in its own files:
`src/lib/quran/curation/comparePairs.json` (keep, drop, ask, checked, per pair), `compareLinks.json`,
`shared/data/quran/compareViews.json` and `branchVerdicts.json`. The builder reads both, so a rebuild never loses a
verdict, and a pair the owner has not reviewed yet stays waiting for him. The review files are written only by the review
tools (`quran:compare-apply`, `quran:card-apply`), never by a builder. The story cards in `compareCards.js` are
worked out from the cards built in the same run (`storyCards(cards)`), not from the copy already on disk. The card
code moved from the website's `src/app/quran/compare/` to `src/lib/quran/compare/` (owner, 2026-12-18); the website
files only had their import lines changed.

Three files the app reads at start-up are worked out from other data so the phone does not do it on opening:
`shared/peoplePairs.json` (`npm run model:people-pairs`, on the manifest), `shared/quiz/pools.json` (each quiz kind's
askable ids) and `shared/feedLists.json` (the gharib and lexicon feed lists), the last two from
`npm run model:quiz-pools`. Each has a test that rebuilds it and fails when it lags. `model:app-people` and
`hadith:sahihayn` rebuild them; after changing compare cards, mutashabih trees, gharib, words or the Mukhtar, run
`npm run model:quiz-pools`. The nasab pairs live in `shared/quiz/nasabMeet.ts`, apart from the quiz pools, so building
the pairs does not import the pools that are built from them.

### Every file the app reads

`scripts/build/appFiles.ts` lists every data file the phone app reads and what makes it: a builder (`built`, the npm
script), the owner's review presses applied by a script (`reviewed`; the press log stays local, so the committed file is
the record), or a file kept by hand (`authored`, with the reason). A file counts when the app's own code reaches it
through imports (`appImports` in `scripts/ci/testScope.mjs`), or when the app downloads it as a book (`data/books`,
`data/hadith/sahih`, see `bookFile` in `shared/books.ts`). `scripts/build/appFiles.test.ts` fails on a file the app
reads that the list does not name, on an entry that matches no file, and on a builder or review script that
`package.json` lacks. Data written in TypeScript (`shared/adhkar.ts`, `shared/quran/surahOrder.ts`) is not covered:
no rule tells it apart from code. This is step 1a of the data plan; step 1b puts each listed builder on the manifest
above, family by family.

## The Sahihayn text

`npm run hadith:sahihayn` builds `data/hadith/sahih/{bukhari,muslim}.json`
from the turath.io exports of Shamela 1681 and 1727, pinned in
`data/inputs.lock.json`. That text is the witness we cite through: the
printed edition, carried digitally. It is never edited in place.

Every decision on the text is a record in
`data/hadith/sahih-text-decisions.json`. Its zod schema and only
reader are `scripts/hadith/decisions.ts` (not `shared/`, which imports no
packages so the phone's bundler can read it): it refuses a record whose `witness` does not name a printed edition
followed by its volume/page, and two records for the same thing (`hadith:witness-diff` also refuses two kept records that name the same difference once folded). A record has
one of two decisions:

- `fix`: our digital copy is wrong and the print shows it. The record holds
  the hadith, the route, the wrong text and the right text. The build applies
  it after cutting the text, and refuses one whose wrong text does not occur
  exactly once in its route (or across the hadith's routes when the record
  names none), since it could not say which occurrence it corrects.
  `shared/sahihTextDecisions.test.ts` checks each fix holds in the built text.
- `kept`: our text stays. The record holds the route, the witness entry it was
  compared with (`against`, hadith-api's number), our run and the witness's
  run as `hadith:witness-diff` shows them (or quoted from either text: both
  are folded the same way before matching), how many times that pair occurs
  in the route (`times`, default 1), and `why`: `print` (the print reads as
  ours, so the witness's edition or copy differs) or `alignment` (the two
  copies cut the route differently or the diff matched the wrong witness
  text, so it is not a difference in the text). A spelling convention is not
  kept one by one: it is folded in the diff once a standard rule covers it.

The second witness is hadith-api (fawazahmed0), a separate digital copy,
pinned in the lock. It names no edition and its provenance is unknown (it may
share an ancestor with Shamela), so a difference with it is only a lead, never
evidence: the print decides. Two scripts compare against it:

- `npm run hadith:sahihayn-check` matches each route to the witness text that
  shares most of its four-word runs and fails on a numbering disagreement not
  in `data/hadith/sahihayn-check-known.json`.
- `npm run hadith:witness-diff [out.json]` diffs each route word by word with
  its closest witness text (the one with the hadith's own number when it is
  among the closest) and writes every differing run, and the routes it could
  not compare, to `.cache/hadith-witness-diff.json`. Both sides are cut to
  letters: tashkeel dropped, أإآ folded to ا, ؤ and ئ to ء, ى to ي, ة to ه,
  «ابن» to «بن», ﷺ and ﷽ spelled out, and bracketed references with digits
  («[٢/البقرة/ آية ٢٨٤]», carrier text inside our routes) left out. Runs that
  differ only in spacing are not counted. A difference with a `kept` decision
  for the same route, witness entry and number of occurrences is left out; a
  fix removes its own difference by changing our text. It prints how many
  differences are undecided and how many are kept, and lists any kept decision
  that no longer matches (a stale record only lets its difference show again). It reports and never fails, and the report
  is not committed: until each difference has a decision it would only be a
  frozen list.

First run, 2026-12-01: Bukhari 1,533 differences in 1,240 of 7,413 routes,
Muslim 2,735 in 1,941 of 7,125 routes; 14 and 226 routes have no witness text
close enough to compare. The differences mix slips in our copy (Muslim 868
«كلمات» for «كلماتك», 16 «الهداني» for «الهمداني»), spelling conventions
(السماوات/السموات, ههنا/ها هنا), carrier or editor text inside a route (the
basmala heading many chapters in both books), edition variants, routes the two
copies cut differently, and routes matched to the wrong witness text by a
shared chain. (The 141 Muslim and 13 Bukhari candidates counted in November,
plan L4, came from a narrower filter in another thread.)

The same run compares vowels (`scripts/text/vowels.ts`), the way collation
tools do: words are aligned on their folded letters, then each matched pair
is compared letter by letter in its own spelling (marks put in Unicode NFC
order). A letter marked on one side only is not compared, because both copies
leave many marks out. Each difference is labelled:

- `vowel`: both sides give the letter a vowel and they share none (a letter
  carrying two vowels agrees with either).
- `sukun`: a vowel against a sukun. Mostly the edition's convention
  («وَهُوَ»/«وَهْوَ»), kept apart so `vowel` stays high-signal.
- `shadda`: both sides vowel the letter and only one doubles it («حَدَثَ» for
  «حَدَّثَ»).
- `hamza`: the seat differs between أ, إ and آ («أَنَّ»/«إِنَّ»), which the
  letter diff folds away.

Differences on a word's last letter are listed apart as `endings` (case
endings and person endings: «قُلْتُ»/«قُلْتَ»), and the vowel that joins a
word to a following hamzat al-wasl («عَنِ ابْنِ») is not counted. The run
also lists, from our text, `bare` words: an unvowelled word between two
vowelled ones, unless every letter but its last is an alif or comes before
one («لا», «قال»), marked when the word also sits at a consonant difference
with the witness, the strongest sign of a patched spot (Muslim 868
«كلمات»); and `twoVowels`: letters carrying two vowels, the Sultaniyya's way
of printing both readings («تَُرْجُمَانٌ»). A few repeat one vowel («مََّ») or pair a vowel with a sukun, which look like typing slips.

First run, 2026-12-02 (counted per letter, so a word differing on two letters counts twice):

| | vowel | sukun | shadda | hamza | endings | bare (at a difference) | two vowels |
|---|---|---|---|---|---|---|---|
| Bukhari | 216 | 750 | 32 | 45 | 309 | 16 (0) | 476 |
| Muslim | 493 | 233 | 12 | 201 | 941 | 1,040 (148) | 0 |

Muslim's list includes «عَنْدَ» for «عِنْدَ» (19), «عَنْقَهَا» for «عُنُقَهَا»
and «صَاعَنْا» for «صَاعِنَا», which look like one upstream substitution of
«عَنْ» inside longer words, unvowelled «إن» in our text against «أَنَّ» in the
witness (135 of the 201 hamza differences, one source difference rather than
135 slips), and «الْمُسَيِّبِ»/«الْمُسَيَّبِ» (102), a known
difference of pronunciation. Muslim's bare words come mostly from long
unvowelled stretches of its chains.

Not built yet: the reader's mark on corrected words. One
decision is recorded (the fix to Muslim 395); the rest wait for data work to
resume.
Each difference is settled from the print once data work resumes; until then
nothing in the text changes.

## The Quran reader

The 1441 Madinah mushaf pages under `shared/data/quran/mushaf/` are the only stored Quran text (AGENTS.md, "Quran text"). Trees,
the matrix, compare, quizzes, ayah search and the surrounding-ayat cards read their words from them (`ayahWordsOf`, `pageAyat`).
The older 1421 pages that `npm run quran:reader` fetched from Quran.com are gone.

The reader at `/quran/read` draws the 1441 Madinah mushaf, the edition
in print today, from `shared/data/quran/mushaf/`. `npm run quran:mushaf`
builds those files from two downloads, both pinned in `data/inputs.lock.json`:

- the `pages/` folder of the npm package `quran-qcf4` (MIT data), which gives
  each printed line of the 1441 edition as ayah keys and word positions, with
  the surah headers, basmala rows and ۞ hizb quarter marks;
- `hafsData_v18.json` from the King Fahd Complex's Hafs data
  (https://github.com/thetruetruth/quran-data-kfgqpc, `hafs/data/`), whose
  words are in the encoding the Complex's font expects.

The script places each word of the Complex's text at its line. The layout
counts each sajda sign and three joined words (15:7, 27:20, 36:22) as one word
more than the text, and the script lines those up. A line that opens a hizb
quarter carries its number (1 to 240). Surah openings that start a quarter
have no ۞ in print, so the script lists them. Each page records the juz it
ends in, which is the juz its header names.

The reader sets the text in the Complex's KFGQPC HAFS Uthmanic Script font,
version 18 (`public/fonts/UthmanicHafs1Ver18.ttf`). Its licence
(`public/fonts/kfgqpc-hafs-EULA.txt`) allows using, copying and distributing
the file free of charge but not selling or changing it, so ship the file as it
is: no subsetting and no conversion. [Quran mushaf fonts](quran-mushaf-fonts.md)
explains why the reader does not use the page fonts that copy the print exactly.

## Quran comparison groups

`npm run quran:mutashabih` reads the existing Quran branch words and morphology
corpus, combines them with the thirty cited cases in
`shared/quran/mutashabih/evidence.json`, and writes
`shared/data/quran/mutashabih.json`. Run it after changing those inputs.
The branches page uses this artifact for its default swipe sequence.
[Matching and browsing decisions](plans/quran-mutashabih.md) record the
owner's grouping and evidence rules.
