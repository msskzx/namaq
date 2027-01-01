# العلاقات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/between.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["العلاقات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["التراجم"]) --> me
  me -- "افتح ترجمة ‹›" --> out0["الترجمة"]
  me -- "…" --> out1["ألقابه"]
  me -- "…" --> out2["التراجم"]
  me -- "النسب" --> out3["النسب"]
  me -- "…" --> out4["الغزوة"]
  me -.-> sheet0{{"NameSheet"}}
  me -.-> sheet1{{"PersonPickerSheet"}}
  me -.-> sheet2{{"TieSheet"}}
  me -.-> sheet3{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesBetween` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/TiesBetween.tsx:86](../../mobile/src/components/TiesBetween.tsx#L86) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:47](../../mobile/src/components/tarajim/NameChips.tsx#L47) |
| `TiesScreen` | (back) | [التراجم](tarajim.md) | [screens/ties.tsx:48](../../mobile/src/screens/ties.tsx#L48) |
|  | ترجمته | [الترجمة](person.md) | [screens/ties.tsx:74](../../mobile/src/screens/ties.tsx#L74) |
|  | النسب | [النسب](nasab.md) | [screens/ties.tsx:75](../../mobile/src/screens/ties.tsx#L75) |
|  | (onPress) | [الغزوة](battle.md) | [screens/ties.tsx:87](../../mobile/src/screens/ties.tsx#L87) |

## Sheets

- `NameSheet`
- `PersonPickerSheet`
- `TieSheet`
- `VideoSheet`
