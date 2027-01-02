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
| `ReportCard` | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/ReportCard.tsx:26](../../mobile/src/components/ReportCard.tsx#L26) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/ReportCard.tsx:27](../../mobile/src/components/ReportCard.tsx#L27) |
| `KINDS` | السور | [الآيات](ayat.md) | [components/SearchKinds.tsx:10](../../mobile/src/components/SearchKinds.tsx#L10) |
|  | الحديث | [الحديث](hadith.md) | [components/SearchKinds.tsx:11](../../mobile/src/components/SearchKinds.tsx#L11) |
|  | كل التراجم | [كل التراجم](people.md) | [components/SearchKinds.tsx:12](../../mobile/src/components/SearchKinds.tsx#L12) |
|  | الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/SearchKinds.tsx:15](../../mobile/src/components/SearchKinds.tsx#L15) |
|  | قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/SearchKinds.tsx:16](../../mobile/src/components/SearchKinds.tsx#L16) |
|  | الأذكار | [القبلة والأذكار](utilities.md) | [components/SearchKinds.tsx:17](../../mobile/src/components/SearchKinds.tsx#L17) |
| `HitRow` | (onOpen) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | ({ title, line, open }) | [المكتبة](books.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | ({ title, line, open }) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | ({ title, line, open }) | [كتاب الحديث](hadith-book.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | ({ title, line, open }) | [المعجم](lexicon.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | ({ title, line, open }) | [الكتاب](book.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | (open) | [صفحة الموضع](place.md) | [components/SearchResults.tsx:109](../../mobile/src/components/SearchResults.tsx#L109) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:123](../../mobile/src/components/SearchResults.tsx#L123) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:129](../../mobile/src/components/SearchResults.tsx#L129) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:136](../../mobile/src/components/SearchResults.tsx#L136) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:148](../../mobile/src/components/SearchResults.tsx#L148) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:160](../../mobile/src/components/SearchResults.tsx#L160) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:166](../../mobile/src/components/SearchResults.tsx#L166) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:167](../../mobile/src/components/SearchResults.tsx#L167) |
|  | ([title, line, open]) | [نوع من فواتح السور](opening-kind.md) | [components/SearchResults.tsx:168](../../mobile/src/components/SearchResults.tsx#L168) |
|  | ([title, line, open]) | [نوع من القَسَم](oath-part.md) | [components/SearchResults.tsx:169](../../mobile/src/components/SearchResults.tsx#L169) |
|  | ([title, line, open]) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:170](../../mobile/src/components/SearchResults.tsx#L170) |
|  | ([title, line, open]) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:170](../../mobile/src/components/SearchResults.tsx#L170) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:171](../../mobile/src/components/SearchResults.tsx#L171) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:181](../../mobile/src/components/SearchResults.tsx#L181) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:190](../../mobile/src/components/SearchResults.tsx#L190) |
| `Surahs` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchSets.tsx:36](../../mobile/src/components/SearchSets.tsx#L36) |
| `Words` | ‹›، ‹› | [الكلمة](word.md) | [components/SearchSets.tsx:45](../../mobile/src/components/SearchSets.tsx#L45) |
| `Roots` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchSets.tsx:54](../../mobile/src/components/SearchSets.tsx#L54) |
| `Battles` | (way) | [الغزوة](battle.md) | [components/SearchSets.tsx:68](../../mobile/src/components/SearchSets.tsx#L68) |
| `Stories` | (onPress) | [القصة](story.md) | [components/SearchSets.tsx:90](../../mobile/src/components/SearchSets.tsx#L90) |
| `ChapterCard` | (way) | [القصة](story.md) | [components/stories/ChapterCard.tsx:12](../../mobile/src/components/stories/ChapterCard.tsx#L12) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/stories/ChapterCard.tsx:12](../../mobile/src/components/stories/ChapterCard.tsx#L12) |
| `PersonRow` | (way) | [الترجمة](person.md) | [components/tarajim/PersonRows.tsx:44](../../mobile/src/components/tarajim/PersonRows.tsx#L44) |

## Sheets

None of its own.
