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
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:76](../../mobile/src/screens/ayah.tsx#L76) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:83](../../mobile/src/screens/ayah.tsx#L83) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:111](../../mobile/src/screens/ayah.tsx#L111) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:113](../../mobile/src/screens/ayah.tsx#L113) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:160](../../mobile/src/screens/ayah.tsx#L160) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:181](../../mobile/src/screens/ayah.tsx#L181) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:194](../../mobile/src/screens/ayah.tsx#L194) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:206](../../mobile/src/screens/ayah.tsx#L206) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:214](../../mobile/src/screens/ayah.tsx#L214) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:224](../../mobile/src/screens/ayah.tsx#L224) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:234](../../mobile/src/screens/ayah.tsx#L234) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:243](../../mobile/src/screens/ayah.tsx#L243) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:261](../../mobile/src/screens/ayah.tsx#L261) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:278](../../mobile/src/screens/ayah.tsx#L278) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:293](../../mobile/src/screens/ayah.tsx#L293) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:309](../../mobile/src/screens/ayah.tsx#L309) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:324](../../mobile/src/screens/ayah.tsx#L324) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:336](../../mobile/src/screens/ayah.tsx#L336) |

## Sheets

- `NoteSheet`
- `TopicSheet`
