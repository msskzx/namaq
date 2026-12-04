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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:90](../../mobile/src/screens/ayah.tsx#L90) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:93](../../mobile/src/screens/ayah.tsx#L93) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:95](../../mobile/src/screens/ayah.tsx#L95) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:119](../../mobile/src/screens/ayah.tsx#L119) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:137](../../mobile/src/screens/ayah.tsx#L137) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:158](../../mobile/src/screens/ayah.tsx#L158) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:171](../../mobile/src/screens/ayah.tsx#L171) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:183](../../mobile/src/screens/ayah.tsx#L183) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:191](../../mobile/src/screens/ayah.tsx#L191) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:201](../../mobile/src/screens/ayah.tsx#L201) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:211](../../mobile/src/screens/ayah.tsx#L211) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:220](../../mobile/src/screens/ayah.tsx#L220) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:238](../../mobile/src/screens/ayah.tsx#L238) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:255](../../mobile/src/screens/ayah.tsx#L255) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:270](../../mobile/src/screens/ayah.tsx#L270) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:286](../../mobile/src/screens/ayah.tsx#L286) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:301](../../mobile/src/screens/ayah.tsx#L301) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:313](../../mobile/src/screens/ayah.tsx#L313) |

## Sheets

- `NoteSheet`
- `TopicSheet`
