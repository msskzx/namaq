# البحث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/search.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["البحث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -.-> sheet0{{"WordSheet"}}
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `KINDS` | السور | [الآيات](ayat.md) | [components/SearchKinds.tsx:9](../../mobile/src/components/SearchKinds.tsx#L9) |
|  | كل التراجم | [كل التراجم](people.md) | [components/SearchKinds.tsx:10](../../mobile/src/components/SearchKinds.tsx#L10) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/SearchKinds.tsx:11](../../mobile/src/components/SearchKinds.tsx#L11) |
|  | الحديث | [الحديث](hadith.md) | [components/SearchKinds.tsx:12](../../mobile/src/components/SearchKinds.tsx#L12) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/SearchKinds.tsx:13](../../mobile/src/components/SearchKinds.tsx#L13) |
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:62](../../mobile/src/components/SearchResults.tsx#L62) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:69](../../mobile/src/components/SearchResults.tsx#L69) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:83](../../mobile/src/components/SearchResults.tsx#L83) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:89](../../mobile/src/components/SearchResults.tsx#L89) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:104](../../mobile/src/components/SearchResults.tsx#L104) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:104](../../mobile/src/components/SearchResults.tsx#L104) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:112](../../mobile/src/components/SearchResults.tsx#L112) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:113](../../mobile/src/components/SearchResults.tsx#L113) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:113](../../mobile/src/components/SearchResults.tsx#L113) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:125](../../mobile/src/components/SearchResults.tsx#L125) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:137](../../mobile/src/components/SearchResults.tsx#L137) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:143](../../mobile/src/components/SearchResults.tsx#L143) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:144](../../mobile/src/components/SearchResults.tsx#L144) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:145](../../mobile/src/components/SearchResults.tsx#L145) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:146](../../mobile/src/components/SearchResults.tsx#L146) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:147](../../mobile/src/components/SearchResults.tsx#L147) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:157](../../mobile/src/components/SearchResults.tsx#L157) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:166](../../mobile/src/components/SearchResults.tsx#L166) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:174](../../mobile/src/components/SearchResults.tsx#L174) |

## Sheets

- `WordSheet`
