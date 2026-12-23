# القرآن

`mobile/src/app/(tabs)/(quran)/quran.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القرآن"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -.-> sheet0{{"IndexSheet"}}
```

## Ways in

- The tab bar's «القرآن».
- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MushafCard` | المصحف | [المصحف](read.md) | [components/MushafCard.tsx:33](../../mobile/src/components/MushafCard.tsx#L33) |
|  | (jump) | [المصحف](read.md) | [components/MushafCard.tsx:35](../../mobile/src/components/MushafCard.tsx#L35) |
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:62](../../mobile/src/components/SearchResults.tsx#L62) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:69](../../mobile/src/components/SearchResults.tsx#L69) |
|  | ‹›، ‹› مرة | [الكلمة](word.md) | [components/SearchResults.tsx:78](../../mobile/src/components/SearchResults.tsx#L78) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:85](../../mobile/src/components/SearchResults.tsx#L85) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:91](../../mobile/src/components/SearchResults.tsx#L91) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:98](../../mobile/src/components/SearchResults.tsx#L98) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:99](../../mobile/src/components/SearchResults.tsx#L99) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:99](../../mobile/src/components/SearchResults.tsx#L99) |
|  | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/SearchResults.tsx:99](../../mobile/src/components/SearchResults.tsx#L99) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:106](../../mobile/src/components/SearchResults.tsx#L106) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:114](../../mobile/src/components/SearchResults.tsx#L114) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:115](../../mobile/src/components/SearchResults.tsx#L115) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:115](../../mobile/src/components/SearchResults.tsx#L115) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:127](../../mobile/src/components/SearchResults.tsx#L127) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:139](../../mobile/src/components/SearchResults.tsx#L139) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:145](../../mobile/src/components/SearchResults.tsx#L145) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:146](../../mobile/src/components/SearchResults.tsx#L146) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:147](../../mobile/src/components/SearchResults.tsx#L147) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:148](../../mobile/src/components/SearchResults.tsx#L148) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:149](../../mobile/src/components/SearchResults.tsx#L149) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:159](../../mobile/src/components/SearchResults.tsx#L159) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:168](../../mobile/src/components/SearchResults.tsx#L168) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:176](../../mobile/src/components/SearchResults.tsx#L176) |

## Sheets

- `IndexSheet`
