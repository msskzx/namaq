# لعبة الأطفال

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/play.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["لعبة الأطفال"]
  style me stroke-width:3px
  in0(["المشاهد"]) --> me
  me -- "…" --> out0["المشاهد"]
```

## Ways in

- [المشاهد](scenes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HearGame` | (leave) | [المشاهد](scenes.md) | [components/play/HearGame.tsx:56](../../mobile/src/components/play/HearGame.tsx#L56) |
| `PlantGame` | (leave) | [المشاهد](scenes.md) | [components/play/PlantGame.tsx:80](../../mobile/src/components/play/PlantGame.tsx#L80) |
| `useSceneLeave` | (leave) | [المشاهد](scenes.md) | [lib/hooks/useSceneLeave.ts:11](../../mobile/src/lib/hooks/useSceneLeave.ts#L11) |

## Sheets

None of its own.
