# One identity record for each person

Owner, 2026-11-30 (data plan step 5): a person's name and sex live in one place,
`data/entities/people/<slug>.json`. Every place that names a person reads them from there.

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
- `sex` is in the record of every person the old catalog held, moved from its file as it was. It keeps its claims from
  a history batch, or `legacy-unreviewed` when no source is cited yet. Other people have no `sex` in the record: their
  entry or the words around their mentions state it. Where an entry and a record both give a sex, the entry is
  read first, and the two never disagree (the test fails when they do).

## What shows a sex

A record made since 2027-01-02 says what its sex rests on in `shownBy`. Older records keep `claims`.

```json
"sex": {
  "value": "MALE",
  "shownBy": { "kind": "FULL_NAME", "source": "siyar-alam-al-nubala-risalah", "volume": 5, "page": "574", "words": "عَلْقَمَةَ بنِ وَائِلٍ، عَنْ أَبِيْهِ" }
}
```

| `kind` | What shows it |
| --- | --- |
| `FULL_NAME` | A page that prints the person's own name followed by «بن» or «بنت». |
| `WORDS` | Other words about the person: «أُمَيْنَةُ ابْنَتِي», «وَهُوَ أَصْغَرُهُم». |
| `TANWIN` | The ending of the name: «وَعَبَّاسٌ». A woman's name of more than three letters takes no tanwin. |
| `NAME` | Nothing but the name. `confirmedBy` is `owner`, since an agent's guess doesn't count, and `on` is the date. |

- `source` is a folder of `data/history/sources/` or a `turath-` name in `data/inputs.lock.json`. `volume` is the
  folder's number, so the printed Siyar volume plus three. `words` is the page's text, letter for letter.
- A three-letter name such as «عَوْناً» is never `TANWIN`, because a woman's name of that shape («هند») can take it.
- «ابناه» does not show that both are sons («ابناه؛ مصعب بن شيبة، وصفية بنت شيبة»), and the ending «ة» shows nothing
  («علقمة», «طلحة»).
- A child whose sex no source shows gets `sexUnknown` with the reason, and the app says «ولد». A child with neither
  fails `src/lib/model/sexInText.test.ts`.

The first 99 are the children the app called «ولد». Muhammad read each one beside its sentence on 2027-01-02 and
corrected none (#2427).

## Who reads it

- The catalog has no person files since 2026-12-12 (the last version is at commit `2e85fa70`, tag `pre-model`). Its
  battles, stories and utterances name people by slug, and `npm run graph:validate -- --only=catalog` and `npm run graph:validate -- --only=integrity` refuse a slug with no
  record. The app's battles and stories take the name from the record.
- What the old person files said and the model does not yet is listed for the data pass in
  [docs/data-pass/catalog-person-values.md](data-pass/catalog-person-values.md).
- [presentPeople](../src/lib/model/appPeople.ts) names each person who has an entry of their own from that person's record.
  It fails when a record is missing.

## A new person

When a new entry is converted, run `npm run graph:extract -- --identity`. It writes a record for every person who has an entry and
no record yet. The name follows the app's earlier rule: the person's name and the father's name, with the grandfather's
added when another record already holds that name. Read the name it writes before the PR, and correct the file by hand
if it reads wrong.

## A person named only inside another entry

Owner, 2026-12-08: every person the book names has a record, also a son or a wife the book names only inside someone
else's entry. `npm run graph:extract -- --identity` writes these too. The name is the fullest form a mention of them prints,
read in the nominative: «أبي سعيد» is «أبو سعيد», «عَوْناً» is «عون» and «عَاصِماً بنَ عُمَرَ» is «عاصم بن عمر»,
because a case ending is the word's place in the sentence, not another word. A list's «و» is left out
(«وَحَمْزَةُ» is «حمزة», «وَالوَلِيْدُ» is «الوليد», «وَوَهْبٌ» is «وهب»). A single «و» before any other letter stays
only when the slug shows that the name opens with it («وَهْبٍ», wahb). Marks are left out, as in every record.
`nameFrom` names the mention, and `src/lib/catalog/identity.test.ts` reads every such name again from its mention:

```json
{
  "slug": "awn-ibn-jaafar",
  "name": "عون بن جعفر بن أبي طالب",
  "nameFrom": { "unit": "siyar-v6-114-umm-kulthum-bint-ali", "mention": "m_ku_awn" }
}
```

The app names every person by their record: a tie, a sayer and a roster all show the record's name, never the words
of the sentence that mentions them («محمدا» in a list of sons is «محمد بن أبي بكر الصديق»).

## Ties to an ayah

A tie between a person and an ayah («نزلت فيه», or an ayah about him) is a `REVEALED_ABOUT` or `ABOUT_AYAH` assertion
in a unit, resting on the sentence that states it. It may sit in another person's entry, as Ibn Mas'ud's tie to
al-An'am 52 sits in Bilal's and in Sa'd's. The person page and the ayah page read only these assertions;
`src/lib/model/appPeople.test.ts` fails on a tie with no assertion behind it.

## Titles

A title the app shows as a chip is an entity too, `data/entities/titles/<slug>.json`, with the chip's name:

```json
{ "slug": "mother-of-believers", "name": "أم المؤمنين" }
```

A person holds a title through a `title` assertion in the book's words whose `classified` value is the title's slug.
The chip shows the entity's name, and a tap shows the book's sentence.

## The check

`npm run graph:validate -- --only=integrity` loads the records into the throwaway database beside the units. An identification names a person
record, a title assertion names a title entity, and `nameFrom` names a mention that exists. A missing reference fails
the foreign key check. `src/lib/catalog/identity.test.ts` guards the names and sexes in the records.
