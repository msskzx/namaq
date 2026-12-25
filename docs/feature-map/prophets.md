# قصص الأنبياء

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصص الأنبياء"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["قصة النبي"]) --> me
  in4(["نص قصة النبي"]) --> me
  me -- "…" --> out0["قصص السيرة"]
  me -- "…" --> out1["قصة النبي"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [قصة النبي](prophets-slug.md)
- [نص قصة النبي](prophet-text.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ProphetsScreen` | (way) | [قصص السيرة](stories.md) | [screens/prophets.tsx:37](../../mobile/src/screens/prophets.tsx#L37) |
|  | (way) | [قصة النبي](prophets-slug.md) | [screens/prophets.tsx:38](../../mobile/src/screens/prophets.tsx#L38) |

## Sheets

None of its own.
