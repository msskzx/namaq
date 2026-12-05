# المصحف

`mobile/src/app/(tabs)/(read)/read.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف"]
  style me stroke-width:3px
  in0(["مدونتي"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  in4(["الأدوات والأذكار"]) --> me
  in5(["صفحة الآية"]) --> me
  in6(["القرآن"]) --> me
  me -- "…" --> out0["صفحة الآية"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
  me -.-> sheet2{{"IndexSheet"}}
  me -.-> sheet3{{"ListenSheet"}}
  me -.-> sheet4{{"NoteSheet"}}
  me -.-> sheet5{{"TopicSheet"}}
```

## Ways in

- [مدونتي](library.md)
- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [الأدوات والأذكار](utilities.md)
- [صفحة الآية](ayah.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Reader` | (page) | [صفحة الآية](ayah.md) | [components/Reader.tsx:461](../../mobile/src/components/Reader.tsx#L461) |

## Sheets

- `AyahSheet`
- `FloatingMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `TopicSheet`
