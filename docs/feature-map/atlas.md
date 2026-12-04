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
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:42](../../mobile/src/screens/atlas.tsx#L42) |
| `AtlasBattle` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:61](../../mobile/src/screens/atlas.tsx#L61) |
| `PlaceSheet` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:85](../../mobile/src/screens/atlas.tsx#L85) |
| `AtlasScreen` | (pickFound) | [الغزوة](battle.md) | [screens/atlas.tsx:154](../../mobile/src/screens/atlas.tsx#L154) |

## Sheets

- `DrawerSheet`
- `PlaceSheet`
