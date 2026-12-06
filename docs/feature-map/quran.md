# القرآن

`mobile/src/app/(tabs)/(quran)/quran.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القرآن"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -.-> sheet0{{"WordSheet"}}
```

## Ways in

- The tab bar's «القرآن».
- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:49](../../mobile/src/components/SearchResults.tsx#L49) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:56](../../mobile/src/components/SearchResults.tsx#L56) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:70](../../mobile/src/components/SearchResults.tsx#L70) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:76](../../mobile/src/components/SearchResults.tsx#L76) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:83](../../mobile/src/components/SearchResults.tsx#L83) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:84](../../mobile/src/components/SearchResults.tsx#L84) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:84](../../mobile/src/components/SearchResults.tsx#L84) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:91](../../mobile/src/components/SearchResults.tsx#L91) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:91](../../mobile/src/components/SearchResults.tsx#L91) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:98](../../mobile/src/components/SearchResults.tsx#L98) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:98](../../mobile/src/components/SearchResults.tsx#L98) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:98](../../mobile/src/components/SearchResults.tsx#L98) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:109](../../mobile/src/components/SearchResults.tsx#L109) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:119](../../mobile/src/components/SearchResults.tsx#L119) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:125](../../mobile/src/components/SearchResults.tsx#L125) |
| `QURAN_TILES` | المصحف | [المصحف](read.md) | [screens/quran.tsx:20](../../mobile/src/screens/quran.tsx#L20) |
|  | الآيات | [الآيات](ayat.md) | [screens/quran.tsx:21](../../mobile/src/screens/quran.tsx#L21) |
|  | ترتيب السور | [ترتيب السور](order.md) | [screens/quran.tsx:22](../../mobile/src/screens/quran.tsx#L22) |
|  | فواتح السور | [فواتح السور](openings.md) | [screens/quran.tsx:23](../../mobile/src/screens/quran.tsx#L23) |
|  | متشابهات القرآن | [متشابهات القرآن](branches.md) | [screens/quran.tsx:24](../../mobile/src/screens/quran.tsx#L24) |
|  | مقارنة السور | [مقارنة السور](compare.md) | [screens/quran.tsx:25](../../mobile/src/screens/quran.tsx#L25) |
|  | ألفاظ القرآن | [ألفاظ القرآن](words.md) | [screens/quran.tsx:26](../../mobile/src/screens/quran.tsx#L26) |
|  | المعجم | [المعجم](lexicon.md) | [screens/quran.tsx:27](../../mobile/src/screens/quran.tsx#L27) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [screens/quran.tsx:28](../../mobile/src/screens/quran.tsx#L28) |
|  | القراءات | [القراءات](qiraat.md) | [screens/quran.tsx:29](../../mobile/src/screens/quran.tsx#L29) |
|  | قصص الأنبياء | [قصص الأنبياء](prophets.md) | [screens/quran.tsx:30](../../mobile/src/screens/quran.tsx#L30) |
|  | الأقسام | [الأقسام](oaths.md) | [screens/quran.tsx:31](../../mobile/src/screens/quran.tsx#L31) |
|  | تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [screens/quran.tsx:32](../../mobile/src/screens/quran.tsx#L32) |

## Sheets

- `WordSheet`
