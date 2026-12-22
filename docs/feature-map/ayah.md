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
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [فواتح السور](openings.md)
- [المصحف عند آية](mushaf.md)
- [المصحف](read.md)
- [آيات في الشخص](person-ayat.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:120](../../mobile/src/components/battles/BattleParts.tsx#L120) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:81](../../mobile/src/screens/ayah.tsx#L81) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:88](../../mobile/src/screens/ayah.tsx#L88) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:116](../../mobile/src/screens/ayah.tsx#L116) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:118](../../mobile/src/screens/ayah.tsx#L118) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:124](../../mobile/src/screens/ayah.tsx#L124) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:125](../../mobile/src/screens/ayah.tsx#L125) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:168](../../mobile/src/screens/ayah.tsx#L168) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:189](../../mobile/src/screens/ayah.tsx#L189) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:202](../../mobile/src/screens/ayah.tsx#L202) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:204](../../mobile/src/screens/ayah.tsx#L204) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:215](../../mobile/src/screens/ayah.tsx#L215) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:223](../../mobile/src/screens/ayah.tsx#L223) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:236](../../mobile/src/screens/ayah.tsx#L236) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:246](../../mobile/src/screens/ayah.tsx#L246) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:264](../../mobile/src/screens/ayah.tsx#L264) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:281](../../mobile/src/screens/ayah.tsx#L281) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:295](../../mobile/src/screens/ayah.tsx#L295) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:315](../../mobile/src/screens/ayah.tsx#L315) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:334](../../mobile/src/screens/ayah.tsx#L334) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:334](../../mobile/src/screens/ayah.tsx#L334) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:350](../../mobile/src/screens/ayah.tsx#L350) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:362](../../mobile/src/screens/ayah.tsx#L362) |

## Sheets

- `NoteSheet`
- `TopicSheet`
