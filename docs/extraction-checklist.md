# Extraction checklist

Use the [shared extraction skill](../agents/extraction/SKILL.md) for the two independent readings and the third agent's check. Each reader follows this checklist. Revisit older entries only when the owner requests a separate pass.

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
بن فلان...`. Record the full chain as `NAME` with role `full`. Identify the father's mention and record the supported `CHILD_OF` tie from child to father. Keep alternate names as separate `NAME` facts with role `variant` and their own evidence.

### 2. Kunya (الكنية) — usually right after the nasab

`أبو فلان` / `أم فلانة`, sometimes more than one (`أَبُو عُمَارَةَ، وَأَبُو
يَعْلَى`). Goes on `KUNYA`.

### 3. Appearance (الصفة الجسدية) — near the opening, when given

Physical description: `كَانَ طَوِيْلاً أَسْمَرَ`, `شَدِيْدَ الأُدْمَة،
كَبِيْرَ اللِّحْيَة`. Not every entry has one. Goes on `APPEARANCE`.

### 4. Manaqeb / virtues (المناقب) — scattered throughout, often as reported sayings

Read the whole entry for virtues, including reported sayings and deeds. Record one `VIRTUE` assertion per virtue and speaker. Cite the speaker's exact words and the statement that contains them. Name the speaker whenever the words belong to someone other than al-Dhahabi. See [ADR 0020](adr/0020-a-virtue-is-one-entry-with-one-speaker.md).

### 5. Wives (الزوجات)

Record `MARRIED` when the subject's own account states the marriage. Cross-check the spouse's entry if it is already in scope.

### 6. Brothers and sisters (الإخوة والأخوات)

Record `SIBLING_OF` when the source states the tie. Preserve the words specifying full or half siblings, including which parent they share if given. A shared father alone cannot establish that two siblings share a mother. Keep unspecified ties unspecified. Restrict this pass to the accounts in scope.

### Dates

Record a printed date as `BIRTH_DATE`, `DEATH_DATE` or `EVENT_DATE` on its subject. Each component uses the role `year`, `month` or `day`. Use `ISLAM_AGE` and `DEATH_AGE` for ages. For an exact value, record a `parsed` number and its supporting spans. The model checks the number against the source ([ADR 0027](adr/0027-a-date-is-read-from-its-quote-and-the-number-is-checked.md)).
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
| Nasab | `NAME` with role `full` and a supported `CHILD_OF` tie to the father |
| Kunya | `KUNYA` |
| Appearance | `APPEARANCE` |
| Manaqeb | `VIRTUE`, one assertion per virtue and speaker |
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

The model check resolves spans on the printed page and checks assertion shapes. The integrity check loads the data into SQLite with foreign keys and catches missing records. The readers confirm absence after checking the whole entry.

Run `npm run graph:validate -- --only=catalog` to check cited catalog values against the
selected passages. Keep uncited seed values marked `legacy-unreviewed`.
`npm run graph:inspect -- --report=ledger` lists the values that still need evidence.

## Family relations

- Record each tie once. The build shows it on both pages. See [person ties](person-ties.md).
- Keep an ally's ancestry separate from that of the host clan. The word حليف alone gives no basis for a `CHILD_OF` tie.
- Follow the established depth for a lineage. At a tribal or clan eponym, keep the remaining printed chain in `NAME` with role `full`.
