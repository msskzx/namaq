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

- `exact` is the word in the span, letter for letter: `npm run graph:validate -- --only=model` fails when it
  is not there, or when `kind` is not what it reads (`src/lib/model/kin.ts`).
- `of` is whose word it is: al-Zubayr is «ابن عمتي» (the subject), and in
  «كاتب ابن عمه عثمان» it is Uthman (the object).
- `kind` keeps son or daughter and uncle or aunt: `IBN_AMM`, `BINT_AMM`,
  `IBN_AMMA`, `BINT_AMMA`.

A wrong word is fixed in that one line, and both pages and the quiz follow it.
[presentPeople](../src/lib/model/appPeople.ts) fails on a cousin tie with no word.

Before the word was kept, the app called every cousin «قريب», which no book says,
and the quiz asked 17 questions with that answer.

## Ties outside the family

المؤاخاة, الرضاعة, الولاء, the call to Islam and a kinship the book names («خال») are ties too. See
[ADR 0045](adr/0045-ties-that-are-not-parents-children-or-marriage.md). The phone's database holds them. The person
page shows المؤاخاة and الرضاعة under «صلاته». A disputed one opens with the report and al-Dhahabi's words on it. These two
stay out of the chains and quizzes that ask how two people are related.

## Story links and person ties

[links.ts](../mobile/src/lib/links.ts) builds story links in both directions.
The phone reads person ties from the [selected graph](../scripts/app/biographies.ts).
Inferring the reverse tie from the catalog type alone once listed al-Kilabiyya as the Prophet's ﷺ wife.
