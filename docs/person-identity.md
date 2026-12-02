# One identity record for each person

Owner, 2026-11-30 (data plan step 5): a person's name and sex live in one place,
`data/agents/people/<slug>.json`. Every place that names a person reads them from there.

```json
{
  "slug": "az-zubayr-ibn-al-awwam",
  "name": "الزبير بن العوام",
  "nameTransliterated": "Al-Zubayr ibn al-Awwam",
  "sex": { "value": "MALE", "claims": ["zubayr/sex"] }
}
```

- `name` is the name the app shows. Today's names were carried over word for word when the records were made, so nothing a
  reader sees changed. Choosing each name from a place in the book is a later step, and the owner sees every name that
  would change first.
- `sex` is in the record of every catalog person, moved from the catalog file as it was. It keeps its claims from a
  history batch, or `legacy-unreviewed` when no source is cited yet. A person who has an entry of their own and no catalog
  file has no `sex` in the record, because the entry states it. Where an entry and a record both give a sex, the entry is
  read first, and the two never disagree (the test fails when they do).

## Who reads it

- `loadCatalog` gives each catalog person the record's name and sex (`withIdentity` in `src/lib/catalog/identity.ts`).
  That is why a file under `data/catalog/people/` carries no `name`, `nameTransliterated` or `fields.sex`, and why its
  type, `CatalogPersonFile`, forbids them. Every catalog reader therefore gets the name from the record: the app's
  battles and stories, the quiz bank, and the validators and projectors.
- `appPeople` (`npm run model:app-people`) names each person who has an entry of their own from that person's record.
  It fails when a record is missing.

## A new person

When a new entry is converted, run `npm run people:identity`. It writes a record for every person who has an entry and
no record yet. The name follows the app's earlier rule: the person's name and the father's name, with the grandfather's
added when another record already holds that name. Read the name it writes before the PR, and correct the file by hand
if it reads wrong.

## Not yet in a record

The record does not yet cover two groups:

- People who are named only inside someone else's entry, with no file of their own (a son or a wife). A tie names them
  in the words of the sentence that mentions them.
- Titles. Their records are the next step.

`src/lib/catalog/identity.test.ts` guards this.
