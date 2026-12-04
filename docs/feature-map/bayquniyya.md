# منظومة البيقوني

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/bayquniyya.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["منظومة البيقوني"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  in2(["الحديث"]) --> me
  me -- "افتح ‹› في المصطلحات" --> out0["مصطلحات الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BayquniyyaScreen` | افتح ‹› في المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/bayquniyya.tsx:37](../../mobile/src/screens/bayquniyya.tsx#L37) |

## Sheets

None of its own.
