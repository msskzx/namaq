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
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الترجمة](person.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:115](../../mobile/src/components/battles/BattleParts.tsx#L115) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:90](../../mobile/src/screens/ayah.tsx#L90) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:93](../../mobile/src/screens/ayah.tsx#L93) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:95](../../mobile/src/screens/ayah.tsx#L95) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:119](../../mobile/src/screens/ayah.tsx#L119) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:137](../../mobile/src/screens/ayah.tsx#L137) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:158](../../mobile/src/screens/ayah.tsx#L158) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:171](../../mobile/src/screens/ayah.tsx#L171) |
|  | كل مقارنات ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:179](../../mobile/src/screens/ayah.tsx#L179) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:187](../../mobile/src/screens/ayah.tsx#L187) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:197](../../mobile/src/screens/ayah.tsx#L197) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:207](../../mobile/src/screens/ayah.tsx#L207) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:216](../../mobile/src/screens/ayah.tsx#L216) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:234](../../mobile/src/screens/ayah.tsx#L234) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:251](../../mobile/src/screens/ayah.tsx#L251) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:266](../../mobile/src/screens/ayah.tsx#L266) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:282](../../mobile/src/screens/ayah.tsx#L282) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:297](../../mobile/src/screens/ayah.tsx#L297) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:309](../../mobile/src/screens/ayah.tsx#L309) |

## Sheets

- `NoteSheet`
- `TopicSheet`
