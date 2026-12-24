# نص قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/prophet-text.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["نص قصة النبي"]
  style me stroke-width:3px
  in0(["قصة النبي"]) --> me
  me -- "الرئيسية" --> out0["الرئيسية"]
  me -- "…" --> out1["قصص الأنبياء"]
  me -.-> sheet0{{"SceneSheet"}}
```

## Ways in

- [قصة النبي](prophets-slug.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `NotFoundScreen` | الرئيسية | [الرئيسية](home.md) | [screens/notFound.tsx:15](../../mobile/src/screens/notFound.tsx#L15) |
| `ProphetTextScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/text.tsx:19](../../mobile/src/screens/prophets/text.tsx#L19) |

## Sheets

- `SceneSheet`
