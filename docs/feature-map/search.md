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
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:61](../../mobile/src/components/SearchResults.tsx#L61) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:68](../../mobile/src/components/SearchResults.tsx#L68) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:82](../../mobile/src/components/SearchResults.tsx#L82) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:88](../../mobile/src/components/SearchResults.tsx#L88) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:95](../../mobile/src/components/SearchResults.tsx#L95) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:110](../../mobile/src/components/SearchResults.tsx#L110) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:110](../../mobile/src/components/SearchResults.tsx#L110) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:110](../../mobile/src/components/SearchResults.tsx#L110) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:121](../../mobile/src/components/SearchResults.tsx#L121) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:132](../../mobile/src/components/SearchResults.tsx#L132) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:138](../../mobile/src/components/SearchResults.tsx#L138) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:139](../../mobile/src/components/SearchResults.tsx#L139) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:140](../../mobile/src/components/SearchResults.tsx#L140) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:141](../../mobile/src/components/SearchResults.tsx#L141) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:142](../../mobile/src/components/SearchResults.tsx#L142) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:152](../../mobile/src/components/SearchResults.tsx#L152) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:161](../../mobile/src/components/SearchResults.tsx#L161) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:169](../../mobile/src/components/SearchResults.tsx#L169) |

## Sheets

- `WordSheet`
