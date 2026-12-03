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
- [المصحف](read.md)
- [حديث الصحيح](hadith-sahih.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الترجمة](person.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OpeningRows` | ‹›:1 | [المصحف](read.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:115](../../mobile/src/components/battles/BattleParts.tsx#L115) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:89](../../mobile/src/screens/ayah.tsx#L89) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [screens/ayah.tsx:92](../../mobile/src/screens/ayah.tsx#L92) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:94](../../mobile/src/screens/ayah.tsx#L94) |
|  | (onJump) | [المصحف](read.md) | [screens/ayah.tsx:118](../../mobile/src/screens/ayah.tsx#L118) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:145](../../mobile/src/screens/ayah.tsx#L145) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:158](../../mobile/src/screens/ayah.tsx#L158) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:165](../../mobile/src/screens/ayah.tsx#L165) |
|  | متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:173](../../mobile/src/screens/ayah.tsx#L173) |
|  | كل مقارنات ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:182](../../mobile/src/screens/ayah.tsx#L182) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:190](../../mobile/src/screens/ayah.tsx#L190) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:200](../../mobile/src/screens/ayah.tsx#L200) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:210](../../mobile/src/screens/ayah.tsx#L210) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:219](../../mobile/src/screens/ayah.tsx#L219) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:237](../../mobile/src/screens/ayah.tsx#L237) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:269](../../mobile/src/screens/ayah.tsx#L269) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:287](../../mobile/src/screens/ayah.tsx#L287) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:299](../../mobile/src/screens/ayah.tsx#L299) |

## Sheets

- `NoteSheet`
- `TopicSheet`
