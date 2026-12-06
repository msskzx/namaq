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
| `HitRow` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:61](../../mobile/src/components/SearchResults.tsx#L61) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:68](../../mobile/src/components/SearchResults.tsx#L68) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/SearchResults.tsx:82](../../mobile/src/components/SearchResults.tsx#L82) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/SearchResults.tsx:88](../../mobile/src/components/SearchResults.tsx#L88) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/SearchResults.tsx:95](../../mobile/src/components/SearchResults.tsx#L95) |
|  | (onPress) | [القصة](story.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [قصص السيرة](stories.md) | [components/SearchResults.tsx:96](../../mobile/src/components/SearchResults.tsx#L96) |
|  | (onPress) | [الترجمة](person.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | (onPress) | [الغزوة](battle.md) | [components/SearchResults.tsx:103](../../mobile/src/components/SearchResults.tsx#L103) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [components/SearchResults.tsx:110](../../mobile/src/components/SearchResults.tsx#L110) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/SearchResults.tsx:110](../../mobile/src/components/SearchResults.tsx#L110) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/SearchResults.tsx:110](../../mobile/src/components/SearchResults.tsx#L110) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/SearchResults.tsx:121](../../mobile/src/components/SearchResults.tsx#L121) |
|  | (onPress) | [الذكر](dhikr.md) | [components/SearchResults.tsx:132](../../mobile/src/components/SearchResults.tsx#L132) |
|  | ([title, line, open]) | [المصطلح](term.md) | [components/SearchResults.tsx:138](../../mobile/src/components/SearchResults.tsx#L138) |
|  | ([title, line, open]) | [مصطلحات الحديث](hadith-terms.md) | [components/SearchResults.tsx:139](../../mobile/src/components/SearchResults.tsx#L139) |
|  | ([title, line, open]) | [فواتح السور](openings.md) | [components/SearchResults.tsx:140](../../mobile/src/components/SearchResults.tsx#L140) |
|  | ([title, line, open]) | [الأقسام](oaths.md) | [components/SearchResults.tsx:141](../../mobile/src/components/SearchResults.tsx#L141) |
|  | ([title, line, open]) | [المشهد](scene.md) | [components/SearchResults.tsx:142](../../mobile/src/components/SearchResults.tsx#L142) |
|  | ‹›، ‹› | [القراءات](qiraat.md) | [components/SearchResults.tsx:152](../../mobile/src/components/SearchResults.tsx#L152) |
|  | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/SearchResults.tsx:161](../../mobile/src/components/SearchResults.tsx#L161) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [components/SearchResults.tsx:169](../../mobile/src/components/SearchResults.tsx#L169) |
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
