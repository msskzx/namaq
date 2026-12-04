# الخرائط

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/atlas.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الخرائط"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  in2(["مدونتي"]) --> me
  in3(["التراجم"]) --> me
  me -- "افتح ‹›" --> out0["الغزوة"]
  me -.-> sheet0{{"DrawerSheet"}}
  me -.-> sheet1{{"PlaceSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:41](../../mobile/src/screens/atlas.tsx#L41) |
| `AtlasBattle` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:60](../../mobile/src/screens/atlas.tsx#L60) |
| `PlaceSheet` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:84](../../mobile/src/screens/atlas.tsx#L84) |
| `AtlasScreen` | (pickFound) | [الغزوة](battle.md) | [screens/atlas.tsx:153](../../mobile/src/screens/atlas.tsx#L153) |

## Sheets

- `DrawerSheet`
- `PlaceSheet`
