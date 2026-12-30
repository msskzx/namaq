# رواية من الغزوة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle-report.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["رواية من الغزوة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  me -- "قصص ‹›" --> out0["باب من قصص السيرة"]
  me -- "…" --> out1["الترجمة"]
  me -.-> sheet0{{"MoreMenu"}}
  me -.-> sheet1{{"PassageMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleReport` | قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:257](../../mobile/src/components/BattleView.tsx#L257) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:193](../../mobile/src/components/battles/BattleParts.tsx#L193) |

## Sheets

- `MoreMenu`
- `PassageMenu`
