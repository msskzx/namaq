# المصحف

`mobile/src/app/(tabs)/(read)/read.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف"]
  style me stroke-width:3px
  in0(["مدونتي"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["القرآن"]) --> me
  in3(["القبلة والأذكار"]) --> me
  in4(["صفحة الآية"]) --> me
  me -- "…" --> out0["صفحة الآية"]
  me -- "الأحكام في «تحفة الأطفال»" --> out1["تحفة الأطفال"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
  me -.-> sheet2{{"IndexSheet"}}
  me -.-> sheet3{{"ListenSheet"}}
  me -.-> sheet4{{"NoteSheet"}}
  me -.-> sheet5{{"ReciteSheet"}}
  me -.-> sheet6{{"TopicSheet"}}
```

## Ways in

- [مدونتي](library.md)
- [الرئيسية](home.md)
- [القرآن](quran.md)
- [القبلة والأذكار](utilities.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Reader` | (page) | [صفحة الآية](ayah.md) | [components/Reader.tsx:519](../../mobile/src/components/Reader.tsx#L519) |
| `TajweedSetting` | الأحكام في «تحفة الأطفال» | [تحفة الأطفال](tuhfa.md) | [components/Settings.tsx:132](../../mobile/src/components/Settings.tsx#L132) |

## Sheets

- `AyahSheet`
- `FloatingMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `ReciteSheet`
- `TopicSheet`
