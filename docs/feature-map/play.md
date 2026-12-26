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
| `HearGame` | (leave) | [المشاهد](scenes.md) | [components/play/HearGame.tsx:31](../../mobile/src/components/play/HearGame.tsx#L31) |
| `LettersGame` | (leave) | [المشاهد](scenes.md) | [components/play/LettersGame.tsx:55](../../mobile/src/components/play/LettersGame.tsx#L55) |
| `PlantGame` | (leave) | [المشاهد](scenes.md) | [components/play/PlantGame.tsx:67](../../mobile/src/components/play/PlantGame.tsx#L67) |
| `useSceneLeave` | (leave) | [المشاهد](scenes.md) | [lib/hooks/useSceneLeave.ts:11](../../mobile/src/lib/hooks/useSceneLeave.ts#L11) |

## Sheets

None of its own.
