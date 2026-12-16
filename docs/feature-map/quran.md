# القرآن

`mobile/src/app/(tabs)/(quran)/quran.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القرآن"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -.-> sheet0{{"IndexSheet"}}
  me -.-> sheet1{{"WordSheet"}}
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

- `IndexSheet`
- `WordSheet`
