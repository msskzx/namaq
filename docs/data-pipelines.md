# How data reaches the app

The [phone build](../scripts/graph/APP.md) reads the authored
records and pinned editions, validates the graph and selects Preview revisions.
CI builds one SQLite file and tests the phone readers against it. The
[research exports](../scripts/graph/README.md) run separately. See the
[data plan](plans/data-pipeline/plan.md) for the publication rules.
[Relationship identity](../scripts/graph/README.md#relationship-identity) describes how the graph
groups accounts and how both endpoints share the same citations.

**The model** under `data/works/` holds the books' own words cut into spans,
with mentions, identifications and assertions pointing at them. **Entities**
under `data/entities/` give each person, title, battle, event and place a key;
the battle, event and place records still carry their catalog values (read by
`loadCatalog`) until step 5 moves those values into the model. **The catalog**
under `data/catalog/` keeps utterances and orderings. The **page store** under
`data/history/sources/` holds the editions and their printed pages.

```mermaid
flowchart TB
  subgraph authoring["Authored by hand"]
    works["data/works/<br/>spans, mentions, assertions"]
    entities["data/entities/<br/>people, titles,<br/>battles, events, places"]
    catalog["data/catalog/<br/>utterances, orderings"]
    history["data/history/<br/>sources, pages"]
  end

  authoring --> graph["Build and validate the graph"]
  books["Pinned editions"] --> graph
  graph --> selected["Select Preview revisions"]
  selected --> graphDb["scripts/graph/writers/sqlite.ts<br/>Selected graph"]
  graphDb --> sqlite["scripts/app/buildPhone.ts<br/>Application tables and verified namaq.db"]
  sqlite --> readers["mobile/src/lib/installContent.ts"]
  readers --> app["Pages, search, feed and quizzes"]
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


## Historical evidence

On a disputed reading, put the statements supporting the value in `restsOn`.
Use `counterEvidence` for statements giving another account or questioning it.
For example, the report giving Fatimah’s age as 28 cites the Siyar, 2/128.
The age of 24 or 25 on 2/121 appears separately under «وجه الخلاف».
The verification revision covers both passages.

Each page belongs to its [edition](adr/0018-a-page-belongs-to-the-edition.md).
`data/history/sources/<source>/source.json` names the edition and its volumes.
The author's text is in `v<N>/<printedPage>.md`. The editor's notes are in
`v<N>/<printedPage>.notes.md`. An anchor such as `4/23-p17` identifies
the seventeenth paragraph on printed page 23 of volume 4.

The graph reads assertions from `data/works/` and resolves identities in
`data/entities/`. Catalog citations select words from the stored edition
by page hash and character range. The research archive in
`data/graph/decisions/history/` retains earlier claims and their origins.
Run `node --import tsx scripts/graph/evaluation/historyLedger.ts` to compare
them with the model and see the reasons for outstanding holds in
`.cache/graph/history-ledger.json`. Archive approval flags describe the
original revisions. They grant no approval to a new reading.

For a historical claim, find its key in `claims.jsonl`. The ordered counts
in `origins.json` link each group of rows to the directory at the recorded
commit. The old directory names also identify rows in saved research
comparisons. No command checks out that commit or reads the old files.

An exact reference selects a slice of a hashed printed page. A `query`
keeps the original wording for investigation when a single paragraph
could not be verified. It supplies no evidence to the phone. The ledger
compares each source, range and claim with the archived revision, lists
missing identities and keeps disputed claims on hold. Add new readings
to the model or catalog selections. Keep the historical comparison fixed.

### Sweep: is each stored page the whole printed page?

A store page can silently hold only one entry's half of a printed page that
carries two. Checking a paragraph anchor alone cannot catch this. Seven such pages were
found by chance in the batches landed 2026-10-01 (`v4/320`, `v4/321`,
`v4/324`, `v4/330`, `v4/334` half-filled; `v4/322`, `v4/323` absent).

`npm run graph:inspect -- --report=sweep` compares every stored page (body and `.notes.md`)
with the same volume and printed page of the book's turath.io export, pinned
in `data/inputs.lock.json`, and writes what it finds to
`.cache/store-sweep.json`. Compare it with `data/history/store-sweep.json` before updating the tracked report. Both sides are cut to Arabic letters (tashkeel, digits, punctuation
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

Three pages were completed from the print on 2026-12-25: Siyar `v1/376` (the start of
Banu Qaynuqa), `v1/384` (the end of Qarqarat al-Kudr and the start of Ka'b ibn al-Ashraf)
and `v1/385` (all but its last line). Shamela lost these lines, and so did the export, so
the sweep lists them as added text. They come from the scan of the al-Risala print
(archive.org item `san25`, file `sansera1`, whose picture number is the printed page).
Like the rest of the volume they are written without vowels, with the honorific spelled out.
The words still wait for facts: nothing in `data/works/` cites them yet.

Volume 3, the four caliphs (3/7 to 3/290), was compared page by page with the scan of the
al-Risala print on 2026-12-25 (archive.org item `san25`, file `sankholfa`, whose picture number is
the printed page). No printed line was missing. About 400 places on 206 pages had a wrong, missing or
repeated word, such as «عمر بن نفيل» for «عمرو بن نفيل» on 3/88. They now follow the print. The sweep
lists each one, ours first. Three rules held for these corrections:

- They keep the volume's spelling: no vowels, «مائة» and «عبد الله», where the print has «مئة» and
  «عبدالله».
- Our words stay where the print itself has the slip: «بنو حنيفة» and «صالحه» (3/48), «إفريقية»
  (3/173), «وروي بإسناد» (3/246), «فقطعوا» (3/249), «علي» (3/263) and «[الزخرف: ٥٨]» (3/280).
- Pages 3/154, 3/155 and 3/197 to 3/199 now break where the print breaks. Our 197 had held all of 198.

### Extraction

`npm run graph:ingest -- --shamela --book <id> --from <first> --to <last> --source-slug <edition> --volume <number>`
reads Shamela pages by digital page ID and writes them to the page store.
Optional bounds are `--start-anchor`, `--end-anchor`, `--notes-start-marker`
and `--notes-end-marker`. Check shared pages against the complete edition
before citing them.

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

Record the source manifest and model the evidence separately. Run
`npm run graph:validate -- --only=model`, `npm run graph:validate -- --only=integrity` and `npm run graph:validate -- --only=catalog`.
The [extraction checklist](extraction-checklist.md) covers the reading and
verification steps.

### Authoring a claim

A claim backs a value the model holds, such as a profile field, title
assignment, participation, event link or relation. Keep other statements
in the source pages until the model can represent them.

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

Publication and scholarly review are [independent](adr/0008-separate-review-from-visibility.md).
A reader compares each assertion with its source. Only the owner's explicit
instruction authorizes marking it reviewed. Discussion or publication
alone leaves its review status unchanged.

### Where the existing seed data stands

The people, battle and event seeds once under `prisma/` and `neo4j/` were
extracted from Siyar A'lam al-Nubala' by an earlier agent, without citations,
passage anchors or edition metadata. They are mostly correct and evidentially
worthless: the values are probably what the book says, and nothing in the
repository shows where. Their values moved into the catalog as
`legacy-unreviewed`, and the seeds are gone.

Run `npm run graph:inspect -- --report=ledger` to list the values whose evidence is owed.
Read each legacy value for the subject. Cite it when supported, keep it
marked `legacy-unreviewed` where the entry is silent, and record conflicting
readings in the work's `summary.md`.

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
subject whose status is recorded honestly (the work's `summary.md` states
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

Cite each book that supports the claim. Keep its edition, pages and
passages separate from those of the Siyar.

Extraction host: Shamela (`shamela.ws`), verified to retain editorial
footnotes. A source is the work and edition, not the site hosting it — check
a book's edition card before merging records on publisher alone; two
printings of the same title can differ.

## The data check

`npm run graph:validate -- --only=integrity` reads the model files (`data/works`) through their schema (`src/lib/model/types.ts`), then loads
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

Any refused row or missing reference fails the check. `src/lib/model/database.test.ts` runs the same check in CI.

**Values with no source** are listed one by one, per family, in `data/unsourced-values.json` (`npm run graph:inspect -- --report=unsourced`,
`scripts/data/unsourced.ts`; data plan step 2). The families: catalog battle, event and utterance values still marked
`legacy-unreviewed` (the same values `npm run graph:inspect -- --report=ledger` lists; id = subject and path, a list item named by its
person or slug rather than its position), battles with no place, and person
records whose sex has no source (slug). The prophet stories' events (our own annotation, no named source yet) are not
listed: an event has no source field yet; they get a family once an event can carry a source.
`scripts/data/unsourced.test.ts` fails when a value is not on the list (give it a source instead) and when a listed value
got a source without being taken off. Listing ids rather than counting means a new unsourced value cannot hide behind
one that just got a source. After adding sources, `npm run graph:validate -- --only=unsourced --shrink` takes them off; it refuses while
any new value is unlisted.

Every model assertion must cite a statement in `restsOn`. The [archive of retired assertions](../data/graph/decisions/history/retired-assertions.json)
preserves the unsupported cousin entry from al-Zubayr’s biography. Hakim’s biography supplies the
[statement on their kinship](../data/history/sources/siyar-alam-al-nubala-risalah/v6/44.md).

**The ayah is an entity** (data plan step 7, 2026-12-19), keyed `surah:ayah`. The database gets one `ayah` row for each
of the mushaf's 6,236 ayat (`mushafAyat()` in `src/lib/model/checkInputs.ts`, from the ayah counts in
`shared/data/quran/surahs.json`; no file per ayah, since the key is the whole entity and its text stays in the mushaf
files). Every tie to an ayah has a foreign key to it: a `REVEALED_ABOUT` or `ABOUT_AYAH` assertion (`assertion_ayah`)
and each end of an ayah range a catalog event names (`event_ayah`). A tie to an ayah the mushaf does
not have fails `npm run graph:validate -- --only=integrity`. Later ties (Ibn Kathir's «نزلت في», quoted ayat in book text, saved ayat) use the same key.
`checkedEntities()` in the same file gathers every entity the check needs, for both `scripts/data/check.ts` and its test.

**Battles, events and places** (data plan step 5, PR 2) have rows too: a `place` row per record in
`data/entities/places`, `event_place` for a battle's place key, and `event_person` for each person a battle file names
(role = the entry's relation, `PARTICIPATED_IN` or `ABSENT_FROM`, so an absence never reads as attendance) or a story names
among its people (role `STORY`). The integrity check rejects missing place and person records.
The key on `identification.event` rejects a participation that names no known battle or event.

**A fact about a battle or event** rests on statements that identify who said it.
Use `EVENT_DATE` with a year, month or day role, and `TYPE` with the expedition role for an explicit غزوة or سرية.
Use `COUNT`, `KILLED_COUNT` or `CAPTURED_COUNT` with the side the book names.
The `HAPPENED_AT` relation links the event to its place. The model checks the following rules.

- Each statement a fact rests on says it: the fact's own words (or its place, or its year's heading) stand inside the
  statement, or inside one of the same report that it runs on with. So no one is credited with what he did not say.
- A number is read from its quote. A count printed in parts adds up («ستة من قريش» + «وثمانية من الأنصار» = 14); a
  rounded one («بضعة وأربعون») is quoted with no number.
- A year may come from the heading its chapter opens with (`yearFrom`), and then the fact also rests on that heading.
  Bracketed headings are the edition's editors', so the heading's report is an `EDITOR_NOTE` and the app cites it
  «من عناوين المحققين».
- A kind is stated only where the quote says «غزوة» or «سرية».
- Readings that differ are sibling assertions. One value is accepted and each other is `DISPUTED`; two accepted values
  fail the integrity check (view `undecided_fact`). When a book’s author sets aside a disputed reading,
  `reportJudgments` records his words with `SET_ASIDE`. An objection to a whole report follows every reading
  that cites it, including later additions. An objection to a date names the affected reading IDs. The phone
  shows the attributed account with the objection. A `WEAK` or `REJECT` judgment still blocks that support.
- A judgment with `target.kind` set to `statements` covers the statements in `target.ids`. If the author
  judges one claim in a shared sentence, set `target.assertion` to the ID of the assertion that cites those
  statements. For example, a judgment on a marriage can leave the children’s parentage untouched.
  Checking another assertion leaves the scope unchanged.

The view `event_fact` holds them, and `src/lib/model/eventFacts.ts` gives each reader (battle page, stories, «حياته»)
the value, its quotes as printed and its rivals. The entity file keeps what no quote says yet, never a fact the model
states (the catalog check refuses both). Its `readings` hold our one-line summary of a rival, naming the assertions it
sums up; a rival with no summary shows the book's words.

**A battle's place** (data plan step 5, PR 3) is a `HAPPENED_AT` assertion, or, where no sentence ties it yet, its place
key in the entity file: `place: { value: '<place slug>', claims }`. `event_place` holds only the second kind. The place record carries its own book quote for where the place is; the claim
says the battle was fought there. The free «الموقع» text is gone (owner, 2026-12-12): the line under a battle's name is
the place record's name. A tie with no sentence yet is `legacy-unreviewed` and on the unsourced list; a battle with no
place key is listed as «battle with no place». In the app, `place.tied` says the tie has a sentence, whose quote comes
first in `place.refs`; the quiz asks «أين كانت ...؟» only for a tied place.

**A battle's roster** on the phone requires graph evidence. [graphRoster](../scripts/graph/assembly/graphRoster.ts)
loads model assertions into `model_event_tie` and historical witnesses into `event_person_claim`.
[historyLinks](../scripts/graph/extraction/historyLinks.ts) reads those links from
`data/graph/readings/history-links.json`. The phone build leaves `named_in` empty.
Changing a catalog entry alone cannot add someone to the phone roster.

The [catalog integrity check](../src/lib/model/checkInputs.ts) uses the [same SQL views](../src/lib/model/battleViews.ts)
with different inputs. It loads cited catalog claims and named lists. For example, al-Bukhari's list
counts Uthman among Badr's people. He stayed behind with his wife and received a share.
When a named list is the only evidence for attendance and a source records an absence, the validation
roster leaves the person out.

The shared views mark a person «على خلاف» when an attendance or death in battle is disputed,
when a recorded absence conflicts with evidence of participation, or when reports place the person
on more than one side. The person's page shows each report (owner, 2026-12-20).
Anyone disputed is left out of the «ممن شهد» group cards (`groupSources`). At Siffin and the Camel an attendance's
`with` names the mention in its own quote of whom he fought beside (model check: only on `PARTICIPATED_IN`, identified as
an agent, inside a span the attendance rests on); the view `attendance_side` turns it into a side, and the one named is listed first
in his own side. A person whose quotes put him on two sides is on neither: he goes to the no-side list marked «على خلاف»,
so both reports stay (owner, 2026-12-20: state both). The phone groups the roster into `sides` (one list per person named),
and `present` keeps those whose quotes name no side (owner card, 2026-12-20).
When the quote puts a man with the enemy («مع المشركين», «مع قومه»), `with` names that side in the book's word, with no
person behind it, and the view `opponent` keeps him off the roster. What befell a man is its own fact, never a mark on his
attendance, since one book may say he was there and another that he fell: `KILLED_IN`, `INJURED_IN` and `CAPTURED_IN`,
each with the book's own word in `said` («استشهد» and «قتل» are not the same). An absence keeps its reason there in the
book's words, if the book gives one. The view `battle_fate` holds them.
The validation database allows at most one live identification per mention (index `one_reading`).
The phone reads the roster selected by [rosterPublication](../scripts/graph/assembly/rosterPublication.ts).
A battle file holds no attendance any more: its `participants` are only the people still owed a quote
(`legacy-unreviewed`, on the unsourced list, never shown; owner card, 2026-12-19). A man goes under «الشهداء» when a
`KILLED_IN` assertion says so in the book's word, and `KILLED_IN` alone is enough to put him on the roster. A man whose unit so far
only says he was there stays under «ممن شهدها» until the word for his death is entered (docs/data-pass/battle-places.md).
The battle page and «حياته» read the same roster and quotes through [graphEvents](../mobile/src/lib/graph/events.ts).
The person page's «شهد» line leaves out whom his quote puts with the enemy, and a quote held inside a
longer one is not repeated. A person only al-Bukhari's list names has no line there, since the list is not a quote about him.
For the validation list, [badrNamed](../src/lib/catalog/badr.ts) reads al-Bukhari's «تسمية من سمي من أهل بدر».
[bukhariNamed](../shared/battles/roster.ts) matches the start of each entry against names of at least two words.
A bare first name or a name inside a nasab («أبو حذيفة بن عتبة بن ربيعة») cannot establish a match.
For ambiguous entries, the check prefers people already named in the battle file or identified by
a participation or death assertion at Badr.

Two reports of where a person
was killed (Ikrimah at Ajnadayn or al-Yarmuk) are marked `DISPUTED` in the model, so both rosters show him «على خلاف».

**Story links** (data plan step 6, PR 2) are rows too: `story_source` (each report of a story, `hadith = 1` for a numbered
Sahih report, whose number a CHECK holds), `story_person` (a person the story names, on a claim or on the report whose
moment names them; `speaks` for a turn's speaker) and `story_ayah` (one row per ayah of a recited or revealed range, with
the person it was revealed about). A range that runs backwards becomes one `from..to` row that no ayah matches, so
the integrity check rejects it. The validation view `link_end` gives each link from both ends. On the phone,
[links.ts](../mobile/src/lib/links.ts) builds both directions from the selected stories.

**Person ties** (data plan step 6, PR 3): the view `person_tie` is each stated kin tie (`CHILD_OF`, `SIBLING_OF`,
`MARRIED`, `PATERNAL_COUSIN`, not `REJECTED`) whose two mentions read as people. A mention reads as a person through its
live identification, or, when the unit identifies it nowhere, through its standing name («رسول الله», «النبي»: the
table `standing_referent`, filled from `standingAgent` as the profiles do). The view checks that ties have source text.
For the phone, [presentBiographies](../scripts/app/biographies.ts) collects ties from the selected graph.
[presentPeople](../src/lib/model/appPeople.ts) uses them to show children and the other side of sibling, spouse and cousin ties.

**Every shown row keeps its source text** (owner, 2026-12-20: a fact with no reference is the gap he warned against).
The validation database loads each claim key the catalog cites into `claim`. The Siyar reader checks page hashes
and reads the selected words into `claim_quote` from the stored edition. The selections live in
`data/graph/readings/catalog-passages.json` and `utterance-context.json`. An ordering can also cite a model
span directly. `npm run graph:validate -- --only=catalog` verifies those references.

A battle entry links to its claims through `event_person_claim`. Al-Bukhari's list keeps the words that name
each person (`named_in.entry`). The view
`roster_source` gives each roster name with every source that puts it there (a claim, a model assertion, a list
entry), and `assertion_quote` gives each assertion's spans, its own or its statements'. The view `unquoted` lists
every shown row with no source text it can open: a roster name whose claims have no quoted citation and no other
source, a person tie no sentence states (for a marriage, sibling or cousin tie the other side's sentence counts), a
story person whose only claims have no quoted citation. A list entry, a report and a hadith count as text we hold.
The integrity check rejects each one. The check asks that a text exists,
not that it supports the row; reading that is the data pass.

A catalog entry marked `legacy-unreviewed` is no source. `storyPersonSources` (`src/lib/model/checkInputs.ts`) is the
one rule for a story's people: the build database's `story_person` rows come from it, so a person with
only the marker is not among them (owner card, 2026-12-20). The marker
itself is listed in `data/unsourced-values.json`, which fails CI when it grows, so a new one is never dropped unseen.

**A story is edited in its event file only.** `data/entities/events` holds its name, reports, moments and their titles,
speakers, people, ayat and tags. The graph build reads them from there
([savedStories.ts](../scripts/graph/extraction/savedStories.ts)). `data/graph/decisions/story-order.json` holds what no
event file does: the order of the stories, an id for each moment and the place words a search uses. A new story, report
or moment also needs its line or id there, and the build stops without it.

The [phone build guide](../scripts/graph/APP.md) explains when to update `data/graph.lock.json`, how to inspect drift and how CI reproduces the verified generation.

**The phone database** comes from `npm run graph:build -- --target=phone --offline`. This builds the graph and selects
Preview revisions for [one SQLite file](../scripts/app/buildPhone.ts). When the research package is already current,
`npm run graph:export -- --target=phone --writer=sqlite --build=current` repeats selection and replaces the same phone database without comparing it to the committed lock. Metro copies `.cache/graph/phone/namaq.db` into
the bundle. Restart Metro after a rebuild. The app opens the content database read-only. Personal data lives separately.

The writer reads the selected graph back and compares its checksum. Before replacement, a separate
[verifier](../scripts/app/verifyPhone.ts) opens the candidate read-only and checks the graph tables,
phone readers, search indexes and quiz pools. Catalog validation and research comparisons use an
in-memory database.

Run `npm run graph:validate` for the glossary, model, catalog, integrity and graph checks.
The integrity check uses keys to catch many of the same errors as the model check, including an unknown span (mention parent, statement, turn, frame, isnad, voice basis,
chain mode, marker and tahwil, assertion value, `decadeFrom`, kin word, sharh and event basis), unknown mention (turn
speaker and addressee, chain narrator, report origin, identification, assertion subject and object), unknown statement
and report, a report naming another unit, a scene quoted in an unknown turn, an unknown event, an unknown sharh or event
link unit, a duplicate id in a unit, a duplicate sharh link, an edition with two witnesses, an ayah that is not in the mushaf. The agent key also requires
a record for each identified person (owner, 2026-12-01: a tie joins only people who both
have records; a missing record is fixed by adding it, and a record is a name, not a profile page).

## Built files

A builder that has moved onto the pipeline is listed in `scripts/build/builders.ts` as a function that returns its
files, and writes them through `writeBuild` (`scripts/build/manifest.ts`). That also records, in
`data/build-manifest.json` under the artifact name, the sha256 of every outside input it read through
`scripts/inputs/pinned.ts`, of the repo data files it names, and of each file it wrote.

`scripts/build/manifest.test.ts` judges a file stale the standard way for generated files kept in the repo: it reruns
the builder and fails when the result differs from the committed file by a byte, naming the command that rebuilds it.
So a code change that leaves the output as it was needs nothing, and a change anywhere the builder reads (code, a
package, an undeclared file) that does change it is caught. The recorded hashes are the record of which inputs built
which files; they are not checked on their own, because the rebuild already catches what they would. The rebuild reads
the pinned inputs from `.cache/inputs`, and Quranpedia's from [data/inputs](../data/inputs/README.md), which no build
downloads; `npm run graph:ingest` downloads every other input a recorded builder reads. CI runs it
as its own step before the tests, so a download failure is named as one, and keeps that folder between runs, keyed on
`data/inputs.lock.json`, so the books are fetched again only when the lock changes.

Run `npm run graph:build -- --artifact=manifest` to rebuild the files in `BUILDERS` in order. Each builder runs in a
separate process. Run `npm run graph:build -- --target=phone --offline` separately for the SQLite database.

`manifest.test.ts` also fails when a builder's code imports a data file (`.json`, or anything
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

The manifest covers the listed Quran resources, the Bayquniyya and battle map land shapes.
The [SQLite writer](../scripts/graph/writers/sqlite.ts) writes the selected graph.
The [app builder](../scripts/app/buildPhone.ts) adds separate biography, Quran study, history,
hadith and quiz tables to that file. It checks that the graph schema and rows stay unchanged.
The [pool writer](../scripts/app/pools.ts) reads the selected
people and history through the same queries as the app.

The authored cases in `shared/quran/mutashabih/evidence.json` supply the comparison groups.
The i'rab files and the downloadable books have separate builders. The comparison pair
builders also run separately. The compare card builder records their files as inputs.

The map's pictures (`mobile/assets/maps/`) are not on the list, because the builder downloads about 120 MB of colours
and about a hundred elevation tiles, which CI can't do. `npx tsx scripts/battles/buildReliefTiles.ts` draws them all in both
themes (owner, 2026-12-23): the whole picture (`relief-{dark,light}.webp`) and the sharp tiles laid over it for the battle
region (`tiles/`, owner 2026-12-21), one for every tile `shared/battles/reliefTiles.ts` names. The map is drawn as sheets of
cut paper, to match the app's other pictures (owner, 2026-12-26). What each part comes from:

- The coasts, islands, lakes and rivers are Natural Earth 1:10m. The canals in `CANALS` and the reservoirs are left out, because they are modern. Natural Earth doesn't name the canal in `UNNAMED_CANALS`: it runs from the Rosetta branch to the west of Alexandria.
- The brown sheets are hills: how much the height changes around a point, from the AWS Terrain Tiles.
- The sand and green sheets come from NASA's Blue Marble (July 2004). The large modern dam lakes inside the `DAM_LAKES` boxes (Nasser, Toshka, Tharthar, Assad and eastern Turkey's) are filled from the land around them first.
- The steps of blue in the sea show the distance from the shore, not the depth.

The sheets are measured once over the whole map (`measure`), so every tile cuts the same shapes and neighbours meet. The builder keeps its downloads in
`.cache/terrain-tiles`, needs Python with `numpy`, `scipy`, `pillow` and `pyshp`, and also writes
`mobile/src/components/battles/reliefTileFiles.ts`. `shared/battles/map.test.ts` checks that the whole picture's size
matches the box the map draws it in, and `shared/battles/reliefTiles.test.ts` that every tile is there.

**Compare cards and the owner’s review (2026-12-18)**

The cards are built in two layers. The engine's pairs (`src/lib/quran/compare/{pairs,passagePairs,withinPairs}.json`)
come out the same however often they are rebuilt. The owner's review sits on top of them, in its own files:
`src/lib/quran/curation/comparePairs.json` (keep, drop, ask, checked, per pair), `compareLinks.json`,
`shared/data/quran/compareViews.json` and `branchVerdicts.json`. The builder reads both, so a rebuild never loses a
verdict, and a pair the owner has not reviewed yet stays waiting for him. The review files are written only by the review
tools (`quran:compare-apply`, `quran:card-apply`), never by a builder. The story cards are
worked out from the cards built in the same run (`storyCards(cards)`), not from the copy already on disk. The card
code moved from the website's `src/app/quran/compare/` to `src/lib/quran/compare/` (owner, 2026-12-18); the website
files only had their import lines changed.

After changing quiz inputs, rebuild the phone database. Each kind requests its own pool
through [poolReader.ts](../shared/quiz/poolReader.ts). See the [first question check](plans/quiz-pools.md).

### Imported data and downloaded books

[APP_FILES](../scripts/build/appFiles.ts) lists imported data and downloadable books. Each entry names
a builder, a review script or the reason an editor maintains the file by hand. The review logs stay local.

[The registry test](../scripts/build/appFiles.test.ts) follows imports through `appImports` and adds
the downloads that [bookFile](../shared/books.ts) maps to `data/books/`. It checks both directions.
Every file needs an entry and each entry must match a file. The test looks up builders in the
[artifact registry](../scripts/build/artifacts.ts) or the root and mobile npm scripts. It checks
review scripts against the root package. The inventory cannot distinguish data written in TypeScript
from other code.

## The Sahihayn text

[The Sahihayn builder](../scripts/hadith/buildSahihayn.ts) reads the turath.io exports of
Shamela 1681 and 1727 pinned in `data/inputs.lock.json`. The graph retains the printed
edition as the witness. Rebuild the phone database after changing a text decision.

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

- `npm run graph:validate -- --only=sahih` matches each route to the witness text that
  shares most of its four-word runs and fails on a numbering disagreement not
  in `data/hadith/sahihayn-check-known.json`.
- `npm run graph:inspect -- --report=witnesses` diffs each route word by word with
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

## The text of «لباب النقول»

The corrections to the turath.io copy are records in `data/books/lubab-al-nuqul/text-decisions.json`,
read and applied by `scripts/books/lubab.ts`. See
[the edition we read](data-pass/lubab-al-nuqul-edition.md#the-corrected-copy).

## The Quran reader

The Quran module supplies the 1441 Madinah page words to trees, the matrix, comparison,
quizzes and search. The [mushaf builder](../scripts/quran/buildMushaf.ts) reads two
downloads pinned in `data/inputs.lock.json` during the phone build.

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

### Tajweed marks

The [tajweed builder](../scripts/quran/buildTajweed.ts) reads three downloads pinned in `data/inputs.lock.json` and writes one
string of codes for each ayah to `app_ayah.tajweed`. The build stops if any letter differs from the page.
[Tajweed colours](tajweed-colours.md) gives the source, the checks against the print and the corrections.

## Quran comparison groups

[Quran preparation](../scripts/graph/assembly/comparisonPools.ts) combines branches, morphology and
the cited cases in `shared/quran/mutashabih/evidence.json` once.
The [app builder](../scripts/app/quran.ts) saves the reader groups in SQLite.
Quizzes apply their own selection rules to the same groups.
Run `npm run graph:build -- --target=phone --offline` after changing these inputs.

[Matching and browsing decisions](plans/quran-mutashabih.md) record the
owner's grouping and evidence rules.
