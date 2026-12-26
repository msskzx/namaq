# منظومة البيقوني

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/bayquniyya.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["منظومة البيقوني"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["جواب السؤال"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["العلم"]) --> me
  in5(["الحديث"]) --> me
  me -- "المصطلحات" --> out0["مصطلحات الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BayquniyyaScreen` | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/bayquniyya.tsx:27](../../mobile/src/screens/bayquniyya.tsx#L27) |
|  | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [screens/bayquniyya.tsx:34](../../mobile/src/screens/bayquniyya.tsx#L34) |

## Sheets

None of its own.
