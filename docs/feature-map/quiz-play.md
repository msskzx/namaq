# الاختبار

`mobile/src/app/(tabs)/(quizzes)/quiz/play.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الاختبار"]
  style me stroke-width:3px
  in0(["العلم"]) --> me
  in1(["اختبار فردي"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"MoreMenu"}}
  me -.-> sheet2{{"NameSheet"}}
  me -.-> sheet3{{"PageSheet"}}
  me -.-> sheet4{{"PassageMenu"}}
  me -.-> sheet5{{"PersonSheet"}}
  me -.-> sheet6{{"SurahSheet"}}
  me -.-> sheet7{{"TieSheet"}}
  me -.-> sheet8{{"VideoSheet"}}
```

## Ways in

- [العلم](quiz-science.md)
- [اختبار فردي](quiz-solo.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:132](../../mobile/src/components/BattleView.tsx#L132) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:158](../../mobile/src/components/BattleView.tsx#L158) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:159](../../mobile/src/components/BattleView.tsx#L159) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:61](../../mobile/src/components/FortyHadith.tsx#L61) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:65](../../mobile/src/components/FortyHadith.tsx#L65) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:39](../../mobile/src/components/NasabTree.tsx#L39) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:170](../../mobile/src/components/PersonView.tsx#L170) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:282](../../mobile/src/components/PersonView.tsx#L282) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:312](../../mobile/src/components/PersonView.tsx#L312) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:350](../../mobile/src/components/PersonView.tsx#L350) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:351](../../mobile/src/components/PersonView.tsx#L351) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:352](../../mobile/src/components/PersonView.tsx#L352) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:392](../../mobile/src/components/PersonView.tsx#L392) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:407](../../mobile/src/components/PersonView.tsx#L407) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:462](../../mobile/src/components/PersonView.tsx#L462) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:462](../../mobile/src/components/PersonView.tsx#L462) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:479](../../mobile/src/components/PersonView.tsx#L479) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:165](../../mobile/src/components/battles/BattleParts.tsx#L165) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:181](../../mobile/src/components/battles/BattleParts.tsx#L181) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |

## Sheets

- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `PageSheet`
- `PassageMenu`
- `PersonSheet`
- `SurahSheet`
- `TieSheet`
- `VideoSheet`
