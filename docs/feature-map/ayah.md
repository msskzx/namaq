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
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [المصحف عند آية](mushaf.md)
- [المصحف](read.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:78](../../mobile/src/screens/ayah.tsx#L78) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:85](../../mobile/src/screens/ayah.tsx#L85) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:113](../../mobile/src/screens/ayah.tsx#L113) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:115](../../mobile/src/screens/ayah.tsx#L115) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:122](../../mobile/src/screens/ayah.tsx#L122) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:165](../../mobile/src/screens/ayah.tsx#L165) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:186](../../mobile/src/screens/ayah.tsx#L186) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:199](../../mobile/src/screens/ayah.tsx#L199) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:201](../../mobile/src/screens/ayah.tsx#L201) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:212](../../mobile/src/screens/ayah.tsx#L212) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:220](../../mobile/src/screens/ayah.tsx#L220) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:231](../../mobile/src/screens/ayah.tsx#L231) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:242](../../mobile/src/screens/ayah.tsx#L242) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:252](../../mobile/src/screens/ayah.tsx#L252) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:270](../../mobile/src/screens/ayah.tsx#L270) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:287](../../mobile/src/screens/ayah.tsx#L287) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:306](../../mobile/src/screens/ayah.tsx#L306) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:322](../../mobile/src/screens/ayah.tsx#L322) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:338](../../mobile/src/screens/ayah.tsx#L338) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:350](../../mobile/src/screens/ayah.tsx#L350) |

## Sheets

- `NoteSheet`
- `TopicSheet`
