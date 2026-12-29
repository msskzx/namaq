# المصحف

`mobile/src/app/(tabs)/(read)/read.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف"]
  style me stroke-width:3px
  in0(["مدونتي"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["المصحف عند آية"]) --> me
  in3(["الإعدادات"]) --> me
  in4(["القرآن"]) --> me
  in5(["القبلة والأذكار"]) --> me
  in6(["صفحة الآية"]) --> me
  me -.-> sheet0{{"AyahMenu"}}
  me -.-> sheet1{{"IndexSheet"}}
  me -.-> sheet2{{"ListenSheet"}}
  me -.-> sheet3{{"NoteSheet"}}
  me -.-> sheet4{{"ReciteSheet"}}
```

## Ways in

- [مدونتي](library.md)
- [الرئيسية](home.md)
- [المصحف عند آية](mushaf.md)
- [الإعدادات](settings.md)
- [القرآن](quran.md)
- [القبلة والأذكار](utilities.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MoveList` | ‹›: ‹› | [المصحف](read.md) | [components/MoveList.tsx:25](../../mobile/src/components/MoveList.tsx#L25) |

## Sheets

- `AyahMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `ReciteSheet`
