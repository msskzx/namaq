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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:79](../../mobile/src/screens/ayah.tsx#L79) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:86](../../mobile/src/screens/ayah.tsx#L86) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:114](../../mobile/src/screens/ayah.tsx#L114) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:116](../../mobile/src/screens/ayah.tsx#L116) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:123](../../mobile/src/screens/ayah.tsx#L123) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:166](../../mobile/src/screens/ayah.tsx#L166) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:187](../../mobile/src/screens/ayah.tsx#L187) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:200](../../mobile/src/screens/ayah.tsx#L200) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:202](../../mobile/src/screens/ayah.tsx#L202) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:213](../../mobile/src/screens/ayah.tsx#L213) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:221](../../mobile/src/screens/ayah.tsx#L221) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:232](../../mobile/src/screens/ayah.tsx#L232) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:243](../../mobile/src/screens/ayah.tsx#L243) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:253](../../mobile/src/screens/ayah.tsx#L253) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:271](../../mobile/src/screens/ayah.tsx#L271) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:288](../../mobile/src/screens/ayah.tsx#L288) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:307](../../mobile/src/screens/ayah.tsx#L307) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:326](../../mobile/src/screens/ayah.tsx#L326) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:326](../../mobile/src/screens/ayah.tsx#L326) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:342](../../mobile/src/screens/ayah.tsx#L342) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:354](../../mobile/src/screens/ayah.tsx#L354) |

## Sheets

- `NoteSheet`
- `TopicSheet`
