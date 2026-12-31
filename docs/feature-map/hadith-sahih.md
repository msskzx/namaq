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
- [آيات في الشخص](person-ayat.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [البحث](search.md)
- [القرآن](quran.md)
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
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `SahihPage` | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:66](../../mobile/src/screens/hadithSahih.tsx#L66) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:68](../../mobile/src/screens/hadithSahih.tsx#L68) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:75](../../mobile/src/screens/hadithSahih.tsx#L75) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [screens/hadithSahih.tsx:93](../../mobile/src/screens/hadithSahih.tsx#L93) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:95](../../mobile/src/screens/hadithSahih.tsx#L95) |
| `StoryOfHadith` | ‹›، ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:122](../../mobile/src/screens/hadithSahih.tsx#L122) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [screens/hadithSahih.tsx:127](../../mobile/src/screens/hadithSahih.tsx#L127) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:143](../../mobile/src/screens/hadithSahih.tsx#L143) |

## Sheets

- `MoreMenu`
- `VideoSheet`
