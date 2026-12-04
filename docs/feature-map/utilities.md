# الأدوات والأذكار

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/utilities.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الأدوات والأذكار"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الذكر"]) --> me
  me -- "…" --> out0["الذكر"]
  me -- "اقرأ جزء اليوم: ‹›" --> out1["المصحف"]
  me -.-> sheet0{{"PlaceSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الذكر](dhikr.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DhikrRow` | ‹›‹› | [الذكر](dhikr.md) | [components/Adhkar.tsx:108](../../mobile/src/components/Adhkar.tsx#L108) |
| `Month` | اقرأ جزء اليوم: ‹› | [المصحف](read.md) | [components/Utilities.tsx:382](../../mobile/src/components/Utilities.tsx#L382) |
| `Calendar` | اقرأ جزء اليوم: ‹› | [المصحف](read.md) | [components/Utilities.tsx:412](../../mobile/src/components/Utilities.tsx#L412) |

## Sheets

- `PlaceSheet`
