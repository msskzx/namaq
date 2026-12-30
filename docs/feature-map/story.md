# القصة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/story.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القصة"]
  style me stroke-width:3px
  me -- "…" --> out0["أبواب الكتاب"]
  me -- "…" --> out1["مشاهدة الحديث"]
  me -- "افتح ‹›" --> out2["حديث الصحيح"]
  me -- "…" --> out3["الترجمة"]
  me -.-> sheet0{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [حياتهم معًا](life.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [قصص السيرة](stories.md)
- [حديث الصحيح](hadith-sahih.md)
- [آيات في الشخص](person-ayat.md)
- [صفحة الآية](ayah.md)
- [باب من قصص السيرة](story-chapter.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:37](../../mobile/src/components/StoryView.tsx#L37) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:48](../../mobile/src/components/StoryView.tsx#L48) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:98](../../mobile/src/components/StoryView.tsx#L98) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:110](../../mobile/src/components/StoryView.tsx#L110) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |

## Sheets

- `VideoSheet`
