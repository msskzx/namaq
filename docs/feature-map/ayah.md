# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -- "افتح ‹› في المصحف" --> out0["المصحف"]
  me -- "افتح متشابهات الآية" --> out1["متشابهات القرآن"]
  me -- "افتح ‹›" --> out2["الترجمة"]
  me -- "…" --> out3["الرئيسية"]
  me -- "التفسير في الكتاب" --> out4["الكتاب"]
  me -- "القراءات في صفحتها" --> out5["القراءات"]
  me -- "افتح «‹›» في فواتح السور" --> out6["فواتح السور"]
  me -- "افتح ‹› في الأقسام" --> out7["الأقسام"]
  me -- "افتح ‹›" --> out8["القصة"]
  me -- "…" --> out9["حديث الصحيح"]
  me -- "…" --> out10["قصة النبي"]
  me -- "الكلمة في القرآن" --> out11["الكلمة"]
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
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:115](../../mobile/src/components/battles/BattleParts.tsx#L115) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:90](../../mobile/src/screens/ayah.tsx#L90) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [screens/ayah.tsx:93](../../mobile/src/screens/ayah.tsx#L93) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:95](../../mobile/src/screens/ayah.tsx#L95) |
|  | (onJump) | [المصحف](read.md) | [screens/ayah.tsx:119](../../mobile/src/screens/ayah.tsx#L119) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:137](../../mobile/src/screens/ayah.tsx#L137) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:158](../../mobile/src/screens/ayah.tsx#L158) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:171](../../mobile/src/screens/ayah.tsx#L171) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:188](../../mobile/src/screens/ayah.tsx#L188) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:198](../../mobile/src/screens/ayah.tsx#L198) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:208](../../mobile/src/screens/ayah.tsx#L208) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:217](../../mobile/src/screens/ayah.tsx#L217) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:235](../../mobile/src/screens/ayah.tsx#L235) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:267](../../mobile/src/screens/ayah.tsx#L267) |
| `BalaghaPart` | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:283](../../mobile/src/screens/ayah.tsx#L283) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:298](../../mobile/src/screens/ayah.tsx#L298) |
| `WordsPart` | الكلمة في القرآن | [الكلمة](word.md) | [screens/ayah.tsx:310](../../mobile/src/screens/ayah.tsx#L310) |

## Sheets

- `NoteSheet`
- `TopicSheet`
