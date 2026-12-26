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
- [المصحف عند آية](mushaf.md)
- [الإعدادات](settings.md)
- [القرآن](quran.md)
- [القبلة والأذكار](utilities.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MoveList` | ‹›: ‹› | [المصحف](read.md) | [components/MoveList.tsx:25](../../mobile/src/components/MoveList.tsx#L25) |
| `Reader` | (page) | [صفحة الآية](ayah.md) | [components/Reader.tsx:554](../../mobile/src/components/Reader.tsx#L554) |
| `TajweedSetting` | الأحكام في «تحفة الأطفال» | [تحفة الأطفال](tuhfa.md) | [components/Settings.tsx:137](../../mobile/src/components/Settings.tsx#L137) |

## Sheets

- `AyahSheet`
- `FloatingMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `ReciteSheet`
- `TopicSheet`
