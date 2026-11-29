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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:103](../../mobile/src/screens/ayah.tsx#L103) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [screens/ayah.tsx:106](../../mobile/src/screens/ayah.tsx#L106) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:108](../../mobile/src/screens/ayah.tsx#L108) |
|  | (onJump) | [المصحف](read.md) | [screens/ayah.tsx:136](../../mobile/src/screens/ayah.tsx#L136) |
| `SectionPart` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:231](../../mobile/src/screens/ayah.tsx#L231) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:239](../../mobile/src/screens/ayah.tsx#L239) |
|  | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:250](../../mobile/src/screens/ayah.tsx#L250) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:259](../../mobile/src/screens/ayah.tsx#L259) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:268](../../mobile/src/screens/ayah.tsx#L268) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:286](../../mobile/src/screens/ayah.tsx#L286) |

## Sheets

- `AyahPreviewSheet`
- `BalaghaSheet`
- `GharibSheet`
- `IrabSheet`
- `NoteSheet`
- `TopicSheet`
