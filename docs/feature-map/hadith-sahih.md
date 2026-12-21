# حديث الصحيح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/hadith-sahih.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الصحيح"]
  style me stroke-width:3px
  me -- "…" --> out0["أبواب الكتاب"]
  me -- "…" --> out1["الترجمة"]
  me -- "…" --> out2["القصة"]
  me -- "افتح ‹› ‹›" --> out3["حديث الأربعين"]
  me -- "…" --> out4["صفحة الآية"]
  me -- "…" --> out5["الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [حديث الأربعين](hadith-forty.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [أبواب الكتاب](hadith-kitab.md)
- [آيات في الشخص](person-ayat.md)
- [الترجمة](person.md)
- [المناقب](virtues.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [القصة](story.md)
- [مشاهد](scenes.md)
- [المشهد](scene.md)
- [صفحة الآية](ayah.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `SahihPage` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [screens/hadithSahih.tsx:61](../../mobile/src/screens/hadithSahih.tsx#L61) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:63](../../mobile/src/screens/hadithSahih.tsx#L63) |
| `InHadith` | ‹› · ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:87](../../mobile/src/screens/hadithSahih.tsx#L87) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:119](../../mobile/src/screens/hadithSahih.tsx#L119) |

## Sheets

None of its own.
