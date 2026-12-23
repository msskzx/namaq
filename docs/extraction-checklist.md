# Extraction checklist

Use this checklist on each reading of a source entry. Revisit older entries
only when the owner requests a separate pass.

```mermaid
flowchart TB
  read["read the source account<br/>(reading-order walkthrough, below)"]
  read --> record["record what was found<br/>(an assertion in the work's unit)"]
  record --> verify["npm run graph:validate -- --only=model and npm run graph:validate -- --only=integrity<br/>run before requesting review"]
  verify -. "failures found" .-> record
  verify --> review["review"]
```

## Why this exists

Two real gaps shipped before this checklist did:

- Ten entries lacked a volume. Validation accepted them, but the reader
  could not place them in the book's contents. Fixed in
  [PR #100](https://github.com/msskzx/namaq/pull/100).
- **Hamzah ibn Abd al-Muttalib's nasab** — his profile's graph pane showed
  only a `PATERNAL_UNCLE` tie to the Prophet, no `SON`/`FATHER` edge to his
  own father, unlike his brothers. The seed simply never declared it, and
  nothing caught the omission because nothing was checking for it. Fixed in
  [PR #106](https://github.com/msskzx/namaq/pull/106).

Both were structurally valid and both were wrong. That is exactly the gap
this checklist closes: no check can tell "the source doesn't say this"
apart from "nobody looked."

## The reading-order walkthrough

Read the account once, checklist in hand, and write each item down as you
see it — the same way a human reader would, rather than scanning back over
the text nine separate times. The order below is the order these things
typically appear in a سير أعلام النبلاء-style entry; a different source may
order them differently, but the same seven things are worth watching for.

Search the pages for trigger words such as `تزوج`, `امرأة` and `زوج` for
wives, `أخو`, `أخت` and `شقيق` for siblings, or `كان طويلا` and `أسمر` for
appearance. Check the surrounding passage for each hit.

Every entry needs its edition, volume, printed pages and source location.
Every assertion needs a citation. See the historical evidence rules in
[AGENTS.md](../AGENTS.md).

After reading the entry, record any omissions under "Confirming absence" below.

### 1. Nasab (النسب) — usually the opening line

The entry almost always opens with the full patronymic chain: `فلان بن فلان
بن فلان...`. This is `name.full` (the chain as the source states it, however
long) **and** the `CHILD_OF` tie to the person's own father. Don't stop at
recording the name string: identify the father's mention and declare the tie
too. A `name.full` with no matching `CHILD_OF` is half the job: see Hamzah's
fix above for exactly this failure mode.

### 2. Kunya (الكنية) — usually right after the nasab

`أبو فلان` / `أم فلانة`, sometimes more than one (`أَبُو عُمَارَةَ، وَأَبُو
يَعْلَى`). Goes on `name.kunya`.

### 3. Appearance (الصفة الجسدية) — near the opening, when given

Physical description: `كَانَ طَوِيْلاً أَسْمَرَ`, `شَدِيْدَ الأُدْمَة،
كَبِيْرَ اللِّحْيَة`. Not every entry has one. Goes on `appearance`.

### 4. Manaqeb / virtues (المناقب) — scattered throughout, often as reported sayings

Unlike the first three, this is rarely one paragraph — it accumulates
across the entry as quoted حديث, remarks from the Prophet or other
companions, and notable deeds. Goes on `virtue` (the predicate is
named `virtue`, not `manaqeb`: the checklist uses the Arabic term
because that's how an agent will recognize it while reading). One assertion
per virtue, each in one speaker's exact words and each resting on its own
statement, with the speaker named wherever the words are not al-Dhahabi's own
-- see
[ADR 0020](../adr/0020-a-virtue-is-one-entry-with-one-speaker.md).

### 5. Wives (الزوجات) — wherever marriage is mentioned

A `HUSBAND`/`WIFE` relation, recorded only when the **subject's own account
page** states it — checking the wife's own entry too (when she has one) is
a good cross-reference if it's already in scope, but is not a blocking
requirement; it would create ordering dependencies between entries that
aren't worth the coupling.

### 6. Brothers / sisters (الإخوة والأخوات) — wherever lineage or shared events surface them

`BROTHER`/`SISTER` for a **confirmed full sibling** (same mother stated
explicitly, not just the same father), `HALF_BROTHER`/`HALF_SISTER` when
the source is clear they share only the father. **Sharing a father is not
enough for `BROTHER`/`SISTER`** — see the note on Abd al-Muttalib's
children below.

Scope this to what the subject's own entry (or another source already in
scope for this reading) surfaces — **not** a proactive sweep of every
possible sibling pairing. A full-family reconciliation (e.g. working out
every one of Abd al-Muttalib's 13 children's sibling ties to each other) is
its own project, scoped separately, not something every single-subject
reading is expected to produce. As of this writing, 12 of Abd al-Muttalib's
13 children with profiles have no sibling edge to each other at all
(`BROTHER`/`SISTER`/`HALF_BROTHER`/`HALF_SISTER` are all defined relation
types in `src/lib/relationship/categories.ts` but unused for this family) —
a known gap, not something a routine reading needs to fix.

### Dates (in a span-model unit)

A year, month or day the entry prints is recorded as `born.*` or `died.*` (and an age as
`islam.age`, `died.age`) with a `parsed` number, and `model:check` reads the quote itself and fails
when the number differs ([ADR 0027](adr/0027-a-date-is-read-from-its-quote-and-the-number-is-checked.md)).
Record the month and day on the same statement as the year. A sentence the reader cannot
read (an indefinite count, two numbers, a count of nights such as `لعشر خلون`) is listed as
not modeled with `time-layer:unreadable`; do not guess a number for it.

A battle or event a participation names is a mention identified as an `event` (a catalog
battle or event slug), with the `يَوْمَ` phrase as its basis
([ADR 0029](adr/0029-an-identification-names-an-agent-or-an-event.md)); it is never
identified as an agent.

### 7. Source text detail (always required, no absent state)

- Read the volume and printed page from the edition. Check the volume
  against `data/history/sources/<source>/source.json`. A page number alone
  cannot identify a volume.
- Keep the extraction URL and access date in the work's summary.

## Recording what was found

Each item is an assertion in the entry's unit (`data/works/<work>/units/<unit>.json`), resting on the
statement whose spans quote the book. The person is a record in `data/entities/people/<slug>.json`
([docs/person-identity.md](person-identity.md)); a relative with no record gets one, named from the mention.

| Checklist item | Predicate |
|---|---|
| Nasab | `name.full`; each named father a `CHILD_OF` tie to his record |
| Kunya | `name.kunya` |
| Appearance | `appearance` |
| Manaqeb | `virtue`, one assertion per virtue and speaker |
| Wives | `MARRIED` |
| Siblings | `SIBLING_OF` |
| Source text detail | the span's `volume` and `page`, as printed |

### Confirming absence

After reading the whole entry, list the items the source omits in the
work's `summary.md`, with the entry and pages checked. Leave unchecked
items open. Silence in one entry cannot establish a negative claim.

## Verification — run before requesting review

```bash
npm run graph:validate -- --only=model
npm run graph:validate -- --only=integrity
```

`model:check` resolves every span on its printed page and checks each assertion's shape; `data:check` loads every
file into SQLite with foreign keys, so a tie to a person with no record fails there. Neither can tell an item the
source leaves out from one nobody read: that is the walkthrough's job.

Run `npm run graph:validate -- --only=catalog` to check cited catalog values against the
selected passages. Keep uncited seed values marked `legacy-unreviewed`.
`npm run graph:inspect -- --report=ledger` lists the values that still need evidence.

## Other precedent to know about before extracting family relations

These are conventions the retired `neo4j/graphSeedData*.ts` files' comments
established before they were migrated, worth knowing so
a new agent doesn't reinvent or accidentally violate them:

- **A tie is written once and shown from both ends.** The old graph seed
  declared each `FATHER`/`SON` pair twice and kept missing one side (Aisha,
  Hafsa, Khadijah). The model stores the tie once, from the sentence that
  states it, and the build shows it on both pages (docs/person-ties.md).
- **Allies (حلفاء) are not linked into their host clan's blood tree.** A
  companion who is a حليف of a clan (rather than born into it) gets his
  own ancestor chain, kept standalone — do not connect it with `SON`/
  `FATHER` edges into the clan he's allied with just because he's
  associated with them.
- **Deep pre-Islamic ancestor chains are deliberately truncated** at a
  clear tribal/clan-eponym point, with the remaining generations folded
  as plain text into `fullName` rather than modeled as individual graph
  nodes. Don't feel obligated to create a node for every ancestor a nasab
  chain names — follow the existing truncation depth for that lineage if
  one is already established.
