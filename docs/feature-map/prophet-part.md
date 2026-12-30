# قسم من قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophet-part.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قسم من قصة النبي"]
  style me stroke-width:3px
  in0(["قصة النبي"]) --> me
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["المشهد"]
  me -- "…" --> out2["المصحف عند آية"]
```

## Ways in

- [قصة النبي](prophets-slug.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Hadith` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/prophets/ProphetPage.tsx:38](../../mobile/src/components/prophets/ProphetPage.tsx#L38) |
| `Part` | (onPress) | [المشهد](scene.md) | [components/prophets/SurahParts.tsx:35](../../mobile/src/components/prophets/SurahParts.tsx#L35) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/prophets/SurahParts.tsx:42](../../mobile/src/components/prophets/SurahParts.tsx#L42) |

## Sheets

None of its own.
