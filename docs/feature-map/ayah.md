# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -.-> sheet0{{"NoteSheet"}}
  me -.-> sheet1{{"TopicSheet"}}
```

## Ways in

- [آيات السورة](ayat-surah.md)
- [الآيات](ayat.md)
- [مدونتي](library.md)
- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [المصحف عند آية](mushaf.md)
- [المصحف](read.md)
- [حديث الصحيح](hadith-sahih.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:114](../../mobile/src/components/battles/BattleParts.tsx#L114) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:91](../../mobile/src/screens/ayah.tsx#L91) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:94](../../mobile/src/screens/ayah.tsx#L94) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:96](../../mobile/src/screens/ayah.tsx#L96) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:120](../../mobile/src/screens/ayah.tsx#L120) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:138](../../mobile/src/screens/ayah.tsx#L138) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:159](../../mobile/src/screens/ayah.tsx#L159) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:172](../../mobile/src/screens/ayah.tsx#L172) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:184](../../mobile/src/screens/ayah.tsx#L184) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:192](../../mobile/src/screens/ayah.tsx#L192) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:202](../../mobile/src/screens/ayah.tsx#L202) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:212](../../mobile/src/screens/ayah.tsx#L212) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:221](../../mobile/src/screens/ayah.tsx#L221) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:239](../../mobile/src/screens/ayah.tsx#L239) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:256](../../mobile/src/screens/ayah.tsx#L256) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:271](../../mobile/src/screens/ayah.tsx#L271) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:287](../../mobile/src/screens/ayah.tsx#L287) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:302](../../mobile/src/screens/ayah.tsx#L302) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:314](../../mobile/src/screens/ayah.tsx#L314) |

## Sheets

- `NoteSheet`
- `TopicSheet`
