# "In whom was this ayah revealed" questions

The quiz topic `AYAT` (في من نزلت, "Revealed about whom") shows an ayah and asks in whom it was revealed. It replaces the earlier `AYAH_LINK` family, which asked which ayah "the sources linked" to a person. Those links mixed three things: an ayah revealed about the person, an ayah that describes a group the person belonged to, and an ayah the person quoted or acted on. Its 22 questions are retired.

## Data (`kind` and `revealedAbout` on a catalog ayah link)

This section describes the links the catalog's person files held until 2026-12-12 (last version at commit `2e85fa70`).
A person's tie to an ayah is now a `REVEALED_ABOUT` or `ABOUT_AYAH` assertion in a unit (docs/person-identity.md).

Every link has a `kind`, which says how its cited source ties the ayah to the person (owner, 2026-11-18):

| kind | Arabic label | Example |
|---|---|---|
| `REVEALED_ABOUT` | «نزلت فيه» | Sa'd: «نزلت هذه الآية فيّ» (لقمان 15 and العنكبوت 8) |
| `DESCRIBES` | «ذُكر فيمن تصفهم» | Abd al-Rahman ibn Awf among أهل بيعة الرضوان (الفتح 18) |
| `ACTED_ON` | «عمل بها» | Abu Talha read «انفروا خفافا وثقالا» and went out (التوبة 41) |
| `READ_AS_ABOUT` | «قرأها فيه فلان» | Qatadah reads التوبة 79 as about those who mocked Ibn Awf's gift; المعارج 13 for the Prophet rests on an unnamed «قيل», shown as such |
| `IN_STORY` | «في خبره» | Abu Bakr's wager and الروم 2 to 4 |

Only `REVEALED_ABOUT` carries `revealedAbout`, and only it becomes a question; `catalog:validate` refuses one without the other.

- A link in `data/catalog/people/*.ts` `ayat` carries `revealedAbout` only when its cited source says the ayah was revealed about that person: نزلت فيّ, نزلت فيها, فأنزل الله فيهما, or an account of revelation in the person's own story (Aisha and النور 11). A link backed only by `legacyUnreviewed` cannot carry it.
- Not `REVEALED_ABOUT`: ayat that describe a group the person was in (`DESCRIBES`: الفتح 18 for أهل بيعة الرضوان, آل عمران 172), ayat the person read and acted on (`ACTED_ON`: التوبة 41 for Abu Talha), ayat revealed during an event the person took part in without the source saying they were revealed about them (`IN_STORY`: الروم 2 to 4 for Abu Bakr's wager), ayat someone the source quotes reads as about the person (`READ_AS_ABOUT`: Qatadah on التوبة 79, about the hypocrites who mocked Abd al-Rahman ibn Awf's gift), and the Prophet's ayat, since every ayah was revealed to him.
- `with` lists other people the same source says the ayah was revealed about, such as Aisha beside Hafsa for التحريم 4 (فأنزل الله فيهما). They are never offered as distractors.
- `alsoUnnamed` marks a source that says the ayah was revealed about a group it does not fully name: الأنعام 52 "in six, I and Ibn Mas'ud among them", and الأنفال 70 about al-Abbas and the other captives. No question is asked for such a link, since a distractor could be one of the unnamed people.

## Questions

The website's question bank that asked «فيمن نزلت هذه الآية؟» from these links was removed on 2026-12-12 (last version
at commit `2e85fa70`). The app's own kinds live in `shared/quiz/`.
