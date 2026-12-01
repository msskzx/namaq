# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -- "افتح ‹› في المصحف" --> out0["المصحف"]
  me -- "افتح ‹›" --> out1["الترجمة"]
  me -- "…" --> out2["الرئيسية"]
  me -- "افتح «‹›» في فواتح السور" --> out3["فواتح السور"]
  me -- "افتح ‹› في الأقسام" --> out4["الأقسام"]
  me -- "افتح ‹›" --> out5["القصة"]
  me -- "…" --> out6["حديث الصحيح"]
  me -- "…" --> out7["قصة النبي"]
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
| `OpeningRows` | ‹›:1 | [المصحف](read.md) | [components/OpeningRows.tsx:58](../../mobile/src/components/OpeningRows.tsx#L58) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:113](../../mobile/src/components/battles/BattleParts.tsx#L113) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:93](../../mobile/src/screens/ayah.tsx#L93) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [screens/ayah.tsx:96](../../mobile/src/screens/ayah.tsx#L96) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:98](../../mobile/src/screens/ayah.tsx#L98) |
|  | (onJump) | [المصحف](read.md) | [screens/ayah.tsx:126](../../mobile/src/screens/ayah.tsx#L126) |
| `SectionPart` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:203](../../mobile/src/screens/ayah.tsx#L203) |
|  | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:213](../../mobile/src/screens/ayah.tsx#L213) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:223](../../mobile/src/screens/ayah.tsx#L223) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:232](../../mobile/src/screens/ayah.tsx#L232) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:250](../../mobile/src/screens/ayah.tsx#L250) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:279](../../mobile/src/screens/ayah.tsx#L279) |

## Sheets

- `AyahPreviewSheet`
- `BalaghaSheet`
- `GharibSheet`
- `IrabSheet`
- `NoteSheet`
- `TopicSheet`
