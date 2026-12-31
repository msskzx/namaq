# حديث الصحيح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-sahih.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الصحيح"]
  style me stroke-width:3px
  me -- "…" --> out0["أبواب الكتاب"]
  me -- "…" --> out1["الترجمة"]
  me -- "…" --> out2["المشهد"]
  me -- "…" --> out3["القصة"]
  me -- "…" --> out4["مشاهدة الحديث"]
  me -- "افتح ‹› ‹›" --> out5["حديث الأربعين"]
  me -- "…" --> out6["صفحة الآية"]
  me -- "…" --> out7["قصة النبي"]
  me -- "…" --> out8["الحديث"]
  me -.-> sheet0{{"MoreMenu"}}
  me -.-> sheet1{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [تفاصيل الذكر](dhikr-details.md)
- [الذكر](dhikr.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [حديث الأربعين](hadith-forty.md)
- [مدونتي](library.md)
- [الحديث](hadith.md)
- [كتاب الحديث](hadith-book.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [آيات في الشخص](person-ayat.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [القصة](story.md)
- [قسم من قصة النبي](prophet-part.md)
- [قسم من الآية](ayah-part.md)
- [قسم من الغزوة](battle-part.md)
- [قصة النبي](prophets-slug.md)
- [المشهد](scene.md)
- [المشاهد](scenes.md)
- [المناقب](virtues.md)
- [صفحة الآية](ayah.md)
- [أبواب الكتاب](hadith-kitab.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:78](../../mobile/src/components/Sahih.tsx#L78) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:78](../../mobile/src/components/Sahih.tsx#L78) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `SahihPage` | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:77](../../mobile/src/screens/hadithSahih.tsx#L77) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:79](../../mobile/src/screens/hadithSahih.tsx#L79) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:86](../../mobile/src/screens/hadithSahih.tsx#L86) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [screens/hadithSahih.tsx:104](../../mobile/src/screens/hadithSahih.tsx#L104) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:106](../../mobile/src/screens/hadithSahih.tsx#L106) |
| `StoryOfHadith` | ‹›، ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:133](../../mobile/src/screens/hadithSahih.tsx#L133) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [screens/hadithSahih.tsx:138](../../mobile/src/screens/hadithSahih.tsx#L138) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:154](../../mobile/src/screens/hadithSahih.tsx#L154) |

## Sheets

- `MoreMenu`
- `VideoSheet`
