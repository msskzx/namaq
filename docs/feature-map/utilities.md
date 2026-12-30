# القبلة والأذكار

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/utilities.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القبلة والأذكار"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["الذكر"]) --> me
  in4(["تفاصيل الذكر"]) --> me
  in5(["الحديث"]) --> me
  in6(["الأدوات"]) --> me
  me -- "…" --> out0["الذكر"]
  me -- "اقرأ جزء اليوم: ‹›" --> out1["المصحف"]
  me -.-> sheet0{{"PlaceSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [الذكر](dhikr.md)
- [تفاصيل الذكر](dhikr-details.md)
- [الحديث](hadith.md)
- [الأدوات](tools.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DhikrRow` | ‹›‹›‹› | [الذكر](dhikr.md) | [components/Adhkar.tsx:124](../../mobile/src/components/Adhkar.tsx#L124) |
| `Month` | اقرأ جزء اليوم: ‹› | [المصحف](read.md) | [components/Utilities.tsx:392](../../mobile/src/components/Utilities.tsx#L392) |
| `Calendar` | اقرأ جزء اليوم: ‹› | [المصحف](read.md) | [components/Utilities.tsx:422](../../mobile/src/components/Utilities.tsx#L422) |

## Sheets

- `PlaceSheet`
