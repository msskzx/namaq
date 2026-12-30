# حديث الصحيح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-sahih.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الصحيح"]
  style me stroke-width:3px
  me -- "…" --> out0["أبواب الكتاب"]
  me -- "…" --> out1["الترجمة"]
  me -- "افتح مشهد ‹›" --> out2["المشهد"]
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
- [أبواب الكتاب](hadith-kitab.md)
- [آيات في الشخص](person-ayat.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [القصة](story.md)
- [قسم من قصة النبي](prophet-part.md)
- [صفحة الآية](ayah.md)
- [قصة النبي](prophets-slug.md)
- [المشهد](scene.md)
- [المشاهد](scenes.md)
- [المناقب](virtues.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `SahihPage` | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:68](../../mobile/src/screens/hadithSahih.tsx#L68) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:70](../../mobile/src/screens/hadithSahih.tsx#L70) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [screens/hadithSahih.tsx:77](../../mobile/src/screens/hadithSahih.tsx#L77) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [screens/hadithSahih.tsx:95](../../mobile/src/screens/hadithSahih.tsx#L95) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:97](../../mobile/src/screens/hadithSahih.tsx#L97) |
| `StoryOfHadith` | ‹›، ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:124](../../mobile/src/screens/hadithSahih.tsx#L124) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [screens/hadithSahih.tsx:129](../../mobile/src/screens/hadithSahih.tsx#L129) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:164](../../mobile/src/screens/hadithSahih.tsx#L164) |

## Sheets

- `MoreMenu`
- `VideoSheet`
