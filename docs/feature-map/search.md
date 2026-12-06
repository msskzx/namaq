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
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:60](../../mobile/src/components/SearchResults.tsx#L60) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:67](../../mobile/src/components/SearchResults.tsx#L67) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:81](../../mobile/src/components/SearchResults.tsx#L81) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:87](../../mobile/src/components/SearchResults.tsx#L87) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:94](../../mobile/src/components/SearchResults.tsx#L94) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:95](../../mobile/src/components/SearchResults.tsx#L95) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:95](../../mobile/src/components/SearchResults.tsx#L95) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:102](../../mobile/src/components/SearchResults.tsx#L102) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:102](../../mobile/src/components/SearchResults.tsx#L102) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:109](../../mobile/src/components/SearchResults.tsx#L109) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:109](../../mobile/src/components/SearchResults.tsx#L109) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:109](../../mobile/src/components/SearchResults.tsx#L109) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:120](../../mobile/src/components/SearchResults.tsx#L120) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:130](../../mobile/src/components/SearchResults.tsx#L130) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:135](../../mobile/src/components/SearchResults.tsx#L135) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:136](../../mobile/src/components/SearchResults.tsx#L136) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:137](../../mobile/src/components/SearchResults.tsx#L137) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:138](../../mobile/src/components/SearchResults.tsx#L138) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:139](../../mobile/src/components/SearchResults.tsx#L139) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:149](../../mobile/src/components/SearchResults.tsx#L149) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:158](../../mobile/src/components/SearchResults.tsx#L158) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:166](../../mobile/src/components/SearchResults.tsx#L166) |

## Sheets

- `WordSheet`
