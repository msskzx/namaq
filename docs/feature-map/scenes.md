# المشاهد

`mobile/src/app/(tabs)/(scenes)/scenes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشاهد"]
  style me stroke-width:3px
  in0(["المشهد"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  in3(["لعبة الأطفال"]) --> me
  me -- "افتح لعبة ‹›" --> out0["لعبة الأطفال"]
  me -- "شاهد ‹›" --> out1["المشهد"]
  me -- "افتح الحديث كاملًا: ‹›" --> out2["حديث الصحيح"]
  me -.-> sheet0{{"MoreMenu"}}
```

## Ways in

- The tab bar's «المشاهد».
- [المشهد](scene.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [لعبة الأطفال](play.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `GameCard` | افتح لعبة ‹› | [لعبة الأطفال](play.md) | [components/play/GameCard.tsx:27](../../mobile/src/components/play/GameCard.tsx#L27) |
| `StoryCard` | شاهد ‹› | [المشهد](scene.md) | [components/prophets/StoryCard.tsx:55](../../mobile/src/components/prophets/StoryCard.tsx#L55) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |

## Sheets

- `MoreMenu`
