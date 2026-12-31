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
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:62](../../mobile/src/components/NasabTree.tsx#L62) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:171](../../mobile/src/components/PersonView.tsx#L171) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:358](../../mobile/src/components/PersonView.tsx#L358) |
| `usePersonParts` | افتح الخريطة الكاملة | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:402](../../mobile/src/components/PersonView.tsx#L402) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:404](../../mobile/src/components/PersonView.tsx#L404) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:405](../../mobile/src/components/PersonView.tsx#L405) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:406](../../mobile/src/components/PersonView.tsx#L406) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:411](../../mobile/src/components/PersonView.tsx#L411) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:427](../../mobile/src/components/PersonView.tsx#L427) |
|  | نسبه | [النسب](nasab.md) | [components/PersonView.tsx:438](../../mobile/src/components/PersonView.tsx#L438) |
|  | افتح نسبه | [النسب](nasab.md) | [components/PersonView.tsx:440](../../mobile/src/components/PersonView.tsx#L440) |
|  | (open) | [ألقابه](person-titles.md) | [components/PersonView.tsx:444](../../mobile/src/components/PersonView.tsx#L444) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:448](../../mobile/src/components/PersonView.tsx#L448) |
| `PersonPartView` | ({ parts, sheet }) | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [النسب](nasab.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [ألقابه](person-titles.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:487](../../mobile/src/components/PersonView.tsx#L487) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:51](../../mobile/src/components/SahihSaying.tsx#L51) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:74](../../mobile/src/components/tarajim/PersonPlaces.tsx#L74) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:76](../../mobile/src/components/tarajim/PersonPlaces.tsx#L76) |
| `PersonPlaces` | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:93](../../mobile/src/components/tarajim/PersonPlaces.tsx#L93) |
| `PersonPartScreen` | (back) | [التراجم](tarajim.md) | [screens/personPart.tsx:17](../../mobile/src/screens/personPart.tsx#L17) |
|  | (onPerson) | [الترجمة](person.md) | [screens/personPart.tsx:23](../../mobile/src/screens/personPart.tsx#L23) |

## Sheets

- `LifeSheet`
- `TieSheet`
