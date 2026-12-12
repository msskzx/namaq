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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:77](../../mobile/src/screens/ayah.tsx#L77) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:84](../../mobile/src/screens/ayah.tsx#L84) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:112](../../mobile/src/screens/ayah.tsx#L112) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:114](../../mobile/src/screens/ayah.tsx#L114) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:162](../../mobile/src/screens/ayah.tsx#L162) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:183](../../mobile/src/screens/ayah.tsx#L183) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:196](../../mobile/src/screens/ayah.tsx#L196) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:209](../../mobile/src/screens/ayah.tsx#L209) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:217](../../mobile/src/screens/ayah.tsx#L217) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:228](../../mobile/src/screens/ayah.tsx#L228) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:239](../../mobile/src/screens/ayah.tsx#L239) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:249](../../mobile/src/screens/ayah.tsx#L249) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:267](../../mobile/src/screens/ayah.tsx#L267) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:284](../../mobile/src/screens/ayah.tsx#L284) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:304](../../mobile/src/screens/ayah.tsx#L304) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:320](../../mobile/src/screens/ayah.tsx#L320) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:336](../../mobile/src/screens/ayah.tsx#L336) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:348](../../mobile/src/screens/ayah.tsx#L348) |

## Sheets

- `NoteSheet`
- `TopicSheet`
