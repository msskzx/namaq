# البحث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/search.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["البحث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `KINDS` | السور | [الآيات](ayat.md) | [components/SearchKinds.tsx:9](../../mobile/src/components/SearchKinds.tsx#L9) |
|  | الحديث | [الحديث](hadith.md) | [components/SearchKinds.tsx:10](../../mobile/src/components/SearchKinds.tsx#L10) |
|  | كل التراجم | [كل التراجم](people.md) | [components/SearchKinds.tsx:11](../../mobile/src/components/SearchKinds.tsx#L11) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/SearchKinds.tsx:14](../../mobile/src/components/SearchKinds.tsx#L14) |
|  | قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/SearchKinds.tsx:15](../../mobile/src/components/SearchKinds.tsx#L15) |
|  | الأذكار | [القبلة والأذكار](utilities.md) | [components/SearchKinds.tsx:16](../../mobile/src/components/SearchKinds.tsx#L16) |
| `HitRow` | (onOpen) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:84](../../mobile/src/components/SearchResults.tsx#L84) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:87](../../mobile/src/components/SearchResults.tsx#L87) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:93](../../mobile/src/components/SearchResults.tsx#L93) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:100](../../mobile/src/components/SearchResults.tsx#L100) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:101](../../mobile/src/components/SearchResults.tsx#L101) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:101](../../mobile/src/components/SearchResults.tsx#L101) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:113](../../mobile/src/components/SearchResults.tsx#L113) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:125](../../mobile/src/components/SearchResults.tsx#L125) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:131](../../mobile/src/components/SearchResults.tsx#L131) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:132](../../mobile/src/components/SearchResults.tsx#L132) |
|  | ([title, line, open]) | [نوع من فواتح السور](opening-kind.md) | [components/SearchResults.tsx:133](../../mobile/src/components/SearchResults.tsx#L133) |
|  | ([title, line, open]) | [نوع من الأقسام](oath-part.md) | [components/SearchResults.tsx:134](../../mobile/src/components/SearchResults.tsx#L134) |
|  | ([title, line, open]) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:135](../../mobile/src/components/SearchResults.tsx#L135) |
|  | ([title, line, open]) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:135](../../mobile/src/components/SearchResults.tsx#L135) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:136](../../mobile/src/components/SearchResults.tsx#L136) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:146](../../mobile/src/components/SearchResults.tsx#L146) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:155](../../mobile/src/components/SearchResults.tsx#L155) |
| `Surahs` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchSets.tsx:36](../../mobile/src/components/SearchSets.tsx#L36) |
| `Words` | ‹›، ‹› | [الكلمة](word.md) | [components/SearchSets.tsx:45](../../mobile/src/components/SearchSets.tsx#L45) |
| `Roots` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchSets.tsx:54](../../mobile/src/components/SearchSets.tsx#L54) |
| `Battles` | (way) | [الغزوة](battle.md) | [components/SearchSets.tsx:68](../../mobile/src/components/SearchSets.tsx#L68) |
| `Stories` | (onPress) | [القصة](story.md) | [components/SearchSets.tsx:90](../../mobile/src/components/SearchSets.tsx#L90) |
| `ChapterCard` | (way) | [القصة](story.md) | [components/stories/ChapterCard.tsx:12](../../mobile/src/components/stories/ChapterCard.tsx#L12) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/stories/ChapterCard.tsx:12](../../mobile/src/components/stories/ChapterCard.tsx#L12) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |

## Sheets

None of its own.
