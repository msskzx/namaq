# نص قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophet-text.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["نص قصة النبي"]
  style me stroke-width:3px
  in0(["قصة النبي"]) --> me
  me -- "…" --> out0["قصص الأنبياء"]
  me -.-> sheet0{{"SceneSheet"}}
```

## Ways in

- [قصة النبي](prophets-slug.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ProphetTextScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/text.tsx:16](../../mobile/src/screens/prophets/text.tsx#L16) |

## Sheets

- `SceneSheet`
