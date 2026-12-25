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
  me -- "افتح ‹› ‹›" --> out4["حديث الأربعين"]
  me -- "…" --> out5["صفحة الآية"]
  me -- "قصة ‹›" --> out6["قصة النبي"]
  me -- "…" --> out7["الحديث"]
  me -.-> sheet0{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [حديث الأربعين](hadith-forty.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [أبواب الكتاب](hadith-kitab.md)
- [آيات في الشخص](person-ayat.md)
- [الترجمة](person.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [القصة](story.md)
- [قصة النبي](prophets-slug.md)
- [صفحة الآية](ayah.md)
- [المشهد](scene.md)
- [المشاهد](scenes.md)
- [المناقب](virtues.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `SahihPage` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [screens/hadithSahih.tsx:100](../../mobile/src/screens/hadithSahih.tsx#L100) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:102](../../mobile/src/screens/hadithSahih.tsx#L102) |
| `InHadith` | ‹› · ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:128](../../mobile/src/screens/hadithSahih.tsx#L128) |
|  | قصة ‹› | [قصة النبي](prophets-slug.md) | [screens/hadithSahih.tsx:132](../../mobile/src/screens/hadithSahih.tsx#L132) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:167](../../mobile/src/screens/hadithSahih.tsx#L167) |

## Sheets

- `VideoSheet`
