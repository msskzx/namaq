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
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:48](../../mobile/src/components/SearchResults.tsx#L48) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:55](../../mobile/src/components/SearchResults.tsx#L55) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:69](../../mobile/src/components/SearchResults.tsx#L69) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:75](../../mobile/src/components/SearchResults.tsx#L75) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:82](../../mobile/src/components/SearchResults.tsx#L82) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:83](../../mobile/src/components/SearchResults.tsx#L83) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:83](../../mobile/src/components/SearchResults.tsx#L83) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:90](../../mobile/src/components/SearchResults.tsx#L90) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:90](../../mobile/src/components/SearchResults.tsx#L90) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:97](../../mobile/src/components/SearchResults.tsx#L97) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:108](../../mobile/src/components/SearchResults.tsx#L108) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:118](../../mobile/src/components/SearchResults.tsx#L118) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:124](../../mobile/src/components/SearchResults.tsx#L124) |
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
