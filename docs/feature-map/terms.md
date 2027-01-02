# مصطلحات البلاغة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/terms.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مصطلحات البلاغة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["القرآن"]) --> me
  me -- "…" --> out0["المصطلح"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BalaghaTermsScreen` | (onPress) | [المصطلح](term.md) | [screens/balaghaTerms.tsx:56](../../mobile/src/screens/balaghaTerms.tsx#L56) |

## Sheets

None of its own.
