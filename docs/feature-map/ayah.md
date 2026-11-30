# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["الترجمة"]
  me -- "…" --> out1["الرئيسية"]
  me -- "افتح ‹› في المصحف" --> out2["المصحف"]
  me -- "افتح «‹›» في فواتح السور" --> out3["فواتح السور"]
  me -- "افتح ‹› في الأقسام" --> out4["الأقسام"]
  me -- "افتح ‹› في القصة" --> out5["قصة النبي"]
  me -- "افتح ‹›" --> out6["القصة"]
  me -- "…" --> out7["حديث الصحيح"]
  me -.-> sheet0{{"AyahPreviewSheet"}}
  me -.-> sheet1{{"BalaghaSheet"}}
  me -.-> sheet2{{"GharibSheet"}}
  me -.-> sheet3{{"IrabSheet"}}
  me -.-> sheet4{{"NoteSheet"}}
  me -.-> sheet5{{"TopicSheet"}}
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
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:113](../../mobile/src/components/battles/BattleParts.tsx#L113) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:99](../../mobile/src/screens/ayah.tsx#L99) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [screens/ayah.tsx:102](../../mobile/src/screens/ayah.tsx#L102) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:104](../../mobile/src/screens/ayah.tsx#L104) |
|  | (onJump) | [المصحف](read.md) | [screens/ayah.tsx:132](../../mobile/src/screens/ayah.tsx#L132) |
| `SectionPart` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:227](../../mobile/src/screens/ayah.tsx#L227) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:235](../../mobile/src/screens/ayah.tsx#L235) |
|  | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:246](../../mobile/src/screens/ayah.tsx#L246) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:255](../../mobile/src/screens/ayah.tsx#L255) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:264](../../mobile/src/screens/ayah.tsx#L264) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:282](../../mobile/src/screens/ayah.tsx#L282) |

## Sheets

- `AyahPreviewSheet`
- `BalaghaSheet`
- `GharibSheet`
- `IrabSheet`
- `NoteSheet`
- `TopicSheet`
