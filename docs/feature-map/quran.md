# القرآن

`mobile/src/app/(tabs)/(quran)/quran.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القرآن"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الإعدادات"]) --> me
```

## Ways in

- The tab bar's «القرآن».
- [الرئيسية](home.md)
- [الإعدادات](settings.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MushafCard` | المصحف | [المصحف](read.md) | [components/MushafCard.tsx:31](../../mobile/src/components/MushafCard.tsx#L31) |
| `ReportCard` | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/ReportCard.tsx:26](../../mobile/src/components/ReportCard.tsx#L26) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/ReportCard.tsx:27](../../mobile/src/components/ReportCard.tsx#L27) |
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
| `QURAN_SECTIONS` |  | [قصص الأنبياء](prophets.md) | [screens/quran.tsx:33](../../mobile/src/screens/quran.tsx#L33) |
|  | القراءة والحفظ | [القراءات](qiraat.md) | [screens/quran.tsx:36](../../mobile/src/screens/quran.tsx#L36) |
|  | القراءة والحفظ | [الآيات](ayat.md) | [screens/quran.tsx:37](../../mobile/src/screens/quran.tsx#L37) |
|  | القراءة والحفظ | [متشابهات القرآن](branches.md) | [screens/quran.tsx:38](../../mobile/src/screens/quran.tsx#L38) |
|  | القراءة والحفظ | [مدونتي](library.md) | [screens/quran.tsx:39](../../mobile/src/screens/quran.tsx#L39) |
|  | القراءة والحفظ | [تحفة الأطفال](tuhfa.md) | [screens/quran.tsx:40](../../mobile/src/screens/quran.tsx#L40) |
|  | السور | [نظم السور](nazm.md) | [screens/quran.tsx:43](../../mobile/src/screens/quran.tsx#L43) |
|  | السور | [مقارنة السور](compare.md) | [screens/quran.tsx:44](../../mobile/src/screens/quran.tsx#L44) |
|  | السور | [فواتح السور](openings.md) | [screens/quran.tsx:45](../../mobile/src/screens/quran.tsx#L45) |
|  | السور | [القَسَم في القرآن](oaths.md) | [screens/quran.tsx:46](../../mobile/src/screens/quran.tsx#L46) |
|  | اللغة والبيان | [مصطلحات البلاغة](terms.md) | [screens/quran.tsx:49](../../mobile/src/screens/quran.tsx#L49) |
|  | اللغة والبيان | [غريب القرآن](words.md) | [screens/quran.tsx:50](../../mobile/src/screens/quran.tsx#L50) |
|  | اللغة والبيان | [المعجم](lexicon.md) | [screens/quran.tsx:51](../../mobile/src/screens/quran.tsx#L51) |
| `QURAN_TILES` |  | [المصحف](read.md) | [screens/quran.tsx:55](../../mobile/src/screens/quran.tsx#L55) |

## Sheets

None of its own.
