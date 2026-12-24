# البحث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/search.tsx` · [the whole map](../feature-map.md)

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
|  | كل التراجم | [كل التراجم](people.md) | [components/SearchKinds.tsx:10](../../mobile/src/components/SearchKinds.tsx#L10) |
|  | الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/SearchKinds.tsx:11](../../mobile/src/components/SearchKinds.tsx#L11) |
|  | الحديث | [الحديث](hadith.md) | [components/SearchKinds.tsx:12](../../mobile/src/components/SearchKinds.tsx#L12) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/SearchKinds.tsx:13](../../mobile/src/components/SearchKinds.tsx#L13) |
| `HitRow` | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:70](../../mobile/src/components/SearchResults.tsx#L70) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:79](../../mobile/src/components/SearchResults.tsx#L79) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:85](../../mobile/src/components/SearchResults.tsx#L85) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:91](../../mobile/src/components/SearchResults.tsx#L91) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:99](../../mobile/src/components/SearchResults.tsx#L99) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:100](../../mobile/src/components/SearchResults.tsx#L100) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:100](../../mobile/src/components/SearchResults.tsx#L100) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:114](../../mobile/src/components/SearchResults.tsx#L114) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:126](../../mobile/src/components/SearchResults.tsx#L126) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:132](../../mobile/src/components/SearchResults.tsx#L132) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:133](../../mobile/src/components/SearchResults.tsx#L133) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:134](../../mobile/src/components/SearchResults.tsx#L134) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:135](../../mobile/src/components/SearchResults.tsx#L135) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:136](../../mobile/src/components/SearchResults.tsx#L136) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:146](../../mobile/src/components/SearchResults.tsx#L146) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:155](../../mobile/src/components/SearchResults.tsx#L155) |
| `Surahs` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchSets.tsx:36](../../mobile/src/components/SearchSets.tsx#L36) |
| `Words` | ‹›، ‹› مرة | [الكلمة](word.md) | [components/SearchSets.tsx:45](../../mobile/src/components/SearchSets.tsx#L45) |
| `Roots` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchSets.tsx:54](../../mobile/src/components/SearchSets.tsx#L54) |
| `Battles` | (way) | [الغزوة](battle.md) | [components/SearchSets.tsx:68](../../mobile/src/components/SearchSets.tsx#L68) |
| `Stories` | (onPress) | [القصة](story.md) | [components/SearchSets.tsx:90](../../mobile/src/components/SearchSets.tsx#L90) |
| `ChapterCard` | (way) | [القصة](story.md) | [components/stories/ChapterCard.tsx:12](../../mobile/src/components/stories/ChapterCard.tsx#L12) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/stories/ChapterCard.tsx:12](../../mobile/src/components/stories/ChapterCard.tsx#L12) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |

## Sheets

None of its own.
