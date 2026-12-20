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
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:61](../../mobile/src/components/SearchResults.tsx#L61) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:68](../../mobile/src/components/SearchResults.tsx#L68) |
|  | ‹›، ‹› مرة | [الكلمة](word.md) | [components/SearchResults.tsx:75](../../mobile/src/components/SearchResults.tsx#L75) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:82](../../mobile/src/components/SearchResults.tsx#L82) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:88](../../mobile/src/components/SearchResults.tsx#L88) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:95](../../mobile/src/components/SearchResults.tsx#L95) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:111](../../mobile/src/components/SearchResults.tsx#L111) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:112](../../mobile/src/components/SearchResults.tsx#L112) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:112](../../mobile/src/components/SearchResults.tsx#L112) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:124](../../mobile/src/components/SearchResults.tsx#L124) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:136](../../mobile/src/components/SearchResults.tsx#L136) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:142](../../mobile/src/components/SearchResults.tsx#L142) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:143](../../mobile/src/components/SearchResults.tsx#L143) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:144](../../mobile/src/components/SearchResults.tsx#L144) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:145](../../mobile/src/components/SearchResults.tsx#L145) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:146](../../mobile/src/components/SearchResults.tsx#L146) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:156](../../mobile/src/components/SearchResults.tsx#L156) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:165](../../mobile/src/components/SearchResults.tsx#L165) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:173](../../mobile/src/components/SearchResults.tsx#L173) |

## Sheets

- `IndexSheet`
