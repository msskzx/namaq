# حديث الصحيح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/hadith-sahih.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الصحيح"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "…" --> out1["القصة"]
  me -- "…" --> out2["أبواب الكتاب"]
  me -- "افتح ‹› ‹›" --> out3["حديث الأربعين"]
  me -- "…" --> out4["صفحة الآية"]
  me -- "…" --> out5["الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [مشاهد](scenes.md)
- [المشهد](scene.md)
- [صفحة الآية](ayah.md)
- [الحديث](hadith.md)
- [أبواب الكتاب](hadith-kitab.md)
- [القصة](story.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:98](../../mobile/src/components/stories/StoryParts.tsx#L98) |
| `SahihPage` | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithSahih.tsx:40](../../mobile/src/screens/hadithSahih.tsx#L40) |
|  | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithSahih.tsx:40](../../mobile/src/screens/hadithSahih.tsx#L40) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:56](../../mobile/src/screens/hadithSahih.tsx#L56) |
| `InHadith` | ‹› · ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:79](../../mobile/src/screens/hadithSahih.tsx#L79) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:110](../../mobile/src/screens/hadithSahih.tsx#L110) |

## Sheets

None of its own.
