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
  me -- "قصة ‹›" --> out5["قصة النبي"]
  me -- "…" --> out6["الحديث"]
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
- [مشاهد](scenes.md)
- [المشهد](scene.md)
- [المناقب](virtues.md)
- [صفحة الآية](ayah.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:165](../../mobile/src/components/battles/BattleParts.tsx#L165) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `SahihPage` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [screens/hadithSahih.tsx:84](../../mobile/src/screens/hadithSahih.tsx#L84) |
|  | افتح ‹› ‹› | [حديث الأربعين](hadith-forty.md) | [screens/hadithSahih.tsx:86](../../mobile/src/screens/hadithSahih.tsx#L86) |
| `InHadith` | ‹› · ‹› | [صفحة الآية](ayah.md) | [screens/hadithSahih.tsx:112](../../mobile/src/screens/hadithSahih.tsx#L112) |
|  | قصة ‹› | [قصة النبي](prophets-slug.md) | [screens/hadithSahih.tsx:116](../../mobile/src/screens/hadithSahih.tsx#L116) |
| `HadithSahihScreen` | (back) | [الحديث](hadith.md) | [screens/hadithSahih.tsx:145](../../mobile/src/screens/hadithSahih.tsx#L145) |

## Sheets

- `VideoSheet`
