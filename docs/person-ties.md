# Ties between two people

Owner, 2026-11-29.

A tie between two people is what a book says, in its words, from the side of the
one who says it. «الزُّبَيْرُ ابْنُ عَمَّتِي» (Siyar 4/48) is one tie, said by the
Prophet ﷺ about al-Zubayr. Its other side is not built by a rule: the Prophet ﷺ is
not al-Zubayr's «ابن عم» (al-Zubayr's mother Safiyyah is his aunt), and a rule
would also lose who said it and any doubt the book puts on it. The other person's
page may show the same sentence as printed.

What follows from it today:

- `shared/data/links.json` holds no tie between two people. The catalog's
  relations built their other side by a rule (`src/lib/catalog/relations.ts`),
  and the phone read none of them.
- The relation quiz asks no cousin tie. The model's `PATERNAL_COUSIN` covers
  «ابن عم», «ابن عمة» and «بنت عم» alike and keeps no word of the book, so the
  app answered «قريبه», which no book says. It is asked again once each tie keeps
  its word.
- `npm run model:diff -- --all` compares the catalog's ties with the model's
  from both ends (`src/lib/model/tiesDiff.ts`), so a FATHER written on the father
  in the catalog meets the CHILD_OF written in the son's entry.

The plan for one record per person is in `docs/release-plan.md`, step 5.
