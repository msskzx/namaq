# قصص الأنبياء

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصص الأنبياء"]
  style me stroke-width:3px
  in0(["البحث"]) --> me
  in1(["قصة النبي"]) --> me
  in2(["نص قصة النبي"]) --> me
  in3(["القرآن"]) --> me
  me -- "…" --> out0["قصص السيرة"]
  me -- "…" --> out1["قصة النبي"]
```

## Ways in

- [البحث](search.md)
- [قصة النبي](prophets-slug.md)
- [نص قصة النبي](prophet-text.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ProphetsScreen` | (way) | [قصص السيرة](stories.md) | [screens/prophets.tsx:37](../../mobile/src/screens/prophets.tsx#L37) |
|  | (way) | [قصة النبي](prophets-slug.md) | [screens/prophets.tsx:42](../../mobile/src/screens/prophets.tsx#L42) |

## Sheets

None of its own.
