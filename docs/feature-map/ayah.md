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
| `OpeningRows` | ‹›:1 | [المصحف](read.md) | [components/OpeningRows.tsx:58](../../mobile/src/components/OpeningRows.tsx#L58) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:115](../../mobile/src/components/battles/BattleParts.tsx#L115) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:89](../../mobile/src/screens/ayah.tsx#L89) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [screens/ayah.tsx:92](../../mobile/src/screens/ayah.tsx#L92) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:94](../../mobile/src/screens/ayah.tsx#L94) |
|  | (onJump) | [المصحف](read.md) | [screens/ayah.tsx:118](../../mobile/src/screens/ayah.tsx#L118) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:145](../../mobile/src/screens/ayah.tsx#L145) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:158](../../mobile/src/screens/ayah.tsx#L158) |
|  | متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:166](../../mobile/src/screens/ayah.tsx#L166) |
|  | كل مقارنات ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:175](../../mobile/src/screens/ayah.tsx#L175) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:183](../../mobile/src/screens/ayah.tsx#L183) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:193](../../mobile/src/screens/ayah.tsx#L193) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:203](../../mobile/src/screens/ayah.tsx#L203) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:212](../../mobile/src/screens/ayah.tsx#L212) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:230](../../mobile/src/screens/ayah.tsx#L230) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:259](../../mobile/src/screens/ayah.tsx#L259) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:275](../../mobile/src/screens/ayah.tsx#L275) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:290](../../mobile/src/screens/ayah.tsx#L290) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:302](../../mobile/src/screens/ayah.tsx#L302) |

## Sheets

- `NoteSheet`
- `TopicSheet`
