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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:92](../../mobile/src/screens/ayah.tsx#L92) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:95](../../mobile/src/screens/ayah.tsx#L95) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:97](../../mobile/src/screens/ayah.tsx#L97) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:121](../../mobile/src/screens/ayah.tsx#L121) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:139](../../mobile/src/screens/ayah.tsx#L139) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:160](../../mobile/src/screens/ayah.tsx#L160) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:173](../../mobile/src/screens/ayah.tsx#L173) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:185](../../mobile/src/screens/ayah.tsx#L185) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:193](../../mobile/src/screens/ayah.tsx#L193) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:203](../../mobile/src/screens/ayah.tsx#L203) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:213](../../mobile/src/screens/ayah.tsx#L213) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:222](../../mobile/src/screens/ayah.tsx#L222) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:240](../../mobile/src/screens/ayah.tsx#L240) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:257](../../mobile/src/screens/ayah.tsx#L257) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:272](../../mobile/src/screens/ayah.tsx#L272) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:288](../../mobile/src/screens/ayah.tsx#L288) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:303](../../mobile/src/screens/ayah.tsx#L303) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:315](../../mobile/src/screens/ayah.tsx#L315) |

## Sheets

- `NoteSheet`
- `TopicSheet`
