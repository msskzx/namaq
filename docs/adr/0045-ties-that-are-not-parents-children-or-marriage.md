---
status: proposed
---

# A unit can state a pact, a nursing tie, clientage, a call to Islam and a named kinship

Issue #1937. Five ties were in the glossary as reading cues only, so no unit file could state them, and the facts the
first pass found stayed in the old archive. They are now ordinary ties between two people:

- `PACT_BROTHER` joins two people the book says were paired in المؤاخاة.
- `MILK_SIBLING_OF` joins two people the book calls siblings by nursing.
- `MAWLA_OF` goes from the client to his patron. The word «مولى» does not say who freed him. Musa ibn Uqbah says Salim
  was the client of Abu Hudhayfah and that Thubaytah freed him (Siyar 4/167).
- `CALLED_TO_ISLAM` goes from the caller to the one who accepted («فأسلم بدعائه», 1/112).
- `KIN_OF` goes from the relative to the person he is related to: Abu Burdah is «خال» of al-Bara' (5/35).

`MAWLA_OF` and `KIN_OF` keep the book's own word in `said`, and `graph:validate` fails without it.

A kinship that the parents, children and marriages already give is not saved again. So «عم رسول الله» is not a
`KIN_OF` fact for Hamzah. It is saved when the book gives no parents to work it out from, or when its word disagrees with
another report: Khadijah's «عمها ورقة» (1/100) beside «ابن عمها» (1/106).

A pairing that al-Dhahabi doubts is saved as disputed with his words in `rejectedBy`. When he only passes on another
scholar's denial, as with al-Waqidi on Ja'far and Mu'adh (4/213), the fact rests on both statements.
