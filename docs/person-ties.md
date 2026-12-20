# Ties between two people

Owner, 2026-11-29.

A tie between two people is what a book says, in its words, with its page. Its
other side is built when the word makes it clear: «ابن فلان» is «أبوه» or «أمه»
from the other side, «أخوه» is «أخوه» or «أخته», «زوجته» is «زوجها», «ابن عم» is
«ابن عم» or «بنت عم», and «ابن عمة» is «ابن خال» or «بنت خال». A tie whose word
does not make its other side clear is not turned round: «مولى» names the freer
and the freed, and «من رهطه» names no tie.

## A cousin tie keeps its word

The model's `PATERNAL_COUSIN` covers «ابن عم» and «ابن عمة» alike, so each one
keeps the book's word in its unit file, as the page prints it:

```json
"value": {
  "object": "m_prophet2",
  "word": { "span": "sp_cousin", "exact": "ابْنُ عَمَّتِي", "of": "subject", "kind": "IBN_AMMA" }
}
```

- `exact` is the word in the span, letter for letter: `model:check` fails when it
  is not there, or when `kind` is not what it reads (`src/lib/model/kin.ts`).
- `of` is whose word it is: al-Zubayr is «ابن عمتي» (the subject), and in
  «كاتب ابن عمه عثمان» it is Uthman (the object).
- `kind` keeps son or daughter and uncle or aunt: `IBN_AMM`, `BINT_AMM`,
  `IBN_AMMA`, `BINT_AMMA`.

A wrong word is fixed in that one line, and both pages and the quiz follow it.
`model:app-people` fails on a cousin tie with no word.

Before the word was kept, the app called every cousin «قريب», which no book says,
and the quiz asked 17 questions with that answer.

## links.json

`shared/data/links.json` holds only story links (see docs/data-pipelines.md), no tie between two people. The catalog's relations
built their other side by type, which gave al-Kilabiyya as the Prophet's ﷺ wife,
and the phone read none of them. The person records will give them (release plan,
step 5).

## Checking the two sources

`npm run model:diff -- --all` compares the catalog's ties with the model's from
both ends (`src/lib/model/tiesDiff.ts`), so a FATHER written on the father meets
the CHILD_OF written in the son's entry.
