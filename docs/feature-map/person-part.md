# قسم من الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-part.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قسم من الترجمة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الترجمة](person.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:60](../../mobile/src/components/NasabTree.tsx#L60) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:168](../../mobile/src/components/PersonView.tsx#L168) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:338](../../mobile/src/components/PersonView.tsx#L338) |
| `usePersonParts` | افتح خريطة أماكنه | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:382](../../mobile/src/components/PersonView.tsx#L382) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:384](../../mobile/src/components/PersonView.tsx#L384) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:385](../../mobile/src/components/PersonView.tsx#L385) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:386](../../mobile/src/components/PersonView.tsx#L386) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:390](../../mobile/src/components/PersonView.tsx#L390) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:406](../../mobile/src/components/PersonView.tsx#L406) |
|  | نسبه | [النسب](nasab.md) | [components/PersonView.tsx:417](../../mobile/src/components/PersonView.tsx#L417) |
|  | افتح نسبه | [النسب](nasab.md) | [components/PersonView.tsx:419](../../mobile/src/components/PersonView.tsx#L419) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:426](../../mobile/src/components/PersonView.tsx#L426) |
| `PersonPartView` | ({ parts, sheet }) | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [النسب](nasab.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:465](../../mobile/src/components/PersonView.tsx#L465) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:81](../../mobile/src/components/tarajim/PersonPlaces.tsx#L81) |
| `PersonPlaces` | (onPin) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:98](../../mobile/src/components/tarajim/PersonPlaces.tsx#L98) |
|  | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:98](../../mobile/src/components/tarajim/PersonPlaces.tsx#L98) |
| `PersonPartScreen` | (back) | [التراجم](tarajim.md) | [screens/personPart.tsx:17](../../mobile/src/screens/personPart.tsx#L17) |
|  | (onPerson) | [الترجمة](person.md) | [screens/personPart.tsx:23](../../mobile/src/screens/personPart.tsx#L23) |

## Sheets

- `LifeSheet`
- `TieSheet`
