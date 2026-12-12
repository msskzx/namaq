# Extraction checklist

This is the checklist an agent follows end to end when reading a source entry
into a batch: what to look for while reading, where each thing goes, and how
to verify nothing was missed before requesting approval. `AGENTS.md` points
here; this document carries the detail AGENTS.md only summarizes.

**Every batch runs this**, not just a subject's first reading. Existing
batches published before this checklist existed are not being swept
retroactively — that is a separate, deliberately scoped pass the user
triggers, not something to run unprompted against old batches.

```mermaid
flowchart TB
  read["read the source account<br/>(reading-order walkthrough, below)"]
  read --> record["record what was found<br/>(an assertion in the work's unit)"]
  record --> verify["npm run model:check and npm run data:check<br/>run before requesting review"]
  verify -. "failures found" .-> record
  verify --> review["review"]
```

## Why this exists

Two real gaps shipped before this checklist did:

- **`volumeNumber` missing on ten batches** — each one passed
  `history:validate` cleanly (the field is schema-valid whether present or
  not), but the reader filed every one of them under "entries with no
  assigned volume" instead of the book's own contents, since nothing
  infers a volume from the printed page number. Fixed in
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

Most entries are terse, so most of the seven items usually come back
absent — that's a normal outcome, not a failure, but confirming it by
close-reading four wives-sized haystacks a batch turns out empty is slow.
Before the close read, grep the account's pages for each item's own
trigger words (`تزوج`, `امرأة`, `زوج` for wives; `أخو`, `أخت`, `شقيق` for
siblings; a physical-description phrase pattern like `كان طويلا`/`أسمر`
for appearance) — a clean miss across every page is enough to mark
`notInSource` without re-reading line by line, and a hit is where the
close read earns its time.

Two of the nine things a batch is responsible for are not "may or may not
be in the source" — they always apply to whatever *was* extracted, so they
have no absent state:

- **Source text and its detail** — printed page(s), edition/volume, the
  extraction URL, `accessedAt`. See "Source text detail" below.
- **Claims** — every asserted value needs a citation; see
  [AGENTS.md](../AGENTS.md)'s Historical evidence data section and
  `history:validate`'s enforcement (below).

The other seven are content the source may or may not state. For each, if
the entry is read fully and the source is silent, that is a legitimate
outcome — record it as such (see "Recording what was found") rather than
leaving it unchecked.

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
requirement; it would create ordering dependencies between batches that
aren't worth the coupling.

### 6. Brothers / sisters (الإخوة والأخوات) — wherever lineage or shared events surface them

`BROTHER`/`SISTER` for a **confirmed full sibling** (same mother stated
explicitly, not just the same father), `HALF_BROTHER`/`HALF_SISTER` when
the source is clear they share only the father. **Sharing a father is not
enough for `BROTHER`/`SISTER`** — see the note on Abd al-Muttalib's
children below.

Scope this to what the subject's own entry (or another source already in
scope for this batch) surfaces — **not** a proactive sweep of every
possible sibling pairing. A full-family reconciliation (e.g. working out
every one of Abd al-Muttalib's 13 children's sibling ties to each other) is
its own project, scoped separately, not something every single-subject
batch is expected to produce. As of this writing, 12 of Abd al-Muttalib's
13 children with profiles have no sibling edge to each other at all
(`BROTHER`/`SISTER`/`HALF_BROTHER`/`HALF_SISTER` are all defined relation
types in `src/lib/relationship/categories.ts` but unused for this family) —
a known gap, not something a routine batch needs to fix.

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

- Printed page number(s) per page (`printedPage`).
- The volume this account/page is bound in (`volumeNumber`) — **required
  whenever the source is multi-volume**, per its declared `volumes` list in
  `data/history/sources/<source>/source.json`. This is the exact field that
  went missing on ten batches; see "Why this exists" above. `history:validate` checks that
  a declared `volumeNumber` matches a real volume, but does **not** check
  that one was declared at all, so read it off the page yourself.
- `extractionUrl` and `accessedAt` on every account and citation.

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

If the entry is read in full and one of the seven content items genuinely
is not there, mark it on the account in `batch.json`:

```json
{
  "sourceSlug": "siyar-alam-al-nubala-risalah",
  "subjectSlug": "example-slug",
  "notInSource": ["wives", "manaqeb"]
}
```

`notInSource` is enum-validated by `history:validate` against exactly the
seven content items (`fullName`, `kunya`, `appearance`, `manaqeb`, `nasab`,
`wives`, `siblings`) — a typo fails validation loudly rather than silently
passing as "checked." This is what tells "checked, genuinely absent" apart
from "nobody checked."

## Verification — run before requesting review

```bash
npm run model:check
npm run data:check
```

`model:check` resolves every span on its printed page and checks each assertion's shape; `data:check` loads every
file into SQLite with foreign keys, so a tie to a person with no record fails there. Neither can tell an item the
source leaves out from one nobody read: that is the walkthrough's job.

## Everything already enforced elsewhere

The items below fail loudly at `history:validate`, `model:check`, `data:check` or `catalog:validate` time
regardless of this checklist — restated here as a one-line pointer, not in
full, so this document doesn't drift out of sync with the actual schema:

- Page sequence gaps/duplicates, missing page files, empty page files —
  `history:validate` (`src/lib/history/batchSchema.ts`).
- A claim naming neither a `field` nor a `relationshipType` ("orphan
  claims") — `history:validate`.
- A relationship claim with only some of
  `relationshipType`/`relatedSubjectKind`/`relatedSubjectSlug` set —
  `history:validate`.
- A citation whose `passageAnchor` doesn't resolve to a declared passage,
  or duplicate anchors — `history:validate`.
- `volumeNumber` (when declared) not matching a volume the source declares
  — `history:validate`. (Declaring one at all is this checklist's job, not
  the validator's — see item 7 above.)
- `history:validate` also prints a non-blocking reminder line for any
  PERSON account with zero `notInSource` items — it can't know whether
  the walkthrough was done, only that nothing was marked
  absent, so it nudges rather than fails. A genuinely thorough entry
  quiets it the normal way: by marking whatever really is absent.
- A tie to a person with no record in `data/entities/people` — `data:check`.
- A battle participation status not valid for its relation type (e.g.
  `ABSENT_EXCUSED` on a `PARTICIPATED_IN` relation) — `catalog:validate`.
- Every cited value needing a non-empty `claims` provenance, resolvable
  against an **approved** batch's claim keys — `catalog:validate`.
- A carried-forward, uncited seed value must be marked
  `legacy-unreviewed`, never invented a citation — see AGENTS.md's
  Historical evidence data section (convention, not a script check).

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
